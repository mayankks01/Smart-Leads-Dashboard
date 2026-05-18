import { useEffect, useState } from 'react';
import { BarChart3, CalendarClock, CircleDollarSign, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import type { Lead } from '../types';
import { Button, Card, EmptyState, LoadingState } from '../components/ui';
import { StatCard } from '../components/StatCard';

type DashboardSummary = {
  total: number;
  statuses: Record<'New' | 'Contacted' | 'Qualified' | 'Lost', number>;
  sources: Record<'Website' | 'Instagram' | 'Referral', number>;
  recentLeads: Lead[];
};

const statusTone = (status: Lead['status']) => (status === 'Qualified' ? 'success' : status === 'Lost' ? 'danger' : status === 'Contacted' ? 'warning' : 'brand');

export const DashboardPage = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get('/dashboard/summary');
        setSummary(response.data.data);
      } catch {
        setError('Unable to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  if (loading) return <LoadingState label="Loading dashboard insights..." />;
  if (error || !summary) return <EmptyState title="Dashboard unavailable" description={error || 'No data found'} action={<Button onClick={() => window.location.reload()}>Retry</Button>} />;

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 lg:grid-cols-4">
        <StatCard label="Total leads" value={summary.total} icon={<Users className="h-6 w-6" />} />
        <StatCard label="Qualified" value={summary.statuses.Qualified} icon={<CircleDollarSign className="h-6 w-6" />} tone="success" />
        <StatCard label="Contacted" value={summary.statuses.Contacted} icon={<CalendarClock className="h-6 w-6" />} tone="warning" />
        <StatCard label="New this workspace" value={summary.statuses.New} icon={<BarChart3 className="h-6 w-6" />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Recent leads</p>
              <h3 className="text-xl font-bold">Latest activity</h3>
            </div>
            <Link to="/app/leads" className="hidden rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:inline-flex">
              View all
            </Link>
          </div>
          <div className="mt-6 space-y-3">
            {summary.recentLeads.length === 0 ? (
              <EmptyState title="No recent leads" description="Create your first lead to populate this area." />
            ) : (
              summary.recentLeads.map((lead) => (
                <Link key={lead._id} to={`/app/leads/${lead._id}`} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 transition hover:border-brand-200 hover:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-brand-500/30 dark:hover:bg-slate-900">
                  <div>
                    <p className="font-semibold">{lead.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{lead.email}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone(lead.status) === 'success' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200' : statusTone(lead.status) === 'danger' ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200' : statusTone(lead.status) === 'warning' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200' : 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-100'}`}>{lead.status}</span>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Breakdown</p>
          <h3 className="text-xl font-bold">Source distribution</h3>
          <div className="mt-6 space-y-4">
            {Object.entries(summary.sources).map(([source, value]) => (
              <div key={source}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-600 dark:text-slate-300">{source}</span>
                  <span className="text-slate-500 dark:text-slate-400">{value}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800">
                  <div className="h-2 rounded-full bg-brand-500" style={{ width: `${summary.total ? (value / summary.total) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
