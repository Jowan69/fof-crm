import { useMemo } from 'react';
import { useStore } from '../state/store';
import { computeStatus } from '../lib/status';
import { MemberTable } from '../components/MemberTable';

export function HighlyActive({ navigate }: { navigate: (page: string, id?: string) => void }) {
  const { members } = useStore();
  const list = useMemo(() => members.filter((m) => computeStatus(m).status === 'Highly active'), [members]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Highly Active</h1>
        <p className="mt-0.5 text-sm text-neutral-500">
          Not newly joined, with 3+ activity log entries in the last 30 days. {list.length} member(s).
        </p>
      </div>
      <MemberTable members={list} onSelect={(id) => navigate('member', id)} />
    </div>
  );
}
