import React, { createContext, useContext, useState } from 'react';

interface TimeRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  totalHours?: number;
}

interface WorkTimeContextType {
  records: TimeRecord[];
  checkIn: (employeeId: string, employeeName: string) => void;
  checkOut: (employeeId: string) => void;
  getTodayRecord: (employeeId: string) => TimeRecord | undefined;
  getTotalHours: (employeeId: string, month: number, year: number) => number;
}

const WorkTimeContext = createContext<WorkTimeContextType | undefined>(undefined);

// Мокані дані
const mockRecords: TimeRecord[] = [
  {
    id: '1',
    employeeId: '2',
    employeeName: 'Іван Петренко',
    date: '2025-11-10',
    checkIn: '09:00',
    checkOut: '18:00',
    totalHours: 9,
  },
  {
    id: '2',
    employeeId: '2',
    employeeName: 'Іван Петренко',
    date: '2025-11-11',
    checkIn: '09:15',
    checkOut: '17:45',
    totalHours: 8.5,
  },
  {
    id: '3',
    employeeId: '2',
    employeeName: 'Іван Петренко',
    date: '2025-11-12',
    checkIn: '08:50',
    checkOut: '18:30',
    totalHours: 9.67,
  },
];

export const WorkTimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [records, setRecords] = useState<TimeRecord[]>(mockRecords);

  const checkIn = (employeeId: string, employeeName: string) => {
    const today = new Date().toISOString().split('T')[0];
    const time = new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
    
    const newRecord: TimeRecord = {
      id: Date.now().toString(),
      employeeId,
      employeeName,
      date: today,
      checkIn: time,
    };
    
    setRecords(prev => [...prev, newRecord]);
  };

  const checkOut = (employeeId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const time = new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
    
    setRecords(prev => prev.map(record => {
      if (record.employeeId === employeeId && record.date === today && !record.checkOut) {
        const checkInTime = new Date(`${today}T${record.checkIn}`);
        const checkOutTime = new Date(`${today}T${time}`);
        const hours = (checkOutTime.getTime() - checkInTime.getTime()) / (1000 * 60 * 60);
        
        return {
          ...record,
          checkOut: time,
          totalHours: Math.round(hours * 100) / 100,
        };
      }
      return record;
    }));
  };

  const getTodayRecord = (employeeId: string) => {
    const today = new Date().toISOString().split('T')[0];
    return records.find(r => r.employeeId === employeeId && r.date === today);
  };

  const getTotalHours = (employeeId: string, month: number, year: number) => {
    return records
      .filter(r => {
        const recordDate = new Date(r.date);
        return (
          r.employeeId === employeeId &&
          recordDate.getMonth() === month &&
          recordDate.getFullYear() === year &&
          r.totalHours
        );
      })
      .reduce((sum, r) => sum + (r.totalHours || 0), 0);
  };

  return (
    <WorkTimeContext.Provider value={{ records, checkIn, checkOut, getTodayRecord, getTotalHours }}>
      {children}
    </WorkTimeContext.Provider>
  );
};

export const useWorkTime = () => {
  const context = useContext(WorkTimeContext);
  if (context === undefined) {
    throw new Error('useWorkTime must be used within a WorkTimeProvider');
  }
  return context;
};
