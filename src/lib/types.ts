// Data contract — mirrors the JSON emitted by model/train.py. Keep in sync.

export type RiskBand = "healthy" | "stable" | "watch" | "elevated" | "stress" | "severe";
export type AccountStatus = "performing" | "watch" | "stress" | "preventable";
export type Severity = "high" | "medium" | "low";
export type Priority = "high" | "medium" | "low";

export interface PortfolioAccount {
  id: string;
  borrowerName: string;
  sector: string;
  region: string;
  product: string;
  sanctionAmount: number;
  outstanding: number;
  healthScore: number;
  band: RiskBand;
  pd12m: number;
  emiDelayForecastMonths: number | null;
  leadTimeMonths: number | null;
  detectionLeadMonths: number | null;
  onWatchlist: boolean;
  status: AccountStatus;
  healthSpark: number[];
}

export interface TimelinePoint {
  month: string;
  income: number;
  salary: number;
  sideIncome: number;
  essentials: number;
  discretionary: number;
  savings: number;
  savingsRate: number;
  emiToIncome: number;
  emiDayBalance: number;
  discretionaryRatio: number;
  footprint: number;
  pd: number;
  healthScore: number;
}

export interface SpendingSlice {
  name: string;
  amount: number;
}

export interface IncomeComposition {
  salary: number;
  sideIncome: number;
  total: number;
  sideDetected: boolean;
}

export interface IncomeBoostIdea {
  id: string;
  category: string;
  title: string;
  detail: string;
  estMonthly: number;
  effort: string;
  source: string;
  closesGap: boolean;
}

export interface IncomeBoost {
  monthlyGap: number;
  coveredByTop: number;
  ideas: IncomeBoostIdea[];
}

export interface ReasonCode {
  code: string;
  label: string;
  detail: string;
  contribution: number;
  severity: Severity;
  source: string;
}

export interface TwinPoint {
  month: string;
  pd: number;
  buffer: number;
}

export interface TwinScenario {
  id: string;
  name: string;
  type: string;
  description: string;
  pdReduction: number;
  defaultAvoided: boolean;
  projected: TwinPoint[];
}

export interface DigitalTwin {
  months: string[];
  baseline: TwinPoint[];
  scenarios: TwinScenario[];
  currentPd: number;
}

export interface MatchedScheme {
  id: string;
  name: string;
  agency: string;
  type: string;
  description: string;
  benefitLine: string;
  eligibility: string[];
  fitScore: number;
  estimatedRelief: number;
  rationale: string;
}

export interface RecommendedAction {
  id: string;
  type: string;
  title: string;
  rationale: string;
  expectedPdReduction: number;
  priority: Priority;
}

export interface Advisory {
  customerMessage: string;
  internalNote: string;
  generatedBy: string;
}

export interface AccountDetail extends PortfolioAccount {
  borrower: {
    name: string;
    profession: string;
    city: string;
    age: number;
    employmentType: string;
    pan: string;
    monthlyIncome: number;
    loanType: string;
  };
  loan: {
    type: string;
    sanctionAmount: number;
    outstanding: number;
    emi: number;
    tenureMonths: number;
    monthsOnBook: number;
    roi: number;
  };
  timeline: TimelinePoint[];
  reasonCodes: ReasonCode[];
  spendingBreakdown: SpendingSlice[];
  incomeComposition: IncomeComposition;
  incomeBoost: IncomeBoost;
  twin: DigitalTwin;
  schemes: MatchedScheme[];
  recommendedActions: RecommendedAction[];
  advisory: Advisory;
  predictedDefaultMonth: string | null;
  groundTruthDefault: boolean;
}

export interface SectorBreakdown {
  sector: string;
  count: number;
  avgPd: number;
  watch: number;
}

export interface PortfolioSummary {
  generatedOn: string;
  accountsShown: number;
  modelTrainedOn: number;
  totalExposure: number;
  atRiskExposure: number;
  watchlistCount: number;
  stressCount: number;
  preventableCount: number;
  avgPreventionLeadMonths: number;
  preventableExposure: number;
  avgHealthScore: number;
  medianLeadTimeMonths: number;
  guardianRecall: number;
  auc: number;
  sectorBreakdown: SectorBreakdown[];
}

export interface ModelComparisonRow {
  name: string;
  auc: number;
  recall: number;
  accuracy: number;
  leadTimeMonths: number;
  note?: string;
}

export interface Metrics {
  model: {
    algorithm: string;
    horizonMonths: number;
    observedAtMonth: number;
    nTrain: number;
    nTest: number;
    nFeatures: number;
    portfolioDefaultRate: number;
    operatingThreshold: number;
  };
  headline: {
    auc: number;
    prAuc: number;
    recallAtPrecisionBands: { precision: number; recall: number; threshold: number }[];
    medianLeadTimeMonths: number;
    capturedInTopDecile: number;
    guardianRecall: number;
    guardianPrecision: number;
  };
  roc: { fpr: number; tpr: number }[];
  pr: { recall: number; precision: number }[];
  calibration: { meanPredicted: number; observed: number; count: number }[];
  leadTimeDistribution: { leadMonths: number; count: number }[];
  confusion: { tp: number; fp: number; tn: number; fn: number };
  featureImportance: { feature: string; label: string; importance: number }[];
  comparison: { guardian: ModelComparisonRow; baseline: ModelComparisonRow; naive: ModelComparisonRow };
}

export interface SchemeCatalogEntry {
  id: string;
  name: string;
  agency: string;
  type: string;
  description: string;
  benefitLine: string;
  eligibility: string[];
}
