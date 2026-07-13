# Default Predict — Track 4 (Default Prediction Model)

An Early Warning System for MSME loans that estimates each running account's
probability of default up to 12 months ahead — well beyond the bank's current
~3-month reach. It fuses structured and unstructured signals into a 0–100 risk
grade with SHAP-derived reason codes in banker language, and reports honest
metrics (AUC, recall at fixed precision, early-warning lead time) instead of the
misleading 16–22% raw accuracy the incumbent model reports.

## STATUS

**NOT KICKED OFF — no code or UI work until the kickoff flow has run.** The
design system is undefined, the stack is unconfirmed, and this folder holds only
seed docs. Kickoff (see below) briefs the track, captures design references,
writes the design tokens, and scaffolds the app.

## How to start

Open the `idbi_hackathon` workspace root in Claude Code and say **"hi default
predict"**. That greeting triggers the `kickoff` skill — the single entry point
for onboarding this track. Do not scaffold or write UI by hand before it runs.

## Demo storyline (summary)

Portfolio dashboard → watchlist of accounts predicted to stress within 12 months
→ drill into one account: reason codes surface utilization creep + a GST-turnover
dip 9 months before the synthetic default date → a playbook action is
recommended (restructure / review / monitor) → model-quality page shows
AUC/recall curves, the lead-time distribution, and an honest comparison against a
baseline "traditional" model.

## Driver

TBD — see `docs/TEAM.md` (Team-to-track mapping table, to be filled in when
Hack2skill registration is finalized).
