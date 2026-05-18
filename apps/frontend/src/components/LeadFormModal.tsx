import { useEffect, useState, type FormEvent } from 'react';
import { leadSources, leadStatuses } from '../lib/constants';
import type { Lead, LeadSource, LeadStatus } from '../types';
import { Button, Field, Input, Select } from './ui';

type LeadPayload = {
  name: string;
  email: string;
  status: LeadStatus;
  source: LeadSource;
};

const defaultPayload: LeadPayload = {
  name: '',
  email: '',
  status: 'New',
  source: 'Website',
};

export const LeadFormModal = ({
  open,
  onClose,
  onSubmit,
  initialLead,
  submitting,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: LeadPayload) => Promise<void>;
  initialLead?: Lead | null;
  submitting?: boolean;
}) => {
  const [values, setValues] = useState<LeadPayload>(defaultPayload);
  const [errors, setErrors] = useState<Partial<Record<keyof LeadPayload, string>>>({});

  useEffect(() => {
    if (open) {
      setValues(
        initialLead
          ? {
              name: initialLead.name,
              email: initialLead.email,
              status: initialLead.status,
              source: initialLead.source,
            }
          : defaultPayload
      );
      setErrors({});
    }
  }, [open, initialLead]);

  if (!open) {
    return null;
  }

  const validate = () => {
    const nextErrors: Partial<Record<keyof LeadPayload, string>> = {};
    if (values.name.trim().length < 2) nextErrors.name = 'Enter a lead name';
    if (!/^\S+@\S+\.\S+$/.test(values.email)) nextErrors.email = 'Enter a valid email';
    if (!values.status) nextErrors.status = 'Choose a status';
    if (!values.source) nextErrors.source = 'Choose a source';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;
    await onSubmit(values);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-[2rem] border border-white/10 bg-white p-6 shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-500">Lead form</p>
            <h3 className="text-2xl font-bold">{initialLead ? 'Edit lead' : 'Create lead'}</h3>
          </div>
          <button type="button" onClick={onClose} className="rounded-full px-3 py-1 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
          <Field label="Name" error={errors.name}>
            <Input value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} placeholder="Rahul Sharma" />
          </Field>
          <Field label="Email" error={errors.email}>
            <Input value={values.email} onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))} placeholder="rahul@example.com" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Status" error={errors.status}>
              <Select value={values.status} onChange={(event) => setValues((current) => ({ ...current, status: event.target.value as LeadStatus }))}>
                {leadStatuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </Select>
            </Field>
            <Field label="Source" error={errors.source}>
              <Select value={values.source} onChange={(event) => setValues((current) => ({ ...current, source: event.target.value as LeadSource }))}>
                {leadSources.map((source) => (
                  <option key={source} value={source}>{source}</option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Save lead'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};
