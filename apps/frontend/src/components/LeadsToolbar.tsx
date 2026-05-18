import { Download, Plus, Search } from 'lucide-react';
import { leadSources, leadStatuses, sortOptions } from '../lib/constants';
import { Button, Input, Select } from './ui';

export const LeadsToolbar = ({
  search,
  onSearchChange,
  status,
  source,
  sort,
  onStatusChange,
  onSourceChange,
  onSortChange,
  onCreate,
  onExport,
  exportLoading,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  source: string;
  sort: string;
  onStatusChange: (value: string) => void;
  onSourceChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onCreate: () => void;
  onExport: () => void;
  exportLoading: boolean;
}) => {
  return (
    <div className="grid gap-4 rounded-3xl border border-white/50 bg-white/90 p-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 xl:grid-cols-[1.5fr_repeat(3,minmax(0,1fr))_auto]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search by name or email" className="pl-11" />
      </div>
      <Select value={status} onChange={(event) => onStatusChange(event.target.value)}>
        <option value="">All statuses</option>
        {leadStatuses.map((item) => <option key={item} value={item}>{item}</option>)}
      </Select>
      <Select value={source} onChange={(event) => onSourceChange(event.target.value)}>
        <option value="">All sources</option>
        {leadSources.map((item) => <option key={item} value={item}>{item}</option>)}
      </Select>
      <Select value={sort} onChange={(event) => onSortChange(event.target.value)}>
        {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </Select>
      <div className="flex flex-wrap gap-3 xl:justify-end">
        <Button variant="secondary" onClick={onExport} disabled={exportLoading} className="gap-2">
          <Download className="h-4 w-4" />
          {exportLoading ? 'Exporting...' : 'CSV Export'}
        </Button>
        <Button onClick={onCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          New lead
        </Button>
      </div>
    </div>
  );
};
