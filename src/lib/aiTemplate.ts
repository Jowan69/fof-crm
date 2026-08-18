import type { Member } from '../types';
import { computeStatus, daysAgo } from './status';

/**
 * Deterministic, template-based "simulated AI". Reads ONLY the member's real
 * logged fields - never invents facts, relationships, or personal details,
 * and never reads or references commercialSignal (kept separate for human
 * review only). See the Help page for the full safeguard list.
 */
export function generateSummaryAndDraft(member: Member): { summary: string; draft: string } {
  const { status, reason } = computeStatus(member);
  const firstName = member.name.split(' ')[0];
  const sorted = [...member.activityLog].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
  const last = sorted[0];
  const spaces = member.communitySpaces.join(', ') || 'no listed community spaces';
  const joinDays = daysAgo(member.joinDate);

  const typeCounts: Record<string, number> = {};
  for (const a of member.activityLog) typeCounts[a.type] = (typeCounts[a.type] ?? 0) + 1;
  const typeSummary = Object.entries(typeCounts)
    .map(([t, n]) => `${n} ${t}${n > 1 ? 's' : ''}`)
    .join(', ');

  const summaryLines = [
    `${member.name} joined ${joinDays} day${joinDays === 1 ? '' : 's'} ago and is a member of: ${spaces}.`,
    member.activityLog.length > 0
      ? `Logged ${member.activityLog.length} activit${member.activityLog.length === 1 ? 'y' : 'ies'} total (${typeSummary}).`
      : `No activity has been logged for this member yet.`,
    last
      ? `Most recent: ${last.type} on ${new Date(last.date).toLocaleDateString()} - "${last.note}"`
      : ``,
    `Current status: ${status} (${reason}).`,
  ].filter(Boolean);

  const summary = summaryLines.join(' ');

  let draft: string;
  if (status === 'Newly joined') {
    draft =
      `Hi ${firstName}, welcome to Friends of Finance! Glad to see you join ${spaces}. ` +
      (last ? `Thanks for jumping in with "${last.note}" - ` : '') +
      `let me know if you'd like a hand finding the best next event or thread to check out.`;
  } else if (status === 'Highly active' || status === 'Active') {
    draft =
      `Hi ${firstName}, really appreciate how active you've been in ${spaces}. ` +
      (last ? `Your recent ${last.type} ("${last.note}") stood out. ` : '') +
      `Would you be open to going a bit deeper - happy to point you to a relevant event or discussion.`;
  } else if (status === 'At risk') {
    draft =
      `Hi ${firstName}, it's been a little quiet since your ${last?.type ?? 'last activity'}` +
      (last ? ` ("${last.note}")` : '') +
      ` about ${daysAgo(last?.date ?? member.joinDate)} days ago. Wanted to check in and see if there's anything from ${spaces} that would be useful to revisit.`;
  } else {
    draft = last
      ? `Hi ${firstName}, it's been a while since we've seen you around ${spaces} - your last activity was a ${last.type} ("${last.note}"). We'd love to have you back whenever you're ready; happy to point you to what's new.`
      : `Hi ${firstName}, welcome (again)! We noticed you haven't had a chance to jump into ${spaces} yet. Happy to suggest an easy first event or thread if that's helpful.`;
  }

  return { summary, draft };
}
