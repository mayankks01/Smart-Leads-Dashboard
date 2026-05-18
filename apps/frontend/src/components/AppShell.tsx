import { Link, NavLink, Outlet } from 'react-router-dom';
import { BarChart3, ClipboardList, LogOut, Menu, Shield, UserCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, Card } from './ui';
import { ThemeToggle } from './ThemeToggle';

export const AppShell = ({ theme, onToggleTheme }: { theme: 'light' | 'dark'; onToggleTheme: () => void }) => {
  const { user, logout } = useAuth();

  const navItem = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-brand-500 text-white shadow-glow' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(47,107,255,0.16),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(15,23,42,0.10),_transparent_24%),linear-gradient(180deg,_#f7faff_0%,_#eef3ff_100%)] text-slate-900 dark:bg-[radial-gradient(circle_at_top_left,_rgba(47,107,255,0.22),_transparent_24%),linear-gradient(180deg,_#07111f_0%,_#0b1324_100%)] dark:text-slate-100">
      <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-4 md:grid-cols-[280px_minmax(0,1fr)] md:px-6 lg:px-8">
        <aside className="flex flex-col gap-6 md:sticky md:top-4 md:h-[calc(100vh-2rem)]">
          <Card className="flex flex-1 flex-col gap-6 p-5 shadow-glow">
            <div className="flex items-center justify-between">
              <Link to="/app/dashboard" className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-500 text-white shadow-glow">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">LeadHub</p>
                  <h1 className="text-lg font-bold">Dashboard</h1>
                </div>
              </Link>
              <button type="button" className="rounded-xl border border-slate-200 p-2 text-slate-500 md:hidden dark:border-slate-800 dark:text-slate-300">
                <Menu className="h-5 w-5" />
              </button>
            </div>

            <nav className="space-y-2">
              <NavLink to="/app/dashboard" className={navItem}>
                <BarChart3 className="h-4 w-4" />
                Overview
              </NavLink>
              <NavLink to="/app/leads" className={navItem}>
                <ClipboardList className="h-4 w-4" />
                Leads
              </NavLink>
            </nav>

            <div className="mt-auto rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/60">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-100">
                  <UserCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{user?.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user?.role}</p>
                </div>
              </div>
            </div>
          </Card>
        </aside>

        <main className="flex flex-col gap-6">
          <Card className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">Lead management workspace</p>
              <h2 className="mt-1 text-2xl font-bold">Professional sales operations, simplified.</h2>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle theme={theme} onToggle={onToggleTheme} />
              <Button variant="secondary" onClick={logout} className="gap-2">
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </Card>

          <Outlet />
        </main>
      </div>
    </div>
  );
};
