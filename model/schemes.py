"""
Scheme catalog + matcher for INDIVIDUAL / retail borrowers on the verge of default.
Real Indian schemes & bank facilities paraphrased for a synthetic demo (NOT official
advice). Matcher scores fit from loan type, income and stress band. Claude API
regenerates the rationale in production.
"""

from __future__ import annotations

SCHEME_CATALOG = [
    {
        "id": "restructure", "name": "RBI Retail Loan Restructuring", "agency": "Bank · RBI framework",
        "type": "Restructure",
        "description": "One-time EMI restructuring — tenor extension, step-down EMI or short moratorium — "
                       "keeping the loan standard while the household recovers.",
        "benefitLine": "Lower EMI / moratorium up to 24 months, no NPA tag",
        "eligibility": ["Loan standard as of last cycle", "Stress from an identifiable cause"],
    },
    {
        "id": "consolidate", "name": "Debt Consolidation Loan", "agency": "Bank",
        "type": "Refinance",
        "description": "Fold high-interest credit-card and multiple EMIs into one lower-rate loan — "
                       "cuts the monthly outgo immediately.",
        "benefitLine": "Single EMI, rate cut of 6–18% vs cards",
        "eligibility": ["Multiple active dues", "Salary account with the bank"],
    },
    {
        "id": "epfo", "name": "EPFO Advance Withdrawal", "agency": "EPFO",
        "type": "Support",
        "description": "Partial withdrawal from the provident-fund corpus for a genuine financial need — "
                       "bridges a temporary gap without new debt.",
        "benefitLine": "Up to 75% of PF balance, tax-friendly",
        "eligibility": ["Salaried with active EPF", "Qualifying reason"],
    },
    {
        "id": "pmay", "name": "PMAY Interest Subsidy (CLSS-style)", "agency": "MoHUA",
        "type": "Subsidy",
        "description": "Interest subsidy on a home loan for eligible income groups — directly lowers the "
                       "effective EMI on housing debt.",
        "benefitLine": "Interest subsidy up to ₹2.67 L",
        "eligibility": ["Home loan", "Household income within slab"],
    },
    {
        "id": "mudra", "name": "MUDRA / PMMY for a side venture", "agency": "MUDRA · SIDBI",
        "type": "Income",
        "description": "Collateral-free micro-loan to formalise a side business (the income-boost the "
                       "borrower is already capable of) so household income rises.",
        "benefitLine": "Up to ₹10 L (Tarun) to seed side income",
        "eligibility": ["Viable micro-business idea", "Udyam / informal enterprise"],
    },
    {
        "id": "skill", "name": "PM Vishwakarma / Skill India", "agency": "MSDE",
        "type": "Income",
        "description": "Subsidised certification & toolkit support to upskill — lifts base earning power "
                       "and opens freelance avenues.",
        "benefitLine": "Free certification + stipend, credit linkage",
        "eligibility": ["Working professional / artisan", "Enrolment in eligible course"],
    },
    {
        "id": "emi_cover", "name": "EMI Protection / Job-loss Cover", "agency": "Bank · Insurer",
        "type": "Support",
        "description": "Insurance rider that pays EMIs during job loss or medical emergency — a safety net "
                       "that prevents a shock from becoming a default.",
        "benefitLine": "Covers 3–6 EMIs on a trigger event",
        "eligibility": ["Salaried borrower", "Active loan"],
    },
    {
        "id": "counselling", "name": "Free Credit Counselling", "agency": "RBI · CFL",
        "type": "Support",
        "description": "No-cost financial counselling to rebuild a household budget and repayment plan — "
                       "arrests weak spending habits early.",
        "benefitLine": "Personalised budget & debt plan, free",
        "eligibility": ["Any borrower", "Voluntary"],
    },
]


def match_schemes(loan_type, income, band, top=4):
    out = []
    stressed = band in ("watch", "elevated", "stress", "severe")
    for s in SCHEME_CATALOG:
        fit, why = 38.0, []
        sid = s["id"]
        if sid == "restructure" and stressed:
            fit += 34; why.append("temporary, identifiable stress")
        if sid == "consolidate":
            fit += 26; why.append("cuts monthly outgo now")
        if sid == "epfo":
            fit += 20; why.append("PF corpus available")
        if sid == "pmay" and loan_type == "Home":
            fit += 40; why.append("home-loan borrower")
        if sid == "mudra":
            fit += 24 + (10 if income < 60000 else 0); why.append("seeds side income")
        if sid == "skill":
            fit += 22; why.append("raises earning power")
        if sid == "emi_cover" and stressed:
            fit += 24; why.append("shields against income shock")
        if sid == "counselling" and band in ("watch", "elevated"):
            fit += 18; why.append("early habit correction")
        if sid in ("restructure", "consolidate", "emi_cover") and band in ("stress", "severe"):
            fit += 8; why.append("near-term relief")
        fit = max(5.0, min(99.0, fit))
        relief = round(income * (2.5 if s["type"] in ("Restructure", "Refinance", "Support") else 1.5))
        out.append({"id": sid, "name": s["name"], "agency": s["agency"], "type": s["type"],
                    "description": s["description"], "benefitLine": s["benefitLine"],
                    "eligibility": s["eligibility"], "fitScore": round(fit),
                    "estimatedRelief": relief,
                    "rationale": ("Fit: " + "; ".join(why)) if why else "General eligibility"})
    out.sort(key=lambda d: -d["fitScore"])
    return out[:top]
