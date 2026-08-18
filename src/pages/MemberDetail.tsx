import { useState } from 'react';
import { useStore } from '../state/store';
import { computeStatus, daysAgo } from '../lib/status';
import { COMMUNITY_MANAGERS } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { AiAction } from '../components/AiAction';
import { LogActivityModal } from '../components/LogActivityModal';

export function MemberDetail({ id, navigate }: { id: string; navigate: (page: string, id?: string) => void }) {
  const { getMember, updateOwner, updateNextAction, updateCommercialSignal } = useStore();
  const member = getMember(id);
  const [showLog, setShowLog] = useState(false);

  const [editingAction, setEditingAction] = useState(false);
  const [actionDraft, setActionDraft] = useState('');
  const [dueDraft, setDueDraft] = useState('');

  const [csNote, setCsNote] = useState('');
  const [csFlag, setCsFlag] = useState(false);
  const [csEditing, setCsEditing] = useState(false);

  if (!member) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-400">
        Member not found.{' '}
        <button className="text-indigo-600 hover:underline" onClick={() => navigate('members')}>
          Back to all members
        </button>
      </div>
    );
  }

  const { status, reason } = computeStatus(member);
  const sortedActivity = [...member.activityLog].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  function startEditAction() {
    setActionDraft(member!.nextAction);
    setDueDraft(member!.nextActionDueDate ? member!.nextActionDueDate.slice(0, 10) : '');
    setEditingAction(true);
  }
  function saveAction() {
    updateNextAction(member!.id, actionDraft.trim(), dueDraft ? new Date(dueDraft).toISOString() : null);
    setEditingAction(false);
  }

  function startEditCs() {
    setCsNote(member!.commercialSignal.note);
    setCsFlag(member!.commercialSignal.flagged);
    setCsEditing(true);
  }
  function saveCs() {
    updateCommercialSignal(member!.id, { flagged: csFlag, note: csNote.trim(), updatedAt: new Date().toISOString() });
    setCsEditing(false);
  }

  return (
    <div className="space-y-5">
      <button onClick={() => navigate('members')} className="text-sm text-indigo-600 hover:underline">
        ← Back to all members
      </button>

      <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">{member.name}</h1>
            <p className="text-sm text-neutral-500">
              Joined {new Date(member.joinDate).toLocaleDateString()} ({daysAgo(member.joinDate)} days ago)
            </p>
          </div>
          <StatusBadge status={status} />
        </div>
        <p className="mt-2 text-sm text-neutral-500">
          <span className="font-medium text-neutral-700 dark:text-neutral-300">Why:</span> {reason}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {member.communitySpaces.map((s) => (
            <span key={s} className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
              {s}
            </span>
          ))}
          {member.communitySpaces.length === 0 && <span className="text-xs text-neutral-400">No community spaces listed.</span>}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-neutral-500">Owner (community manager)</label>
            <select
              value={member.owner}
              onChange={(e) => updateOwner(member.id, e.target.value)}
              className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            >
              {COMMUNITY_MANAGERS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-neutral-500">Next action &amp; due date</label>
            {editingAction ? (
              <div className="space-y-1.5">
                <input
                  value={actionDraft}
                  onChange={(e) => setActionDraft(e.target.value)}
                  className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
                />
                <div className="flex gap-1.5">
                  <input
                    type="date"
                    value={dueDraft}
                    onChange={(e) => setDueDraft(e.target.value)}
                    className="flex-1 rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
                  />
                  <button onClick={saveAction} className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700">
                    Save
                  </button>
                  <button onClick={() => setEditingAction(false)} className="rounded-md px-2.5 py-1 text-xs text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between rounded-md border border-neutral-200 px-2 py-1.5 text-sm dark:border-neutral-800">
                <span>
                  {member.nextAction || <span className="text-neutral-400">No next action set</span>}
                  {member.nextActionDueDate && (
                    <span className="ml-1 text-xs text-neutral-400">
                      (due {new Date(member.nextActionDueDate).toLocaleDateString()})
                    </span>
                  )}
                </span>
                <button onClick={startEditAction} className="text-xs font-medium text-indigo-600 hover:underline">
                  Edit
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Commercial signal - separate, human-only */}
      <div className="rounded-xl border-2 border-fuchsia-200 bg-fuchsia-50/40 p-5 dark:border-fuchsia-900 dark:bg-fuchsia-950/10">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-fuchsia-800 dark:text-fuchsia-300">Commercial signal — requires human review</h2>
          {!csEditing && (
            <button onClick={startEditCs} className="text-xs font-medium text-fuchsia-700 hover:underline dark:text-fuchsia-300">
              Edit
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-fuchsia-700/80 dark:text-fuchsia-300/70">
          Set and edited only by a human. Never touched by the AI action or by the automatic activity-status rules above.
        </p>

        {csEditing ? (
          <div className="mt-3 space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={csFlag} onChange={(e) => setCsFlag(e.target.checked)} />
              Flag as commercial signal
            </label>
            <textarea
              value={csNote}
              onChange={(e) => setCsNote(e.target.value)}
              rows={2}
              placeholder="e.g. Mentioned interest in premium coaching in a DM"
              className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            />
            <div className="flex gap-1.5">
              <button onClick={saveCs} className="rounded-md bg-fuchsia-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-fuchsia-800">
                Save
              </button>
              <button onClick={() => setCsEditing(false)} className="rounded-md px-2.5 py-1 text-xs text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-3 text-sm">
            {member.commercialSignal.flagged ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-100 px-2.5 py-1 text-xs font-medium text-fuchsia-700 dark:bg-fuchsia-950/50 dark:text-fuchsia-300">
                Flagged
              </span>
            ) : (
              <span className="text-xs text-neutral-400">Not flagged</span>
            )}
            {member.commercialSignal.note && (
              <p className="mt-1.5 text-neutral-700 dark:text-neutral-300">{member.commercialSignal.note}</p>
            )}
          </div>
        )}
      </div>

      <AiAction member={member} />

      <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
            Activity timeline ({sortedActivity.length}, newest first)
          </h2>
          <button
            onClick={() => setShowLog(true)}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            + Log activity
          </button>
        </div>
        {sortedActivity.length === 0 ? (
          <p className="text-sm text-neutral-400">No activity logged yet.</p>
        ) : (
          <ol className="space-y-3 border-l border-neutral-200 pl-4 dark:border-neutral-800">
            {sortedActivity.map((a) => (
              <li key={a.id} className="relative text-sm">
                <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-indigo-500" />
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">{a.type}</span>
                  <span className="text-xs text-neutral-400">
                    {new Date(a.date).toLocaleDateString()} · {daysAgo(a.date)} days ago
                  </span>
                </div>
                <p className="text-neutral-600 dark:text-neutral-400">{a.note}</p>
              </li>
            ))}
          </ol>
        )}
      </div>

      {showLog && <LogActivityModal memberId={member.id} onClose={() => setShowLog(false)} />}
    </div>
  );
}
