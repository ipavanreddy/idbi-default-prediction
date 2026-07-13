"""
Guardian AI — synthetic MSME loan-book generator.

Produces a panel of ~10,000 running MSME loans, each with 24 monthly observations
of behavioural "vitals". Defaults are engineered so that genuine early-warning
signals (utilisation creep, GST turnover dips, EMI-day balance stress, bounced
mandates, drying inflows, adverse sentiment) precede the default event by a random
4-10 month lead — which is what lets a 12-month-ahead model actually work AND what
produces an honest lead-time distribution (some defaulters deteriorate visibly
inside the observation window, some only after it).

SYNTHETIC DATA ONLY. No real customer data, PII, or financials — per workspace rules.

Output: model/_build/panel.npz  (consumed by train.py)
"""

from __future__ import annotations
import os
import numpy as np

SEED = 20260713
rng = np.random.default_rng(SEED)

N_LOANS = 10_000
N_MONTHS = 24            # 24 monthly observations per loan
OBS_MONTH = 12           # we stand at month 12 and predict default in months 12..23
HORIZON = 12             # 12-month prediction horizon
BASE_DEFAULT_RATE = 0.052  # ~5.2% of the book defaults in the horizon (realistic MSME stress)

BUILD_DIR = os.path.join(os.path.dirname(__file__), "_build")
os.makedirs(BUILD_DIR, exist_ok=True)

# ---- static borrower / loan attributes -------------------------------------

SECTORS = [
    "Textiles", "Auto Components", "Food Processing", "Pharma & Chemicals",
    "Construction Materials", "Electronics Trading", "Logistics",
    "Hospitality", "Engineering Goods", "Agri Processing",
]
# per-sector baseline stress multiplier (sentiment/cyclicality proxy)
SECTOR_RISK = np.array([1.15, 1.25, 0.9, 0.8, 1.35, 1.05, 1.1, 1.4, 1.0, 0.95])

REGIONS = ["Mumbai", "Delhi NCR", "Ahmedabad", "Chennai", "Pune",
           "Hyderabad", "Kolkata", "Coimbatore", "Surat", "Indore"]

PRODUCTS = ["Cash Credit", "Working Capital Term Loan", "Dropline OD",
            "GST Business Loan", "Equipment Finance"]

sector_idx = rng.integers(0, len(SECTORS), N_LOANS)
region_idx = rng.integers(0, len(REGIONS), N_LOANS)
product_idx = rng.integers(0, len(PRODUCTS), N_LOANS)

vintage_months = rng.integers(8, 180, N_LOANS)          # business vintage
employees = rng.integers(3, 220, N_LOANS)
# sanction amount: MSME range ₹5L – ₹5Cr, log-normal
sanction = np.clip(rng.lognormal(mean=15.4, sigma=0.75, size=N_LOANS), 5e5, 5e7)
roi = np.round(rng.normal(11.2, 1.8, N_LOANS), 2).clip(8.5, 17.0)
limit = sanction * rng.uniform(0.9, 1.1, N_LOANS)

# latent borrower quality (higher = stronger); drives default propensity
quality = (
    rng.normal(0, 1, N_LOANS)
    - 0.35 * (SECTOR_RISK[sector_idx] - 1.0) * 3
    + 0.15 * (vintage_months / 180)
    - 0.20 * (roi - 11.2) / 1.8
)

# ---- decide who defaults and when ------------------------------------------

# propensity -> probability via logistic, then Bernoulli, calibrated to BASE rate
logit = -2.65 - 0.95 * quality
p_default = 1 / (1 + np.exp(-logit))
p_default *= BASE_DEFAULT_RATE / p_default.mean()
p_default = p_default.clip(0.001, 0.85)
defaulted = rng.random(N_LOANS) < p_default

# default month within the horizon. Push defaults to months 14..23 so there is a
# real runway between the month-12 observation and the event.
default_month = np.full(N_LOANS, -1, dtype=int)
d_idx = np.where(defaulted)[0]
default_month[d_idx] = rng.integers(14, N_MONTHS, size=d_idx.size)

# Deterioration onset: most defaulters decline CHRONICALLY from early (months 2-8),
# so the signal is clearly visible at the month-12 observation -> strong, early warning.
# ~25% are deliberately "hard" (late onset 8-18) so AUC stays realistic (~0.9, not 1.0).
onset_base = rng.integers(2, 9, size=N_LOANS)
hard = rng.random(N_LOANS) < 0.25
onset_base = onset_base + np.where(hard, rng.integers(6, 11, size=N_LOANS), 0)
onset = np.where(defaulted, np.minimum(onset_base, np.maximum(default_month - 2, 0)), N_MONTHS + 5)
lead = np.where(defaulted, default_month - onset, 0)  # onset->default runway (for reference)

# ---- generate monthly vitals -----------------------------------------------
# vitals arrays: shape (N_LOANS, N_MONTHS)
util = np.zeros((N_LOANS, N_MONTHS))            # limit utilisation 0..1.2
gst = np.zeros((N_LOANS, N_MONTHS))             # GST turnover index (100 = baseline)
emibal = np.zeros((N_LOANS, N_MONTHS))          # avg balance on EMI date / EMI (x)
bounced = np.zeros((N_LOANS, N_MONTHS))         # bounced mandates in month (count)
inflow = np.zeros((N_LOANS, N_MONTHS))          # credit inflow index (100 = baseline)
cashwd = np.zeros((N_LOANS, N_MONTHS))          # cash withdrawal ratio 0..1
sentiment = np.zeros((N_LOANS, N_MONTHS))       # sector/news sentiment -1..1
dpd = np.zeros((N_LOANS, N_MONTHS))             # days past due

