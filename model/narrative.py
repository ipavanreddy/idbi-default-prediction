"""
Narrative layer — turns model output into the "common interpretation framework":
personal reason codes (SHAP -> household-finance language), a PRACTICAL income-boost
playbook (profile-tailored ways to earn more and close the gap), Digital-Twin scenarios,
recommended actions and advisory copy.

Advisory + boost text is template-generated for the offline demo; the app regenerates it
via the Claude API in production (see .env.local.example).
"""

from __future__ import annotations


def health_from_pd(pd: float) -> int:
    return int(round(100 * (1 - pd) ** 1.5))


def band_for(score: int) -> str:
    if score >= 80: return "healthy"
    if score >= 65: return "stable"
    if score >= 50: return "watch"
    if score >= 35: return "elevated"
    if score >= 20: return "stress"
    return "severe"


# ---- reason codes (personal finance) ---------------------------------------

FEATURE_TO_CODE = {
    "emi_to_income": "emi_burden",
    "discretionary_ratio": "overspend", "discretionary_trend": "overspend",
    "savings_rate": "savings", "savings_rate_trend": "savings",
    "side_income_share": "side_income", "side_income_trend": "side_income",
    "emi_day_balance": "buffer", "balance_trend": "buffer",
    "income_volatility": "volatility",
    "late_payments_12m": "late",
    "footprint_risk": "footprint",
    "loan_to_income": "leverage",
    "roi": "roi", "age": "age", "tenure_remaining": "tenure",
}

CODE_META = {
    "emi_burden": ("EMI consuming a high share of income", "internal bank"),
    "overspend": ("Discretionary spending creeping up (dining / shopping)", "alternate · cards + UPI"),
    "savings": ("Savings rate falling toward zero", "alternate · accounts"),
    "side_income": ("Side / freelance income drying up", "alternate · UPI + PAN"),
    "buffer": ("Thin balance cushion on the EMI date", "internal bank"),
    "volatility": ("Income becoming volatile month to month", "alternate · accounts"),
    "late": ("Recent late EMI payments", "internal bank"),
    "footprint": ("Elevated risk in digital-spend footprint", "digital footprint · consented"),
    "leverage": ("High loan-to-income leverage", "internal bank"),
    "roi": ("High interest burden on cashflow", "internal bank"),
    "age": ("Age / career-stage risk", "internal bank"),
    "tenure": ("Long remaining tenure to service", "internal bank"),
}


def _detail(code, cur, first):
    if code == "emi_burden":
        return f"EMI is {cur['emiToIncome']*100:.0f}% of monthly income (healthy is < 40%)."
    if code == "overspend":
        chg = (cur["discretionaryRatio"] / max(first["discretionaryRatio"], 0.01) - 1) * 100
        return f"Discretionary spend {chg:+.0f}% vs a year ago — now {cur['discretionaryRatio']*100:.0f}% of income."
    if code == "savings":
        return f"Monthly savings rate at {cur['savingsRate']*100:.0f}% of income."
    if code == "side_income":
        return f"Side income now only {cur['sideIncomeShare']*100:.0f}% of income and falling."
    if code == "buffer":
        return f"Balance on EMI date is {cur['emiDayBalance']:.1f}× the instalment."
    if code == "volatility":
        return "Income swings widening month to month."
    if code == "late":
        return f"{int(cur['lateCount'])} late EMI payment(s) in recent cycles."
    if code == "footprint":
        return f"Digital-spend footprint risk at {cur['footprint']*100:.0f}%."
    if code == "leverage":
        return "Loan balance is large relative to annual income."
    if code == "roi":
        return "Interest servicing eats a high share of cashflow."
    return ""


def reason_codes_for(shap_row, feat, feature_label, cur, first, top=5):
    agg = {}
    for j, fname in enumerate(feat):
        code = FEATURE_TO_CODE[fname]
        agg[code] = agg.get(code, 0.0) + float(shap_row[j])
    positive = {c: v for c, v in agg.items() if v > 0}
    if not positive:
        return []
    mx = max(positive.values())
    out = []
    for code, contrib in sorted(positive.items(), key=lambda kv: -kv[1])[:top]:
        label, source = CODE_META[code]
        sev = "high" if contrib > 0.5 * mx else "medium" if contrib > 0.2 * mx else "low"
        out.append({"code": code, "label": label, "detail": _detail(code, cur, first),
                    "contribution": round(contrib, 4), "severity": sev, "source": source})
    return out


# ---- income-boost playbook (the headline prevention feature) ---------------

