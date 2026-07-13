# Guardian AI — Default Prevention (`apps/default-predict`) — APP RULES

> Track 4 · IDBI Innovate 2026. Kicked off 2026-07-13. This file governs this app
> and is self-contained (the folder may be opened or transferred alone).
> Track brief: `../../docs/tracks/track-4-default-prediction-model.md`.

## What this is

**Guardian AI** is an Early Warning System that reframes default *prediction* as
default *prevention*, for **individual / retail borrowers** (personal, auto, home,
education, two-wheeler loans). From **day one** of the loan it continuously monitors each
borrower's personal financial "vitals" — income composition (fixed salary **+ detected
side/freelance income the bank can't otherwise see**), spending by category, savings rate,
EMI-to-income, balance cushion, and a consented digital-footprint signal — and predicts
default up to 12 months ahead across the loan's full tenure.

It explains *why* (SHAP reason codes in household-finance language), simulates the future
with a **Digital Twin**, and recommends **practical, proactive interventions**:
- an **Income-Boost Playbook** — profile-tailored, *doable* ways to earn more (weekend
  freelancing matched to profession, gig work, monetising assets), sized to the borrower's
  actual monthly shortfall — this is the headline prevention feature;
- **matched government/bank schemes** (restructuring, debt consolidation, EPFO advance,
  PMAY, MUDRA for a side venture, EMI-protection cover);
- auto-drafted, empathetic borrower advisory.

Win-win: the borrower avoids default (and the fear), the bank keeps a performing loan.
Medical metaphor drives the product: a preventive health checkup, not a post-mortem.

## Demo storyline (keep the app always demo-ready along this path)

Command Center (vitals wall + 12-mo watchlist + "preventable defaults" hero) → drill into
a stressed borrower → Health Report (root-cause reason codes + **income composition showing
hidden side income** + spending breakdown, flagged months before the synthetic default) →
Digital Twin (simulate: no-action vs **income-boost** vs restructure vs scheme) → Recovery
Studio (**Income-Boost Playbook** + matched schemes + auto-drafted advisory) → Model Quality
(AUC/PR/lead-time, honest "why not accuracy" comparison) → Case Tracker (RM workflow).

## Stack (approved at kickoff)

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript strict |
| Styling | Tailwind + CSS custom properties (tokens) — **hand-built UI kit**, not shadcn CLI (deadline deviation) |
| Charts | Recharts (colours resolved from CSS tokens at runtime — no hardcoded hex) |
| Model | Python XGBoost trained **offline** → static JSON artifacts in `src/data/` (batch scoring; no live inference server) |
| AI (planned) | Anthropic Claude API for NL advisory, scheme rationale, unstructured news/sentiment classification — see `.env.local.example` |
| Data store | Static JSON bundled in-app (bulletproof demo; server-only for the 5 MB `accounts.json`) |
| Deploy | Vercel prototype link; architecture slide maps to AWS (Amplify/ECS + SageMaker + Bedrock + RDS/Aurora + S3 + API Gateway) |

## Architecture notes (don't regress these)

- **Data layer split for bundle safety:** `src/lib/data.ts` (small artifacts, `server-only`)
  vs `src/lib/data-accounts.ts` (the 5 MB `accounts.json`, `server-only`, imported ONLY by
  account drill-in routes). Never import `accounts.json` into a client component.
- **Tokens are the single source of truth:** `design-system.json` ↔ `globals.css` CSS vars ↔
  `tailwind.config.ts`. Components use token class names only (`bg-surface`, `text-risk-stress`).
  Charts read `var(--…)` via `useChartColors()` — **never** hardcode hex anywhere.
- Server Components by default; `"use client"` only for interactivity (nav, charts, tabs,
  filters, twin simulator, case board).

## Regenerating the model / data

```
npm run data        # runs model/generate.py then model/train.py
```
Emits `src/data/{portfolio,accounts,metrics,schemes,summary}.json`. Requires Python with
`xgboost, scikit-learn, pandas, numpy`. Model = XGBoost, 12-month horizon, ~10k synthetic
**individual borrowers** × 24 months of personal-finance conduct; reason codes via XGBoost
native `pred_contribs` (SHAP, no extra dep). Model files: `generate.py` (data), `schemes.py`
(retail schemes), `narrative.py` (reason codes + Income-Boost Playbook + advisory), `train.py`.

## Metrics — stay honest (this is the whole pitch)

Lead with **AUC (~0.93), recall of defaulters (~74% @ 70% precision), median early-warning
lead time (~8 mo), top-decile capture (~80%)** — NEVER raw accuracy. The deck's killer slide
is the "accuracy trap": a naive "predict no default" model scores ~94.6% accuracy yet catches
0 defaults. The incumbent's "16–22% accuracy" is a symptom of the wrong metric, not a weak model.

## Hard rules (inherited from workspace `../../CLAUDE.md`)

- **Synthetic data ONLY.** Never real customer data, PII, or financials. All figures generated.
- **Every code change goes through `/ship <task>`.** No ad-hoc edits. Submission via `/submit track-4`.
- TypeScript strict; no `any`; named exports; props interfaces; components < ~200 lines;
  business logic in lib/hooks, not pages.
- Every data fetch handles loading / error / empty states. Filter/sort in data layer, not ad-hoc.
- Secrets server-side only; `.env.local` gitignored, never committed. Service keys never reach client.
- Respect regulatory frame: RBI early-warning / KYC norms, DPDP consent for alternate data
  (see the consent touch in Recovery Studio + audit note in Case Tracker). No SEBI investment advice here.
- **AWS story is mandatory in the deck** even though the prototype hosts on Vercel.

## Team

Aman — modelling & app. Shristi — signal list + reviews all financial/domain claims before
submission. Pavan — approves & submits. Credit all four per `../../TEAM.md`.
