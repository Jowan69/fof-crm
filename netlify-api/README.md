# FoF CRM — AI proxy (Netlify Function)

A small serverless proxy that lets the deployed FoF CRM site call Grok (xAI)
for real, without visitors needing their own API key. It:

- Holds your xAI API key server-side (as an encrypted Netlify environment
  variable — never in this repo, never in the browser bundle).
- Rate-limits requests: 5 per minute per visitor IP, and a 200/day site-wide
  cap, tracked in Netlify Blobs (a built-in key-value store, no extra
  account needed).
- Only accepts requests from the deployed CRM site's origin (CORS + an
  explicit origin check).
- Rebuilds the exact same "summarize + draft outreach" prompt the app's
  simulated mode uses, from structured member fields only — it will not
  relay arbitrary freeform prompts.

## One-time setup (run these yourself)

You don't need an existing Netlify account — signing up with your GitHub
login (which you're already using for this repo) takes about 30 seconds
and needs no credit card.

```bash
cd netlify-api
npm install

# 1. Log in (opens a browser tab — choose "Sign up/Log in with GitHub")
npx netlify login

# 2. Create a new site from this folder (choose "Create & configure a new site")
npx netlify init
#    - Team: pick your personal team
#    - Site name: anything, e.g. fof-crm-api
#    - Build command: leave blank
#    - Directory to deploy: public
#    - Functions directory: netlify/functions

# 3. Store your xAI API key as an encrypted environment variable
#    (paste your key when prompted; it is not written to any file or git)
npx netlify env:set XAI_API_KEY

# 4. Deploy to production
npx netlify deploy --prod
```

Step 4 prints a URL like `https://fof-crm-api-xxxx.netlify.app`. The
function itself will be reachable at
`https://fof-crm-api-xxxx.netlify.app/api/ai-draft`. Send that full URL
(including `/api/ai-draft`) back so the frontend's `AI_PROXY_URL` (in
`src/lib/aiProxy.ts`) can be pointed at it and redeployed.

## Local development

`npx netlify dev` runs the function on `http://localhost:8888`. The allowed
CORS origins in `netlify/functions/ai-draft.mts` already include the Vite
dev/preview ports (5173, 4173) and Netlify's own dev port (8888).

## Adjusting the limits or model

- Rate limits: `PER_IP_LIMIT_PER_MINUTE` and `GLOBAL_LIMIT_PER_DAY` at the
  top of `netlify/functions/ai-draft.mts`.
- Model: defaults to `grok-4.6` (xAI's general-purpose recommendation as of
  writing). Override anytime without a code change by setting an env var:
  `npx netlify env:set GROK_MODEL grok-4.6` (or whatever model id xAI
  currently recommends — check https://docs.x.ai if this seems stale).

After any change, redeploy with `npx netlify deploy --prod`.
