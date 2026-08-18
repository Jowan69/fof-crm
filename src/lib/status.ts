import type { Member, StatusResult } from '../types';

const DAY_MS = 1000 * 60 * 60 * 24;

/** Whole days elapsed between `dateStr` and `now`. Positive = in the past. */
export function daysAgo(dateStr: string, now: Date = new Date()): number {
  return Math.floor((now.getTime() - new Date(dateStr).getTime()) / DAY_MS);
}

/**
 * Deterministic activity-state classifier. See the Help page for the
 * exact rule text this implements — keep the two in sync.
 */
export function computeStatus(member: Member, now: Date = new Date()): StatusResult {
  const joinDays = daysAgo(member.joinDate, now);

  // Newly joined takes priority over every other state, regardless of activity.
  if (joinDays <= 21) {
    return {
      status: 'Newly joined',
      reason: `Joined ${joinDays} day${joinDays === 1 ? '' : 's'} ago`,
    };
  }

  // last60 (3+ entries in the last 60 days with >=1 in the last 30) is part of the
  // spec's "Active" rule, but it never fires on its own: any case satisfying it also
  // satisfies last30 >= 1, which is checked first below - so the OR collapses to just
  // that first clause. See the Help page for the full rule text.
  const last30 = member.activityLog.filter((a) => daysAgo(a.date, now) <= 30).length;

  if (last30 >= 3) {
    return { status: 'Highly active', reason: `${last30} activities in the last 30 days` };
  }

  if (last30 >= 1) {
    return { status: 'Active', reason: `${last30} activit${last30 === 1 ? 'y' : 'ies'} in the last 30 days` };
  }

  const sorted = [...member.activityLog].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  if (sorted.length === 0) {
    return {
      status: 'Dormant',
      reason: `No logged activity since joining ${joinDays} days ago`,
    };
  }

  const lastActivityDays = daysAgo(sorted[0].date, now);

  if (lastActivityDays >= 31 && lastActivityDays <= 60) {
    return {
      status: 'At risk',
      reason: `Last activity ${lastActivityDays} days ago (previously active, now going quiet)`,
    };
  }

  return { status: 'Dormant', reason: `Last activity ${lastActivityDays} days ago` };
}

export const STATUS_ORDER = ['Newly joined', 'Highly active', 'Active', 'At risk', 'Dormant'] as const;

export const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  'Newly joined': { bg: 'bg-sky-50 dark:bg-sky-950/40', text: 'text-sky-700 dark:text-sky-300', dot: 'bg-sky-500' },
  'Highly active': { bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500' },
  Active: { bg: 'bg-teal-50 dark:bg-teal-950/40', text: 'text-teal-700 dark:text-teal-300', dot: 'bg-teal-500' },
  'At risk': { bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-300', dot: 'bg-amber-500' },
  Dormant: { bg: 'bg-neutral-100 dark:bg-neutral-800/60', text: 'text-neutral-600 dark:text-neutral-400', dot: 'bg-neutral-400' },
};
