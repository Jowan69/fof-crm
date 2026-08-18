import type { Config, Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';

interface ActivityEntry {
  date: string;
  type: string;
  note: string;
}

interface DraftRequestBody {
  name?: string;
  communitySpaces?: string[];
  status?: string;
  reason?: string;
  activityLog?: ActivityEntry[];
}

// Only the app's own origins may call this proxy. Add a localhost entry here
// while developing locally against `netlify dev` / `vite preview`.
const ALLOWED_ORIGINS = new Set([
  'https://jowan69.github.io',
  'http://localhost:4173',
  'http://localhost:5173',
  'http://localhost:8888',
]);

// Per-visitor: keeps one person from hammering the endpoint.
const PER_IP_LIMIT_PER_MINUTE = 5;
// Site-wide: hard ceiling on how much this demo can spend on Grok per day,
// regardless of how many distinct visitors show up.
const GLOBAL_LIMIT_PER_DAY = 200;

const MAX_TOKENS = 400;
const DEFAULT_MODEL = 'grok-4.6';

function corsHeaders(origin: string | null): Record<string, string> {
  const allow = origin && ALLOWED_ORIGINS.has(origin) ? origin : '';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function json(body: unknown, status: number, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

function buildPrompt(body: DraftRequestBody): { prompt: string; name: string } {
  const name = String(body.name ?? '').slice(0, 200).trim();
  const communitySpaces = Array.isArray(body.communitySpaces)
    ? body.communitySpaces.slice(0, 10).map((s) => String(s).slice(0, 80))
    : [];
  const status = String(body.status ?? '').slice(0, 60);
  const reason = String(body.reason ?? '').slice(0, 300);
  const activityLog = Array.isArray(body.activityLog) ? body.activityLog.slice(0, 30) : [];

  const activityLines =
    activityLog
      .slice()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .map((a) => {
        const d = new Date(a.date);
        const dateStr = Number.isNaN(d.getTime()) ? 'unknown date' : d.toLocaleDateString();
        return `- ${dateStr} | ${String(a.type).slice(0, 40)} | ${String(a.note).slice(0, 300)}`;
      })
      .join('\n') || '(no activity logged)';

  const prompt = [
    'You are drafting internal CRM notes for a personal-finance community called Friends of Finance (FoF).',
    'Use ONLY the facts given below about this one member. Do not invent names, numbers, relationships, or personal details that are not explicitly listed. Do not mention or infer anything about billing, purchases, or commercial intent - that is handled separately by a human.',
    '',
    `Member name: ${name}`,
    `Community spaces: ${communitySpaces.join(', ') || 'none listed'}`,
    `Computed status: ${status} (${reason})`,
    `Activity log (newest first):\n${activityLines}`,
    '',
    'Produce two short sections:',
    "1) Summary: 1-3 factual sentences describing this member's engagement, based only on the data above.",
    '2) Draft outreach message: a short, friendly draft message a community manager could send, referencing only real details above. This is a DRAFT ONLY - do not claim it has been sent.',
  ].join('\n');

  return { prompt, name };
}

export default async (req: Request, context: Context): Promise<Response> => {
  const origin = req.headers.get('Origin');
  const cors = corsHeaders(origin);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: cors });
  }
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405, cors);
  }

  // Defense in depth: CORS headers only stop *browsers* from reading the
  // response, they don't stop a server-to-server request from hitting this
  // endpoint at all. Reject unrecognized origins outright too.
  if (!origin || !ALLOWED_ORIGINS.has(origin)) {
    return json({ error: 'Origin not allowed' }, 403, cors);
  }

  const ip = context.ip || req.headers.get('x-nf-client-connection-ip') || 'unknown';
  const minuteBucket = Math.floor(Date.now() / 60_000);
  const dayBucket = new Date().toISOString().slice(0, 10);

  const store = getStore('rate-limits');
  const ipKey = `ip:${ip}:${minuteBucket}`;
  const globalKey = `global:${dayBucket}`;

  const [ipCountStr, globalCountStr] = await Promise.all([store.get(ipKey), store.get(globalKey)]);
  const ipCount = ipCountStr ? parseInt(ipCountStr, 10) : 0;
  const globalCount = globalCountStr ? parseInt(globalCountStr, 10) : 0;

  if (ipCount >= PER_IP_LIMIT_PER_MINUTE) {
    return json({ error: 'Rate limit exceeded. Try again in a minute.' }, 429, cors);
  }
  if (globalCount >= GLOBAL_LIMIT_PER_DAY) {
    return json({ error: 'This demo has hit its daily AI request limit. Try again tomorrow.' }, 429, cors);
  }

  let body: DraftRequestBody;
  try {
    body = (await req.json()) as DraftRequestBody;
  } catch {
    return json({ error: 'Invalid JSON body' }, 400, cors);
  }

  const { prompt, name } = buildPrompt(body);
  if (!name) {
    return json({ error: '"name" is required' }, 400, cors);
  }

  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) {
    return json({ error: 'Server is not configured with XAI_API_KEY' }, 500, cors);
  }

  let grokRes: Response;
  try {
    grokRes = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.GROK_MODEL || DEFAULT_MODEL,
        max_tokens: MAX_TOKENS,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
  } catch {
    return json({ error: 'Failed to reach the Grok API' }, 502, cors);
  }

  // Count the request against both limits only once we've actually spent a
  // Grok call on it.
  await Promise.all([
    store.set(ipKey, String(ipCount + 1)),
    store.set(globalKey, String(globalCount + 1)),
  ]);

  if (!grokRes.ok) {
    const detail = await grokRes.text();
    return json({ error: `Grok API error ${grokRes.status}`, detail: detail.slice(0, 500) }, 502, cors);
  }

  const data = (await grokRes.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content ?? '(empty response)';

  return json({ text }, 200, cors);
};

export const config: Config = {
  path: '/api/ai-draft',
};
