import { useState } from 'react';
import { Modal } from './Modal';
import { COMMUNITY_SPACES, type Member } from '../types';
import { useStore } from '../state/store';

export function EditMemberModal({ member, onClose }: { member: Member; onClose: () => void }) {
  const { updateMember } = useStore();
  const [name, setName] = useState(member.name);
  const [spaces, setSpaces] = useState<string[]>(member.communitySpaces);

  function toggleSpace(s: string) {
    setSpaces((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  function submit() {
    if (!name.trim()) return;
    updateMember(member.id, { name: name.trim(), communitySpaces: spaces });
    onClose();
  }

  return (
    <Modal title="Edit member" onClose={onClose}>
      <div className="space-y-3 text-sm">
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-2 py-1.5"
          />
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
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-neutral-300 text-neutral-600'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="rounded-md px-3 py-1.5 text-sm text-neutral-600 hover:bg-neutral-100">
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={!name.trim()}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Save changes
          </button>
        </div>
      </div>
    </Modal>
  );
}
