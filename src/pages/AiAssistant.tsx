import { useMemo, useState } from 'react';
import { useStore } from '../state/store';
import { computeStatus } from '../lib/status';
import { StatusBadge } from '../components/StatusBadge';
import { AiAction } from '../components/AiAction';

export function AiAssistant({ navigate }: { navigate: (page: string, id?: string) => void }) {
  const { members } = useStore();
  const sorted = useMemo(() => [...members].sort((a, b) => a.name.localeCompare(b.name)), [members]);
  const [selectedId, setSelectedId] = useState(sorted[0]?.id ?? '');
  const member = members.find((m) => m.id === selectedId);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900">AI Assistant</h1>
        <p className="mt-0.5 text-sm text-neutral-500">
          Pick a member, then generate a factual summary and a draft outreach message from their real activity
          record. See Help for what's simulated vs. live, and the safeguards in place.
        </p>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-4">
        <label className="mb-1 block text-xs font-medium text-neutral-500">Member</label>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="w-full max-w-sm rounded-md border border-neutral-300 px-2 py-1.5 text-sm"
        >
          {sorted.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>

        {member && (
          <div className="mt-3 flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <StatusBadge status={computeStatus(member).status} />
              <span className="text-neutral-500">{member.communitySpaces.join(', ') || 'No community spaces listed'}</span>
            </div>
            <button onClick={() => navigate('member', member.id)} className="text-xs font-medium text-indigo-600 hover:underline">
              Open full profile →
            </button>
          </div>
        )}
      </div>

      {member && <AiAction member={member} />}
    </div>
  );
}
