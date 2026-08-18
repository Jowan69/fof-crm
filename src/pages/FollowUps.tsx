import { useMemo } from 'react';
import { useStore } from '../state/store';
import { isDueOrOverdue, isOverdue } from '../lib/followups';
import { MemberTable } from '../components/MemberTable';

export function FollowUps({ navigate }: { navigate: (page: string, id?: string) => void }) {
  const { members } = useStore();

  const due = useMemo(() => members.filter((m) => isDueOrOverdue(m)), [members]);
  const overdueCount = useMemo(() => members.filter((m) => isOverdue(m)).length, [members]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Follow-ups</h1>
        <p className="mt-0.5 text-sm text-neutral-500">
          Next action due today or overdue. {due.length} total, {overdueCount} overdue. Click a column header to sort
          (default: soonest due date first).
        </p>
      </div>
      <MemberTable members={due} onSelect={(id) => navigate('member', id)} defaultSort="dueDate" showReason={false} />
    </div>
  );
}
