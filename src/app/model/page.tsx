import { Gauge, Target, Timer, TrendingUp, Layers } from "lucide-react";
import { Card, CardBody, CardHeader, Meter, SectionHeading, StatTile } from "@/components/ui/primitives";
import { RocChart, PrChart, LeadTimeChart, CalibrationChart } from "@/components/model/ModelCharts";
import { metrics } from "@/lib/data";
import { cn } from "@/lib/utils";
import { formatPct } from "@/lib/utils";

export default function ModelQuality() {
  const m = metrics;
  const rows = [m.comparison.guardian, m.comparison.baseline, m.comparison.naive];
  const cm = m.confusion;
  const maxImp = Math.max(...m.featureImportance.map((f) => f.importance));

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Trust the numbers"
        title="Model Quality & Trust"
        description="Guardian is evaluated on metrics that survive an imbalanced default portfolio — not the raw accuracy that made the incumbent look '16–22%'. Every number below is on a held-out test set."
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <StatTile label="AUC-ROC" value={m.headline.auc.toFixed(3)} accent="primary" icon={<Gauge className="h-4 w-4" />} hint="Ranking power" />
        <StatTile label="PR-AUC" value={m.headline.prAuc.toFixed(3)} accent="info" icon={<TrendingUp className="h-4 w-4" />} hint="On imbalanced data" />
        <StatTile label="Recall of defaulters" value={formatPct(m.headline.guardianRecall, 0)} accent="primary" icon={<Target className="h-4 w-4" />} hint={`@ ${formatPct(m.headline.guardianPrecision, 0)} precision`} />
        <StatTile label="Median lead time" value={`${m.headline.medianLeadTimeMonths} mo`} accent="info" icon={<Timer className="h-4 w-4" />} hint="Warning before default" />
        <StatTile label="Top-decile capture" value={formatPct(m.headline.capturedInTopDecile, 0)} icon={<Layers className="h-4 w-4" />} hint="Defaults in riskiest 10%" />
      </div>

      {/* why not accuracy */}
      <Card>
        <CardHeader title="Why we don't report raw accuracy" subtitle="The metric trap, laid bare on this book." />
        <CardBody className="space-y-4">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-text-muted">
                  <th className="px-4 py-2 font-medium">Model</th>
                  <th className="px-4 py-2 text-right font-medium">Accuracy</th>
                  <th className="px-4 py-2 text-right font-medium">AUC</th>
                  <th className="px-4 py-2 text-right font-medium">Recall (defaults caught)</th>
                  <th className="px-4 py-2 text-right font-medium">Warning lead</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr
                    key={r.name}
                    className={cn("border-b border-border/60", i === 0 && "bg-primary/5")}
                  >
                    <td className="px-4 py-3 font-medium text-text-primary">{r.name}</td>
                    <td className="px-4 py-3 text-right tnum text-text-muted">{formatPct(r.accuracy, 1)}</td>
                    <td className="px-4 py-3 text-right tnum text-text-muted">{r.auc.toFixed(3)}</td>
                    <td className={cn("px-4 py-3 text-right tnum font-semibold", i === 0 ? "text-primary" : "text-risk-stress")}>
                      {formatPct(r.recall, 1)}
                    </td>
                    <td className="px-4 py-3 text-right tnum text-text-muted">{r.leadTimeMonths} mo</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="rounded-md border border-risk-stress/30 bg-risk-stress/5 p-4 text-sm text-text-primary">
            {m.comparison.naive.note}
          </div>
        </CardBody>
      </Card>

      {/* diagnostic charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="ROC curve" subtitle={`AUC ${m.headline.auc.toFixed(3)} — true-positive vs false-positive trade-off.`} />
          <CardBody><RocChart roc={m.roc} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Precision–Recall curve" subtitle={`PR-AUC ${m.headline.prAuc.toFixed(3)} — the honest curve for rare events.`} />
          <CardBody><PrChart pr={m.pr} prevalence={m.model.portfolioDefaultRate} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Early-warning lead time" subtitle="Months between first Guardian flag and the actual default. Green ≥ 12 mo." />
          <CardBody><LeadTimeChart dist={m.leadTimeDistribution} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Calibration" subtitle="Predicted PD vs observed default rate — close to the diagonal means trustworthy probabilities." />
          <CardBody><CalibrationChart calibration={m.calibration} /></CardBody>
        </Card>
      </div>

      {/* confusion + importance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Confusion matrix" subtitle={`At the operating threshold (${m.model.operatingThreshold.toFixed(2)} PD).`} />
          <CardBody>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "True positives", value: cm.tp, sub: "Defaults caught", accent: "text-primary border-primary/30 bg-primary/5" },
                { label: "False positives", value: cm.fp, sub: "False alarms", accent: "text-risk-watch border-risk-watch/30 bg-risk-watch/5" },
                { label: "False negatives", value: cm.fn, sub: "Defaults missed", accent: "text-risk-stress border-risk-stress/30 bg-risk-stress/5" },
                { label: "True negatives", value: cm.tn, sub: "Correctly cleared", accent: "text-text-muted border-border bg-background" },
              ].map((c) => (
                <div key={c.label} className={cn("rounded-md border p-4", c.accent)}>
                  <div className="tnum text-2xl font-semibold">{c.value.toLocaleString("en-IN")}</div>
                  <div className="mt-1 text-xs font-medium text-text-primary">{c.label}</div>
                  <div className="text-[11px] text-text-muted">{c.sub}</div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="What drives the model" subtitle="Feature importance — behavioural signals dominate static ones." />
          <CardBody className="space-y-2.5">
            {m.featureImportance.slice(0, 10).map((f) => (
              <div key={f.feature} className="flex items-center gap-3">
                <span className="w-44 shrink-0 text-xs text-text-primary">{f.label}</span>
                <Meter value={f.importance} max={maxImp} colorClass="bg-primary" className="h-2" />
                <span className="tnum w-10 shrink-0 text-right text-[11px] text-text-muted">
                  {(f.importance * 100).toFixed(0)}
                </span>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      {/* model card */}
      <Card>
        <CardHeader title="Model card" subtitle="Reproducible, synthetic, honest." />
        <CardBody>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3 lg:grid-cols-4">
            {[
              ["Algorithm", m.model.algorithm],
              ["Prediction horizon", `${m.model.horizonMonths} months`],
              ["Observed at", `Month ${m.model.observedAtMonth}`],
              ["Training loans", m.model.nTrain.toLocaleString("en-IN")],
              ["Test loans", m.model.nTest.toLocaleString("en-IN")],
              ["Features", `${m.model.nFeatures}`],
              ["Portfolio default rate", formatPct(m.model.portfolioDefaultRate, 1)],
              ["Operating threshold", m.model.operatingThreshold.toFixed(3)],
            ].map(([k, v]) => (
              <div key={k}>
                <div className="text-[11px] uppercase tracking-wide text-text-muted">{k}</div>
                <div className="tnum font-medium text-text-primary">{v}</div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
