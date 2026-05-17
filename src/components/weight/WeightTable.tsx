import { Plus, Trash2 } from 'lucide-react';
import type { WeightRecord } from '../../lib/types';
import { getAverageWeightWithEstimation, getWeightDifference, getWeightDifferenceRate } from '../../lib/calculations/weight';
import { WeightTimeline } from './WeightTimeline';

interface WeightTableProps {
  records: WeightRecord[];
  onChange: (records: WeightRecord[]) => void;
}

export function WeightTable({ records, onChange }: WeightTableProps) {
  const update = (id: string, patch: Partial<WeightRecord>) => {
    onChange(records.map((record) => (record.id === id ? { ...record, ...patch } : record)));
  };

  const addRow = () => {
    onChange([
      ...records,
      {
        id: `w-${crypto.randomUUID()}`,
        date: new Date().toISOString().slice(0, 10),
        scaleKg: 0,
        cameraKg: 0,
        scaleOutlier: false,
        cameraOutlier: false,
        excluded: false,
        memo: '',
      },
    ]);
  };

  const removeRow = (id: string) => {
    if (confirm('이 측정 행을 삭제할까요?')) onChange(records.filter((record) => record.id !== id));
  };

  return (
    <div className="view-stack">
      <section className="section-head">
        <div>
          <h2>무게 측정</h2>
          <p>체중계와 카메라 값 바로 옆에서 이상치 여부를 체크하면 평균과 분석 지표가 즉시 바뀝니다.</p>
        </div>
        <button className="primary" onClick={addRow}>
          <Plus size={16} /> 행 추가
        </button>
      </section>
      <div className="table-wrap weight-table-wrap">
        <table>
          <thead>
            <tr>
              <th>날짜</th>
              <th>체중계 kg/두</th>
              <th>체중계 이상치</th>
              <th>카메라 kg/두</th>
              <th>카메라 이상치</th>
              <th>평균 kg/두</th>
              <th>차이</th>
              <th>행 전체 제외</th>
              <th>메모</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {records.map((record) => {
              const diffRate = getWeightDifferenceRate(record);
              const average = getAverageWeightWithEstimation(records, record);
              return (
                <tr key={record.id}>
                  <td><input type="date" value={record.date} onChange={(e) => update(record.id, { date: e.target.value })} /></td>
                  <td><input type="number" value={record.scaleKg} onChange={(e) => update(record.id, { scaleKg: Number(e.target.value) })} /></td>
                  <td>
                    <input
                      type="checkbox"
                      checked={record.scaleOutlier}
                      onChange={(e) => update(record.id, { scaleOutlier: e.target.checked })}
                      aria-label="체중계 이상치"
                    />
                  </td>
                  <td><input type="number" value={record.cameraKg} onChange={(e) => update(record.id, { cameraKg: Number(e.target.value) })} /></td>
                  <td>
                    <input
                      type="checkbox"
                      checked={record.cameraOutlier}
                      onChange={(e) => update(record.id, { cameraOutlier: e.target.checked })}
                      aria-label="카메라 이상치"
                    />
                  </td>
                  <td>{average ? `${average} kg` : '분석 제외'}</td>
                  <td>{getWeightDifference(record)} kg / {diffRate}%</td>
                  <td>
                    <input
                      type="checkbox"
                      checked={record.excluded}
                      onChange={(e) => update(record.id, { excluded: e.target.checked })}
                      aria-label="행 전체 제외"
                    />
                  </td>
                  <td><input value={record.memo} onChange={(e) => update(record.id, { memo: e.target.value })} /></td>
                  <td>
                    <button className="icon-button danger" onClick={() => removeRow(record.id)} title="삭제">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <WeightTimeline records={records} />
    </div>
  );
}
