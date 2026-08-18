export function KpiTile({
  label,
  value,
  sub,
  tone = 'default',
}: {
  label: string;
  value: number | string;
  sub?: string;
  tone?: 'default' | 'warn' | 'danger';
}) {
  const toneClass =
    tone === 'danger'
      ? 'text-rose-600'
      : tone === 'warn'
        ? 'text-amber-600'
        : 'text-neutral-900';
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4">
      <div className="text-xs font-medium text-neutral-500">{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${toneClass}`}>{value}</div>
      {sub && <div className="mt-1 text-xs text-neutral-400">{sub}</div>}
    </div>
  );
}
