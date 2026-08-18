import { useMemo } from 'react';
import { useStore } from '../state/store';
import { computeStatus } from '../lib/status';
import { isDueOrOverdue, isOverdue, isDueThisWeek } from '../lib/followups';
import { KpiTile } from '../components/KpiTile';
import { StatusBarChart } from '../components/StatusBarChart';
import { StatusBadge } from '../components/StatusBadge';

export function Overview({ navigate }: { navigate: (page: string, id?: string) => void }) {
  const { members } = useStore();

  const statuses = useMemo(() => members.map((m) => ({ member: m, ...computeStatus(m) })), [members]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const s of statuses) c[s.status] = (c[s.status] ?? 0) + 1;
    return c;
  }, [statuses]);

  const dueThisWeek = members.filter((m) => isDueThisWeek(m)).length;
  const overdue = members.filter((m) => isOverdue(m)).length;

  const recentActivity = useMemo(() => {
    const items = members.flatMap((m) => m.activityLog.map((a) => ({ member: m, activity: a })));
    return items.sort((a, b) => new Date(b.activity.date).getTime() - new Date(a.activity.date).getTime()).slice(0, 12);
  }, [members]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Community Overview</h1>
        <p className="mt-0.5 text-sm text-neutral-500">Friends of Finance — snapshot as of {new Date().toLocaleDateString()}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <KpiTile label="Total members" value={members.length} />
        <KpiTile label="Newly joined" value={counts['Newly joined'] ?? 0} />
        <KpiTile label="Highly active" value={counts['Highly active'] ?? 0} />
        <KpiTile label="Active" value={counts['Active'] ?? 0} />
        <KpiTile label="At risk" value={counts['At risk'] ?? 0} tone="warn" />
        <KpiTile label="Dormant" value={counts['Dormant'] ?? 0} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button onClick={() => navigate('followups')} className="text-left">
          <KpiTile label="Follow-ups due this week" value={dueThisWeek} tone="warn" sub="Click to view →" />
        </button>
        <button onClick={() => navigate('followups')} className="text-left">
          <KpiTile label="Follow-ups overdue" value={overdue} tone="danger" sub="Click to view →" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
          <h2 className="mb-3 text-sm font-semibold text-neutral-800 dark:text-neutral-200">Status distribution</h2>
          <StatusBarChart counts={counts} />
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
          <h2 className="mb-3 text-sm font-semibold text-neutral-800 dark:text-neutral-200">Recent activity feed</h2>
          <ul className="max-h-80 space-y-2 overflow-y-auto text-sm">
            {recentActivity.map(({ member, activity }) => (
              <li
                key={activity.id}
                onClick={() => navigate('member', member.id)}
                className="cursor-pointer rounded-md p-1.5 hover:bg-neutral-50 dark:hover:bg-neutral-800"
              >
                <span className="font-medium text-neutral-800 dark:text-neutral-200">{member.name}</span>{' '}
                <span className="text-neutral-500">— {activity.type}</span>
                <div className="text-xs text-neutral-400">
                  {new Date(activity.date).toLocaleDateString()} · {activity.note}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">Members needing attention today</h2>
          <button onClick={() => navigate('followups')} className="text-xs font-medium text-indigo-600 hover:underline">
            View all follow-ups →
          </button>
        </div>
        <ul className="space-y-1 text-sm">
          {members
            .filter((m) => isDueOrOverdue(m))
            .slice(0, 6)
            .map((m) => (
              <li key={m.id} onClick={() => navigate('member', m.id)} className="flex cursor-pointer items-center justify-between rounded-md p-1.5 hover:bg-neutral-50 dark:hover:bg-neutral-800">
                <span className="text-neutral-700 dark:text-neutral-300">
                  {m.name} <StatusBadge status={computeStatus(m).status} />
                </span>
                <span className="text-xs text-neutral-500">{m.nextAction}</span>
              </li>
            ))}
          {members.filter((m) => isDueOrOverdue(m)).length === 0 && (
            <li className="text-neutral-400">Nothing due today or overdue.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
