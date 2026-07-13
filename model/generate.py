"""
Guardian AI — synthetic RETAIL / individual borrower generator.

Produces ~10,000 individual loan borrowers (salaried & self-employed) each with 24
monthly observations of personal financial "vitals": income composition (fixed salary
+ detected side/freelance income), spending by category, savings rate, EMI-to-income,
balance cushion on the EMI date, late payments, and a consented digital-footprint signal.

Philosophy = PREVENTION from day one. We observe conduct over the first 24 months and
predict whether the borrower will default within the next 12 months of a multi-year loan,
early enough to intervene (income-boost ideas, schemes, restructuring).

Defaulters are engineered so genuine early signals (lifestyle inflation, savings turning
negative, side income drying up, EMI-to-income creeping up) precede default — which is what
lets a 12-month-ahead model work and produces an honest lead-time distribution.

SYNTHETIC DATA ONLY. No real people, PII, or financials.

Output: model/_build/panel.npz
"""

from __future__ import annotations
import os
import numpy as np

SEED = 20260713
rng = np.random.default_rng(SEED)

N = 10_000
N_MONTHS = 24
OBS_MONTH = 12
HORIZON = 12
BASE_DEFAULT_RATE = 0.055

BUILD_DIR = os.path.join(os.path.dirname(__file__), "_build")
os.makedirs(BUILD_DIR, exist_ok=True)

# ---- static borrower attributes --------------------------------------------

# profession -> (freelance skill, avenue, monthly uplift range ₹, gig-friendly)
PROFESSIONS = [
    "Software Engineer", "Graphic Designer", "School Teacher", "Accountant",
    "Marketing Executive", "Sales Representative", "Staff Nurse", "Chef",
    "Civil Engineer", "Content Writer", "Photographer", "Bank Clerk",
    "Data Analyst", "Physiotherapist", "Interior Designer", "HR Executive",
]
CITIES = ["Mumbai", "Delhi NCR", "Bengaluru", "Hyderabad", "Pune", "Chennai",
          "Ahmedabad", "Kolkata", "Jaipur", "Kochi"]
LOAN_TYPES = ["Personal", "Two-Wheeler", "Auto", "Education", "Home"]
# tenure (months) ranges and amount (₹) ranges per loan type
LOAN_TENURE = {"Personal": (36, 60), "Two-Wheeler": (24, 48), "Auto": (60, 84),
               "Education": (60, 120), "Home": (120, 240)}
LOAN_AMOUNT = {"Personal": (1e5, 10e5), "Two-Wheeler": (0.6e5, 1.5e5),
               "Auto": (3e5, 15e5), "Education": (4e5, 20e5), "Home": (20e5, 80e5)}

profession_idx = rng.integers(0, len(PROFESSIONS), N)
city_idx = rng.integers(0, len(CITIES), N)
loan_idx = rng.integers(0, len(LOAN_TYPES), N)

age = rng.integers(24, 56, N)
# fixed monthly salary ₹25k–₹200k, log-normal
fixed_income = np.clip(rng.lognormal(mean=11.0, sigma=0.5, size=N), 25_000, 220_000)
# does this person have side / freelance income? ~45% do
has_side = rng.random(N) < 0.45
base_side = np.where(has_side, fixed_income * rng.uniform(0.15, 0.9, N), 0.0)

tenure = np.array([rng.integers(*LOAN_TENURE[LOAN_TYPES[i]]) for i in loan_idx])
amount = np.array([rng.uniform(*LOAN_AMOUNT[LOAN_TYPES[i]]) for i in loan_idx])
roi = np.round(rng.normal(11.5, 2.2, N), 2).clip(8.5, 18.0)
r_m = roi / 1200.0
emi = amount * r_m / (1 - (1 + r_m) ** -tenure)

emi_to_income0 = emi / fixed_income  # baseline burden

# latent repayment quality (higher = stronger). High EMI burden, low side income,
# young age and high ROI weaken it.
quality = (
    rng.normal(0, 1, N)
    - 2.6 * (emi_to_income0 - 0.35)
    + 0.5 * has_side
    + 0.15 * (age - 35) / 10
    - 0.18 * (roi - 11.5) / 2.2
)

logit = -2.55 - 1.05 * quality
p_default = 1 / (1 + np.exp(-logit))
p_default *= BASE_DEFAULT_RATE / p_default.mean()
p_default = p_default.clip(0.002, 0.9)
defaulted = rng.random(N) < p_default

default_month = np.full(N, -1, dtype=int)
d_idx = np.where(defaulted)[0]
default_month[d_idx] = rng.integers(14, N_MONTHS, size=d_idx.size)

# deterioration onset — mostly early/chronic (months 2-8), 25% "hard" late-onset
onset_base = rng.integers(2, 9, size=N)
hard = rng.random(N) < 0.25
onset_base = onset_base + np.where(hard, rng.integers(6, 11, size=N), 0)
onset = np.where(defaulted, np.minimum(onset_base, np.maximum(default_month - 2, 0)), N_MONTHS + 5)

# ---- monthly personal vitals -----------------------------------------------
salary = np.zeros((N, N_MONTHS))            # fixed salary income
side = np.zeros((N, N_MONTHS))              # side / freelance income
essentials = np.zeros((N, N_MONTHS))        # rent + utilities + groceries
discretionary = np.zeros((N, N_MONTHS))     # dining, coffee, shopping, entertainment
balance = np.zeros((N, N_MONTHS))           # savings-account balance
emi_day_balance = np.zeros((N, N_MONTHS))   # balance on EMI date / EMI (x)
late = np.zeros((N, N_MONTHS))              # late EMI payments (0/1)
footprint_risk = np.zeros((N, N_MONTHS))    # consented digital-footprint risk 0..1

