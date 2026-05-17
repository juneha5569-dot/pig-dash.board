import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';

interface FcrGaugeProps {
  label: string;
  value: number | null;
  max: number;
  suffix?: string;
  inverse?: boolean;
  description?: string;
  status?: string;
  details?: string[];
}

export function FcrGauge({ label, value, max, suffix = '', inverse, description, status, details }: FcrGaugeProps) {
  const numericValue = value ?? 0;
  const ratio = value === null ? 0 : Math.max(0, Math.min(100, inverse ? (1 - numericValue / max) * 100 : (numericValue / max) * 100));
  const data = [
    { name: 'value', value: ratio },
    { name: 'rest', value: 100 - ratio },
  ];

  return (
    <div className="gauge" title={description}>
      <ResponsiveContainer width="100%" height={145}>
        <PieChart>
          <Pie data={data} innerRadius={43} outerRadius={58} startAngle={210} endAngle={-30} paddingAngle={2} dataKey="value">
            <Cell fill={ratio >= 70 ? '#18b7a0' : ratio >= 45 ? '#38bdf8' : '#f97316'} />
            <Cell fill="var(--gauge-track)" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <strong>
        {value === null ? status ?? '계산 불가' : `${value}${suffix}`}
      </strong>
      <span>{label}</span>
      {details?.length ? (
        <div className="gauge-details">
          {details.map((detail) => <small key={detail}>{detail}</small>)}
        </div>
      ) : null}
    </div>
  );
}
