import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ApiResponse, Lead, PaginationMeta } from '../types';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { Button, Badge, Card, EmptyState, LoadingState } from '../components/ui';
import { Pagination } from '../components/Pagination';
import { LeadFormModal } from '../components/LeadFormModal';
import { LeadsToolbar } from '../components/LeadsToolbar';

type LeadListResponse = ApiResponse<Lead[]> & { meta?: { pagination?: PaginationMeta } };

const toneMap: Record<Lead['status'], 'brand' | 'warning' | 'success' | 'danger'> = {
  New: 'brand',
  Contacted: 'warning',
  Qualified: 'success',
  Lost: 'danger',
};

export const LeadsPage = () => {
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [query, setQuery] = useState({ search: '', status: '', source: '', sort: 'latest', page: 1 });
  const debouncedSearch = useDebouncedValue(query.search, 350);

  const queryString = useMemo(
    () => ({
      page: query.page,
      status: query.status || undefined,
      source: query.source || undefined,
      search: debouncedSearch || undefined,
      sort: query.sort,
    }),
    [query.page, query.status, query.source, query.sort, debouncedSearch]
  );

  const loadLeads = async () => {
    setLoading(true);
    try {
      const response = await api.get<LeadListResponse>('/leads', { params: queryString });
      setLeads(response.data.data);
      setPagination(response.data.meta?.pagination ?? null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLeads();
  }, [queryString.page, queryString.status, queryString.source, queryString.sort, debouncedSearch]);

  useEffect(() => {
    setQuery((current) => ({ ...current, page: 1 }));
  }, [query.status, query.source, query.sort, debouncedSearch]);

  const openCreate = () => {
    setEditingLead(null);
    setModalOpen(true);
  };

  const saveLead = async (payload: { name: string; email: string; status: Lead['status']; source: Lead['source'] }) => {
    setActionLoading(true);
    try {
      if (editingLead) {
        await api.put(`/leads/${editingLead._id}`, payload);
      } else {
        await api.post('/leads', payload);
      }
      setModalOpen(false);
      await loadLeads();
    } finally {
      setActionLoading(false);
    }
  };

  const deleteLead = async (leadId: string) => {
    if (!window.confirm('Delete this lead?')) return;
    await api.delete(`/leads/${leadId}`);
    await loadLeads();
  };

  const exportCsv = async () => {
    setExportLoading(true);
    try {
      const response = await api.get('/leads/export', { params: { status: query.status || undefined, source: query.source || undefined, search: debouncedSearch || undefined, sort: query.sort }, responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'leads-export.csv';
      anchor.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setExportLoading(false);
    }
  };

  const { user } = useAuth();

  if (loading) return <LoadingState label="Loading leads..." />;

  return (
    <div className="grid gap-6">
      <LeadsToolbar
        search={query.search}
        onSearchChange={(value) => setQuery((current) => ({ ...current, search: value }))}
        status={query.status}
        source={query.source}
        sort={query.sort}
        onStatusChange={(value) => setQuery((current) => ({ ...current, status: value }))}
        onSourceChange={(value) => setQuery((current) => ({ ...current, source: value }))}
        onSortChange={(value) => setQuery((current) => ({ ...current, sort: value }))}
        onCreate={openCreate}
        onExport={exportCsv}
        exportLoading={exportLoading}
      />

      <Card className="overflow-hidden p-0">
        {leads.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No leads found" description="Try adjusting filters or create a new lead to get started." action={<Button onClick={openCreate}>Add lead</Button>} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-950/70">
                <tr>
                  {['Name', 'Email', 'Status', 'Source', 'Created', 'Actions'].map((header) => (
                    <th key={header} className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                {leads.map((lead) => (
                  <tr key={lead._id} className="cursor-pointer transition hover:bg-slate-50 dark:hover:bg-slate-950/60" onClick={() => navigate(`/app/leads/${lead._id}`)}>
                    <td className="px-5 py-4 font-semibold">{lead.name}</td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{lead.email}</td>
                    <td className="px-5 py-4"><Badge tone={toneMap[lead.status]}>{lead.status}</Badge></td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{lead.source}</td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{new Date(lead.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          onClick={(event) => {
                            event.stopPropagation();
                            setEditingLead(lead);
                            setModalOpen(true);
                          }}
                        >
                          Edit
                        </Button>
                        {user && (() => {
                          const ownerObj = lead.owner as any;
                          const ownerId = typeof lead.owner === 'string' ? lead.owner : ownerObj?._id ?? ownerObj?.id;
                          return user.role === 'admin' || user.id === ownerId;
                        })() ? (
                          <Button
                            variant="danger"
                            onClick={async (event) => {
                              event.stopPropagation();
                              await deleteLead(lead._id);
                            }}
                          >
                            Delete
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {pagination ? (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          hasPrev={pagination.hasPrev}
          hasNext={pagination.hasNext}
          onPrev={() => setQuery((current) => ({ ...current, page: Math.max(1, current.page - 1) }))}
          onNext={() => setQuery((current) => ({ ...current, page: current.page + 1 }))}
        />
      ) : null}

      <LeadFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={saveLead}
        initialLead={editingLead}
        submitting={actionLoading}
      />
    </div>
  );
};
