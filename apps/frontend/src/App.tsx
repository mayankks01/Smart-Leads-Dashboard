import { Navigate, Route, Routes } from 'react-router-dom';
import { useTheme } from './hooks/useTheme';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthLayout } from './components/AuthLayout';
import { AppShell } from './components/AppShell';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { LeadsPage } from './pages/LeadsPage';
import { LeadDetailsPage } from './pages/LeadDetailsPage';
import { NotFoundPage } from './pages/NotFoundPage';

const AppRoutes = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell theme={theme} onToggleTheme={toggleTheme} />}>
          <Route path="/app/dashboard" element={<DashboardPage />} />
          <Route path="/app/leads" element={<LeadsPage />} />
          <Route path="/app/leads/:id" element={<LeadDetailsPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/app/dashboard" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export const App = () => (
  <AuthProvider>
    <AppRoutes />
  </AuthProvider>
);
