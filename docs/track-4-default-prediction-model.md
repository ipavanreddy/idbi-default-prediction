# Track 4 — Default Prediction Model (`apps/default-predict`)

Tags: MSME Credit · Predictive AI · Risk Management

## Official problem statement

> The current capability is limited by low prediction accuracy in the range
> of 16–22%, dependent solely on structured data and fragmented methodologies
> across loan types and borrower segments.

**Expected outcome:** a robust predictive solution that estimates the
probability of default to identify potential stress in loans **12 months in
advance**, with accuracy improving to **90%**. The solution should use both
structured and unstructured data, apply suitable analytical methods for
different loan types and borrower profiles, and provide a **common
interpretation framework** ensuring consistent, comparable and actionable
outputs across all MSME loans.

## What IDBI said (DGM Salil Bakshi + AMA)

- Target: running loan accounts (MSME first), predict default ~12 months
  ahead (current internal model manages only ~3 months — too late to act).
- Inputs: borrower behaviour, the bank's internal database, AND public-domain
  data; structured + unstructured.
- Purpose is **early corrective action**: advise the customer, restructure,
  arrest weaknesses — not just flag.
- **Crucial AMA concession:** raw accuracy is misleading on an imbalanced
  default portfolio; *"you can select whichever target metrics you want to
  follow"* — we define the metric and justify it. Two goals: better
  discrimination AND a longer early-warning horizon.

## Our solution (DRAFT — Aman owns modelling; Shristi defines the signal list)

**Early Warning System (EWS) with an explainable risk register:**

1. **Synthetic loan book**: ~10k MSME loans, 24 months of monthly
   observations, engineered so genuine early signals precede defaults
   (utilization creep, GST turnover dips, EMI-day balance stress, bounced
   mandates, sector shocks) at realistic default rates (3–6%).
2. **Feature framework** across sources: repayment behaviour, account
   conduct (credits drying up, rising cash withdrawals), utilization of
   limits, alternate signals shared with Track 3 (GST regularity, UPI
   volumes), unstructured inputs (news/sector sentiment via LLM
   classification of synthetic news snippets — the "unstructured" checkbox).
3. **Model**: gradient boosting (XGBoost) per segment + calibrated
   probabilities; survival-style framing (probability of default within 12
   months). Report **AUC, recall at fixed precision, and early-warning lead
   time** — with one slide explaining why these beat raw accuracy (16–22%
   "accuracy" on imbalanced data is the symptom of the wrong metric).
4. **Common interpretation framework** (their explicit ask): every account
   gets a 0–100 risk grade + top-5 reason codes in shared vocabulary across
   loan types (SHAP-derived, mapped to banker language: "GST turnover down
   34% QoQ").
5. **Risk console**: portfolio heatmap, 12-month watchlist, account drill-in
   with reason codes and a recommended action per playbook (restructure /
   review / monitor).

## Demo storyline

Portfolio dashboard → watchlist of accounts predicted to stress within 12
months → drill into one: reason codes show utilization creep + GST dip 9
months before the synthetic default date → action recommended → model-quality
page: AUC/recall curves, lead-time distribution, honest comparison vs a
baseline "traditional" model.

## Metrics for the deck

AUC-ROC and PR-AUC, recall@precision bands, median early-warning lead time
(target ≥ 12 months), % of synthetic defaults caught in the top risk decile.
Frame "90%" as recall of eventual defaulters flagged ≥ 12 months early at a
stated precision — defensible and superior to raw accuracy.
