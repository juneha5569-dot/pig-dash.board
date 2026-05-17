import { Plus, Trash2 } from 'lucide-react';
import type { FeedRecord } from '../../lib/types';
import { getFeedAnalysisRows } from '../../lib/calculations/feed';

interface FeedTableProps {
  records: FeedRecord[];
  onChange: (records: FeedRecord[]) => void;
}

export function FeedTable({ records, onChange }: FeedTableProps) {
  const update = (id: string, patch: Partial<FeedRecord>) => {
    onChange(records.map((record) => (record.id === id ? { ...record, ...patch } : record)));
  };

  const updateBagCount = (id: string, value: string) => {
    const wholeBags = Math.max(0, Math.trunc(Number(value) || 0));
    update(id, { bagCount: wholeBags });
  };

  const addRow = () => {
    onChange([
      ...records,
      {
        id: `f-${crypto.randomUUID()}`,
        date: new Date().toISOString().slice(0, 10),
        pigCount: 0,
        bagCount: 0,
        bagWeightKg: 20,
        feedRemainKg: null,
        equalizedIntakeKg: 0,
        segmentId: '',
        memo: '',
      },
    ]);
  };

  const removeRow = (id: string) => {
    if (confirm('이 사료 급이 행을 삭제할까요?')) onChange(records.filter((record) => record.id !== id));
  };

  const rows = getFeedAnalysisRows(records);

  return (
    <div className="view-stack">
      <section className="section-head">
        <div>
          <h2>사료 급이</h2>
          <p title="해당일 추가급이량은 당일에 모두 먹었다고 계산되지 않습니다. 이전 기록일의 잔량과 추가급이량, 현재 기록일의 잔량을 비교하여 이전 기록일~현재 기록일 사이의 추정 소비량을 계산합니다.">
            해당일 추정 잔량과 추가급이량만 입력하면, 프로그램이 이전 기록일~현재 기록일의 추정 소비량을 자동 계산합니다.
          </p>
        </div>
        <button className="primary" onClick={addRow}>
          <Plus size={16} /> 행 추가
        </button>
      </section>
      <div className="table-wrap feed-table-wrap">
        <table>
          <colgroup>
            <col className="col-date" />
            <col className="col-small" />
            <col className="col-small" />
            <col className="col-small" />
            <col className="col-amount" />
            <col className="col-amount" />
            <col className="col-consume" />
            <col className="col-amount" />
            <col className="col-amount" />
            <col className="col-memo" />
            <col className="col-action" />
          </colgroup>
          <thead>
            <tr>
              <th>날짜</th>
              <th>두수</th>
              <th>포대수</th>
              <th>포대중량</th>
              <th>해당일 추가급이량</th>
              <th>해당일 추정 잔량(kg)</th>
              <th>추정 소비량</th>
              <th>두당 섭취</th>
              <th>누적</th>
              <th>메모</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map(({ record, suppliedKg, actualIntakeKg, perPigIntakeKg, cumulativeKg, calculationType, warning }) => (
              <tr key={record.id} className={perPigIntakeKg > 3 || actualIntakeKg < 0 ? 'warn-row' : ''}>
                <td><input type="date" value={record.date} onChange={(e) => update(record.id, { date: e.target.value })} /></td>
                <td><input type="number" value={record.pigCount} onChange={(e) => update(record.id, { pigCount: Number(e.target.value) })} /></td>
                <td>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={Math.trunc(record.bagCount)}
                    onChange={(e) => updateBagCount(record.id, e.target.value)}
                    onBlur={(e) => updateBagCount(record.id, e.target.value)}
                  />
                </td>
                <td><input type="number" value={record.bagWeightKg} onChange={(e) => update(record.id, { bagWeightKg: Number(e.target.value) })} /></td>
                <td>{suppliedKg} kg</td>
                <td>
                  <input
                    type="number"
                    placeholder="선택"
                    value={record.feedRemainKg ?? ''}
                    onChange={(e) => update(record.id, { feedRemainKg: e.target.value === '' ? null : Number(e.target.value) })}
                  />
                </td>
                <td>
                  {calculationType === 'insufficient' ? '다음 잔량 기록 후 계산' : `${actualIntakeKg} kg`}
                  {calculationType === 'estimated' && <span className="muted-tag">추정</span>}
                  {warning && <div className="input-warning">{warning}</div>}
                </td>
                <td>{perPigIntakeKg} kg</td>
                <td>{cumulativeKg} kg</td>
                <td><input value={record.memo} onChange={(e) => update(record.id, { memo: e.target.value })} /></td>
                <td>
                  <button className="icon-button danger" onClick={() => removeRow(record.id)} title="삭제">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
