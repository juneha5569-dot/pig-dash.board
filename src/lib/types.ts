export type ViewKey =
  | 'dashboard'
  | 'weight'
  | 'feed'
  | 'outliers'
  | 'cost'
  | 'charts'
  | 'report';

export interface WeightRecord {
  id: string;
  date: string;
  scaleKg: number;
  cameraKg: number;
  scaleOutlier: boolean;
  cameraOutlier: boolean;
  excluded: boolean;
  memo: string;
}

export interface FeedRecord {
  id: string;
  date: string;
  pigCount: number;
  bagCount: number;
  bagWeightKg: number;
  feedRemainKg: number | null;
  equalizedIntakeKg: number;
  segmentId: string;
  memo: string;
}

export interface CostSettings {
  pricePerBag: number;
  bagWeightKg: number;
  startDate: string;
  endDate: string;
  totalFeedIntakeKg?: number;
}

export interface SummaryMetrics {
  startWeight: number;
  endWeight: number;
  totalGain: number;
  perPigGain: number;
  days: number;
  adg: number;
  adfi: number;
  fcr: number;
  fcrBasisLabel: string;
  fcrStartDate: string;
  fcrEndDate: string;
  fcrExcludedReason: string;
  totalFeedIntake: number;
  totalFeedCost: number;
  feedCostPerGainKg: number;
  outlierCount: number;
  matchRate: number;
  overallFcr: {
    scale: OverallFcrMetric;
    camera: OverallFcrMetric;
  };
}

export interface OverallFcrMetric {
  label: string;
  value: number | null;
  periodLabel: string;
  feedIntake: number | null;
  totalGain: number | null;
  basisLabel: string;
  status: string;
}

export interface ChartDataPoint {
  date: string;
  avgWeight: number;
  scaleKg: number;
  cameraKg: number;
  analysisAvgWeight: number | null;
  analysisScaleKg: number | null;
  analysisCameraKg: number | null;
  weightDiffKg: number;
  weightDiffRate: number;
  feedIntake: number;
  cumulativeFeed: number;
  cumulativeGain: number;
  adg: number | null;
  scaleAdg: number | null;
  cameraAdg: number | null;
  fcr: number | null;
  fcrLabel?: string;
  scaleFcr: number | null;
  scaleFcrLabel?: string;
  scaleFcrFeedIntake?: number;
  scaleFcrGain?: number;
  cameraFcr: number | null;
  cameraFcrLabel?: string;
  cameraFcrFeedIntake?: number;
  cameraFcrGain?: number;
  fcrFeedAddedKg?: number;
  fcrStartRemainKg?: number | null;
  fcrEndRemainKg?: number | null;
  fcrConsumedKg?: number | null;
  fcrEstimatedConsumedKg?: number | null;
  fcrCalculationType?: 'actual' | 'estimated' | 'insufficient';
  fcrFeedBasisLabel?: string;
  feedCost: number;
  hasOutlier: boolean;
}

export interface OutlierRecord {
  id: string;
  date: string;
  source: '체중계' | '카메라';
  value: number;
  counterpart: number;
  differenceRate: number;
  excluded: boolean;
  memo: string;
}
