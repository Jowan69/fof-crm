function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5">
      <h2 className="mb-2 text-base font-semibold text-neutral-900">{title}</h2>
      <div className="space-y-2 text-sm leading-relaxed text-neutral-700">{children}</div>
    </section>
  );
}

export function Help() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900">Help &amp; About</h1>
        <p className="mt-0.5 text-sm text-neutral-500">Context, rules, safeguards, and a 5-minute test script.</p>
      </div>

      <Section title="0. Friends of Finance — community context (stated assumption)">
        <p>
          <strong>Friends of Finance (FoF)</strong> is a personal-finance community. This app invents a realistic
          context for it since none was supplied, and builds the CRM against that assumption:
        </p>
        <p className="font-medium text-neutral-900">Community spaces (6):</p>
        <ul className="list-inside list-disc space-y-0.5">
          <li><strong>Budgeting Circle</strong> — weekly discussion on budgeting methods, sinking funds, debt payoff.</li>
          <li><strong>Investing 101 Webinars</strong> — live/recorded webinars on index investing, retirement accounts.</li>
          <li><strong>FIRE Discussion Forum</strong> — Financial Independence / Retire Early planning and progress threads.</li>
          <li><strong>Real Estate Meetup</strong> — rental property, house-hacking, and mortgage discussion.</li>
          <li><strong>Career &amp; Income Growth Group</strong> — salary negotiation, career switching, side income.</li>
          <li><strong>Monthly Advisor AMA</strong> — live Q&amp;A with a financial advisor.</li>
        </ul>
        <p className="font-medium text-neutral-900">Typical member behaviors logged as activity:</p>
        <p>Attending an event/webinar, posting or replying in a forum, DMing a peer, completing a course, and mentioning a referral to a friend/coworker.</p>
        <p className="font-medium text-neutral-900">Community managers (owners, 3 fictional):</p>
        <p>Dana Whitfield, Marcus Reyes, Priya Anand — each owns a subset of the 21 seeded members.</p>
      </Section>

      <Section title="1. Stack &amp; deployment">
        <ul className="list-inside list-disc space-y-0.5">
          <li>React + Vite + TypeScript + Tailwind CSS v4, built as a static single-page app.</li>
          <li>No database, no login/auth wall, no API keys required to view or use the core app.</li>
          <li>All 21 fictional members ship bundled in the app as a static TypeScript seed file (<code>src/data/seed.ts</code>).</li>
          <li>Deployed as a static site to <strong>GitHub Pages</strong> via a GitHub Actions workflow that runs <code>vite build</code> and publishes the <code>dist/</code> output — no server, no manual hosting step.</li>
          <li>
            <strong>One small exception:</strong> the optional live AI mode calls a tiny <strong>Netlify
            Function</strong> (code in <code>/netlify-api</code>) that proxies requests to the Grok (xAI) API and
            holds the API key server-side. Nothing about viewing or using the core CRM depends on it — the app is
            fully usable with it never deployed, since Simulated mode is the default.
          </li>
          <li>
            <strong>Session-only state:</strong> adding members, logging activity, and editing owner/next
            action/commercial signal all update in-memory React state. Nothing is persisted — reloading the page
            resets everything back to the seed data. This is by design (no database, per the brief).
          </li>
          <li>
            <strong>Editing a member</strong> covers two distinct things: the "Edit member" button on Member Detail
            changes identity fields (name, community spaces); the inline editors further down change owner and
            next-action/due-date. Both call the same in-memory update, they're just split for clarity.
          </li>
          <li><strong>Light theme only</strong> — no dark mode, to keep the visual surface area smaller.</li>
        </ul>
      </Section>

      <Section title="2. Activity-state classification rules (exact thresholds)">
        <p>Status is <em>computed</em> from a member's <code>joinDate</code> and <code>activityLog</code> every time the app renders — it is never stored. All "days ago" math uses <code>new Date()</code> at render time, and every seed date is stored as a relative offset from now, so classifications stay correct no matter when this link is opened.</p>
        <ol className="list-inside list-decimal space-y-1.5">
          <li><strong>Newly joined</strong> — joined within the last 21 days. Takes priority over every other rule below, regardless of activity count.</li>
          <li><strong>Highly active</strong> — not newly joined, AND 3+ activity log entries in the last 30 days.</li>
          <li><strong>Active</strong> — not newly joined, AND (1–2 entries in the last 30 days) OR (3+ entries in the last 60 days with at least 1 of those in the last 30). In practice this simplifies to: 1 or 2 entries in the last 30 days (3+ in the last 30 is already "Highly active").</li>
          <li><strong>At risk</strong> — not newly joined, 0 entries in the last 30 days, and the most recent activity was 31–60 days ago.</li>
          <li><strong>Dormant</strong> — most recent activity was more than 60 days ago, or the member has never logged any activity and joined more than 60 days ago.</li>
        </ol>
        <p className="text-xs text-neutral-400">
          Edge case not explicitly specified in the brief: a member with zero activity who joined between 22 and 60
          days ago. This build treats that case as Dormant too (there is nothing else it could be, since it isn't
          newly joined, active, or "previously active" for At risk to apply) — flagged here for transparency.
        </p>
        <p>Every member's card and row shows a one-line "why", e.g. "Highly active — 4 activities in last 30 days".</p>
      </Section>

      <Section title="3. The AI action — what's simulated vs. working">
        <p>
          <strong>"Summarize activity &amp; draft an activation message."</strong> Find it two ways: the{' '}
          <strong>AI Assistant</strong> tab (pick any member from a dropdown and run it directly — the fastest way
          to find it), or scroll down on any individual member's <strong>Member Detail</strong> page, where it sits
          right below the commercial-signal section.
        </p>
        <ul className="list-inside list-disc space-y-1">
          <li>
            <strong>Default (on by default): "Simulated AI — rule-based template, not a live model call."</strong> A
            deterministic function (<code>src/lib/aiTemplate.ts</code>) reads only the member's real name, community
            spaces, activity log, and computed status, and fills a template. No network call, no randomness — the
            same member always produces the same output.
          </li>
          <li>
            <strong>Optional toggle: "Use live Grok API" — off by default.</strong> When switched on, the label
            changes to <strong>"Working — calls the Grok API"</strong> and the app calls a small backend proxy
            (a Netlify Function, code in <code>/netlify-api</code>) instead of xAI directly. The Function holds the
            site owner's xAI key as an encrypted server-side environment variable — visitors never see it and
            never need their own key. The frontend sends only this member's name, spaces, computed status, and
            activity log; the Function rebuilds the exact same prompt template server-side and calls xAI itself.
          </li>
          <li>Why both exist: the simulated version proves the CRM works end-to-end with zero setup or cost; the live toggle shows a real model call, fully opt-in, without exposing any credential to the browser.</li>
          <li className="text-xs text-neutral-400">
            Note: an earlier draft of this brief called for "live Claude API (bring your own key)". This build
            calls <strong>Grok (xAI)</strong> from a backend proxy instead, since that's the API key actually
            available for this deployment — the mechanics (structured-data-only prompt, server-held key, rate
            limits, draft-only output) are the same regardless of which model vendor sits behind the endpoint.
          </li>
        </ul>
      </Section>

      <Section title="4. Safeguards (enforced in code)">
        <ul className="list-inside list-disc space-y-1">
          <li><strong>No auto-send.</strong> The AI action only ever produces a draft displayed on screen. There is no send/submit button wired to any messaging system — a human must copy it out manually.</li>
          <li><strong>No invented facts.</strong> Both the template generator and the Function's server-side prompt are built strictly from the member's stored fields (name, spaces, activity log, computed status). The prompt explicitly instructs the model not to invent names, numbers, or personal details.</li>
          <li><strong>Commercial signal is fully separate.</strong> <code>commercialSignal</code> is a distinct field, shown in its own clearly labeled "requires human review" section on Member Detail. It is set and edited only through that section's own form — no other code path in the app (including <code>computeStatus</code> and the AI action) reads or writes it. The Function never receives this field at all.</li>
          <li><strong>Status rules never see commercial data.</strong> <code>computeStatus()</code> takes only <code>joinDate</code> and <code>activityLog</code> as relevant inputs — it has no access to <code>commercialSignal</code> at all, so buying-intent language can never leak into activity scoring.</li>
          <li><strong>The API key never reaches the browser.</strong> It's stored as an encrypted Netlify environment variable and used only inside the Function's server-side call to xAI — it isn't in this repo, the deployed JS bundle, or any browser-visible response.</li>
          <li><strong>Rate-limited by design.</strong> The Function caps requests at 5/minute per visitor IP and 200/day site-wide, so no single visitor (or traffic spike) can run up an unbounded bill on the owner's xAI account. Both limits live in <code>netlify-api/netlify/functions/ai-draft.mts</code>.</li>
          <li><strong>Locked to this site's origin.</strong> The Function only accepts requests whose <code>Origin</code> header matches the deployed site (or local dev), and only accepts structured member fields — not arbitrary freeform prompts — so it can't be repurposed as an open Grok-calling endpoint.</li>
        </ul>
      </Section>

      <Section title="5. Test script (under 5 minutes)">
        <ol className="list-inside list-decimal space-y-1.5">
          <li>Open <strong>Overview</strong>. Note the status-count KPI tiles and the status-distribution chart (should sum to 21 members across 5 statuses, each with at least 3).</li>
          <li>Open <strong>At Risk / Dormant</strong>, click into a Dormant member with no activity (e.g. Paul Bobby). Click <strong>+ Log activity</strong> and log an entry dated today. Return to their profile — status should recompute immediately to Active or Highly active, with an updated "why" line.</li>
          <li>Open <strong>New Members</strong> and <strong>Highly Active</strong> and confirm each only lists members matching that exact rule from section 2.</li>
          <li>Open <strong>Follow-ups</strong>. Confirm members with a due date today or in the past are listed, sorted by due date, and try sorting by Owner.</li>
          <li>Open the <strong>AI Assistant</strong> tab, pick any member, and run the AI action (default simulated mode). Confirm the summary and draft message only reference that member's real name, spaces, and logged activity — nothing else. Optionally check "Use live Grok API" to confirm the same holds for a real model response, with no key prompt shown to you.</li>
          <li>Open that member's full profile (link at the top of the AI Assistant panel), open the <strong>Commercial signal</strong> section, toggle "Flag as commercial signal" on and off, save, and confirm the member's computed <strong>status never changes</strong> as a result.</li>
        </ol>
      </Section>
    </div>
  );
}
