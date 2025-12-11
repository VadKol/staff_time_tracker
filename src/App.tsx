import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { WorkTimeProvider } from '@/contexts/WorkTimeContext';
import { ScheduleProvider } from '@/contexts/ScheduleContext';
import { LocaleProvider } from '@/contexts/LocaleContext';
import Login from '@/pages/Login';
import EmployeeDashboard from '@/pages/EmployeeDashboard';
import EmployeeSchedule from '@/pages/EmployeeSchedule';
import AdminDashboard from '@/pages/AdminDashboard';
import AdminSchedule from '@/pages/AdminSchedule';
import AdminEmployees from '@/pages/AdminEmployees';
import { AdminLayout } from '@/components/AdminLayout';
import { EmployeeLayout } from '@/components/EmployeeLayout';
import NotFound from '@/pages/NotFound';

const queryClient = new QueryClient();

function PrivateRoute({ children, requiredRole }: { children: React.ReactNode; requiredRole?: 'admin' | 'employee' }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            {user?.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/employee" replace />}
          </PrivateRoute>
        }
      />
      
      <Route
        path="/admin"
        element={
          <PrivateRoute requiredRole="admin">
            <AdminLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="schedule" element={<AdminSchedule />} />
        <Route path="employees" element={<AdminEmployees />} />
      </Route>
      
      <Route
        path="/employee"
        element={
          <PrivateRoute requiredRole="employee">
            <EmployeeLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<EmployeeDashboard />} />
        <Route path="schedule" element={<EmployeeSchedule />} />
      </Route>
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <LocaleProvider>
          <AuthProvider>
            <WorkTimeProvider>
              <ScheduleProvider>
                <Router>
                  <AppRoutes />
                </Router>
                <Toaster />
              </ScheduleProvider>
            </WorkTimeProvider>
          </AuthProvider>
        </LocaleProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
