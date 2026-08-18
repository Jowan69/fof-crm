# FoF CRM — AI proxy (Cloudflare Worker)

This is a small serverless proxy that lets the deployed FoF CRM site call
Claude for real, without visitors needing their own Anthropic API key. It:

- Holds your Anthropic API key server-side (as an encrypted Cloudflare
  secret — never in this repo, never in the browser bundle).
- Rate-limits requests: 5 per minute per visitor IP, and a 200/day site-wide
  cap so a spike in traffic can't run up an unbounded bill.
- Only accepts requests from the deployed site's origin (CORS + an explicit
  origin check).
- Rebuilds the exact same "summarize + draft outreach" prompt the app's
  simulated mode uses, from structured member fields only — it will not
  relay arbitrary freeform prompts.

## One-time setup (run these yourself — needs your own Cloudflare account)

```bash
cd worker
npm install

# 1. Log in to Cloudflare (opens a browser tab)
npx wrangler login

# 2. Create the KV namespace used for rate-limit counters
npx wrangler kv namespace create RATE_LIMIT_KV
# Copy the "id" it prints out, then paste it into wrangler.toml,
# replacing REPLACE_WITH_KV_ID.

# 3. Store your Anthropic API key as an encrypted secret (you'll be
#    prompted to paste it — it is not stored in any file or in git)
npx wrangler secret put ANTHROPIC_API_KEY

# 4. Deploy
npx wrangler deploy
```

Step 4 prints a URL like `https://fof-crm-api.<your-subdomain>.workers.dev`.
Send that URL back so the frontend's `AI_PROXY_URL` (in
`src/lib/aiProxy.ts`) can be pointed at it and redeployed.

## Local development

`npx wrangler dev` runs the worker on `http://localhost:8787`. The allowed
CORS origins in `src/index.ts` already include the Vite dev/preview ports
(5173, 4173) so you can test against a local frontend build too.

## Adjusting the limits

Both caps live as constants at the top of `src/index.ts`:
`PER_IP_LIMIT_PER_MINUTE` and `GLOBAL_LIMIT_PER_DAY`. Change and redeploy
(`npx wrangler deploy`) any time.
