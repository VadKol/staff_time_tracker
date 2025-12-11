import { useState } from 'react';
import { useSchedule, ScheduleEntry } from '@/contexts/ScheduleContext';
import { useLocale } from '@/contexts/LocaleContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CalendarView } from '@/components/CalendarView';
import { ScheduleTable } from '@/components/ScheduleTable';
import { ShiftDialog } from '@/components/ShiftDialog';
import { Calendar, Plus, List } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

export default function AdminSchedule() {
  const { schedules, addSchedule, updateSchedule, deleteSchedule } = useSchedule();
  const { t } = useLocale();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [editingShift, setEditingShift] = useState<ScheduleEntry | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setEditingShift(null);
    setIsDialogOpen(true);
  };

  const handleSaveShifts = (shifts: Omit<ScheduleEntry, 'id'>[]) => {
    if (editingShift) {
      updateSchedule(editingShift.id, shifts[0]);
      toast({ title: t('schedule.editShift'), description: t('schedule.added.desc') });
    } else {
      shifts.forEach(shift => addSchedule(shift));
      toast({ title: t('schedule.added'), description: t('schedule.added.desc') });
    }
    setEditingShift(null);
  };

  const handleEditShift = (shift: ScheduleEntry) => {
    setEditingShift(shift);
    setSelectedDate(new Date(shift.date));
    setIsDialogOpen(true);
  };

  const handleDeleteSchedule = (id: string) => {
    deleteSchedule(id);
    setDeleteConfirm(null);
    toast({ title: t('schedule.deleted'), description: t('schedule.deleted.desc') });
  };

  const handleBulkDelete = (ids: string[]) => {
    setDeleteConfirm(ids.join(','));
  };

  const confirmBulkDelete = () => {
    if (deleteConfirm) {
      const ids = deleteConfirm.split(',');
      ids.forEach(id => deleteSchedule(id));
    setDeleteConfirm(null);
    toast({ 
      title: t('schedule.deleted'), 
      description: `${t('schedule.deleted.desc')} ${ids.length} ${ids.length === 1 ? t('schedule.shift') : t('schedule.shifts')}` 
    });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">{t('schedule.title')}</h1>
          <p className="text-muted-foreground">{t('nav.schedule')}</p>
        </div>
        <Button onClick={() => { setSelectedDate(new Date()); setIsDialogOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" />
          {t('schedule.addShift')}
        </Button>
      </div>

      <Tabs defaultValue="calendar" className="space-y-4">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="calendar" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span className="hidden sm:inline">{t('schedule.calendarView')}</span>
            <span className="sm:hidden">{t('schedule.title')}</span>
          </TabsTrigger>
          <TabsTrigger value="table" className="flex items-center gap-2">
            <List className="h-4 w-4" />
            <span className="hidden sm:inline">{t('schedule.tableView')}</span>
            <span className="sm:hidden">{t('nav.schedule')}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="calendar">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {t('schedule.title')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CalendarView schedules={schedules} onDateClick={handleDateClick} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="table">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <List className="h-5 w-5" />
                {t('schedule.tableView')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScheduleTable 
                schedules={schedules} 
                onEdit={handleEditShift}
                onDelete={(id) => setDeleteConfirm(id)}
                onBulkDelete={handleBulkDelete}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ShiftDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSave={handleSaveShifts}
        selectedDate={selectedDate}
        editingShift={editingShift}
      />

      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('schedule.confirmDelete')}</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteConfirm?.includes(',') 
                ? `${t('schedule.deleteConfirm')} ${deleteConfirm.split(',').length} ${t('schedule.shifts')}?`
                : t('schedule.deleteConfirm')
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('app.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
              if (deleteConfirm?.includes(',')) {
                confirmBulkDelete();
              } else if (deleteConfirm) {
                handleDeleteSchedule(deleteConfirm);
              }
            }}>
              {t('app.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
