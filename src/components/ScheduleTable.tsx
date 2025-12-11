import { useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ScheduleEntry } from '@/contexts/ScheduleContext';
import { useLocale } from '@/contexts/LocaleContext';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Pencil, Trash2, AlertCircle, Search } from 'lucide-react';
import { format } from 'date-fns';

interface ScheduleTableProps {
  schedules: ScheduleEntry[];
  onEdit?: (schedule: ScheduleEntry) => void;
  onDelete?: (id: string) => void;
  onBulkDelete?: (ids: string[]) => void;
}

export function ScheduleTable({ schedules, onEdit, onDelete, onBulkDelete }: ScheduleTableProps) {
  const { users } = useAuth();
  const { t, locale } = useLocale();
  const [selectedEmployee, setSelectedEmployee] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const employees = users.filter(u => u.role === 'employee');

  const filteredSchedules = useMemo(() => {
    return schedules.filter(schedule => {
      const matchesEmployee = selectedEmployee === 'all' || schedule.employeeId === selectedEmployee;
      const matchesStartDate = !startDate || schedule.date >= startDate;
      const matchesEndDate = !endDate || schedule.date <= endDate;
      
      // Search filter
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery || 
        schedule.employeeName.toLowerCase().includes(searchLower) ||
        (schedule.category && t(`category.${schedule.category}`).toLowerCase().includes(searchLower)) ||
        (schedule.notes && schedule.notes.toLowerCase().includes(searchLower)) ||
        (schedule.originalEmployeeName && schedule.originalEmployeeName.toLowerCase().includes(searchLower));
      
      return matchesEmployee && matchesStartDate && matchesEndDate && matchesSearch;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [schedules, selectedEmployee, startDate, endDate, searchQuery, t]);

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

  const formatDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), 'dd.MM.yyyy');
    } catch {
      return dateStr;
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredSchedules.map(s => s.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
    }
  };

  const handleBulkDelete = () => {
    if (onBulkDelete && selectedIds.length > 0) {
      onBulkDelete(selectedIds);
      setSelectedIds([]);
    }
  };

  const isAllSelected = filteredSchedules.length > 0 && selectedIds.length === filteredSchedules.length;

  return (
    <div className="space-y-4">
      {selectedIds.length > 0 && onBulkDelete && (
        <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
          <span className="text-sm font-medium">
            {t('schedule.selected')}: {selectedIds.length} {
              locale === 'uk' 
                ? (selectedIds.length === 1 ? t('schedule.shift') : selectedIds.length < 5 ? t('schedule.shifts') : `${t('schedule.shifts')}`) 
                : locale === 'de'
                ? (selectedIds.length === 1 ? t('schedule.shift') : t('schedule.shifts'))
                : locale === 'pl'
                ? (selectedIds.length === 1 ? t('schedule.shift') : t('schedule.shifts'))
                : t('schedule.shifts')
            }
          </span>
          <Button variant="destructive" onClick={handleBulkDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            {t('schedule.deleteSelected')}
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t('schedule.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="text-sm font-medium mb-2 block">{t('schedule.selectEmployee')}</label>
            <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('employee.allShifts')}</SelectItem>
                {employees.map(emp => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.name} - {t(`category.${emp.category}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1">
            <label className="text-sm font-medium mb-2 block">{t('schedule.startTime')}</label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="flex-1">
            <label className="text-sm font-medium mb-2 block">{t('schedule.endTime')}</label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          {(selectedEmployee !== 'all' || startDate || endDate || searchQuery) && (
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedEmployee('all');
                  setStartDate('');
                  setEndDate('');
                  setSearchQuery('');
                  setSelectedIds([]);
                }}
              >
                {t('app.cancel')}
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {onBulkDelete && (
                <TableHead className="w-12">
                  <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={handleSelectAll}
                    aria-label={t('schedule.selectAll')}
                  />
                </TableHead>
              )}
              <TableHead>{t('employee.date')}</TableHead>
              <TableHead>{t('employee.name')}</TableHead>
              <TableHead>{t('employee.category')}</TableHead>
              <TableHead>{t('employee.workTime')}</TableHead>
              <TableHead>{t('schedule.notes')}</TableHead>
              {(onEdit || onDelete) && <TableHead className="text-right">{t('employees.actions')}</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSchedules.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  {t('employee.noSchedule')}
                </TableCell>
              </TableRow>
            ) : (
              filteredSchedules.map((schedule) => (
                <TableRow key={schedule.id} className={selectedIds.includes(schedule.id) ? 'bg-muted/50' : ''}>
                  {onBulkDelete && (
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(schedule.id)}
                        onCheckedChange={(checked) => handleSelectOne(schedule.id, checked as boolean)}
                        aria-label={`Вибрати ${schedule.employeeName}`}
                      />
                    </TableCell>
                  )}
                  <TableCell className="font-medium">{formatDate(schedule.date)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span>{schedule.employeeName}</span>
                      {schedule.isReplacement && schedule.originalEmployeeName && (
                        <Badge variant="outline" className="text-xs w-fit bg-amber-50 text-amber-700 border-amber-200">
                          {t('schedule.replacement')} → {schedule.originalEmployeeName}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getCategoryColor(schedule.category)}>
                      {schedule.category && t(`category.${schedule.category}`)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {schedule.startTime} - {schedule.endTime}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {schedule.notes || '-'}
                  </TableCell>
                  {(onEdit || onDelete) && (
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        {onEdit && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEdit(schedule)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        )}
                        {onDelete && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDelete(schedule.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="text-sm text-muted-foreground">
        {t('employees.total')}: {filteredSchedules.length}
      </div>
    </div>
  );
}