base_essentials = fixed_income * rng.uniform(0.30, 0.48, N)
base_discretionary = fixed_income * rng.uniform(0.12, 0.30, N)
base_footprint = rng.uniform(0.05, 0.3, N)
start_balance = fixed_income * rng.uniform(0.5, 4.0, N)
bal = start_balance.copy()

ramp = np.where(defaulted, np.maximum(default_month - onset, 1), 1)

for t in range(N_MONTHS):
    noise = lambda s: rng.normal(0, s, N)
    prog = np.clip((t - onset) / ramp, 0, 1.25)  # 0 pre-onset -> ~1.25 at default
    stress = prog

    # income: salary steady (rare raise); side income DROPS under stress (lost gigs)
    salary[:, t] = np.clip(fixed_income * (1 + 0.02 * (t / 12)) + noise(fixed_income * 0.01), 1, None)
    side[:, t] = np.clip(base_side * (1 - 0.85 * stress) * (1 + rng.normal(0, 0.18, N)), 0, None)
    income = salary[:, t] + side[:, t]

    # spending: lifestyle inflation — discretionary CREEPS UP under stress
    essentials[:, t] = np.clip(base_essentials * (1 + 0.03 * np.sin(t / 4)) + noise(fixed_income * 0.01), 1, None)
    discretionary[:, t] = np.clip(base_discretionary * (1 + 0.55 * stress) + noise(fixed_income * 0.015), 1, None)
    footprint_risk[:, t] = np.clip(base_footprint + 0.5 * stress + noise(0.03), 0, 1)

    outflow = essentials[:, t] + discretionary[:, t] + emi
    net = income - outflow
    bal = np.clip(bal + net, -fixed_income * 2, None)
    balance[:, t] = bal
    emi_day_balance[:, t] = np.clip(bal / np.maximum(emi, 1), -2, 8)

    near_default = defaulted & (t >= default_month - 2) & (t <= default_month) & (default_month >= 0)
    late[:, t] = np.where(near_default, 1, 0)

# ---- feature engineering at observation (months 0..11) ---------------------

def slope(arr, a, b):
    x = np.arange(b - a); x = x - x.mean()
    y = arr[:, a:b]; yc = y - y.mean(axis=1, keepdims=True)
    return (yc * x).sum(axis=1) / (x * x).sum()

o = OBS_MONTH
w0 = o - 6
income_obs = salary[:, :o] + side[:, :o]
spend_obs = essentials[:, :o] + discretionary[:, :o]
savings_obs = income_obs - spend_obs - emi[:, None]

FEATURES = {
    "emi_to_income": emi / np.maximum(income_obs[:, -1], 1),
    "discretionary_ratio": discretionary[:, o - 1] / np.maximum(income_obs[:, -1], 1),
    "discretionary_trend": slope(discretionary, w0, o) / np.maximum(fixed_income, 1),
    "savings_rate": savings_obs[:, -1] / np.maximum(income_obs[:, -1], 1),
    "savings_rate_trend": slope(savings_obs, w0, o) / np.maximum(fixed_income, 1),
    "side_income_share": side[:, o - 1] / np.maximum(income_obs[:, -1], 1),
    "side_income_trend": slope(side, w0, o) / np.maximum(fixed_income, 1),
    "emi_day_balance": emi_day_balance[:, o - 1],
    "balance_trend": slope(balance, w0, o) / np.maximum(fixed_income, 1),
    "income_volatility": income_obs.std(axis=1) / np.maximum(income_obs.mean(axis=1), 1),
    "late_payments_12m": late[:, :o].sum(axis=1),
    "footprint_risk": footprint_risk[:, o - 1],
    "loan_to_income": amount / np.maximum(income_obs.mean(axis=1) * 12, 1),
    "roi": roi,
    "age": age.astype(float),
    "tenure_remaining": (tenure - o).astype(float),
}
feature_names = list(FEATURES.keys())
X = np.column_stack([FEATURES[k] for k in feature_names])
y = (defaulted & (default_month >= OBS_MONTH)).astype(int)

# displayed console book: oversample stressed for a lively watchlist
n_show = 260
stressed_pool = np.where(y == 1)[0]
healthy_pool = np.where(y == 0)[0]
show_stress = rng.choice(stressed_pool, min(46, stressed_pool.size), replace=False)
show_healthy = rng.choice(healthy_pool, n_show - show_stress.size, replace=False)
display_ids = np.sort(np.concatenate([show_stress, show_healthy]))

np.savez_compressed(
    os.path.join(BUILD_DIR, "panel.npz"),
    X=X, y=y, feature_names=np.array(feature_names),
    profession_idx=profession_idx, city_idx=city_idx, loan_idx=loan_idx,
    age=age, fixed_income=fixed_income, base_side=base_side, has_side=has_side,
    tenure=tenure, amount=amount, roi=roi, emi=emi,
    defaulted=defaulted, default_month=default_month, onset=onset,
    salary=salary, side=side, essentials=essentials, discretionary=discretionary,
    balance=balance, emi_day_balance=emi_day_balance, late=late, footprint_risk=footprint_risk,
    display_ids=display_ids,
    professions=np.array(PROFESSIONS), cities=np.array(CITIES), loan_types=np.array(LOAN_TYPES),
)

print(f"[generate] {N} individual borrowers x {N_MONTHS} months")
print(f"[generate] horizon defaults (label=1): {y.sum()}  ({y.mean()*100:.2f}%)")
print(f"[generate] with side income: {has_side.mean()*100:.0f}%")
print(f"[generate] displayed book: {display_ids.size} ({show_stress.size} stressed / {show_healthy.size} healthy)")
print(f"[generate] features ({len(feature_names)}): {feature_names}")
