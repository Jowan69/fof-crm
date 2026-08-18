import { useMemo, useState } from 'react';
import { useStore } from '../state/store';
import { computeStatus } from '../lib/status';
import { COMMUNITY_MANAGERS, COMMUNITY_SPACES, type Status } from '../types';
import { STATUS_ORDER } from '../lib/status';
import { MemberTable } from '../components/MemberTable';
import { AddMemberModal } from '../components/AddMemberModal';

export function AllMembers({ navigate }: { navigate: (page: string, id?: string) => void }) {
  const { members } = useStore();
  const [q, setQ] = useState('');
  const [space, setSpace] = useState('');
  const [owner, setOwner] = useState('');
  const [status, setStatus] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return members.filter((m) => {
      if (space && !m.communitySpaces.includes(space)) return false;
      if (owner && m.owner !== owner) return false;
      if (status && computeStatus(m).status !== (status as Status)) return false;
      if (query) {
        const haystack = [
          m.name,
          m.owner,
          m.nextAction,
          ...m.communitySpaces,
          ...m.activityLog.map((a) => a.note),
          m.commercialSignal.note,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [members, q, space, owner, status]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">All Members</h1>
          <p className="mt-0.5 text-sm text-neutral-500">Search and filter by name, space, owner, status, or note text.</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + Add member
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, note, next action…"
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        />
        <select
          value={space}
          onChange={(e) => setSpace(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        >
          <option value="">All community spaces</option>
          {COMMUNITY_SPACES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={owner}
          onChange={(e) => setOwner(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        >
          <option value="">All owners</option>
          {COMMUNITY_MANAGERS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        >
          <option value="">All statuses</option>
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <p className="text-xs text-neutral-400">{filtered.length} of {members.length} members</p>

      <MemberTable members={filtered} onSelect={(id) => navigate('member', id)} />

      {showAdd && (
        <AddMemberModal
          onClose={() => setShowAdd(false)}
          onCreated={(id) => {
            setShowAdd(false);
            navigate('member', id);
          }}
        />
      )}
    </div>
  );
}
