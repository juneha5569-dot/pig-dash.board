import type { ChartDataPoint, FeedRecord, SummaryMetrics, WeightRecord } from '../../lib/types';
import { getOutlierRecords } from '../../lib/calculations/summary';
import { FeedGainComboChart } from '../charts/FeedChart';
import { WeightChart } from '../charts/WeightChart';

interface ReportPreviewProps {
  farmName: string;
  metrics: SummaryMetrics;
  weights: WeightRecord[];
  feeds: FeedRecord[];
  chartData: ChartDataPoint[];
}

export function ReportPreview({ farmName, metrics, weights, feeds, chartData }: ReportPreviewProps) {
  const outliers = getOutlierRecords(weights);
  const interpretation =
    metrics.fcr <= 2
      ? '현재 구간은 사료 효율이 안정적이며 체중 증가 흐름도 양호합니다.'
      : 'FCR이 다소 높아 급이량, 잔량, 이상치 제외 여부를 함께 점검하는 것이 좋습니다.';

  return (
    <div className="view-stack">
      <section className="section-head no-print">
        <div>
          <h2>보고서 출력</h2>
          <p>미리보기 화면을 브라우저 인쇄로 저장하면 PDF 보고서로 사용할 수 있습니다.</p>
        </div>
        <button className="primary" onClick={() => window.print()}>인쇄 / PDF 저장</button>
      </section>
      <article className="report-page">
        <header>
          <p>자돈 무게·사료 효율 분석 보고서</p>
          <h2>{farmName}</h2>
          <span>{new Date().toLocaleDateString('ko-KR')} 생성</span>
        </header>
        <section className="report-summary">
          <div><span>ADG</span><strong>{metrics.adg} kg/일</strong></div>
          <div><span>ADFI</span><strong>{metrics.adfi} kg/두/일</strong></div>
          <div><span>FCR</span><strong>{metrics.fcr}</strong></div>
          <div><span>총 사료비</span><strong>{metrics.totalFeedCost.toLocaleString()}원</strong></div>
        </section>
        <section>
          <h3>체중 변화</h3>
          <WeightChart data={chartData} />
        </section>
        <section>
          <h3>사료 섭취 분석</h3>
          <FeedGainComboChart data={chartData} />
        </section>
        <section>
          <h3>이상치 목록</h3>
          <p>{outliers.length ? `${outliers.length}건의 이상치 후보가 있습니다.` : '이상치 후보가 없습니다.'}</p>
        </section>
        <section>
          <h3>사료비 분석</h3>
          <p>측정 {weights.length}건, 사료 기록 {feeds.length}건 기준 총 사료비는 {metrics.totalFeedCost.toLocaleString()}원입니다.</p>
        </section>
        <section>
          <h3>자동 해석</h3>
          <p>{interpretation}</p>
        </section>
      </article>
    </div>
  );
}
