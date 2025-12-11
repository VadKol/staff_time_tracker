import { useAuth } from '@/contexts/AuthContext';
import { useWorkTime } from '@/contexts/WorkTimeContext';
import { useSchedule } from '@/contexts/ScheduleContext';
import { useLocale } from '@/contexts/LocaleContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Calendar, Users, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AdminDashboard() {
  const { users } = useAuth();
  const { records } = useWorkTime();
  const { schedules } = useSchedule();
  const { t, getLocaleCode } = useLocale();

  const employees = users.filter(u => u.role === 'employee');

  const todayRecords = records.filter(
    r => r.date === new Date().toISOString().split('T')[0]
  );

  const upcomingSchedules = schedules
    .filter(s => new Date(s.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const categoryCounts = employees.reduce((acc, emp) => {
    acc[emp.category || 'other'] = (acc[emp.category || 'other'] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">{t('admin.overview')}</h1>
        <p className="text-muted-foreground">{t('admin.overview')}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('admin.totalEmployees')}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employees.length}</div>
            <div className="flex gap-2 mt-2 flex-wrap">
              {Object.entries(categoryCounts).map(([category, count]) => (
                <Badge key={category} variant="outline" className="text-xs">
                  {t(`category.${category}`)}: {count}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('admin.activeToday')}
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayRecords.length}</div>
            <p className="text-xs text-muted-foreground">
              {todayRecords.filter(r => !r.checkOut).length} {t('employee.checkIn.time').toLowerCase()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('admin.scheduledShifts')}
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {schedules.filter(s => new Date(s.date) >= new Date()).length}
            </div>
            <p className="text-xs text-muted-foreground">
              {upcomingSchedules.length} {t('admin.upcomingShifts').toLowerCase()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('admin.todayAttendance')}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {todayRecords.length > 0
                ? `${Math.round((todayRecords.length / employees.length) * 100)}%`
                : '0%'}
            </div>
            <p className="text-xs text-muted-foreground">
              {todayRecords.length} / {employees.length}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('admin.todayAttendance')}</CardTitle>
            <CardDescription>
              {new Date().toLocaleDateString(getLocaleCode(), { 
                weekday: 'long',
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todayRecords.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  {t('admin.noUpcoming')}
                </p>
              ) : (
                todayRecords.map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border bg-card"
                  >
                    <div>
                      <p className="font-semibold">{record.employeeName}</p>
                      <p className="text-sm text-muted-foreground">
                        {t('employee.checkIn.time')}: {record.checkIn}
                        {record.checkOut && ` | ${t('employee.checkOut.time')}: ${record.checkOut}`}
                      </p>
                    </div>
                    {record.totalHours && (
                      <Badge variant="secondary">
                        {record.totalHours} {t('employee.hours')}
                      </Badge>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('admin.upcomingShifts')}</CardTitle>
            <CardDescription>
              {t('admin.scheduledShifts')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingSchedules.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  {t('admin.noUpcoming')}
                </p>
              ) : (
                upcomingSchedules.map((schedule) => (
                  <div
                    key={schedule.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border bg-card"
                  >
                    <div>
                      <p className="font-semibold">{schedule.employeeName}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(schedule.date).toLocaleDateString('uk-UA', {
                          month: 'short',
                          day: 'numeric',
                        })} | {schedule.startTime} - {schedule.endTime}
                      </p>
                      {schedule.isReplacement && (
                        <Badge variant="outline" className="text-xs mt-1">
                          {t('schedule.replacement')}
                        </Badge>
                      )}
                    </div>
                    <Badge variant="outline">
                      {t(`category.${schedule.category}`)}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
