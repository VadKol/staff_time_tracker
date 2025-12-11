import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth, User } from '@/contexts/AuthContext';
import { ScheduleEntry } from '@/contexts/ScheduleContext';
import { useLocale } from '@/contexts/LocaleContext';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

interface ShiftDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (shifts: Omit<ScheduleEntry, 'id'>[]) => void;
  selectedDate: Date | null;
  editingShift?: ScheduleEntry | null;
}

export function ShiftDialog({ open, onOpenChange, onSave, selectedDate, editingShift }: ShiftDialogProps) {
  const { users } = useAuth();
  const { t } = useLocale();
  const [selectedEmployees, setSelectedEmployees] = useState<User[]>([]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [notes, setNotes] = useState('');
  const [isReplacement, setIsReplacement] = useState(false);
  const [originalEmployeeId, setOriginalEmployeeId] = useState('');

  const employees = users.filter(u => u.role === 'employee');

  useEffect(() => {
    if (editingShift) {
      const employee = employees.find(e => e.id === editingShift.employeeId);
      if (employee) {
        setSelectedEmployees([employee]);
      }
      setStartTime(editingShift.startTime);
      setEndTime(editingShift.endTime);
      setNotes(editingShift.notes || '');
      setIsReplacement(editingShift.isReplacement || false);
      setOriginalEmployeeId(editingShift.originalEmployeeId || '');
    } else {
      setSelectedEmployees([]);
      setStartTime('09:00');
      setEndTime('18:00');
      setNotes('');
      setIsReplacement(false);
      setOriginalEmployeeId('');
    }
  }, [editingShift, employees]);

  const handleToggleEmployee = (employee: User) => {
    setSelectedEmployees(prev => {
      const exists = prev.find(e => e.id === employee.id);
      if (exists) {
        return prev.filter(e => e.id !== employee.id);
      }
      return [...prev, employee];
    });
  };

  const handleRemoveEmployee = (employeeId: string) => {
    setSelectedEmployees(prev => prev.filter(e => e.id !== employeeId));
  };

  const handleSave = () => {
    if (!selectedDate || selectedEmployees.length === 0) return;

    const dateStr = selectedDate.toISOString().split('T')[0];
    const originalEmployee = originalEmployeeId ? employees.find(e => e.id === originalEmployeeId) : undefined;

    const shifts = selectedEmployees.map(employee => ({
      employeeId: employee.id,
      employeeName: employee.name,
      date: dateStr,
      startTime,
      endTime,
      notes,
      category: employee.category,
      isReplacement,
      originalEmployeeId: isReplacement ? originalEmployeeId : undefined,
      originalEmployeeName: isReplacement && originalEmployee ? originalEmployee.name : undefined,
    }));

    onSave(shifts);
    onOpenChange(false);
  };

  const getCategoryColor = (category?: string) => {
    switch (category) {
      case 'cashier':
        return 'bg-primary/10 text-primary border-primary/20';
      case 'sandwich-maker':
        return 'bg-secondary/10 text-secondary border-secondary/20';
      case 'cook':
        return 'bg-accent/10 text-accent border-accent/20';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingShift ? t('schedule.editShift') : t('schedule.addShift')}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>{t('schedule.date')}</Label>
            <Input
              type="date"
              value={selectedDate?.toISOString().split('T')[0] || ''}
              disabled
              className="mt-1"
            />
          </div>

          <div>
            <Label>{t('schedule.selectEmployees')}</Label>
            <div className="mt-2 space-y-2 max-h-48 overflow-y-auto border rounded-md p-2">
              {employees.map(employee => (
                <div
                  key={employee.id}
                  className="flex items-center space-x-2 p-2 hover:bg-accent/50 rounded cursor-pointer"
                  onClick={() => handleToggleEmployee(employee)}
                >
                  <Checkbox
                    checked={selectedEmployees.some(e => e.id === employee.id)}
                    onCheckedChange={(checked) => {
                      handleToggleEmployee(employee);
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{employee.name}</p>
                    <Badge variant="outline" className={`text-xs ${getCategoryColor(employee.category)}`}>
                      {t(`category.${employee.category}`)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedEmployees.length > 0 && (
            <div>
              <Label>{t('schedule.employees')}</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedEmployees.map(employee => (
                  <Badge key={employee.id} variant="secondary" className="pr-1">
                    {employee.name}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 ml-1"
                      onClick={() => handleRemoveEmployee(employee.id)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>{t('schedule.startTime')}</Label>
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>{t('schedule.endTime')}</Label>
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="replacement"
              checked={isReplacement}
              onCheckedChange={(checked) => setIsReplacement(checked as boolean)}
            />
            <Label htmlFor="replacement" className="cursor-pointer">
              {t('schedule.isReplacement')}
            </Label>
          </div>

          {isReplacement && (
            <div>
              <Label>{t('schedule.replacementFor')}</Label>
              <Select value={originalEmployeeId} onValueChange={setOriginalEmployeeId}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={t('schedule.selectEmployee')} />
                </SelectTrigger>
                <SelectContent>
                  {employees
                    .filter(e => !selectedEmployees.some(se => se.id === e.id))
                    .map(employee => (
                      <SelectItem key={employee.id} value={employee.id}>
                        {employee.name} - {t(`category.${employee.category}`)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label>{t('schedule.notes')}</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('schedule.notes')}
              className="mt-1"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('app.cancel')}
          </Button>
          <Button onClick={handleSave} disabled={selectedEmployees.length === 0}>
            {t('app.save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
