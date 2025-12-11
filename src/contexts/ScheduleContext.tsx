import React, { createContext, useContext, useState } from 'react';

export interface ScheduleEntry {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  startTime: string;
  endTime: string;
  notes?: string;
  category?: string;
  isReplacement?: boolean;
  originalEmployeeId?: string;
  originalEmployeeName?: string;
}

interface ScheduleContextType {
  schedules: ScheduleEntry[];
  addSchedule: (schedule: Omit<ScheduleEntry, 'id'>) => void;
  updateSchedule: (id: string, schedule: Partial<ScheduleEntry>) => void;
  deleteSchedule: (id: string) => void;
  getEmployeeSchedule: (employeeId: string, month: number, year: number) => ScheduleEntry[];
}

const ScheduleContext = createContext<ScheduleContextType | undefined>(undefined);

// Мокані дані розкладу
const mockSchedules: ScheduleEntry[] = [
  {
    id: '1',
    employeeId: '2',
    employeeName: 'Іван Петренко',
    date: '2025-11-14',
    startTime: '09:00',
    endTime: '18:00',
    notes: 'Робочий день',
  },
  {
    id: '2',
    employeeId: '2',
    employeeName: 'Іван Петренко',
    date: '2025-11-15',
    startTime: '09:00',
    endTime: '18:00',
  },
  {
    id: '3',
    employeeId: '2',
    employeeName: 'Іван Петренко',
    date: '2025-11-18',
    startTime: '10:00',
    endTime: '19:00',
    notes: 'Пізній початок',
  },
];

export const ScheduleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [schedules, setSchedules] = useState<ScheduleEntry[]>(mockSchedules);

  const addSchedule = (schedule: Omit<ScheduleEntry, 'id'>) => {
    const newSchedule: ScheduleEntry = {
      ...schedule,
      id: Date.now().toString(),
    };
    setSchedules(prev => [...prev, newSchedule]);
  };

  const updateSchedule = (id: string, updates: Partial<ScheduleEntry>) => {
    setSchedules(prev =>
      prev.map(schedule => (schedule.id === id ? { ...schedule, ...updates } : schedule))
    );
  };

  const deleteSchedule = (id: string) => {
    setSchedules(prev => prev.filter(schedule => schedule.id !== id));
  };

  const getEmployeeSchedule = (employeeId: string, month: number, year: number) => {
    return schedules.filter(s => {
      const scheduleDate = new Date(s.date);
      return (
        s.employeeId === employeeId &&
        scheduleDate.getMonth() === month &&
        scheduleDate.getFullYear() === year
      );
    });
  };

  return (
    <ScheduleContext.Provider
      value={{
        schedules,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        getEmployeeSchedule,
      }}
    >
      {children}
    </ScheduleContext.Provider>
  );
};

export const useSchedule = () => {
  const context = useContext(ScheduleContext);
  if (context === undefined) {
    throw new Error('useSchedule must be used within a ScheduleProvider');
  }
  return context;
};
