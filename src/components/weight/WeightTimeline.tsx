import type { WeightRecord } from '../../lib/types';
import { getAverageWeightWithEstimation, getWeightDifferenceRate } from '../../lib/calculations/weight';

export function WeightTimeline({ records }: { records: WeightRecord[] }) {
  return (
    <section className="timeline">
      {[...records].sort((a, b) => a.date.localeCompare(b.date)).map((record) => (
        <article key={record.id} className={record.excluded ? 'muted' : ''}>
          <span className="dot" />
          <div>
            <strong>{record.date}</strong>
            <p>
              평균 {getAverageWeightWithEstimation(records, record)} kg/두 · 차이율 {getWeightDifferenceRate(record)}%
            </p>
            {record.memo && <small>{record.memo}</small>}
          </div>
        </article>
      ))}
    </section>
  );
}
