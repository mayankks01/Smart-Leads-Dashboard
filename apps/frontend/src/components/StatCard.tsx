import type { ReactNode } from 'react';
import { Card } from './ui';

export const StatCard = ({ label, value, icon, tone = 'brand' }: { label: string; value: string | number; icon: ReactNode; tone?: 'brand' | 'success' | 'warning' | 'danger' }) => (
  <Card className="flex items-center justify-between gap-4 p-5">
    <div>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-black text-slate-900 dark:text-white">{value}</p>
    </div>
    <div className={`grid h-14 w-14 place-items-center rounded-2xl ${tone === 'brand' ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-100' : tone === 'success' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-100' : tone === 'warning' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-100' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-100'}`}>
      {icon}
    </div>
  </Card>
);
