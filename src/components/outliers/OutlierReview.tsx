import type { SummaryMetrics, WeightRecord } from '../../lib/types';
import { calculateSummary, getOutlierRecords } from '../../lib/calculations/summary';
import type { CostSettings, FeedRecord } from '../../lib/types';
import { getEstimatedSourceWeight } from '../../lib/calculations/weight';

interface OutlierReviewProps {
  weights: WeightRecord[];
  feeds: FeedRecord[];
  costSettings: CostSettings;
  metrics: SummaryMetrics;
  onChange: (records: WeightRecord[]) => void;
}

export function OutlierReview({ weights, feeds, costSettings, metrics, onChange }: OutlierReviewProps) {
  const included = calculateSummary(weights, feeds, costSettings, false);
  const outliers = getOutlierRecords(weights);

  const updateRecord = (id: string, patch: Partial<WeightRecord>) => {
    onChange(weights.map((record) => (record.id === id ? { ...record, ...patch } : record)));
  };

  const toggleMeasurement = (id: string, checked: boolean) => {
    const baseId = id.replace('-scale', '').replace('-camera', '');
    const isScale = id.endsWith('-scale');
    updateRecord(baseId, isScale ? { scaleOutlier: checked } : { cameraOutlier: checked });
  };

  const toggleWholeRow = (id: string, checked: boolean) => {
    const baseId = id.replace('-scale', '').replace('-camera', '');
    updateRecord(baseId, { excluded: checked });
  };

  const getRow = (id: string) => {
    const baseId = id.replace('-scale', '').replace('-camera', '');
    return weights.find((record) => record.id === baseId);
  };

  return (
    <div className="view-stack">
      <section className="section-head">
        <div>
          <h2>이상치 확인</h2>
          <p>체중계와 카메라 값을 각각 분석에 포함하거나 제외할 수 있습니다. 체크 변경 즉시 ADG/FCR 비교값이 갱신됩니다.</p>
        </div>
      </section>
      <div className="compare-grid">
        <article>
          <span>이상치 포함</span>
          <strong>ADG {included.adg} kg · FCR {included.fcr}</strong>
        </article>
        <article className="accent">
          <span>이상치 제외</span>
          <strong>ADG {metrics.adg} kg · FCR {metrics.fcr}</strong>
        </article>
        <article>
          <span>차이</span>
          <strong>ADG {(metrics.adg - included.adg).toFixed(3)} · FCR {(metrics.fcr - included.fcr).toFixed(2)}</strong>
        </article>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>날짜</th>
              <th>항목</th>
              <th>측정값</th>
              <th>분석 적용값</th>
              <th>차이율</th>
              <th>처리</th>
              <th>행 제외</th>
              <th>메모</th>
            </tr>
          </thead>
          <tbody>
            {outliers.map((record) => {
              const sourceRow = getRow(record.id);
              const sourceKey = record.source === '체중계' ? 'scale' : 'camera';
              const estimatedValue = sourceRow ? getEstimatedSourceWeight(weights, sourceRow, sourceKey) : null;
              const isChecked = record.source === '체중계' ? Boolean(sourceRow?.scaleOutlier) : Boolean(sourceRow?.cameraOutlier);
              const appliedValue = isChecked ? estimatedValue : record.value;
              return (
                <tr key={record.id} className="warn-row">
                  <td>{record.date}</td>
                  <td>{record.source}</td>
                  <td>{record.value} kg</td>
                  <td>{appliedValue ? `${appliedValue} kg` : '추정 불가'}</td>
                  <td>{record.differenceRate}%</td>
                  <td>
                    <label className="inline-check">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(event) => toggleMeasurement(record.id, event.target.checked)}
                      />
                      {isChecked ? '보정 적용' : '원값 사용'}
                    </label>
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      checked={Boolean(sourceRow?.excluded)}
                      onChange={(event) => toggleWholeRow(record.id, event.target.checked)}
                    />
                  </td>
                  <td>{record.memo || '-'}</td>
                </tr>
              );
            })}
            {!outliers.length && (
              <tr>
                <td colSpan={8}>검토할 이상치가 없습니다.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
