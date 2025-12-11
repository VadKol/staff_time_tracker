import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScheduleEntry } from '@/contexts/ScheduleContext';
import { useLocale } from '@/contexts/LocaleContext';

interface CalendarViewProps {
  schedules: ScheduleEntry[];
  onDateClick?: (date: Date) => void;
  highlightDates?: string[];
}

export function CalendarView({ schedules, onDateClick, highlightDates = [] }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay();

  const { t } = useLocale();

  const monthNames = [
    t('month.january'), t('month.february'), t('month.march'), t('month.april'),
    t('month.may'), t('month.june'), t('month.july'), t('month.august'),
    t('month.september'), t('month.october'), t('month.november'), t('month.december')
  ];

  const dayNames = [t('day.mon'), t('day.tue'), t('day.wed'), t('day.thu'), t('day.fri'), t('day.sat'), t('day.sun')];

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const getSchedulesForDate = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return schedules.filter(s => s.date === dateStr);
  };

  const isHighlighted = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return highlightDates.includes(dateStr);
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

  const getCategoryLabel = (category?: string) => {
    switch (category) {
      case 'cashier':
        return t('category.cashier');
      case 'sandwich-maker':
        return t('category.sandwich-maker');
      case 'cook':
        return t('category.cook');
      default:
        return '';
    }
  };

  return (
    <Card className="p-4 sm:p-6 bg-gradient-to-br from-card via-card to-primary/5">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={goToPreviousMonth} className="hover:bg-primary/10 hover:border-primary/30 transition-all">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={goToNextMonth} className="hover:bg-primary/10 hover:border-primary/30 transition-all">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
        {dayNames.map(day => (
          <div key={day} className="text-center text-xs sm:text-sm font-semibold text-primary/70 p-1 sm:p-2 bg-primary/5 rounded-md">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {Array.from({ length: firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1 }).map((_, i) => (
          <div key={`empty-${i}`} className="aspect-square" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const daySchedules = getSchedulesForDate(day);
          const isToday =
            day === new Date().getDate() &&
            currentDate.getMonth() === new Date().getMonth() &&
            currentDate.getFullYear() === new Date().getFullYear();
          const highlighted = isHighlighted(day);

          return (
            <button
              key={day}
              onClick={() => onDateClick?.(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
              className={`
                aspect-square p-1 rounded-xl border-2 transition-all duration-200 hover:scale-[1.02]
                ${isToday ? 'border-primary bg-primary/10 shadow-lg shadow-primary/20' : 'border-border/50'}
                ${highlighted ? 'bg-accent/20 border-accent/50' : 'bg-card hover:bg-muted/50'}
                ${onDateClick ? 'hover:border-primary/50 cursor-pointer' : ''}
                ${daySchedules.length > 0 ? 'ring-2 ring-primary/30 ring-offset-2 ring-offset-background' : ''}
              `}
            >
              <div className={`text-xs sm:text-sm font-bold mb-0.5 sm:mb-1 ${isToday ? 'text-primary' : ''}`}>{day}</div>
              <div className="space-y-0.5 overflow-hidden">
                {daySchedules.slice(0, 2).map(schedule => (
                  <Badge
                    key={schedule.id}
                    variant="outline"
                    className={`text-[8px] sm:text-[10px] px-1 py-0 w-full truncate shadow-sm ${getCategoryColor(schedule.category)}`}
                  >
                    <span className="hidden sm:inline">{schedule.employeeName.split(' ')[0]}</span>
                    <span className="sm:hidden">●</span>
                  </Badge>
                ))}
                {daySchedules.length > 2 && (
                  <div className="text-[8px] sm:text-[10px] text-primary font-medium">+{daySchedules.length - 2}</div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-border/50">
        <div className="flex flex-wrap gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5">
            <div className="w-3 h-3 rounded-full bg-primary/30 border-2 border-primary/50" />
            <span className="font-medium">{t('category.cashier')}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/5">
            <div className="w-3 h-3 rounded-full bg-secondary/30 border-2 border-secondary/50" />
            <span className="font-medium">{t('category.sandwich-maker')}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/5">
            <div className="w-3 h-3 rounded-full bg-accent/30 border-2 border-accent/50" />
            <span className="font-medium">{t('category.cook')}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
