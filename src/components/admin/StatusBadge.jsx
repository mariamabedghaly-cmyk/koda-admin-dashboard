const STATUSES = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  confirmed: 'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
  processing: 'bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30',
  shipped: 'bg-primary-50 text-primary-700 ring-primary-200 dark:bg-primary-500/15 dark:text-primary-300 dark:ring-primary-500/30',
  delivered: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  cancelled: 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
  returned: 'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:ring-slate-600',
  admin: 'bg-primary-50 text-primary-700 ring-primary-200 dark:bg-primary-500/15 dark:text-primary-300 dark:ring-primary-500/30',
  customer: 'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:ring-slate-600',
};

const DOTS = {
  pending: 'bg-amber-500',
  confirmed: 'bg-sky-500',
  processing: 'bg-indigo-500',
  shipped: 'bg-primary-500',
  delivered: 'bg-emerald-500',
  cancelled: 'bg-rose-500',
  returned: 'bg-slate-400',
  admin: 'bg-primary-500',
  customer: 'bg-slate-400',
};

export default function StatusBadge({ status, className = '' }) {
  const key = String(status || 'unknown').toLowerCase();
  const tone =
    STATUSES[key] ||
    'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:ring-slate-600';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${tone} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOTS[key] || 'bg-slate-400'}`} />
      {key}
    </span>
  );
}
