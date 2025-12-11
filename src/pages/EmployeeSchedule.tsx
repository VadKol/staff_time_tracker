import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSchedule } from '@/contexts/ScheduleContext';
import { useLocale } from '@/contexts/LocaleContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarView } from '@/components/CalendarView';
import { Calendar } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

export default function EmployeeSchedule() {
  const { user } = useAuth();
  const { schedules } = useSchedule();
  const { t, getLocaleCode } = useLocale();
  const [showOnlyMyShifts, setShowOnlyMyShifts] = useState(false);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const mySchedule = schedules.filter(s => {
    const scheduleDate = new Date(s.date);
    return (
      s.employeeId === user?.id &&
      scheduleDate.getMonth() === currentMonth &&
      scheduleDate.getFullYear() === currentYear
    );
  });

  const allSchedules = schedules.filter(s => {
    const scheduleDate = new Date(s.date);
    return (
      scheduleDate.getMonth() === currentMonth &&
      scheduleDate.getFullYear() === currentYear
    );
  });

  const displaySchedules = showOnlyMyShifts ? mySchedule : allSchedules;
  const highlightDates = mySchedule.map(s => s.date);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Calendar className="h-6 w-6 sm:h-8 sm:w-8" />
            {t('employee.monthSchedule')}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t('employee.monthSchedule')}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="my-shifts"
            checked={showOnlyMyShifts}
            onCheckedChange={setShowOnlyMyShifts}
          />
          <Label htmlFor="my-shifts" className="cursor-pointer">
            {showOnlyMyShifts ? t('employee.myShiftsOnly') : t('employee.allShifts')}
          </Label>
        </div>
      </div>

      <CalendarView
        schedules={displaySchedules}
        highlightDates={highlightDates}
      />

      <Card>
        <CardHeader>
          <CardTitle>{t('employee.monthSchedule')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {mySchedule.map((schedule) => (
              <div
                key={schedule.id}
                className="p-4 rounded-lg border border-border bg-card hover:bg-accent/5 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold">
                    {new Date(schedule.date).toLocaleDateString(getLocaleCode(), {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </p>
                  {schedule.isReplacement && (
                    <Badge variant="outline" className="text-xs">
                      {t('schedule.replacement')}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {schedule.startTime} - {schedule.endTime}
                </p>
                {schedule.isReplacement && schedule.originalEmployeeName && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {t('schedule.replacementFor')}: {schedule.originalEmployeeName}
                  </p>
                )}
                {schedule.notes && (
                  <p className="text-xs text-muted-foreground mt-1">{schedule.notes}</p>
                )}
              </div>
            ))}
            {mySchedule.length === 0 && (
              <p className="text-muted-foreground col-span-full text-center py-8">
                {t('employee.noSchedule')}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}