import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui';

export const Pagination = ({
  page,
  totalPages,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
}: {
  page: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/50 bg-white/90 px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Page <span className="font-semibold text-slate-900 dark:text-white">{page}</span> of <span className="font-semibold text-slate-900 dark:text-white">{totalPages}</span>
      </p>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={onPrev} disabled={!hasPrev} className="gap-2">
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <Button variant="secondary" onClick={onNext} disabled={!hasNext} className="gap-2">
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
