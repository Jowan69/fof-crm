import { useState } from 'react';
import type { Member } from '../types';
import { computeStatus } from '../lib/status';
import { generateSummaryAndDraft } from '../lib/aiTemplate';

function buildPrompt(member: Member): string {
  const { status, reason } = computeStatus(member);
  const activity = member.activityLog
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .map((a) => `- ${new Date(a.date).toLocaleDateString()} | ${a.type} | ${a.note}`)
    .join('\n') || '(no activity logged)';

  return [
    'You are drafting internal CRM notes for a personal-finance community called Friends of Finance (FoF).',
    'Use ONLY the facts given below about this one member. Do not invent names, numbers, relationships, or personal details that are not explicitly listed. Do not mention or infer anything about billing, purchases, or commercial intent - that is handled separately by a human.',
    '',
    `Member name: ${member.name}`,
    `Community spaces: ${member.communitySpaces.join(', ') || 'none listed'}`,
    `Computed status: ${status} (${reason})`,
    `Activity log (newest first):\n${activity}`,
    '',
    'Produce two short sections:',
    '1) Summary: 1-3 factual sentences describing this member\'s engagement, based only on the data above.',
    '2) Draft outreach message: a short, friendly draft message a community manager could send, referencing only real details above. This is a DRAFT ONLY - do not claim it has been sent.',
  ].join('\n');
}

export function AiAction({ member }: { member: Member }) {
  const [useLive, setUseLive] = useState(false);
  const [apiKey, setApiKey] = useState('');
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
    if (!apiKey.trim()) {
      setError('Paste an Anthropic API key first, or turn off "Use live Claude API".');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey.trim(),
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-5',
          max_tokens: 400,
          messages: [{ role: 'user', content: buildPrompt(member) }],
        }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`API error ${res.status}: ${t.slice(0, 300)}`);
      }
      const data = await res.json();
      const text = data?.content?.map((c: { text?: string }) => c.text ?? '').join('\n') ?? '(empty response)';
      setLiveText(text);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Live API call failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900 dark:bg-indigo-950/20">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          AI action: Summarize activity &amp; draft an activation message
        </h3>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            useLive
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'bg-neutral-200 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'
          }`}
        >
          {useLive ? 'Working — calls the Claude API' : 'Simulated AI — rule-based template, not a live model call'}
        </span>
      </div>

      <label className="mt-3 flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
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
        Use live Claude API (bring your own key) — off by default
      </label>

      {useLive && (
        <div className="mt-2 space-y-1">
          <input
            type="password"
            placeholder="sk-ant-... (kept only in this browser tab's memory, never persisted or sent anywhere but api.anthropic.com)"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="w-full rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-xs dark:border-neutral-700 dark:bg-neutral-900"
          />
          <p className="text-[11px] text-neutral-400">
            Your key is used only for a direct browser call to api.anthropic.com and is never saved or sent to any
            other server.
          </p>
        </div>
      )}

      <button
        onClick={useLive ? runLive : runTemplate}
        disabled={loading}
        className="mt-3 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? 'Calling Claude API…' : 'Generate'}
      </button>

      {error && <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{error}</p>}

      {result && (
        <div className="mt-3 space-y-3 text-sm">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Summary</div>
            <p className="mt-1 text-neutral-800 dark:text-neutral-200">{result.summary}</p>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Draft outreach message (not sent — copy manually)
            </div>
            <p className="mt-1 whitespace-pre-wrap rounded-md bg-white p-2 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
              {result.draft}
            </p>
          </div>
        </div>
      )}

      {liveText && (
        <div className="mt-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Claude API response (draft only — not sent)
          </div>
          <p className="mt-1 whitespace-pre-wrap rounded-md bg-white p-2 text-sm text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
            {liveText}
          </p>
        </div>
      )}
    </div>
  );
}