PROFESSION_FREELANCE = {
    "Software Engineer": ("Weekend app / bug-fix contracts on Upwork", 20000, 40000),
    "Graphic Designer": ("Logo & social-media design gigs on Fiverr", 12000, 25000),
    "School Teacher": ("Online tutoring (private batches / Vedantu)", 10000, 20000),
    "Accountant": ("Part-time bookkeeping & GST filing for local shops", 12000, 22000),
    "Marketing Executive": ("Social-media management for small businesses", 10000, 20000),
    "Sales Representative": ("Weekend retail / affiliate selling", 8000, 15000),
    "Staff Nurse": ("Home-care & elder-care shifts", 10000, 18000),
    "Chef": ("Weekend catering / cloud-kitchen orders", 12000, 25000),
    "Civil Engineer": ("Freelance site supervision & drawings", 15000, 30000),
    "Content Writer": ("Freelance content & copywriting", 10000, 20000),
    "Photographer": ("Event & product shoots on weekends", 12000, 30000),
    "Bank Clerk": ("Data-entry & tele-calling gigs", 8000, 15000),
    "Data Analyst": ("Freelance dashboards & data cleanup", 15000, 30000),
    "Physiotherapist": ("Home physiotherapy visits", 12000, 24000),
    "Interior Designer": ("Small home-styling projects", 15000, 30000),
    "HR Executive": ("Freelance recruitment & resume services", 8000, 16000),
}


def build_income_boost(profession, city, fixed_income, side_income, monthly_gap, band, top=4):
    """Practical, profile-tailored ways to earn more — sized to the actual shortfall."""
    ideas = []
    fav, lo, hi = PROFESSION_FREELANCE.get(profession, ("Freelance work in your field", 8000, 18000))
    ideas.append({
        "id": "freelance", "category": "Freelance", "title": fav,
        "detail": f"Uses your {profession.lower()} skills — a few hours on weekends.",
        "estMonthly": int((lo + hi) / 2), "effort": "Medium", "source": "Profession match",
    })
    ideas.append({
        "id": "gig", "category": "Gig work", "title": "Evening ride-hail or delivery shifts",
        "detail": f"Flexible hours around a day job in {city}.",
        "estMonthly": 10000, "effort": "Low", "source": "City demand",
    })
    if fixed_income > 60000:
        ideas.append({
            "id": "rent", "category": "Monetise assets", "title": "Rent out a spare room / parking",
            "detail": "Turn an unused asset into steady monthly income.",
            "estMonthly": int(fixed_income * 0.12), "effort": "Low", "source": "Asset profile",
        })
    ideas.append({
        "id": "upskill", "category": "Upskill", "title": "Certified upskilling for a raise / switch",
        "detail": "3–6 month certification to lift base salary 10–20%.",
        "estMonthly": int(fixed_income * 0.12), "effort": "High", "source": "Career runway",
    })
    ideas.append({
        "id": "consolidate", "category": "Restructure debt", "title": "Consolidate high-interest card dues",
        "detail": "Move revolving credit-card debt to a lower-rate personal loan.",
        "estMonthly": 6000, "effort": "Low", "source": "Interest saving",
    })
    ideas.sort(key=lambda d: -d["estMonthly"])
    ideas = ideas[:top]
    # mark how the top ideas close the gap
    cum = 0
    for i in ideas:
        cum += i["estMonthly"]
        i["closesGap"] = bool(monthly_gap <= 0 or cum >= monthly_gap)
    return {"monthlyGap": int(max(0, monthly_gap)), "ideas": ideas,
            "coveredByTop": int(sum(i["estMonthly"] for i in ideas))}


# ---- Digital Twin (project next 12 months) ---------------------------------

def build_twin(pd, band, schemes, is_default):
    months = [f"M{13 + k}" for k in range(12)]
    stressed = band in ("watch", "elevated", "stress", "severe")
    peak = min(0.96, pd * (1.9 if stressed else 1.0) + (0.15 if is_default else 0.0))
    baseline = []
    buf0 = max(0.4, 3.2 * (1 - pd))
    for k in range(12):
        frac = k / 11
        pk = pd + (peak - pd) * (frac ** 0.85) if stressed else pd * (1 - 0.15 * frac)
        buf = max(0.0, buf0 * (1 - 0.6 * frac)) if stressed else buf0 * (1 + 0.05 * frac)
        baseline.append({"month": months[k], "pd": round(pk, 4), "buffer": round(buf, 2)})

    scenarios = []
    reduction_by_type = {"Liquidity": 0.32, "Restructure": 0.42, "Guarantee": 0.22,
                         "Refinance": 0.30, "Subsidy": 0.18, "Income": 0.45, "Support": 0.35}
    picks = schemes[:2] if schemes else []
    for s in picks:
        red = reduction_by_type.get(s["type"], 0.25)
        proj = []
        for k in range(12):
            frac = k / 11
            target = pd * (1 - red)
            pk = max(target, baseline[k]["pd"] * (1 - red * (0.4 + 0.6 * frac)))
            proj.append({"month": months[k], "pd": round(pk, 4),
                         "buffer": round(baseline[k]["buffer"] + (buf0 * red) * frac, 2)})
        scenarios.append({"id": s["id"], "name": s["name"], "type": s["type"],
                          "description": s["description"], "pdReduction": round(red, 2),
                          "defaultAvoided": bool(proj[-1]["pd"] < 0.30), "projected": proj})
    # income-boost scenario — the prevention hero
    red = 0.5 if stressed else 0.2
    proj = []
    for k in range(12):
        frac = k / 11
        pk = max(pd * (1 - red), baseline[k]["pd"] * (1 - red * (0.5 + 0.5 * frac)))
        proj.append({"month": months[k], "pd": round(pk, 4),
                     "buffer": round(baseline[k]["buffer"] + buf0 * red * frac, 2)})
    scenarios.insert(0, {"id": "income_boost", "name": "Income-boost plan", "type": "Income",
                         "description": "Borrower adds side income via the recommended playbook.",
                         "pdReduction": round(red, 2),
                         "defaultAvoided": bool(proj[-1]["pd"] < 0.30), "projected": proj})
    return {"months": months, "baseline": baseline, "scenarios": scenarios, "currentPd": round(pd, 4)}


