import type { LeadSource, LeadStatus } from '../types';

export const leadStatuses: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Lost'];
export const leadSources: LeadSource[] = ['Website', 'Instagram', 'Referral'];
export const sortOptions = [
  { label: 'Latest', value: 'latest' },
  { label: 'Oldest', value: 'oldest' },
] as const;
