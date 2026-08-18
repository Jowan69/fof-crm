import { useState } from 'react';
import type { Member } from '../types';
import { generateSummaryAndDraft } from '../lib/aiTemplate';
import { callAiProxy, isAiProxyConfigured } from '../lib/aiProxy';

export function AiAction({ member }: { member: Member }) {
  const [useLive, setUseLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ summary: string; draft: string } | null>(null);
  const [liveText, setLiveText] = useState<string | null>(null);

  function runTemplate() {
    setError(null);
    setLiveText(null);
    setResult(generateSummaryAndDraft(member));
  }

  async function runLive() {
    setLoading(true);
    setError(null);
    setResult(null);
    setLiveText(null);
    try {
      const text = await callAiProxy(member);
      setLiveText(text);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Live API call failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-neutral-900">
          AI action: Summarize activity &amp; draft an activation message
        </h3>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            useLive ? 'bg-emerald-100 text-emerald-700' : 'bg-neutral-200 text-neutral-600'
          }`}
        >
          {useLive ? 'Working — calls the Claude API' : 'Simulated AI — rule-based template, not a live model call'}
        </span>
      </div>

      <label className="mt-3 flex items-center gap-2 text-xs text-neutral-600">
        <input
          type="checkbox"
          checked={useLive}
          onChange={(e) => {
            setUseLive(e.target.checked);
            setResult(null);
            setLiveText(null);
            setError(null);
          }}
        />
        Use live Claude API — off by default
      </label>

      {useLive && (
        <p className="mt-1.5 text-[11px] text-neutral-400">
          Calls a rate-limited backend (a Cloudflare Worker) that holds the API key server-side — you don't need
          your own key. It only ever receives this member's name, spaces, status, and activity log; see Help for
          the rate limits and safeguards in place.
          {!isAiProxyConfigured() && (
            <span className="block text-amber-600">The backend isn't deployed yet — see worker/README.md.</span>
          )}
        </p>
      )}

      <button
        onClick={useLive ? runLive : runTemplate}
        disabled={loading}
        className="mt-3 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? 'Calling Claude API…' : 'Generate'}
      </button>

      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}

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

      {liveText && (
        <div className="mt-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Claude API response (draft only — not sent)
          </div>
          <p className="mt-1 whitespace-pre-wrap rounded-md bg-white p-2 text-sm text-neutral-800">{liveText}</p>
        </div>
      )}
    </div>
  );
}
