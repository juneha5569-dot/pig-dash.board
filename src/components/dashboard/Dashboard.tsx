import type { ChartDataPoint, SummaryMetrics } from '../../lib/types';
import { CostChart } from '../charts/CostChart';
import { FeedGainComboChart } from '../charts/FeedChart';
import { FcrGauge } from '../charts/FcrGauge';
import { WeightChart } from '../charts/WeightChart';
import { ChartCard } from '../layout/ChartCard';
import { SummaryCards } from './SummaryCards';

export function Dashboard({ metrics, chartData }: { metrics: SummaryMetrics; chartData: ChartDataPoint[] }) {
  return (
    <div className="view-stack">
      <section className="section-head">
        <div>
          <h2>홈 대시보드</h2>
          <p>체중 증가, 사료 섭취, 사료비 흐름을 한 화면에서 확인합니다.</p>
        </div>
      </section>
      <SummaryCards metrics={metrics} />
      <div className="gauge-grid fcr-compare-grid">
        <FcrGauge
          label={metrics.overallFcr.scale.label}
          value={metrics.overallFcr.scale.value}
          max={3}
          inverse
          status={metrics.overallFcr.scale.status}
          description="FCR은 낮을수록 사료효율이 좋습니다. 이 값은 첫 정상 측정일과 마지막 정상 측정일 사이의 총증체량과 현재 사료급이 행의 입력 급이량 합계를 기준으로 계산합니다."
          details={[
            `기간: ${metrics.overallFcr.scale.periodLabel}`,
            `전체 사료섭취량: ${metrics.overallFcr.scale.feedIntake ?? '-'}kg`,
            `총증체량: ${metrics.overallFcr.scale.totalGain ?? '-'}kg`,
            metrics.overallFcr.scale.basisLabel,
          ]}
        />
        <FcrGauge
          label={metrics.overallFcr.camera.label}
          value={metrics.overallFcr.camera.value}
          max={3}
          inverse
          status={metrics.overallFcr.camera.status}
          description="FCR은 낮을수록 사료효율이 좋습니다. 이 값은 첫 정상 측정일과 마지막 정상 측정일 사이의 총증체량과 현재 사료급이 행의 입력 급이량 합계를 기준으로 계산합니다."
          details={[
            `기간: ${metrics.overallFcr.camera.periodLabel}`,
            `전체 사료섭취량: ${metrics.overallFcr.camera.feedIntake ?? '-'}kg`,
            `총증체량: ${metrics.overallFcr.camera.totalGain ?? '-'}kg`,
            metrics.overallFcr.camera.basisLabel,
          ]}
        />
      </div>
      <p className="gauge-note">FCR은 낮을수록 사료효율이 좋습니다.</p>
      <div className="chart-grid">
        <ChartCard title="체중 변화 선그래프" description="체중계와 카메라 값을 함께 비교합니다." wide>
          <WeightChart data={chartData} />
        </ChartCard>
        <ChartCard title="누적 사료섭취량 vs 누적 증체량" wide>
          <FeedGainComboChart data={chartData} />
        </ChartCard>
        <ChartCard title="구간별 사료비">
          <CostChart data={chartData} />
        </ChartCard>
      </div>
    </div>
  );
}
