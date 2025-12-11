import { useState } from 'react';
import { useAuth, EmployeeCategory } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Shield, Pencil } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function EmployeeManagement() {
  const { user, users, addUser, removeUser, updateUserRole, updateUserCategory } = useAuth();
  const { toast } = useToast();
  const { t, getLocaleCode } = useLocale();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<{ id: string; category: EmployeeCategory } | null>(null);
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    email: '',
    category: 'cashier' as EmployeeCategory,
    role: 'employee' as const,
    hireDate: new Date().toISOString().split('T')[0],
  });

  const employees = users.filter(u => u.role === 'employee');
  const admins = users.filter(u => u.role === 'admin');

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    addUser(newEmployee);
    toast({
      title: t('employees.added'),
      description: `${newEmployee.name} ${t('employees.added')}`,
    });
    setIsDialogOpen(false);
    setNewEmployee({
      name: '',
      email: '',
      category: 'cashier',
      role: 'employee',
      hireDate: new Date().toISOString().split('T')[0],
    });
  };

  const handleRemoveEmployee = (id: string, name: string) => {
    if (confirm(`${t('employees.confirmRemove')} ${name}?`)) {
      removeUser(id);
      toast({
        title: t('employees.removed'),
        description: `${name} ${t('employees.removed')}`,
        variant: "destructive",
      });
    }
  };

  const handleToggleAdmin = (id: string, name: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'employee' : 'admin';
    updateUserRole(id, newRole);
    toast({
      title: t('employees.roleUpdated'),
      description: newRole === 'admin' ? t('employees.makeAdmin') : t('employees.removeAdmin'),
    });
  };

  const handleUpdateCategory = (id: string, category: EmployeeCategory) => {
    updateUserCategory(id, category);
    setEditingEmployee(null);
    toast({
      title: t('employees.categoryUpdated'),
      description: t(`category.${category}`),
    });
  };

  const getCategoryLabel = (category?: EmployeeCategory) => {
    if (!category) return '';
    return t(`category.${category}`);
  };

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
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle>{t('employees.title')}</CardTitle>
            <CardDescription>{t('employees.title')}</CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                {t('employees.addEmployee')}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{t('employees.addEmployee')}</DialogTitle>
                <DialogDescription>{t('employees.title')}</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddEmployee} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">{t('employees.name')}</Label>
                  <Input
                    id="name"
                    value={newEmployee.name}
                    onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{t('employees.email')}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newEmployee.email}
                    onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">{t('employees.category')}</Label>
                  <Select
                    value={newEmployee.category}
                    onValueChange={(value: EmployeeCategory) =>
                      setNewEmployee({ ...newEmployee, category: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cashier">{t('category.cashier')}</SelectItem>
                      <SelectItem value="sandwich-maker">{t('category.sandwich-maker')}</SelectItem>
                      <SelectItem value="cook">{t('category.cook')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hireDate">{t('employees.hireDate')}</Label>
                  <Input
                    id="hireDate"
                    type="date"
                    value={newEmployee.hireDate}
                    onChange={(e) => setNewEmployee({ ...newEmployee, hireDate: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  {t('employees.addEmployee')}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              {t('app.admin')} ({admins.length})
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {admins.map((admin) => (
                <div key={admin.id} className="p-4 rounded-lg border border-border bg-card">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{admin.name}</p>
                      <p className="text-sm text-muted-foreground truncate">{admin.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 shrink-0">
                        {t('app.admin')}
                      </Badge>
                      {user?.id === '1' && admin.id !== '1' && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleToggleAdmin(admin.id, admin.name, admin.role)}
                        >
                          <Shield className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">{t('employees.title')}</h3>
            {(['cashier', 'sandwich-maker', 'cook'] as EmployeeCategory[]).map((category) => {
              const categoryEmployees = employees.filter(e => e.category === category);
              if (categoryEmployees.length === 0) return null;

              return (
                <div key={category} className="mb-4">
                  <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                    <Badge variant="outline" className={getCategoryColor(category)}>
                      {getCategoryLabel(category)}
                    </Badge>
                    <span className="text-muted-foreground">({categoryEmployees.length})</span>
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {categoryEmployees.map((employee) => (
                      <div
                        key={employee.id}
                        className="p-4 rounded-lg border border-border bg-card hover:bg-accent/5 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold truncate">{employee.name}</p>
                            <p className="text-sm text-muted-foreground truncate">{employee.email}</p>
                            {employee.hireDate && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(employee.hireDate).toLocaleDateString(getLocaleCode())}
                              </p>
                            )}
                          </div>
                        </div>
                        
                        {editingEmployee?.id === employee.id ? (
                          <div className="mb-3">
                            <Label className="text-xs mb-1 block">{t('employees.category')}</Label>
                            <Select
                              value={editingEmployee.category}
                              onValueChange={(value: EmployeeCategory) => handleUpdateCategory(employee.id, value)}
                            >
                              <SelectTrigger className="h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="cashier">{t('category.cashier')}</SelectItem>
                                <SelectItem value="sandwich-maker">{t('category.sandwich-maker')}</SelectItem>
                                <SelectItem value="cook">{t('category.cook')}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        ) : null}
                        
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingEmployee({ id: employee.id, category: employee.category || 'cashier' })}
                            className="flex-1"
                          >
                            <Pencil className="mr-1 h-3 w-3" />
                            {t('employees.editCategory')}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleAdmin(employee.id, employee.name, employee.role)}
                          >
                            <Shield className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRemoveEmployee(employee.id, employee.name)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
