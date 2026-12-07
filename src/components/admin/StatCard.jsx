const COLORS = {
  primary: {
    icon: 'bg-primary-50 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300',
    trend: 'text-primary-600 dark:text-primary-300',
  },
  emerald: {
    icon: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
    trend: 'text-emerald-600 dark:text-emerald-300',
  },
  amber: {
    icon: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
    trend: 'text-amber-600 dark:text-amber-300',
  },
  rose: {
    icon: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    trend: 'text-rose-600 dark:text-rose-300',
  },
  sky: {
    icon: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
    trend: 'text-sky-600 dark:text-sky-300',
  },
};

export default function StatCard({
  title,
  value,
  icon: Icon,
  hint,
  trend,
  color = 'primary',
  loading = false,
  className = '',
}) {
  const palette = COLORS[color] || COLORS.primary;

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {title}
          </p>
          {loading ? (
            <div className="mt-3 h-7 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          ) : (
            <p className="mt-2 truncate text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
          )}
        </div>
        {Icon ? (
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${palette.icon}`}>
            <Icon className="h-5 w-5" />
          </span>
        ) : null}
      </div>

      {hint || trend ? (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend ? <span className={`font-semibold ${palette.trend}`}>{trend}</span> : null}
          {hint ? <span className="text-slate-500 dark:text-slate-400">{hint}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
