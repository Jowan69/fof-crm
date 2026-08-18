export interface Env {
  ANTHROPIC_API_KEY: string;
  RATE_LIMIT_KV: KVNamespace;
}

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
// while developing locally against `wrangler dev` / `vite preview`.
const ALLOWED_ORIGINS = new Set([
  'https://jowan69.github.io',
  'http://localhost:4173',
  'http://localhost:5173',
]);

// Per-visitor: keeps one person from hammering the endpoint.
const PER_IP_LIMIT_PER_MINUTE = 5;
// Site-wide: hard ceiling on how much this demo can spend on Claude per day,
// regardless of how many distinct visitors show up.
const GLOBAL_LIMIT_PER_DAY = 200;

const MAX_TOKENS = 400;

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

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin');
    const cors = corsHeaders(origin);

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: cors });
    }

    const url = new URL(request.url);
    if (url.pathname !== '/api/ai-draft') {
      return json({ error: 'Not found' }, 404, cors);
    }

    if (request.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405, cors);
    }

    // Defense in depth: CORS headers only stop *browsers* from reading the
    // response, they don't stop a server-to-server request from hitting this
    // endpoint at all. Reject unrecognized origins outright too.
    if (!origin || !ALLOWED_ORIGINS.has(origin)) {
      return json({ error: 'Origin not allowed' }, 403, cors);
    }

    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    const minuteBucket = Math.floor(Date.now() / 60_000);
    const dayBucket = new Date().toISOString().slice(0, 10);
    const ipKey = `rl:ip:${ip}:${minuteBucket}`;
    const globalKey = `rl:global:${dayBucket}`;

    const [ipCountStr, globalCountStr] = await Promise.all([
      env.RATE_LIMIT_KV.get(ipKey),
      env.RATE_LIMIT_KV.get(globalKey),
    ]);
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
      body = await request.json();
    } catch {
      return json({ error: 'Invalid JSON body' }, 400, cors);
    }

    const { prompt, name } = buildPrompt(body);
    if (!name) {
      return json({ error: '"name" is required' }, 400, cors);
    }

    let anthropicRes: Response;
    try {
      anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-5',
          max_tokens: MAX_TOKENS,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
    } catch {
      return json({ error: 'Failed to reach the Claude API' }, 502, cors);
    }

    // Count the request against both limits only once we've actually spent
    // an Anthropic call on it.
    await Promise.all([
      env.RATE_LIMIT_KV.put(ipKey, String(ipCount + 1), { expirationTtl: 60 }),
      env.RATE_LIMIT_KV.put(globalKey, String(globalCount + 1), { expirationTtl: 60 * 60 * 26 }),
    ]);

    if (!anthropicRes.ok) {
      const detail = await anthropicRes.text();
      return json({ error: `Claude API error ${anthropicRes.status}`, detail: detail.slice(0, 500) }, 502, cors);
    }

    const data = (await anthropicRes.json()) as { content?: { text?: string }[] };
    const text = (data.content ?? []).map((c) => c.text ?? '').join('\n');

    return json({ text }, 200, cors);
  },
};
