"""
Narrative layer — turns model outputs into the "common interpretation framework"
IDBI asked for: SHAP-derived reason codes in shared banker vocabulary, Digital-Twin
scenario projections, recommended actions, and advisory copy.

The advisory text here is template-generated for the offline demo; the app's
architecture regenerates it via the Claude API (see .env.local.example).
"""

from __future__ import annotations

# ---- scoring helpers --------------------------------------------------------

def health_from_pd(pd: float) -> int:
    """Map probability-of-default -> 0-100 health grade (patient-vitals metaphor)."""
    return int(round(100 * (1 - pd) ** 1.5))


def band_for(score: int) -> str:
    if score >= 80: return "healthy"
    if score >= 65: return "stable"
    if score >= 50: return "watch"
    if score >= 35: return "elevated"
    if score >= 20: return "stress"
    return "severe"


# ---- reason codes (SHAP -> banker language) ---------------------------------

# feature -> logical reason code
FEATURE_TO_CODE = {
    "util_current": "utilisation", "util_trend_6m": "utilisation",
    "gst_change_12m": "gst", "gst_trend_6m": "gst",
    "emiday_balance": "emi_balance", "emiday_balance_trend": "emi_balance",
    "bounced_mandates_6m": "bounced", "inflow_trend_6m": "inflow",
    "cash_withdrawal_ratio": "cash", "cash_withdrawal_trend": "cash",
    "sentiment_current": "sentiment", "sentiment_min_6m": "sentiment",
    "max_dpd_first12": "dpd", "sector_risk": "sector",
    "roi": "roi", "vintage_months": "vintage",
    "log_sanction": "exposure", "employees": "workforce",
}

CODE_META = {
    "utilisation": ("Working-capital limit utilisation creeping up", "internal bank"),
    "gst": ("GST turnover declining", "alternate / public GSTN"),
    "emi_balance": ("Thin balance cushion on EMI debit dates", "internal bank"),
    "bounced": ("Rising bounced mandates / auto-debit failures", "internal bank"),
    "inflow": ("Credit inflows drying up", "alternate / behavioural"),
    "cash": ("Cash withdrawals rising vs digital receipts", "alternate / behavioural"),
    "sentiment": ("Adverse sector / news sentiment", "unstructured (news via LLM)"),
    "dpd": ("Early delinquency (days-past-due) in recent cycles", "internal bank"),
    "sector": ("Elevated sector risk", "public-domain"),
    "roi": ("High interest burden on cashflows", "internal bank"),
    "vintage": ("Thin business vintage", "internal bank"),
    "exposure": ("Large exposure concentration", "internal bank"),
    "workforce": ("Small / concentrated workforce", "internal bank"),
}


def _detail(code: str, cur: dict, first: dict) -> str:
    if code == "utilisation":
        return f"Limit utilisation at {cur['utilisation']*100:.0f}% and trending up."
    if code == "gst":
        chg = (cur["gstTurnover"] / max(first["gstTurnover"], 1) - 1) * 100
        return f"GST turnover {chg:+.0f}% vs 12 months ago (now index {cur['gstTurnover']:.0f})."
    if code == "emi_balance":
        return f"Balance on EMI date only {cur['emiDayBalance']:.1f}× the instalment."
    if code == "bounced":
        return f"{cur['bouncedMandates']} bounced mandate(s) in the latest month."
    if code == "inflow":
        return "Monthly credit inflows on a declining trend."
    if code == "cash":
        return f"Cash withdrawals at {cur['cashWithdrawalRatio']*100:.0f}% of receipts, rising."
    if code == "sentiment":
        return f"Sector/news sentiment at {cur['sentiment']:+.2f} (adverse)."
    if code == "dpd":
        return "Days-past-due observed in recent billing cycles."
    if code == "sector":
        return "Sector-level stress elevates baseline risk."
    if code == "roi":
        return "Interest servicing consumes a high share of cashflow."
    if code == "vintage":
        return "Limited operating history amplifies downside risk."
    if code == "exposure":
        return "Concentrated exposure raises loss-given-default."
    if code == "workforce":
        return "Small team concentrates key-person risk."
    return ""


def reason_codes_for(shap_row, feat, feature_label, cur, first, top=5):
    """Aggregate native SHAP contributions to reason codes; return top risk-increasing ones."""
    agg: dict[str, float] = {}
    for j, fname in enumerate(feat):
        code = FEATURE_TO_CODE[fname]
        agg[code] = agg.get(code, 0.0) + float(shap_row[j])
    positive = {c: v for c, v in agg.items() if v > 0}
    if not positive:
        return []
    mx = max(positive.values())
    ranked = sorted(positive.items(), key=lambda kv: -kv[1])[:top]
    out = []
    for code, contrib in ranked:
        label, source = CODE_META[code]
        sev = "high" if contrib > 0.5 * mx else "medium" if contrib > 0.2 * mx else "low"
        out.append({
            "code": code, "label": label, "detail": _detail(code, cur, first),
            "contribution": round(contrib, 4), "severity": sev, "source": source,
        })
    return out


# ---- Digital Twin -----------------------------------------------------------

