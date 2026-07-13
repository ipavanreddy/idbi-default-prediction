# Default Predict — APP RULES (PRE-KICKOFF SEED)

> ⛔ **STATUS: NOT KICKED OFF.** This is a seed file. Kickoff will **replace this
> file** with the full app rules (design system, stack, data plan, scaffold).
> Until then, treat the workspace `../../CLAUDE.md` as the governing rules.

## Track brief (condensed)

- **Problem:** the incumbent default model manages only **16–22% prediction
  accuracy**, leans solely on structured data with fragmented methods across loan
  types, and warns only **~3 months** ahead — too late for corrective action.
- **IDBI expects:** predict default on running MSME accounts **12 months in
  advance**, using structured **and** unstructured data (borrower behaviour,
  internal DB, public-domain signals), with a **common interpretation framework**
  giving consistent, comparable, actionable outputs across all MSME loans. The
  purpose is early corrective action — advise, restructure, arrest weakness.
- **Our concept:** an **Early Warning System** — synthetic MSME loan book →
  per-segment gradient boosting (XGBoost) with calibrated 12-month PD → every
  account gets a 0–100 risk grade + top-5 **reason codes** in shared banker
  vocabulary (SHAP-derived, e.g. "GST turnover down 34% QoQ"). AMA concession:
  raw accuracy is misleading on imbalanced defaults, so we report **AUC, recall
  at fixed precision, and lead time** — not raw accuracy — and justify the choice.
- **Success metrics (deck):** AUC-ROC & PR-AUC, recall@precision bands, median
  early-warning lead time (target ≥ 12 months), % of defaults caught in the top
  risk decile. Reframe "90%" as recall of eventual defaulters flagged ≥ 12 months
  early at a stated precision — defensible and superior to raw accuracy.

## Hard rules (apply even before kickoff)

- **Synthetic data ONLY** — never real customer data, PII, or financials.
- **NO UI code yet** — the design system is undefined; kickoff writes the tokens
  before any component is written. No hardcoded hex, ever (CSS vars only later).
- **Every change goes through `/ship`** — no ad-hoc edits, even pre-scaffold.
- **The deck must map the architecture to AWS services** (SageMaker/Bedrock, ECS,
  RDS/Aurora, S3, API Gateway) — mandatory in every submission.
- Metrics stay honest: report AUC/recall/lead-time, never lead with raw accuracy.

## Pointers

- Track brief: `docs/track-4-default-prediction-model.md`
- Event facts & deadlines: `docs/HACKATHON.md`
