import { useState } from 'react';
import { Modal } from './Modal';
import { COMMUNITY_MANAGERS, COMMUNITY_SPACES } from '../types';
import { useStore } from '../state/store';

export function AddMemberModal({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const { addMember } = useStore();
  const [name, setName] = useState('');
  const [owner, setOwner] = useState<string>(COMMUNITY_MANAGERS[0]);
  const [spaces, setSpaces] = useState<string[]>([]);
  const [nextAction, setNextAction] = useState('');
  const [nextActionDueDate, setNextActionDueDate] = useState('');

  function toggleSpace(s: string) {
    setSpaces((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  function submit() {
    if (!name.trim()) return;
    const id = addMember({
      name: name.trim(),
      joinDate: new Date().toISOString(),
      communitySpaces: spaces,
      owner,
      nextAction: nextAction.trim(),
      nextActionDueDate: nextActionDueDate ? new Date(nextActionDueDate).toISOString() : null,
      commercialSignal: { flagged: false, note: '', updatedAt: null },
    });
    onCreated(id);
  }

  return (
    <Modal title="Add new member" onClose={onClose}>
      <div className="space-y-3 text-sm">
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-2 py-1.5 dark:border-neutral-700 dark:bg-neutral-900"
            placeholder="Full name"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Owner (community manager)</label>
          <select
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-2 py-1.5 dark:border-neutral-700 dark:bg-neutral-900"
          >
            {COMMUNITY_MANAGERS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Community spaces</label>
          <div className="flex flex-wrap gap-2">
            {COMMUNITY_SPACES.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => toggleSpace(s)}
                className={`rounded-full border px-2.5 py-1 text-xs ${
                  spaces.includes(s)
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300'
                    : 'border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Next action</label>
          <input
            value={nextAction}
            onChange={(e) => setNextAction(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-2 py-1.5 dark:border-neutral-700 dark:bg-neutral-900"
            placeholder="e.g. Send welcome DM"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Next action due date</label>
          <input
            type="date"
            value={nextActionDueDate}
            onChange={(e) => setNextActionDueDate(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-2 py-1.5 dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="rounded-md px-3 py-1.5 text-sm text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800">
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={!name.trim()}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Add member
          </button>
        </div>
      </div>
    </Modal>
  );
}
