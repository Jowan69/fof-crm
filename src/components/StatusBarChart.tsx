import { STATUS_COLORS, STATUS_ORDER } from '../lib/status';

const DOT_TO_BAR: Record<string, string> = {
  'bg-sky-500': 'bg-sky-500',
  'bg-emerald-500': 'bg-emerald-500',
  'bg-teal-500': 'bg-teal-500',
  'bg-amber-500': 'bg-amber-500',
  'bg-neutral-400': 'bg-neutral-400',
};

export function StatusBarChart({ counts }: { counts: Record<string, number> }) {
  const total = STATUS_ORDER.reduce((s, k) => s + (counts[k] ?? 0), 0) || 1;
  return (
    <div className="space-y-2.5">
      {STATUS_ORDER.map((status) => {
        const n = counts[status] ?? 0;
        const pct = Math.round((n / total) * 100);
        const c = STATUS_COLORS[status];
        return (
          <div key={status} className="flex items-center gap-3 text-sm">
            <div className="w-32 shrink-0 text-neutral-600 dark:text-neutral-400">{status}</div>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
              <div
                className={`h-full rounded-full ${DOT_TO_BAR[c.dot] ?? 'bg-indigo-500'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="w-10 shrink-0 text-right font-medium text-neutral-800 dark:text-neutral-200">{n}</div>
          </div>
        );
      })}
    </div>
  );
}
