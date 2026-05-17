import type { WeightRecord } from '../types';

export type WeightSource = 'scale' | 'camera';

export function round(value: number, digits = 2) {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function getAverageWeight(record: WeightRecord, excludeOutliers = true) {
  if (excludeOutliers && record.excluded) return 0;
  const values: number[] = [];
  if (!(excludeOutliers && record.scaleOutlier)) values.push(record.scaleKg);
  if (!(excludeOutliers && record.cameraOutlier)) values.push(record.cameraKg);
  if (!values.length) return 0;
  return round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function getSourceValue(record: WeightRecord, source: WeightSource) {
  return source === 'scale' ? record.scaleKg : record.cameraKg;
}

export function isSourceOutlier(record: WeightRecord, source: WeightSource) {
  return source === 'scale' ? record.scaleOutlier : record.cameraOutlier;
}

function daysBetween(start: string, end: string) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Math.max(0, Math.round(ms / 86400000));
}

function estimateSourceValue(records: WeightRecord[], index: number, source: WeightSource) {
  const current = records[index];
  const previous = [...records]
    .slice(0, index)
    .reverse()
    .find((record) => !record.excluded && !isSourceOutlier(record, source) && getSourceValue(record, source) > 0);
  const next = records
    .slice(index + 1)
    .find((record) => !record.excluded && !isSourceOutlier(record, source) && getSourceValue(record, source) > 0);

  if (!previous || !next) return null;

  const totalDays = daysBetween(previous.date, next.date);
  const targetDays = daysBetween(previous.date, current.date);
  if (!totalDays) return null;

  const previousValue = getSourceValue(previous, source);
  const nextValue = getSourceValue(next, source);
  return round(previousValue + ((nextValue - previousValue) * targetDays) / totalDays);
}

export function getEstimatedSourceWeight(records: WeightRecord[], record: WeightRecord, source: WeightSource) {
  if (record.excluded) return null;
  if (!isSourceOutlier(record, source)) return getSourceValue(record, source);

  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));
  const index = sorted.findIndex((item) => item.id === record.id);
  if (index < 0) return null;

  return estimateSourceValue(sorted, index, source);
}

export function getAverageWeightWithEstimation(
  records: WeightRecord[],
  record: WeightRecord,
  excludeOutliers = true,
) {
  if (excludeOutliers && record.excluded) return 0;
  if (!excludeOutliers) return getAverageWeight(record, false);

  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));
  const index = sorted.findIndex((item) => item.id === record.id);
  if (index < 0) return getAverageWeight(record, true);

  const values = (['scale', 'camera'] as WeightSource[])
    .map((source) => getEstimatedSourceWeight(sorted, record, source))
    .filter((value): value is number => typeof value === 'number' && value > 0);

  if (!values.length) return 0;
  return round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function getWeightDifference(record: WeightRecord) {
  return round(Math.abs(record.scaleKg - record.cameraKg));
}

export function getWeightDifferenceRate(record: WeightRecord) {
  const avg = (record.scaleKg + record.cameraKg) / 2;
  return avg ? round((getWeightDifference(record) / avg) * 100, 1) : 0;
}

export function getAnalysisWeights(records: WeightRecord[], excludeMarked = true) {
  return [...records]
    .filter((record) => !excludeMarked || getAverageWeightWithEstimation(records, record, true) > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getOutlierCount(records: WeightRecord[]) {
  return records.filter((record) => record.scaleOutlier || record.cameraOutlier || record.excluded).length;
}
