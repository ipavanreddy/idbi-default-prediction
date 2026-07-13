# Guardian AI — MSME Default Prevention

**IDBI Innovate 2026 · Track 4 (Default Prediction Model)**

An Early Warning System that predicts **retail loan default up to 12 months ahead** and
recommends **practical, proactive interventions** to prevent it — reframing default
*prediction* as default *prevention*. From day one it reads each borrower's personal
financial vitals (income composition incl. **detected side income**, spending by category,
savings rate, EMI-to-income), then drives a recovery playbook: an **Income-Boost Playbook**
(profile-tailored ways to earn more, sized to the shortfall) + matched government schemes.

> ⚠️ **Synthetic data only.** No real customer data, PII, or financials anywhere in this repo.

## Screens

| Route | What it shows |
|---|---|
| `/` | **Command Center** — portfolio vitals wall, 12-month watchlist, "preventable defaults" hero |
| `/portfolio` | Full book — search, band filter, sortable table |
| `/accounts/[id]` | **Health Report** — health score, root-cause reason codes, **income composition (detected side income)**, spending breakdown, personal vitals, EMI-delay forecast |
| `/accounts/[id]/twin` | **Digital Twin** — simulate no-action vs. income-boost vs. restructure vs. scheme, projected PD & buffer |
| `/accounts/[id]/recovery` | **Recovery Studio** — **Income-Boost Playbook**, ranked actions, matched government schemes, auto-drafted advisory, DPDP consent |
| `/model` | **Model Quality** — AUC / PR-AUC / lead-time / calibration + the honest "why not raw accuracy" comparison |
| `/cases` | **Case Tracker** — RM workflow board (alert → review → intervention → prevented) |

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

Regenerate the model + data artifacts (optional — pre-generated JSON is committed):

```bash
npm run data         # model/generate.py -> model/train.py -> src/data/*.json
                     # needs: python3 with xgboost, scikit-learn, pandas, numpy
```

Production build:

```bash
npm run build && npm start
```

## How it works

- **Model** (`model/`): XGBoost trained offline on ~10,000 synthetic individual borrowers
  (24 monthly observations of personal-finance conduct each). Observes at month 12, predicts
  default within the next 12 months.
  Reason codes come from XGBoost's native SHAP contributions, mapped to banker language.
  Trained artifacts are written to `src/data/` as static JSON — the app does **batch scoring**,
  not live inference (nothing to break on stage).
- **App**: Next.js App Router. Server Components read the JSON; the heavy `accounts.json`
  (~5 MB) is server-only and never reaches the browser. Design tokens live in
  `design-system.json` / `globals.css` and are the single source of truth (no hardcoded hex).

## Headline metrics (held-out test set)

- **AUC-ROC ≈ 0.93**, PR-AUC ≈ 0.79
- **Recall ≈ 74%** of eventual defaulters at ~70% precision
- **Median early-warning lead ≈ 8 months** (incumbent: ~3)
- **~80%** of all defaults sit in the riskiest decile

We report these — not raw accuracy — because a naive "predict no default" model scores
~94.6% accuracy while catching **zero** defaults. That is the metric trap behind the
incumbent's "16–22% accuracy".

## Driving

Aman (modelling & app) · Shristi (signals + domain review) · Pavan (approve & submit).
See `../../TEAM.md`. Governed by `CLAUDE.md` in this folder; every change ships via `/ship`.
