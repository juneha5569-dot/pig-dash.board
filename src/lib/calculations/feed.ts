import type { FeedRecord } from '../types';
import { round } from './weight';

export interface FeedAnalysisRow {
  record: FeedRecord;
  suppliedKg: number;
  actualIntakeKg: number;
  perPigIntakeKg: number;
  cumulativeKg: number;
  calculationType: 'estimated' | 'insufficient';
  warning?: string;
}

export interface PeriodFeedConsumption {
  feedAddedKg: number;
  startRemainKg: number | null;
  endRemainKg: number | null;
  consumedKg: number | null;
  estimatedConsumedKg: number | null;
  calculationType: 'actual' | 'estimated' | 'insufficient';
}

interface FeedInterval {
  startDate: string;
  endDate: string;
  feedAddedKg: number;
  startRemainKg: number;
  endRemainKg: number;
  consumedKg: number;
  warning?: string;
}

export function getFeedSuppliedKg(record: FeedRecord) {
  return round(record.bagCount * record.bagWeightKg);
}

export function getTotalFeedSupplied(records: FeedRecord[], startDate?: string, endDate?: string) {
  return round(
    records
      .filter((record) => (!startDate || record.date >= startDate) && (!endDate || record.date <= endDate))
      .reduce((sum, record) => sum + getFeedSuppliedKg(record), 0),
  );
}

export function hasFeedInput(record: FeedRecord) {
  return record.bagCount > 0 || (record.feedRemainKg ?? 0) > 0;
}

function getParsedRemainKg(record: FeedRecord) {
  const value = record.feedRemainKg;
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function hasRemain(record: FeedRecord) {
  return getParsedRemainKg(record) !== null;
}

function getFeedIntervals(records: FeedRecord[]): FeedInterval[] {
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));
  const intervals: FeedInterval[] = [];
  let previousRemainRecord: FeedRecord | null = null;
  const debugRows: Array<Record<string, number | string | null | undefined>> = [];

  sorted.forEach((current) => {
    const currentRemainKg = getParsedRemainKg(current);
    debugRows.push({
      date: current.date,
      feedAddedKg: getFeedSuppliedKg(current),
      rawRemainKg: current.feedRemainKg,
      parsedRemainKg: currentRemainKg,
    });
    if (currentRemainKg === null) return;

    if (previousRemainRecord) {
      const startRecord = previousRemainRecord;
      const previousRemainKg = getParsedRemainKg(startRecord);
      if (previousRemainKg === null) return;
      const feedAddedKg = round(
        sorted
          .filter((record) => record.date >= startRecord.date && record.date < current.date)
          .reduce((sum, record) => sum + getFeedSuppliedKg(record), 0),
      );
      const startRemainKg = previousRemainKg;
      const endRemainKg = currentRemainKg;
      const consumedKg = round(startRemainKg + feedAddedKg - endRemainKg);
      intervals.push({
        startDate: startRecord.date,
        endDate: current.date,
        feedAddedKg,
        startRemainKg,
        endRemainKg,
        consumedKg,
        warning: consumedKg < 0
          ? '현재 잔량이 이전 잔량+추가급이량보다 많아 소비량이 음수로 계산되었습니다. 잔량 또는 추가급이 입력값을 확인하세요.'
          : undefined,
      });
    }

    previousRemainRecord = current;
  });

  const isDev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV;
  if (isDev) {
    console.log('[Feed remaining flow recalculated]', {
      rows: debugRows.map((row, index) => {
        const previous = index > 0 ? debugRows[index - 1] : null;
        const interval = intervals.find((item) => item.endDate === row.date);
        return {
          date: row.date,
          feedAddedKg: row.feedAddedKg,
          rawRemainKg: row.rawRemainKg,
          parsedRemainKg: row.parsedRemainKg,
          previousRemainKg: previous?.parsedRemainKg,
          previousFeedAddedKg: previous?.feedAddedKg,
          currentRemainKg: row.parsedRemainKg,
          estimatedConsumedKg: interval?.consumedKg,
          warning: interval?.warning,
        };
      }),
      intervals,
    });
  }

  return intervals;
}

export function getFeedAnalysisRows(records: FeedRecord[]): FeedAnalysisRow[] {
  let cumulativeKg = 0;
  const intervalsByEndDate = new Map(getFeedIntervals(records).map((interval) => [interval.endDate, interval]));

  return [...records]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((record) => {
      const suppliedKg = getFeedSuppliedKg(record);
      const interval = intervalsByEndDate.get(record.date);
      const actualIntakeKg = interval?.consumedKg ?? 0;
      cumulativeKg = round(cumulativeKg + actualIntakeKg);

      return {
        record,
        suppliedKg,
        actualIntakeKg,
        perPigIntakeKg: record.pigCount ? round(actualIntakeKg / record.pigCount, 3) : 0,
        cumulativeKg,
        calculationType: interval ? 'estimated' : 'insufficient',
        warning: interval?.warning,
      };
    });
}

export function getActualFeedIntake(record: FeedRecord) {
  return round(getFeedSuppliedKg(record));
}

export function getPerPigFeedIntake(record: FeedRecord) {
  return record.pigCount ? round(getActualFeedIntake(record) / record.pigCount, 3) : 0;
}

export function getTotalFeedIntake(records: FeedRecord[], startDate?: string, endDate?: string) {
  return round(
    getFeedAnalysisRows(records)
      .filter(({ record }) => (!startDate || record.date >= startDate) && (!endDate || record.date <= endDate))
      .reduce((sum, row) => sum + row.actualIntakeKg, 0),
  );
}

export function getPeriodFeedConsumption(records: FeedRecord[], startDate: string, endDate: string): PeriodFeedConsumption {
  const intervals = getFeedIntervals(records).filter((interval) => interval.startDate >= startDate && interval.endDate <= endDate);
  const feedAddedKg = round(intervals.reduce((sum, interval) => sum + interval.feedAddedKg, 0));
  const estimatedConsumedKg = round(intervals.reduce((sum, interval) => sum + interval.consumedKg, 0));
  const firstInterval = intervals[0];
  const lastInterval = intervals.at(-1);

  if (intervals.length) {
    return {
      feedAddedKg,
      startRemainKg: firstInterval.startRemainKg,
      endRemainKg: lastInterval?.endRemainKg ?? null,
      consumedKg: null,
      estimatedConsumedKg,
      calculationType: 'estimated',
    };
  }

  return {
    feedAddedKg,
    startRemainKg: null,
    endRemainKg: null,
    consumedKg: null,
    estimatedConsumedKg: null,
    calculationType: 'insufficient',
  };
}

export function getAveragePigCount(records: FeedRecord[]) {
  if (!records.length) return 0;
  return round(records.reduce((sum, record) => sum + record.pigCount, 0) / records.length, 0);
}