def build_twin(pd: float, band: str, schemes, is_default: bool):
    """Project the next 12 months with no action vs. with interventions."""
    months = [f"M{13 + k}" for k in range(12)]
    stressed = band in ("watch", "elevated", "stress", "severe")
    # baseline PD trajectory
    peak = min(0.96, pd * (1.9 if stressed else 1.0) + (0.15 if is_default else 0.0))
    baseline = []
    buf0 = max(0.4, 3.2 * (1 - pd))
    for k in range(12):
        frac = k / 11
        pk = pd + (peak - pd) * (frac ** 0.85) if stressed else pd * (1 - 0.15 * frac)
        buf = max(0.0, buf0 * (1 - 0.6 * frac)) if stressed else buf0 * (1 + 0.05 * frac)
        baseline.append({"month": months[k], "pd": round(pk, 4), "buffer": round(buf, 2)})

    scenarios = []
    picks = schemes[:2] if schemes else []
    reduction_by_type = {"Liquidity": 0.32, "Restructure": 0.42, "Guarantee": 0.22,
                         "Refinance": 0.30, "Subsidy": 0.18, "Equity/Support": 0.38}
    for s in picks:
        red = reduction_by_type.get(s["type"], 0.25)
        proj = []
        for k in range(12):
            frac = k / 11
            # intervention flattens the curve and pulls PD down toward pd*(1-red)
            target = pd * (1 - red)
            pk = baseline[k]["pd"] * (1 - red * (0.4 + 0.6 * frac))
            pk = max(target, pk)
            buf = baseline[k]["buffer"] + (buf0 * red) * frac
            proj.append({"month": months[k], "pd": round(pk, 4), "buffer": round(buf, 2)})
        scenarios.append({
            "id": s["id"], "name": s["name"], "type": s["type"],
            "description": s["description"],
            "pdReduction": round(red, 2),
            "defaultAvoided": bool(proj[-1]["pd"] < 0.30),
            "projected": proj,
        })
    # a combined "full recovery plan" scenario
    if len(picks) >= 2:
        red = min(0.6, reduction_by_type.get(picks[0]["type"], 0.25)
                  + 0.5 * reduction_by_type.get(picks[1]["type"], 0.25))
        proj = []
        for k in range(12):
            frac = k / 11
            target = pd * (1 - red)
            pk = max(target, baseline[k]["pd"] * (1 - red * (0.5 + 0.5 * frac)))
            proj.append({"month": months[k], "pd": round(pk, 4),
                         "buffer": round(baseline[k]["buffer"] + buf0 * red * frac, 2)})
        scenarios.append({
            "id": "combined", "name": "Combined recovery plan",
            "type": "Combined",
            "description": f"{picks[0]['name']} + {picks[1]['name']} applied together.",
            "pdReduction": round(red, 2),
            "defaultAvoided": bool(proj[-1]["pd"] < 0.30), "projected": proj,
        })
    return {"months": months, "baseline": baseline, "scenarios": scenarios,
            "currentPd": round(pd, 4)}


# ---- recommended actions ----------------------------------------------------

def build_actions(band: str, reasons, schemes):
    top_scheme = schemes[0]["name"] if schemes else "an eligible scheme"
    top_reason = reasons[0]["label"].lower() if reasons else "emerging stress"
    actions = []
    if band in ("stress", "severe"):
        actions = [
            {"id": "restructure", "type": "Restructure", "priority": "high",
             "title": "Initiate one-time restructuring",
             "rationale": f"Stress driven by {top_reason}; tenor relief keeps the account standard.",
             "expectedPdReduction": 0.40},
            {"id": "refer", "type": "Scheme", "priority": "high",
             "title": f"Refer to {top_scheme}",
             "rationale": "Institutional support injects liquidity before the account turns NPA.",
             "expectedPdReduction": 0.30},
            {"id": "call", "type": "Outreach", "priority": "high",
             "title": "RM outreach within 48 hours",
             "rationale": "Early corrective conversation — advise, don't just chase EMIs.",
             "expectedPdReduction": 0.10},
        ]
    elif band in ("watch", "elevated"):
        actions = [
            {"id": "advisory", "type": "Advisory", "priority": "medium",
             "title": "Send preventive health advisory",
             "rationale": f"Early signal ({top_reason}) — nudge before an EMI slips.",
             "expectedPdReduction": 0.18},
            {"id": "preapprove", "type": "Scheme", "priority": "medium",
             "title": f"Pre-approve {top_scheme}",
             "rationale": "Keep a liquidity option ready if signals worsen.",
             "expectedPdReduction": 0.15},
            {"id": "monitor", "type": "Monitor", "priority": "medium",
             "title": "Add to 30-day watch cadence",
             "rationale": "Tighter monitoring while the trend resolves.",
             "expectedPdReduction": 0.05},
        ]
    else:
        actions = [
            {"id": "monitor", "type": "Monitor", "priority": "low",
             "title": "Continue standard monitoring",
             "rationale": "Vitals healthy; no intervention needed.",
             "expectedPdReduction": 0.0},
        ]
    return actions


# ---- advisory copy (template; Claude API regenerates in production) ---------

def build_advisory(name, band, reasons, schemes, sector):
    top_reason = reasons[0]["detail"] if reasons else "your account vitals are steady."
    scheme_names = ", ".join(s["name"] for s in schemes[:2]) if schemes else "available support options"
    if band in ("stress", "severe", "watch", "elevated"):
        customer = (
            f"Dear {name} team, our early-warning system noticed a change worth acting on: "
            f"{top_reason} Rather than wait for an EMI to slip, we can help you stay ahead. "
            f"You may qualify for {scheme_names}, which can ease cashflow now. "
            f"Your relationship manager will reach out to walk through options — no penalty, just support."
        )
        internal = (
            f"Guardian flag on {name} ({sector}). Primary driver: "
            f"{reasons[0]['label'] if reasons else 'n/a'}. Recommend proactive intervention "
            f"(restructure / scheme referral) 6-12m ahead of projected stress. Log in Case Tracker."
        )
    else:
        customer = (
            f"Dear {name} team, your account is in good financial health. "
            f"We'll keep monitoring and let you know if anything needs attention."
        )
        internal = f"{name} healthy. Standard monitoring cadence."
    return {"customerMessage": customer, "internalNote": internal,
            "generatedBy": "template (Claude API regenerates in production)"}
