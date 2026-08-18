import { useState } from 'react';
import { Modal } from './Modal';
import { ACTIVITY_TYPES, type ActivityType } from '../types';
import { useStore } from '../state/store';

export function LogActivityModal({ memberId, onClose }: { memberId: string; onClose: () => void }) {
  const { addActivity } = useStore();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [type, setType] = useState<ActivityType>('forum post');
  const [note, setNote] = useState('');

  function submit() {
    if (!note.trim()) return;
    addActivity(memberId, { date: new Date(date).toISOString(), type, note: note.trim() });
    onClose();
  }

  return (
    <Modal title="Log a new activity" onClose={onClose}>
      <div className="space-y-3 text-sm">
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-2 py-1.5 dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ActivityType)}
            className="w-full rounded-md border border-neutral-300 px-2 py-1.5 dark:border-neutral-700 dark:bg-neutral-900"
          >
            {ACTIVITY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Note</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="w-full rounded-md border border-neutral-300 px-2 py-1.5 dark:border-neutral-700 dark:bg-neutral-900"
            placeholder="What happened?"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="rounded-md px-3 py-1.5 text-sm text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800">
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={!note.trim()}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Log activity
          </button>
        </div>
      </div>
    </Modal>
  );
}
