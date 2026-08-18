import { useMemo, useState } from 'react';
import type { Member } from '../types';
import { computeStatus } from '../lib/status';
import { StatusBadge } from './StatusBadge';

function fmtDate(d: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function dueTone(dueDate: string | null): 'overdue' | 'today' | 'future' | 'none' {
  if (!dueDate) return 'none';
  const due = new Date(dueDate);
  const now = new Date();
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate()).getTime();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (dueDay < today) return 'overdue';
  if (dueDay === today) return 'today';
  return 'future';
}

type SortKey = 'name' | 'dueDate' | 'owner' | 'status';

export function MemberTable({
  members,
  onSelect,
  defaultSort = 'name',
  showReason = true,
}: {
  members: Member[];
  onSelect: (id: string) => void;
  defaultSort?: SortKey;
  showReason?: boolean;
}) {
  const [sortKey, setSortKey] = useState<SortKey>(defaultSort);
  const [sortDir, setSortDir] = useState<1 | -1>(1);

  const rows = useMemo(() => {
    const withStatus = members.map((m) => ({ member: m, status: computeStatus(m) }));
    const sorted = [...withStatus].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'name') cmp = a.member.name.localeCompare(b.member.name);
      else if (sortKey === 'owner') cmp = a.member.owner.localeCompare(b.member.owner);
      else if (sortKey === 'status') cmp = a.status.status.localeCompare(b.status.status);
      else if (sortKey === 'dueDate') {
        const av = a.member.nextActionDueDate ? new Date(a.member.nextActionDueDate).getTime() : Infinity;
        const bv = b.member.nextActionDueDate ? new Date(b.member.nextActionDueDate).getTime() : Infinity;
        cmp = av - bv;
      }
      return cmp * sortDir;
    });
    return sorted;
  }, [members, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 1 ? -1 : 1));
    else {
      setSortKey(key);
      setSortDir(1);
    }
  }

  const Th = ({ k, label }: { k: SortKey; label: string }) => (
    <th
      onClick={() => toggleSort(k)}
      className="cursor-pointer select-none px-3 py-2 text-left font-medium text-neutral-500 hover:text-neutral-800"
    >
      {label} {sortKey === k ? (sortDir === 1 ? '↑' : '↓') : ''}
    </th>
  );

  if (members.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-400">
        No members match.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="bg-neutral-50">
          <tr>
            <Th k="name" label="Name" />
            <Th k="status" label="Status" />
            <th className="px-3 py-2 text-left font-medium text-neutral-500">Spaces</th>
            <Th k="owner" label="Owner" />
            <th className="px-3 py-2 text-left font-medium text-neutral-500">Next action</th>
            <Th k="dueDate" label="Due" />
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {rows.map(({ member, status }) => {
            const tone = dueTone(member.nextActionDueDate);
            return (
              <tr
                key={member.id}
                onClick={() => onSelect(member.id)}
                className="cursor-pointer bg-white hover:bg-neutral-50"
              >
                <td className="px-3 py-2.5 font-medium text-neutral-900">
                  {member.name}
                  {member.commercialSignal.flagged && (
                    <span
                      title="Commercial signal flagged (human-reviewed)"
                      className="ml-1.5 inline-block rounded bg-fuchsia-100 px-1.5 py-0.5 text-[10px] font-semibold text-fuchsia-700"
                    >
                      $
                    </span>
                  )}
                  {showReason && (
                    <div className="text-xs font-normal text-neutral-400">{status.reason}</div>
                  )}
                </td>
                <td className="px-3 py-2.5">
                  <StatusBadge status={status.status} />
                </td>
                <td className="max-w-[220px] px-3 py-2.5 text-neutral-600">
                  {member.communitySpaces.join(', ')}
                </td>
                <td className="px-3 py-2.5 text-neutral-600">{member.owner}</td>
                <td className="max-w-[260px] px-3 py-2.5 text-neutral-600">
                  {member.nextAction || '—'}
                </td>
                <td className="px-3 py-2.5">
                  <span
                    className={
                      tone === 'overdue'
                        ? 'font-semibold text-rose-600'
                        : tone === 'today'
                          ? 'font-semibold text-amber-600'
                          : 'text-neutral-500'
                    }
                  >
                    {fmtDate(member.nextActionDueDate)}
                    {tone === 'overdue' && ' (overdue)'}
                    {tone === 'today' && ' (today)'}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export { dueTone, fmtDate };
