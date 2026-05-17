import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ChartDataPoint } from '../../lib/types';

export function WeightChart({ data }: { data: ChartDataPoint[] }) {
  const weights = data
    .flatMap((point) => [point.analysisScaleKg, point.analysisCameraKg, point.analysisAvgWeight])
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
  const minWeight = weights.length ? Math.max(0, Math.floor(Math.min(...weights) - 0.5)) : 0;
  const maxWeight = weights.length ? Math.ceil(Math.max(...weights) + 0.5) : 30;

  return (
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
        <XAxis dataKey="date" />
        <YAxis yAxisId="weight" domain={[minWeight, maxWeight]} label={{ value: 'kg/두', angle: -90, position: 'insideLeft' }} />
        <YAxis yAxisId="diff" orientation="right" domain={[0, 'dataMax + 0.5']} label={{ value: '차이 kg', angle: 90, position: 'insideRight' }} />
        <Tooltip
          formatter={(value, name) => {
            const suffix = name === '차이' ? ' kg' : ' kg/두';
            return [`${Number(value).toFixed(2)}${suffix}`, name];
          }}
        />
        <Legend />
        <Bar yAxisId="diff" dataKey="weightDiffKg" name="차이" fill="#fb923c" radius={[5, 5, 0, 0]} opacity={0.62} />
        <Line yAxisId="weight" type="monotone" dataKey="analysisScaleKg" name="체중계 보정값" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} connectNulls={false} />
        <Line yAxisId="weight" type="monotone" dataKey="analysisCameraKg" name="카메라 보정값" stroke="#14b8a6" strokeWidth={3} dot={{ r: 4 }} connectNulls={false} />
        <Line yAxisId="weight" type="monotone" dataKey="analysisAvgWeight" name="분석 평균 kg/두" stroke="#0f172a" strokeDasharray="5 5" strokeWidth={2} dot={false} connectNulls={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
