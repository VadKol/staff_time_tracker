import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Button } from '@/components/ui/button';
import { Clock, LayoutDashboard, Calendar, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { t } = useLocale();
  const location = useLocation();

  const navLinks = [
    { to: '/admin', label: t('nav.dashboard'), icon: LayoutDashboard },
    { to: '/admin/schedule', label: t('nav.schedule'), icon: Calendar },
    { to: '/admin/employees', label: t('nav.employees'), icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/10">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold">{t('app.title')} - {t('app.admin')}</h1>
                <p className="text-sm text-muted-foreground">{user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
              <Button variant="outline" onClick={logout}>
                {t('app.logout')}
              </Button>
            </div>
          </div>
          
          <nav className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link key={link.to} to={link.to}>
                  <Button
                    variant={isActive ? 'default' : 'ghost'}
                    size="sm"
                    className={cn(
                      'gap-2 whitespace-nowrap',
                      isActive && 'bg-primary text-primary-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Button>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-4 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}