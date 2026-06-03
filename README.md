# NonProfit Fast Track

AI-native 501(c)(3) application builder. A guided wizard turns plain-language
answers into IRS-compliant Form 1023 / 1023-EZ content: mission statement,
Part IV narrative of activities, Articles of Incorporation clauses, a 3-year
projected budget, starter bylaws + conflict-of-interest policy, and a
personalized submission checklist.

The AI generation runs through a serverless function so your Anthropic API key
**never touches the browser** — anyone can use the app without a Claude account.

---

## Stack

- **Frontend:** Vite + React (`src/App.jsx`)
- **Backend:** one serverless function (`api/generate.js`) that proxies to the
  Anthropic Messages API
- **Hosting:** Vercel (zero-config — it auto-detects Vite and the `/api` function)

---

## 1. Run it locally

You need Node 18+ and the Vercel CLI (so the `/api` function runs alongside Vite).

```bash
npm install
npm install -g vercel        # if you don't have it

cp .env.example .env.local   # then paste your real key into .env.local
vercel dev                   # serves the app + the /api/generate function
```

Open the URL it prints (usually http://localhost:3000).

> Plain `npm run dev` runs the frontend only — the `/api/generate` call will 404
> because Vite doesn't run serverless functions. Use `vercel dev` for the full app.

Get an API key at https://console.anthropic.com/settings/keys

---

## 2. Deploy to Vercel

1. Push this folder to a new GitHub repo.
2. Go to https://vercel.com → **Add New… → Project** → import the repo.
3. Vercel auto-detects the framework (Vite). Leave the build settings as-is.
4. Under **Environment Variables**, add:
   - `ANTHROPIC_API_KEY` = your key
   - *(optional)* `ANTHROPIC_MODEL` = `claude-sonnet-4-6`
5. Click **Deploy**. You'll get a public `*.vercel.app` URL anyone can test — no
   Claude login required.

Or from the CLI in this folder:

```bash
vercel            # first deploy (follow prompts)
vercel --prod     # promote to production
```

Remember to add the env vars in the Vercel dashboard either way.

---

## Configuration

| Variable            | Required | Default               | Notes                                  |
| ------------------- | -------- | --------------------- | -------------------------------------- |
| `ANTHROPIC_API_KEY` | yes      | —                     | From the Anthropic Console.            |
| `ANTHROPIC_MODEL`   | no       | `claude-sonnet-4-6`   | Any current Anthropic model ID.        |

The frontend posts `{ prompt, max_tokens }` to `/api/generate`; the function
returns `{ text }`. All the IRS-content prompt logic lives in `src/App.jsx`
(`callClaude`, `callFinancials`, `callGovernance`).

---

## Cost & rate limiting (before a public launch)

This is a working prototype. Because every visitor can trigger model calls on
your key, add basic protection before sharing the link widely:

- a per-IP or per-session rate limit on `api/generate.js`
- a simple gate (email capture, password, or your eventual checkout) in front of
  the generate step
- monitoring/alerts on your Anthropic spend

## Not legal advice

Generated documents are drafts for review, not legal or tax advice. Keep the
disclaimer in the app footer on any paid version.
