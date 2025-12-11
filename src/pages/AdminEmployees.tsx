import { EmployeeManagement } from '@/components/EmployeeManagement';
import { Users } from 'lucide-react';
import { useLocale } from '@/contexts/LocaleContext';

export default function AdminEmployees() {
  const { t } = useLocale();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Users className="h-6 w-6 sm:h-8 sm:w-8" />
          {t('employees.title')}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t('employees.title')}
        </p>
      </div>

      <EmployeeManagement />
    </div>
  );
}