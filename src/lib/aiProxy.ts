import type { Member } from '../types';
import { computeStatus } from './status';

// Filled in once the Netlify Function in /netlify-api is deployed - see
// netlify-api/README.md. Until then, live mode fails with a clear message
// instead of a cryptic network error.
export const AI_PROXY_URL = 'REPLACE_WITH_NETLIFY_URL/api/ai-draft';

export function isAiProxyConfigured(): boolean {
  return !AI_PROXY_URL.startsWith('REPLACE_');
}

export async function callAiProxy(member: Member): Promise<string> {
  if (!isAiProxyConfigured()) {
    throw new Error('The live AI backend is not deployed yet. See netlify-api/README.md, or use Simulated mode.');
  }

  const { status, reason } = computeStatus(member);

  const res = await fetch(AI_PROXY_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      name: member.name,
      communitySpaces: member.communitySpaces,
      status,
      reason,
      activityLog: member.activityLog.map((a) => ({ date: a.date, type: a.type, note: a.note })),
    }),
  });

  const data = (await res.json().catch(() => null)) as { text?: string; error?: string; detail?: string } | null;

  if (!res.ok) {
    const msg = data?.error ? `${data.error}${data.detail ? ` - ${data.detail}` : ''}` : `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data?.text ?? '(empty response)';
}