# ---- recommended actions ----------------------------------------------------

def build_actions(band, reasons, schemes, boost):
    top_scheme = schemes[0]["name"] if schemes else "an eligible scheme"
    top_reason = reasons[0]["label"].lower() if reasons else "emerging stress"
    top_idea = boost["ideas"][0]["title"] if boost["ideas"] else "a side-income option"
    if band in ("stress", "severe"):
        return [
            {"id": "income", "type": "Income", "priority": "high",
             "title": f"Activate income-boost: {top_idea}",
             "rationale": f"Closes the monthly gap of about ₹{boost['monthlyGap']:,} before an EMI slips.",
             "expectedPdReduction": 0.45},
            {"id": "restructure", "type": "Restructure", "priority": "high",
             "title": "Offer EMI restructuring / step-down",
             "rationale": f"Stress from {top_reason}; tenor relief keeps the account standard.",
             "expectedPdReduction": 0.35},
            {"id": "refer", "type": "Scheme", "priority": "medium",
             "title": f"Refer to {top_scheme}",
             "rationale": "Institutional support cushions the household before default.",
             "expectedPdReduction": 0.25},
        ]
    if band in ("watch", "elevated"):
        return [
            {"id": "advisory", "type": "Advisory", "priority": "medium",
             "title": "Send preventive money-health nudge",
             "rationale": f"Early signal ({top_reason}) — coach before an EMI slips.",
             "expectedPdReduction": 0.2},
            {"id": "income", "type": "Income", "priority": "medium",
             "title": f"Suggest side income: {top_idea}",
             "rationale": "Builds a buffer while the trend is still mild.",
             "expectedPdReduction": 0.15},
            {"id": "monitor", "type": "Monitor", "priority": "low",
             "title": "Add to 30-day watch cadence",
             "rationale": "Tighter monitoring while the trend resolves.",
             "expectedPdReduction": 0.05},
        ]
    return [{"id": "monitor", "type": "Monitor", "priority": "low",
             "title": "Continue standard monitoring",
             "rationale": "Household finances healthy; no intervention needed.",
             "expectedPdReduction": 0.0}]


# ---- advisory copy ----------------------------------------------------------

def build_advisory(name, band, reasons, schemes, boost, profession):
    top_reason = reasons[0]["detail"] if reasons else "your finances are steady."
    scheme_names = ", ".join(s["name"] for s in schemes[:2]) if schemes else "support options"
    idea = boost["ideas"][0] if boost["ideas"] else None
    if band in ("stress", "severe", "watch", "elevated"):
        customer = (
            f"Hi {name}, a quick heads-up from your bank — we noticed {top_reason} "
            f"To stay comfortably ahead of your EMI, one practical option for a {profession.lower()} "
            f"like you is {idea['title'].lower() if idea else 'a small side income'}, which could add "
            f"around ₹{idea['estMonthly']:,}/month. You may also qualify for {scheme_names}. "
            f"No pressure — we're here to help you avoid a missed payment, not chase one."
        )
        internal = (
            f"Guardian flag on {name} ({profession}). Driver: {reasons[0]['label'] if reasons else 'n/a'}. "
            f"Monthly gap ≈ ₹{boost['monthlyGap']:,}. Recommend income-boost + scheme referral 6-12m ahead. "
            f"Log in Case Tracker."
        )
    else:
        customer = f"Hi {name}, your loan health looks good. We'll keep watching and flag anything early."
        internal = f"{name} healthy. Standard monitoring."
    return {"customerMessage": customer, "internalNote": internal,
            "generatedBy": "template (Claude API regenerates in production)"}
