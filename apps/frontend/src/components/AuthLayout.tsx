import { Outlet } from 'react-router-dom';
import { Card } from './ui';

export const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(47,107,255,0.18),_transparent_28%),linear-gradient(180deg,_#f5f8ff_0%,_#e9efff_100%)] px-4 py-8 dark:bg-[radial-gradient(circle_at_top,_rgba(47,107,255,0.24),_transparent_24%),linear-gradient(180deg,_#07111f_0%,_#0b1324_100%)]">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col justify-center rounded-[2rem] p-4 text-slate-900 dark:text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-500">LeadHub</p>
          <h1 className="mt-4 max-w-xl text-5xl font-black leading-tight">Lead operations with clarity, speed, and control.</h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600 dark:text-slate-300">
            Manage leads, enforce role-based access, export clean CSVs, and keep the sales team focused on what moves the pipeline.
          </p>
          <div className="mt-8 grid max-w-xl gap-4 sm:grid-cols-3">
            {[
              ['JWT auth', 'Secure sign in flow'],
              ['Filters', 'Search and sort together'],
              ['Pagination', 'Backend-driven pages'],
            ].map(([title, desc]) => (
              <Card key={title} className="bg-white/80 p-4 dark:bg-slate-900/80">
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{desc}</p>
              </Card>
            ))}
          </div>
        </div>

        <Card className="flex items-center justify-center p-4 lg:p-8">
          <Outlet />
        </Card>
      </div>
    </div>
  );
};
