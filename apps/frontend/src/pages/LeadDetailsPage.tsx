import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import type { Lead } from '../types';
import { Button, Badge, Card, EmptyState, LoadingState } from '../components/ui';
import { LeadFormModal } from '../components/LeadFormModal';

const toneMap: Record<Lead['status'], 'brand' | 'warning' | 'success' | 'danger'> = {
  New: 'brand',
  Contacted: 'warning',
  Qualified: 'success',
  Lost: 'danger',
};

export const LeadDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const loadLead = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await api.get(`/leads/${id}`);
      setLead(response.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLead();
  }, [id]);

  if (loading) return <LoadingState label="Loading lead details..." />;
  if (!lead) return <EmptyState title="Lead not found" description="The requested lead could not be loaded." action={<Button onClick={() => navigate('/app/leads')}>Back to leads</Button>} />;

  const updateLead = async (payload: { name: string; email: string; status: Lead['status']; source: Lead['source'] }) => {
    await api.put(`/leads/${lead._id}`, payload);
    setEditing(false);
    await loadLead();
  };

  const deleteLead = async () => {
    if (!window.confirm('Delete this lead?')) return;
    await api.delete(`/leads/${lead._id}`);
    navigate('/app/leads');
  };

  return (
    <>
      <Card className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Lead details</p>
            <h3 className="mt-2 text-3xl font-black">{lead.name}</h3>
            <p className="mt-2 text-slate-500 dark:text-slate-400">{lead.email}</p>
          </div>
          <Badge tone={toneMap[lead.status]}>{lead.status}</Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['Status', lead.status],
            ['Source', lead.source],
            ['Created at', new Date(lead.createdAt).toLocaleString()],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/70">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{label}</p>
              <p className="mt-2 text-base font-semibold">{value}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setEditing(true)}>Edit lead</Button>
          <Button variant="danger" onClick={deleteLead}>Delete lead</Button>
          <Button variant="secondary" onClick={() => navigate('/app/leads')}>Back</Button>
        </div>
      </Card>

      <LeadFormModal open={editing} onClose={() => setEditing(false)} onSubmit={updateLead} initialLead={lead} />
    </>
  );
};
