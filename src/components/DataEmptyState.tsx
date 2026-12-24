import { Database, Link2 } from 'lucide-react';

interface DataEmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export function DataEmptyState({
  title,
  description,
  actionLabel = 'اتصال منبع داده',
  onAction,
  compact = false,
}: DataEmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 ${
        compact ? 'px-4 py-8 min-h-[190px]' : 'px-6 py-12 min-h-[240px]'
      }`}
    >
      <div className="h-10 w-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 mb-3">
        <Database className="h-4.5 w-4.5" aria-hidden="true" />
      </div>
      <div className="text-sm font-semibold text-slate-800">{title}</div>
      <p className="mt-1 text-xs text-slate-500 max-w-sm leading-relaxed">
        {description}
      </p>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Link2 className="h-3.5 w-3.5 text-cyan-800" aria-hidden="true" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
