# RoutineIQ

A post-purchase routine companion concept for Man Matters customers, built for the Mosaic Wellness Fellowship Builder Challenge.

> Independent concept. Not an official product of, or affiliated with, Man Matters or Mosaic Wellness. Not medical advice.

## What it does
Purchase, onboarding, personal routine, daily usage, progress tracking, feedback, improved experience.

| Area | What works |
|---|---|
| Landing | Value proposition, journey diagram, sample preview, privacy/support/disclaimer links |
| Onboarding | 6 steps, validation, optional steps skippable, persists |
| Dashboard | Completion ring, streak, 7 day chart, morning/evening steps, pending tasks, pattern suggestions, in-app reminders |
| Routine builder | Add/edit/delete products, schedule by time of day and weekday, reminders, instructions typed from your own pack |
| Tracker | Done/skip with reason, 14 day history, consistency chart, skip-reason chart, rule-based suggestions |
| Progress journal | Category-specific ratings, notes, photos (resized, local only), timeline, side-by-side compare, charts |
| Ask RoutineIQ | Rule-based helper using your saved routine. No AI model. Safety rule redirects medical concerns |
| Feedback | Validated form, structured friction categories, saved list |
| CX Insights | Section A: hand-written illustrative numbers (labelled). Section B: computed live from your own logs |
| Why RoutineIQ? | Research context, hypotheses vs findings, pilot metrics, real vs simulated |

## Tech stack
React 19, TypeScript, Vite, Tailwind CSS v4, React Router (HashRouter), Recharts, lucide-react. State is a React context persisted to `localStorage` (key `routineiq.v1`). No backend, no API keys, no environment variables.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs dist/
SINGLE=1 npx vite build --outDir dist-single   # one self-contained index.html
```

## Deploy to Vercel
1. Push this folder to a GitHub repo.
2. In Vercel: New Project, import the repo. Framework preset: Vite. Build command `npm run build`, output directory `dist`.
3. No environment variables needed. Deploy. (HashRouter means no rewrite rules are needed.)

## Demo / test instructions
No account exists. On the landing page click **Explore with demo data**: it loads 4 demo products, 14 days of generated activity, 3 journal entries and 1 feedback item, all labelled as demo. Use **Clear demo data** in the banner to reset. To test from scratch click **Build my routine**.

## 2 minute demo script
1. Landing: read the headline, point at the journey diagram.
2. Build my routine: pick Haircare, add one product, choose "Not knowing whether products are working", finish.
3. Dashboard: mark one step Done (ring and streak update), Skip another with "Busy schedule".
4. Tracker: show the skip appearing in "Why steps get missed".
5. Journal: add an entry with a photo and a rating.
6. Ask RoutineIQ: "I missed my routine yesterday." Then type "my skin has a rash" to show the safety redirect.
7. Feedback: submit with a friction chip. CX Insights: show section B updating and section A labelled illustrative.
8. Why RoutineIQ?: show what is validated and what is still a hypothesis.

## Architecture
```
src/
  store.tsx          context + localStorage persistence
  lib/logic.ts       tasks, completion, streak, skip analysis, suggestions, demo seed
  lib/assistant.ts   rule-based answers (no model)
  pages/             Landing, Onboarding, Dashboard, Routine, Tracker, Journal, Ask, Feedback, Insights, Why
  components/        Layout, TaskList, ProductForm, SkipDialog, Journey, ui
```

## Limitations (simulated or not connected)
- No AI model. The assistant is keyword rules over your saved data.
- No server, accounts or sync. Data stays in one browser on one device.
- No Man Matters catalogue, orders or verified instructions. Instructions are what the user types.
- Reminders only work while the app is open in a tab. No push, SMS or WhatsApp.
- CX Insights section A uses invented numbers for layout only.
- Customer research is still early: the form screening had 4 eligible respondents; interview findings are pending, so the friction areas are hypotheses.
