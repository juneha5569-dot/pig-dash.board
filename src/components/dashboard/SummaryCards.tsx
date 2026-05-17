import { AlertTriangle, BadgeDollarSign, Beef, Gauge, Scale, TrendingUp, Wheat } from 'lucide-react';
import type { SummaryMetrics } from '../../lib/types';
import { MetricCard } from '../layout/MetricCard';

const kg = (value: number) => `${value.toLocaleString()} kg`;
const won = (value: number) => `${value.toLocaleString()}원`;

export function SummaryCards({ metrics }: { metrics: SummaryMetrics }) {
  return (
    <div className="metric-grid">
      <MetricCard label="시작 평균체중" value={kg(metrics.startWeight)} hint="분석 첫 측정일" icon={<Scale size={19} />} />
      <MetricCard label="종료 평균체중" value={kg(metrics.endWeight)} hint="분석 마지막 측정일" icon={<Scale size={19} />} />
      <MetricCard label="두당 총 증체량" value={kg(metrics.perPigGain)} hint="개체당 기준" icon={<TrendingUp size={19} />} tone="good" />
      <MetricCard label="ADG" value={`${metrics.adg} kg/일`} hint={`${metrics.days}일 기준`} icon={<Gauge size={19} />} tone="good" />
      <MetricCard label="ADFI" value={`${metrics.adfi} kg/두/일`} hint="두당 일일 섭취" icon={<Wheat size={19} />} />
      <MetricCard label="전체 사료섭취량" value={kg(metrics.totalFeedIntake)} hint="입력 급이량 합계 기준" icon={<Wheat size={19} />} />
      <MetricCard label="총 사료비" value={won(metrics.totalFeedCost)} hint="현재 단가 기준" icon={<BadgeDollarSign size={19} />} />
      <MetricCard label="증체 kg당 사료비" value={won(metrics.feedCostPerGainKg)} hint="사료비 효율" icon={<Beef size={19} />} />
      <MetricCard label="이상치 개수" value={`${metrics.outlierCount}건`} hint="체크 또는 제외 데이터" icon={<AlertTriangle size={19} />} tone={metrics.outlierCount ? 'warning' : 'good'} />
    </div>
  );
}
