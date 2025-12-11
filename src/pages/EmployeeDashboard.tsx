import { useAuth, EmployeeCategory } from '@/contexts/AuthContext';
import { useWorkTime } from '@/contexts/WorkTimeContext';
import { useSchedule } from '@/contexts/ScheduleContext';
import { useLocale } from '@/contexts/LocaleContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Calendar, LogIn, LogOut, User, Briefcase } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const { checkIn, checkOut, getTodayRecord, getTotalHours } = useWorkTime();
  const { getEmployeeSchedule } = useSchedule();
  const { t, getLocaleCode } = useLocale();
  const { toast } = useToast();

  const todayRecord = user ? getTodayRecord(user.id) : undefined;
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const totalHours = user ? getTotalHours(user.id, currentMonth, currentYear) : 0;
  const mySchedule = user ? getEmployeeSchedule(user.id, currentMonth, currentYear) : [];

  const handleCheckIn = () => {
    if (user) {
      checkIn(user.id, user.name);
      toast({
        title: t('employee.checkIn'),
        description: `${t('employee.checkIn.time')} ${new Date().toLocaleTimeString(getLocaleCode(), { hour: '2-digit', minute: '2-digit' })}`,
      });
    }
  };

  const handleCheckOut = () => {
    if (user) {
      checkOut(user.id);
      toast({
        title: t('employee.checkOut'),
        description: `${t('employee.checkOut.time')} ${new Date().toLocaleTimeString(getLocaleCode(), { hour: '2-digit', minute: '2-digit' })}`,
      });
    }
  };

  const nextSchedule = mySchedule
    .filter(s => new Date(s.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  const getCategoryColor = (category?: EmployeeCategory) => {
    switch (category) {
      case 'cashier':
        return 'bg-primary/10 text-primary border-primary/20';
      case 'sandwich-maker':
        return 'bg-secondary/10 text-secondary border-secondary/20';
      case 'cook':
        return 'bg-accent/10 text-accent border-accent/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">{t('nav.dashboard')}</h1>
        <p className="text-muted-foreground">{t('employee.profile')}</p>
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <Card className="shadow-lg lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {t('employee.profile')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="p-4 rounded-lg border border-border bg-card">
                <p className="text-sm text-muted-foreground mb-1">{t('employee.name')}</p>
                <p className="font-semibold">{user?.name}</p>
              </div>
              <div className="p-4 rounded-lg border border-border bg-card">
                <p className="text-sm text-muted-foreground mb-1">{t('employee.email')}</p>
                <p className="font-semibold text-sm truncate">{user?.email}</p>
              </div>
              <div className="p-4 rounded-lg border border-border bg-card">
                <p className="text-sm text-muted-foreground mb-1">{t('employee.category')}</p>
                <Badge variant="outline" className={getCategoryColor(user?.category)}>
                  <Briefcase className="mr-1 h-3 w-3" />
                  {t(`category.${user?.category}`)}
                </Badge>
              </div>
              <div className="p-4 rounded-lg border border-border bg-card">
                <p className="text-sm text-muted-foreground mb-1">{t('employee.hireDate')}</p>
                <p className="font-semibold">
                  {user?.hireDate ? new Date(user.hireDate).toLocaleDateString(getLocaleCode()) : '-'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              {t('employee.timeTracking')}
            </CardTitle>
            <CardDescription>{t('employee.timeTracking.desc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {todayRecord ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-success/10 border border-success/20">
                  <div>
                    <p className="text-sm text-muted-foreground">{t('employee.checkIn.time')}</p>
                    <p className="text-2xl font-bold text-success">{todayRecord.checkIn}</p>
                  </div>
                  {todayRecord.checkOut && (
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">{t('employee.checkOut.time')}</p>
                      <p className="text-2xl font-bold text-destructive">{todayRecord.checkOut}</p>
                    </div>
                  )}
                </div>
                {todayRecord.totalHours && (
                  <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-center">
                    <p className="text-sm text-muted-foreground">{t('employee.workedToday')}</p>
                    <p className="text-3xl font-bold text-primary">{todayRecord.totalHours} {t('employee.hours')}</p>
                  </div>
                )}
                {!todayRecord.checkOut && (
                  <Button onClick={handleCheckOut} className="w-full" size="lg">
                    <LogOut className="mr-2 h-5 w-5" />
                    {t('employee.checkOut')}
                  </Button>
                )}
              </div>
            ) : (
              <Button onClick={handleCheckIn} className="w-full" size="lg">
                <LogIn className="mr-2 h-5 w-5" />
                {t('employee.checkIn')}
              </Button>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-lg border-secondary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {t('employee.statistics')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg bg-secondary/10 border border-secondary/20">
              <p className="text-sm text-muted-foreground">{t('employee.totalMonth')}</p>
              <p className="text-3xl font-bold text-secondary">{totalHours.toFixed(1)} {t('employee.hours')}</p>
            </div>
            <div className="p-4 rounded-lg bg-accent/10 border border-accent/20">
              <p className="text-sm text-muted-foreground">{t('employee.shiftsScheduled')}</p>
              <p className="text-3xl font-bold text-accent">{mySchedule.length}</p>
            </div>
          </CardContent>
        </Card>

        {nextSchedule && (
          <Card className="lg:col-span-2 shadow-lg border-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {t('employee.nextShift')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">{t('employee.date')}</p>
                  <p className="text-lg font-semibold">
                    {new Date(nextSchedule.date).toLocaleDateString(getLocaleCode(), {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-sm text-muted-foreground">{t('employee.workTime')}</p>
                  <p className="text-lg font-semibold">
                    {nextSchedule.startTime} - {nextSchedule.endTime}
                  </p>
                  {nextSchedule.isReplacement && (
                    <Badge variant="outline" className="mt-2">
                      {t('schedule.replacement')}
                    </Badge>
                  )}
                </div>
              </div>
              {nextSchedule.notes && (
                <p className="mt-3 text-sm text-muted-foreground">{nextSchedule.notes}</p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
