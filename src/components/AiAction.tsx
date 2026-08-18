import { useState } from 'react';
import type { Member } from '../types';
import { generateSummaryAndDraft } from '../lib/aiTemplate';

export function AiAction({ member }: { member: Member }) {
  const [result, setResult] = useState<{ summary: string; draft: string } | null>(null);

  function run() {
    setResult(generateSummaryAndDraft(member));
  }

  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-neutral-900">
          AI action: Summarize activity &amp; draft an activation message
        </h3>
        <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[11px] font-semibold text-neutral-600">
          Simulated AI — rule-based template, not a live model call
        </span>
      </div>

      <button
        onClick={run}
        className="mt-3 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Generate
      </button>

      {result && (
        <div className="mt-3 space-y-3 text-sm">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Summary</div>
            <p className="mt-1 text-neutral-800">{result.summary}</p>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Draft outreach message (not sent — copy manually)
            </div>
            <p className="mt-1 whitespace-pre-wrap rounded-md bg-white p-2 text-neutral-800">{result.draft}</p>
          </div>
        </div>
      )}
    </div>
  );
}