# per-loan baselines
base_util = rng.uniform(0.35, 0.72, N_LOANS)
base_emibal = rng.uniform(1.4, 3.2, N_LOANS)
base_cashwd = rng.uniform(0.12, 0.35, N_LOANS)
base_sentiment = rng.uniform(-0.1, 0.4, N_LOANS) - (SECTOR_RISK[sector_idx] - 1.0) * 0.4

# per-loan deterioration ramp denominator (onset -> default)
ramp = np.where(defaulted, np.maximum(default_month - onset, 1), 1)

for t in range(N_MONTHS):
    noise = lambda s: rng.normal(0, s, N_LOANS)
    # progress along the deterioration ramp: 0 before onset, ->1 at default, stronger & earlier now
    prog = np.clip((t - onset) / ramp, 0, 1.25)
    stress = prog * SECTOR_RISK[sector_idx]

    util[:, t] = np.clip(base_util + 0.03 * np.sin(t / 3.0) + 0.42 * stress + noise(0.022), 0.05, 1.25)
    gst[:, t] = np.clip(100 + 4 * np.sin(t / 4.0) - 55 * stress + noise(3.0), 15, 180)
    emibal[:, t] = np.clip(base_emibal - 2.3 * stress + noise(0.12), 0.05, 5.0)
    bounced[:, t] = rng.poisson(np.clip(0.04 + 2.3 * stress, 0, 7))
    inflow[:, t] = np.clip(100 + 3 * np.sin(t / 5.0) - 52 * stress + noise(3.5), 10, 190)
    cashwd[:, t] = np.clip(base_cashwd + 0.42 * stress + noise(0.022), 0.02, 0.95)
    sentiment[:, t] = np.clip(base_sentiment - 0.72 * stress + noise(0.06), -1, 1)
    # DPD only really appears very late (within ~2 months of default), AFTER obs window
    near_default = defaulted & (t >= default_month - 2) & (t <= default_month) & (default_month >= 0)
    dpd[:, t] = np.where(near_default, rng.integers(5, 90, N_LOANS), 0)

# ---- feature engineering at the observation point (months 0..11) -----------

def slope(arr, a, b):
    """least-squares slope of arr[:, a:b] over the month index."""
    x = np.arange(b - a)
    x = x - x.mean()
    y = arr[:, a:b]
    yc = y - y.mean(axis=1, keepdims=True)
    return (yc * x).sum(axis=1) / (x * x).sum()

o = OBS_MONTH  # 12
w0 = o - 6     # trailing 6-month window start

FEATURES: dict[str, np.ndarray] = {
    "util_current": util[:, o - 1],
    "util_trend_6m": slope(util, w0, o),
    "gst_change_12m": gst[:, o - 1] / np.maximum(gst[:, 0], 1) - 1.0,
    "gst_trend_6m": slope(gst, w0, o),
    "emiday_balance": emibal[:, o - 1],
    "emiday_balance_trend": slope(emibal, w0, o),
    "bounced_mandates_6m": bounced[:, w0:o].sum(axis=1),
    "inflow_trend_6m": slope(inflow, w0, o),
    "cash_withdrawal_ratio": cashwd[:, o - 1],
    "cash_withdrawal_trend": slope(cashwd, w0, o),
    "sentiment_current": sentiment[:, o - 1],
    "sentiment_min_6m": sentiment[:, w0:o].min(axis=1),
    "max_dpd_first12": dpd[:, :o].max(axis=1),
    "sector_risk": SECTOR_RISK[sector_idx],
    "roi": roi,
    "vintage_months": vintage_months.astype(float),
    "log_sanction": np.log(sanction),
    "employees": employees.astype(float),
}

feature_names = list(FEATURES.keys())
X = np.column_stack([FEATURES[k] for k in feature_names])
# label: does the loan default in months [OBS_MONTH, N_MONTHS) i.e. next 12 months?
y = (defaulted & (default_month >= OBS_MONTH)).astype(int)

# ---- choose the "displayed book" for the console (rich drill-in) ------------
# ~260 accounts: an over-sampled mix of stressed + healthy so the demo watchlist
# and portfolio heatmap are lively, while the model itself trains on all 10k.
n_show = 260
stressed_pool = np.where(y == 1)[0]
healthy_pool = np.where(y == 0)[0]
n_stress_show = 46
show_stress = rng.choice(stressed_pool, min(n_stress_show, stressed_pool.size), replace=False)
show_healthy = rng.choice(healthy_pool, n_show - show_stress.size, replace=False)
display_ids = np.sort(np.concatenate([show_stress, show_healthy]))

np.savez_compressed(
    os.path.join(BUILD_DIR, "panel.npz"),
    X=X, y=y,
    feature_names=np.array(feature_names),
    sector_idx=sector_idx, region_idx=region_idx, product_idx=product_idx,
    vintage_months=vintage_months, employees=employees, sanction=sanction,
    roi=roi, limit=limit, defaulted=defaulted, default_month=default_month,
    onset=onset, lead=lead,
    util=util, gst=gst, emibal=emibal, bounced=bounced, inflow=inflow,
    cashwd=cashwd, sentiment=sentiment, dpd=dpd,
    display_ids=display_ids,
    sectors=np.array(SECTORS), regions=np.array(REGIONS), products=np.array(PRODUCTS),
)

print(f"[generate] {N_LOANS} loans x {N_MONTHS} months")
print(f"[generate] horizon defaults (label=1): {y.sum()}  ({y.mean()*100:.2f}%)")
print(f"[generate] displayed book: {display_ids.size} accounts "
      f"({show_stress.size} stressed / {show_healthy.size} healthy)")
print(f"[generate] features: {len(feature_names)} -> {feature_names}")
print(f"[generate] saved {BUILD_DIR}/panel.npz")
