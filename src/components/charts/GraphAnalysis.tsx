import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend, Scatter, ScatterChart } from 'recharts';
import type { ChartDataPoint } from '../../lib/types';
import { CostChart } from './CostChart';
import { FeedBarChart, FeedGainComboChart } from './FeedChart';
import { WeightChart } from './WeightChart';
import { ChartCard } from '../layout/ChartCard';

export function GraphAnalysis({ data }: { data: ChartDataPoint[] }) {
  return (
    <div className="view-stack">
      <section className="section-head">
        <div>
          <h2>그래프 분석</h2>
          <p>체중, 사료, FCR, 이상치 흐름을 카드형 그래프로 비교합니다.</p>
        </div>
      </section>
      <div className="chart-grid">
        <ChartCard title="체중 변화 선그래프" wide><WeightChart data={data} /></ChartCard>
        <ChartCard title="날짜별 사료소비량"><FeedBarChart data={data} /></ChartCard>
        <ChartCard title="누적 사료섭취량 / 누적 증체량" wide><FeedGainComboChart data={data} /></ChartCard>
        <ChartCard title="ADG 변화">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line dataKey="adg" name="보정 평균 ADG" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4 }} connectNulls={false} />
              <Line dataKey="scaleAdg" name="체중계 ADG" stroke="#2563eb" strokeWidth={2} strokeDasharray="5 4" dot={{ r: 3 }} connectNulls={false} />
              <Line dataKey="cameraAdg" name="카메라 ADG" stroke="#14b8a6" strokeWidth={2} strokeDasharray="3 4" dot={{ r: 3 }} connectNulls={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="구간별 사료비"><CostChart data={data} /></ChartCard>
        <ChartCard title="이상치 표시 그래프" wide>
          <ResponsiveContainer width="100%" height={260}>
            <ScatterChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
              <XAxis dataKey="date" />
              <YAxis dataKey="avgWeight" />
              <Tooltip />
              <Legend />
              <Scatter name="정상/이상치" data={data} fill="#f97316" />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
