import type { CostSettings, FeedRecord, SummaryMetrics, WeightRecord } from '../../lib/types';
import { calculateSummary } from '../../lib/calculations/summary';
import { getFeedCost, getFeedUnitPrice } from '../../lib/calculations/cost';
import { getTotalFeedIntake } from '../../lib/calculations/feed';

interface CostAnalysisProps {
  settings: CostSettings;
  feeds: FeedRecord[];
  weights: WeightRecord[];
  metrics: SummaryMetrics;
  onChange: (settings: CostSettings) => void;
}

export function CostAnalysis({ settings, feeds, weights, metrics, onChange }: CostAnalysisProps) {
  const selectedWeights = weights.filter((record) => record.date >= settings.startDate && record.date <= settings.endDate);
  const periodFeed = getTotalFeedIntake(feeds, settings.startDate, settings.endDate);
  const periodCost = getFeedCost(periodFeed, settings);
  const periodMetrics = calculateSummary(
    selectedWeights,
    feeds,
    { ...settings, totalFeedIntakeKg: periodFeed },
    true,
  );
  const perPigCost = periodMetrics.totalGain && metrics.perPigGain ? Math.round(periodCost / Math.max(1, periodMetrics.totalGain / Math.max(metrics.perPigGain, 1))) : 0;
  const selectedPeriod = `${settings.startDate} ~ ${settings.endDate}`;
  const fcrPeriod = periodMetrics.fcrStartDate && periodMetrics.fcrEndDate ? `${periodMetrics.fcrStartDate} ~ ${periodMetrics.fcrEndDate}` : '-';

  return (
    <div className="view-stack">
      <section className="section-head">
        <div>
          <h2>사료단가 분석</h2>
          <p>포대 단가와 기간을 조정해 구간별 사료비와 증체 효율을 확인합니다.</p>
        </div>
      </section>
      <div className="form-grid">
        <label>포대당 가격<input type="number" value={settings.pricePerBag} onChange={(e) => onChange({ ...settings, pricePerBag: Number(e.target.value) })} /></label>
        <label>포대중량<input type="number" value={settings.bagWeightKg} onChange={(e) => onChange({ ...settings, bagWeightKg: Number(e.target.value) })} /></label>
        <label>kg당 단가<input value={`${getFeedUnitPrice(settings).toLocaleString()}원`} readOnly /></label>
        <label>분석 시작일<input type="date" value={settings.startDate} onChange={(e) => onChange({ ...settings, startDate: e.target.value })} /></label>
        <label>분석 종료일<input type="date" value={settings.endDate} onChange={(e) => onChange({ ...settings, endDate: e.target.value })} /></label>
      </div>
      <div className="period-split">
        <span>사용자가 선택한 기간: {selectedPeriod}</span>
        <span>실제 FCR 계산 기준: {fcrPeriod}</span>
        {periodMetrics.fcrExcludedReason && <span className="warning-note">제외 사유: {periodMetrics.fcrExcludedReason}</span>}
      </div>
      <div className="metric-grid compact-metrics">
        <article><span>선택 구간 총 사료요구량</span><strong>{periodFeed.toLocaleString()} kg</strong></article>
        <article><span>선택 구간 총 사료비</span><strong>{periodCost.toLocaleString()}원</strong></article>
        <article><span>마리당 사료비</span><strong>{perPigCost.toLocaleString()}원</strong></article>
        <article><span>증체 kg당 사료비</span><strong>{periodMetrics.feedCostPerGainKg.toLocaleString()}원</strong></article>
        <article><span>구간 FCR</span><strong>{periodMetrics.fcr}</strong></article>
        <article><span>구간 ADG</span><strong>{periodMetrics.adg} kg</strong></article>
      </div>
    </div>
  );
}
