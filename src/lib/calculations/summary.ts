import type { ChartDataPoint, CostSettings, FeedRecord, OutlierRecord, OverallFcrMetric, SummaryMetrics, WeightRecord } from '../types';
import { getFeedCost } from './cost';
import { getAveragePigCount, getFeedAnalysisRows, getPeriodFeedConsumption, getTotalFeedSupplied } from './feed';
import {
  getAnalysisWeights,
  getAverageWeight,
  getAverageWeightWithEstimation,
  getEstimatedSourceWeight,
  getOutlierCount,
  getSourceValue,
  getWeightDifference,
  getWeightDifferenceRate,
  round,
  type WeightSource,
} from './weight';

function daysBetween(start?: string, end?: string) {
  if (!start || !end) return 0;
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Math.max(1, Math.round(ms / 86400000));
}

function daysOffset(start?: string, target?: string) {
  if (!start || !target) return 0;
  const ms = new Date(target).getTime() - new Date(start).getTime();
  return Math.max(0, Math.round(ms / 86400000));
}

function toShortDate(date: string) {
  return date.slice(5);
}

function isNormalSourceFcrMeasurement(record: WeightRecord, source: WeightSource) {
  const isOutlier = source === 'scale' ? record.scaleOutlier : record.cameraOutlier;
  return !record.excluded && !isOutlier && getSourceValue(record, source) > 0;
}

function getPigCountAtDate(feedRecords: FeedRecord[], date: string) {
  const sortedFeeds = [...feedRecords].sort((a, b) => a.date.localeCompare(b.date));
  const nearest = [...sortedFeeds].reverse().find((record) => record.date <= date);
  return nearest?.pigCount ?? getAveragePigCount(feedRecords);
}

function getFeedBasisLabel(calculationType: 'actual' | 'estimated' | 'insufficient') {
  if (calculationType === 'actual') return '잔량 반영 소비량 기준';
  if (calculationType === 'estimated') return '잔량 흐름 기준 추정 소비량';
  return '사료 소비량 정보 부족';
}

function buildFcrSegments(weightRecords: WeightRecord[], feedRecords: FeedRecord[], source: WeightSource) {
  const filteredMeasurements = [...weightRecords]
    .filter((record) => isNormalSourceFcrMeasurement(record, source))
    .sort((a, b) => a.date.localeCompare(b.date));

  const segments = filteredMeasurements.slice(1).map((current, index) => {
    const previous = filteredMeasurements[index];
    const feedConsumption = getPeriodFeedConsumption(feedRecords, previous.date, current.date);
    const feedIntake = feedConsumption.consumedKg ?? feedConsumption.estimatedConsumedKg;
    const previousTotalWeight = getSourceValue(previous, source) * getPigCountAtDate(feedRecords, previous.date);
    const currentTotalWeight = getSourceValue(current, source) * getPigCountAtDate(feedRecords, current.date);
    const gain = round(Math.max(0, currentTotalWeight - previousTotalWeight));
    const fcr = gain && feedIntake !== null ? round(feedIntake / gain, 2) : null;

    return {
      startDate: previous.date,
      endDate: current.date,
      label: `${toShortDate(previous.date)}~${toShortDate(current.date)}`,
      feedIntake: feedIntake ?? 0,
      feedAddedKg: feedConsumption.feedAddedKg,
      startRemainKg: feedConsumption.startRemainKg,
      endRemainKg: feedConsumption.endRemainKg,
      consumedKg: feedConsumption.consumedKg,
      estimatedConsumedKg: feedConsumption.estimatedConsumedKg,
      calculationType: feedConsumption.calculationType,
      feedBasisLabel: getFeedBasisLabel(feedConsumption.calculationType),
      gain,
      fcr,
    };
  });

  const isDev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV;
  if (isDev) {
    const excludedDates = [...weightRecords]
      .filter((record) => record.excluded || (source === 'scale' ? record.scaleOutlier : record.cameraOutlier))
      .map((record) => record.date);
    console.log(`[${source === 'scale' ? '체중계' : '카메라'} FCR segments]`, {
      totalMeasurements: weightRecords.length,
      normalMeasurementDates: filteredMeasurements.map((record) => record.date),
      normalMeasurementCount: filteredMeasurements.length,
      excludedDates,
      segments,
    });
  }

  return { filteredMeasurements, segments };
}

function buildComparableFcrSegments(weightRecords: WeightRecord[], feedRecords: FeedRecord[]) {
  const filteredMeasurements = [...weightRecords]
    .filter((record) => isNormalSourceFcrMeasurement(record, 'scale') && isNormalSourceFcrMeasurement(record, 'camera'))
    .sort((a, b) => a.date.localeCompare(b.date));

  const segments = filteredMeasurements.slice(1).map((current, index) => {
    const previous = filteredMeasurements[index];
    const feedConsumption = getPeriodFeedConsumption(feedRecords, previous.date, current.date);
    const feedIntake = feedConsumption.consumedKg ?? feedConsumption.estimatedConsumedKg;
    const previousPigCount = getPigCountAtDate(feedRecords, previous.date);
    const currentPigCount = getPigCountAtDate(feedRecords, current.date);
    const scaleGain = round(Math.max(0, getSourceValue(current, 'scale') * currentPigCount - getSourceValue(previous, 'scale') * previousPigCount));
    const cameraGain = round(Math.max(0, getSourceValue(current, 'camera') * currentPigCount - getSourceValue(previous, 'camera') * previousPigCount));

    return {
      startDate: previous.date,
      endDate: current.date,
      label: `${toShortDate(previous.date)}~${toShortDate(current.date)}`,
      feedIntake: feedIntake ?? 0,
      feedAddedKg: feedConsumption.feedAddedKg,
      startRemainKg: feedConsumption.startRemainKg,
      endRemainKg: feedConsumption.endRemainKg,
      consumedKg: feedConsumption.consumedKg,
      estimatedConsumedKg: feedConsumption.estimatedConsumedKg,
      calculationType: feedConsumption.calculationType,
      feedBasisLabel: getFeedBasisLabel(feedConsumption.calculationType),
      scaleGain,
      scaleFcr: scaleGain && feedIntake !== null ? round(feedIntake / scaleGain, 2) : null,
      cameraGain,
      cameraFcr: cameraGain && feedIntake !== null ? round(feedIntake / cameraGain, 2) : null,
    };
  });

  const isDev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV;
  if (isDev) {
    console.log('[공통 구간 FCR segments]', {
      totalMeasurements: weightRecords.length,
      commonMeasurementDates: filteredMeasurements.map((record) => record.date),
      excludedDates: weightRecords
        .filter((record) => record.excluded || record.scaleOutlier || record.cameraOutlier)
        .map((record) => record.date),
      segments,
    });
  }

  return { filteredMeasurements, segments };
}

function getOverallSourceFcr(weightRecords: WeightRecord[], feedRecords: FeedRecord[], source: WeightSource, totalFeedIntake: number): OverallFcrMetric {
  const label = `${source === 'scale' ? '체중계' : '카메라'} 기준 전체 FCR`;
  const filteredMeasurements = [...weightRecords]
    .filter((record) => isNormalSourceFcrMeasurement(record, source))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (filteredMeasurements.length < 2) {
    return {
      label,
      value: null,
      periodLabel: '-',
      feedIntake: null,
      totalGain: null,
      basisLabel: '입력 급이량 합계 기준',
      status: '계산 불가',
    };
  }

  const start = filteredMeasurements[0];
  const end = filteredMeasurements[filteredMeasurements.length - 1];
  const startPigCount = getPigCountAtDate(feedRecords, start.date);
  const endPigCount = getPigCountAtDate(feedRecords, end.date);
  const totalGain = round(Math.max(0, getSourceValue(end, source) * endPigCount - getSourceValue(start, source) * startPigCount));
  const periodLabel = `${toShortDate(start.date)}~${toShortDate(end.date)}`;
  const basisLabel = '입력 급이량 합계 기준';

  if (totalGain <= 0) {
    return {
      label,
      value: null,
      periodLabel,
      feedIntake: totalFeedIntake,
      totalGain,
      basisLabel,
      status: '증체량 부족',
    };
  }

  if (!Number.isFinite(totalFeedIntake)) {
    return {
      label,
      value: null,
      periodLabel,
      feedIntake: null,
      totalGain,
      basisLabel,
      status: '사료소비량 정보 부족',
    };
  }

  return {
    label,
    value: round(totalFeedIntake / totalGain, 2),
    periodLabel,
    feedIntake: totalFeedIntake,
    totalGain,
    basisLabel,
    status: '입력 급이량 합계 기준',
  };
}

export function calculateSummary(
  weightRecords: WeightRecord[],
  feedRecords: FeedRecord[],
  costSettings: CostSettings,
  excludeOutliers = true,
): SummaryMetrics {
  const weights = getAnalysisWeights(weightRecords, excludeOutliers);
  const periodWeights = [...weightRecords].sort((a, b) => a.date.localeCompare(b.date));
  const start = weights[0];
  const end = weights[weights.length - 1];
  const startWeight = start ? getAverageWeightWithEstimation(weightRecords, start, excludeOutliers) : 0;
  const endWeight = end ? getAverageWeightWithEstimation(weightRecords, end, excludeOutliers) : 0;
  const perPigGain = round(Math.max(0, endWeight - startWeight));
  const days = daysBetween(periodWeights[0]?.date, periodWeights[periodWeights.length - 1]?.date);
  const startPigCount = start ? getPigCountAtDate(feedRecords, start.date) : getAveragePigCount(feedRecords);
  const endPigCount = end ? getPigCountAtDate(feedRecords, end.date) : getAveragePigCount(feedRecords);
  const pigCount = getAveragePigCount(feedRecords);
  const totalGain = start && end ? round(Math.max(0, endWeight * endPigCount - startWeight * startPigCount)) : 0;
  const totalFeedIntake = getTotalFeedSupplied(feedRecords);
  const adg = days ? round(perPigGain / days, 3) : 0;
  const adfi = days && pigCount ? round(totalFeedIntake / pigCount / days, 3) : 0;

  const { segments: comparableFcrSegments } = buildComparableFcrSegments(weightRecords, feedRecords);
  const overallFcr = {
    scale: getOverallSourceFcr(weightRecords, feedRecords, 'scale', totalFeedIntake),
    camera: getOverallSourceFcr(weightRecords, feedRecords, 'camera', totalFeedIntake),
  };
  const fcr = totalGain ? round(totalFeedIntake / totalGain, 2) : 0;
  const fcrBasisLabel = '평균체중 기준 전체 FCR';
  const firstFcrSegment = comparableFcrSegments[0];
  const lastFcrSegment = comparableFcrSegments.at(-1);

  const totalFeedCost = getFeedCost(totalFeedIntake, costSettings);
  const feedCostPerGainKg = totalGain ? round(totalFeedCost / totalGain, 0) : 0;
  const avgDiffRate = weightRecords.length
    ? weightRecords.reduce((sum, record) => sum + getWeightDifferenceRate(record), 0) / weightRecords.length
    : 0;

  return {
    startWeight,
    endWeight,
    totalGain,
    perPigGain,
    days,
    adg,
    adfi,
    fcr,
    fcrBasisLabel,
    fcrStartDate: firstFcrSegment?.startDate ?? '',
    fcrEndDate: lastFcrSegment?.endDate ?? '',
    fcrExcludedReason: getFcrExcludedReason(weightRecords, comparableFcrSegments),
    totalFeedIntake,
    totalFeedCost,
    feedCostPerGainKg,
    outlierCount: getOutlierCount(weightRecords),
    matchRate: round(Math.max(0, 100 - avgDiffRate), 1),
    overallFcr,
  };
}

function getAggregateFcr(fcrSegments: ReturnType<typeof buildFcrSegments>['segments']) {
  const feedIntake = round(fcrSegments.reduce((sum, segment) => sum + segment.feedIntake, 0));
  const gain = round(fcrSegments.reduce((sum, segment) => sum + segment.gain, 0));
  return gain ? round(feedIntake / gain, 2) : null;
}

function getAggregateComparableFcr(fcrSegments: ReturnType<typeof buildComparableFcrSegments>['segments'], source: WeightSource) {
  const feedIntake = round(fcrSegments.reduce((sum, segment) => sum + segment.feedIntake, 0));
  const gain = round(fcrSegments.reduce((sum, segment) => sum + (source === 'scale' ? segment.scaleGain : segment.cameraGain), 0));
  return gain ? round(feedIntake / gain, 2) : null;
}

function getFcrExcludedReason(weightRecords: WeightRecord[], fcrSegments: ReturnType<typeof buildComparableFcrSegments>['segments']) {
  const latestWeight = [...weightRecords].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  const lastFcrEndDate = fcrSegments.at(-1)?.endDate;
  if (!latestWeight || !lastFcrEndDate || latestWeight.date <= lastFcrEndDate) return '';
  if (latestWeight.scaleOutlier || latestWeight.cameraOutlier || latestWeight.excluded) {
    return `${latestWeight.date}은 이상치 체크로 FCR 계산에서 제외`;
  }
  return `${latestWeight.date}은 유효한 FCR 구간을 만들 수 없어 제외`;
}

export function buildChartData(
  weightRecords: WeightRecord[],
  feedRecords: FeedRecord[],
  costSettings: CostSettings,
): ChartDataPoint[] {
  const weights = [...weightRecords].sort((a, b) => a.date.localeCompare(b.date));
  const feedRows = getFeedAnalysisRows(feedRecords);
  const { segments: comparableFcrSegments } = buildComparableFcrSegments(weights, feedRecords);
  const fcrByEndDate = new Map(comparableFcrSegments.map((segment) => [segment.endDate, segment]));
  const firstAnalysisRecord = weights.find((record) => getAverageWeightWithEstimation(weights, record, true) > 0);
  const firstWeight = firstAnalysisRecord ? getAverageWeightWithEstimation(weights, firstAnalysisRecord, true) : 0;
  const firstScaleRecord = weights.find((record) => getEstimatedSourceWeight(weights, record, 'scale'));
  const firstCameraRecord = weights.find((record) => getEstimatedSourceWeight(weights, record, 'camera'));
  const firstScaleWeight = firstScaleRecord ? getEstimatedSourceWeight(weights, firstScaleRecord, 'scale') : null;
  const firstCameraWeight = firstCameraRecord ? getEstimatedSourceWeight(weights, firstCameraRecord, 'camera') : null;
  let lastValidGain = 0;

  const rawData = weights.map((record) => {
    const cumulativeFeed = feedRows
      .filter((feed) => feed.record.date <= record.date)
      .reduce((sum, feed) => sum + feed.actualIntakeKg, 0);
    const dailyFeed = feedRows
      .filter((feed) => feed.record.date === record.date)
      .reduce((sum, feed) => sum + feed.actualIntakeKg, 0);
    const avgWeight = getAverageWeight(record, false);
    const analysisWeight = getAverageWeightWithEstimation(weights, record, true);
    const scaleWeight = getEstimatedSourceWeight(weights, record, 'scale');
    const cameraWeight = getEstimatedSourceWeight(weights, record, 'camera');
    if (analysisWeight > 0) {
      lastValidGain = Math.max(0, analysisWeight - firstWeight);
    }
    const cumulativeGain = round(lastValidGain * getAveragePigCount(feedRecords));
    const days = firstAnalysisRecord && record.date > firstAnalysisRecord.date ? daysBetween(firstAnalysisRecord.date, record.date) : 1;
    const adg = days ? round(lastValidGain / days, 3) : 0;
    let scaleAdg: number | null = null;
    let cameraAdg: number | null = null;
    if (scaleWeight && firstScaleWeight && firstScaleRecord) {
      const scaleDays = record.date > firstScaleRecord.date ? daysBetween(firstScaleRecord.date, record.date) : 1;
      scaleAdg = round(Math.max(0, scaleWeight - firstScaleWeight) / scaleDays, 3);
    }
    if (cameraWeight && firstCameraWeight && firstCameraRecord) {
      const cameraDays = record.date > firstCameraRecord.date ? daysBetween(firstCameraRecord.date, record.date) : 1;
      cameraAdg = round(Math.max(0, cameraWeight - firstCameraWeight) / cameraDays, 3);
    }
    const fcrSegment = fcrByEndDate.get(record.date);
    const fcrValues = [fcrSegment?.scaleFcr, fcrSegment?.cameraFcr].filter((value): value is number => value !== null && value !== undefined);

    return {
      date: record.date.slice(5),
      avgWeight,
      scaleKg: record.scaleKg,
      cameraKg: record.cameraKg,
      analysisAvgWeight: analysisWeight > 0 ? analysisWeight : null,
      analysisScaleKg: scaleWeight,
      analysisCameraKg: cameraWeight,
      weightDiffKg: getWeightDifference(record),
      weightDiffRate: getWeightDifferenceRate(record),
      feedIntake: round(dailyFeed),
      cumulativeFeed: round(cumulativeFeed),
      cumulativeGain,
      adg,
      scaleAdg,
      cameraAdg,
      fcr: fcrValues.length ? round(fcrValues.reduce((sum, value) => sum + value, 0) / fcrValues.length, 2) : null,
      fcrLabel: fcrSegment?.label,
      scaleFcr: fcrSegment?.scaleFcr ?? null,
      scaleFcrLabel: fcrSegment?.label,
      scaleFcrFeedIntake: fcrSegment?.feedIntake,
      scaleFcrGain: fcrSegment?.scaleGain,
      cameraFcr: fcrSegment?.cameraFcr ?? null,
      cameraFcrLabel: fcrSegment?.label,
      cameraFcrFeedIntake: fcrSegment?.feedIntake,
      cameraFcrGain: fcrSegment?.cameraGain,
      fcrFeedAddedKg: fcrSegment?.feedAddedKg,
      fcrStartRemainKg: fcrSegment?.startRemainKg,
      fcrEndRemainKg: fcrSegment?.endRemainKg,
      fcrConsumedKg: fcrSegment?.consumedKg,
      fcrEstimatedConsumedKg: fcrSegment?.estimatedConsumedKg,
      fcrCalculationType: fcrSegment?.calculationType,
      fcrFeedBasisLabel: fcrSegment?.feedBasisLabel,
      feedCost: getFeedCost(dailyFeed, costSettings),
      hasOutlier: record.scaleOutlier || record.cameraOutlier || record.excluded,
    };
  });

  const chartData = rawData.map((point, index) => {
    const record = weights[index];
    return {
      ...point,
      adg: record.scaleOutlier || record.cameraOutlier || record.excluded
        ? interpolateChartValue(rawData, weights, index, 'adg', (candidate) => !candidate.scaleOutlier && !candidate.cameraOutlier && !candidate.excluded)
        : point.adg,
      scaleAdg: record.scaleOutlier || record.excluded
        ? interpolateChartValue(rawData, weights, index, 'scaleAdg', (candidate) => !candidate.scaleOutlier && !candidate.excluded)
        : point.scaleAdg,
      cameraAdg: record.cameraOutlier || record.excluded
        ? interpolateChartValue(rawData, weights, index, 'cameraAdg', (candidate) => !candidate.cameraOutlier && !candidate.excluded)
        : point.cameraAdg,
    };
  });

  const isDev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV;
  if (isDev) {
    console.log('[FCR chart recalculated]', {
      graphRecalculated: true,
      outlierStates: weights.map((record) => ({
        date: record.date,
        scaleOutlier: record.scaleOutlier,
        cameraOutlier: record.cameraOutlier,
        excluded: record.excluded,
      })),
      fcrChartData: chartData
        .filter((point) => point.fcrLabel)
        .map((point) => ({
          segment: point.fcrLabel,
          feedAddedKg: point.fcrFeedAddedKg,
          startRemainKg: point.fcrStartRemainKg,
          endRemainKg: point.fcrEndRemainKg,
          consumedKg: point.fcrConsumedKg,
          estimatedConsumedKg: point.fcrEstimatedConsumedKg,
          scaleGain: point.scaleFcrGain,
          scaleFcr: point.scaleFcr,
          cameraGain: point.cameraFcrGain,
          cameraFcr: point.cameraFcr,
          basis: point.fcrFeedBasisLabel,
        })),
    });
  }

  return chartData;
}

function interpolateChartValue(
  data: ChartDataPoint[],
  records: WeightRecord[],
  index: number,
  key: 'adg' | 'scaleAdg' | 'cameraAdg',
  isUsable: (record: WeightRecord) => boolean,
) {
  const previousIndex = records
    .slice(0, index)
    .map((record, offset) => ({ record, index: offset }))
    .reverse()
    .find(({ record, index: candidateIndex }) => isUsable(record) && data[candidateIndex][key] !== null)?.index;
  const nextIndex = records
    .slice(index + 1)
    .map((record, offset) => ({ record, index: index + offset + 1 }))
    .find(({ record, index: candidateIndex }) => isUsable(record) && data[candidateIndex][key] !== null)?.index;

  if (previousIndex === undefined || nextIndex === undefined) return null;

  const previousValue = data[previousIndex][key];
  const nextValue = data[nextIndex][key];
  if (previousValue === null || nextValue === null) return null;

  const totalDays = daysOffset(records[previousIndex].date, records[nextIndex].date);
  const targetDays = daysOffset(records[previousIndex].date, records[index].date);
  if (!totalDays) return previousValue;

  return round(previousValue + ((nextValue - previousValue) * targetDays) / totalDays, 3);
}

export function getOutlierRecords(records: WeightRecord[]): OutlierRecord[] {
  return records
    .flatMap((record) => {
      const diff = getWeightDifferenceRate(record);
      const rows: OutlierRecord[] = [];
      if (record.scaleOutlier || record.excluded) {
        rows.push({
          id: `${record.id}-scale`,
          date: record.date,
          source: '체중계',
          value: record.scaleKg,
          counterpart: record.cameraKg,
          differenceRate: diff,
          excluded: record.excluded || record.scaleOutlier,
          memo: record.memo,
        });
      }
      if (record.cameraOutlier || record.excluded) {
        rows.push({
          id: `${record.id}-camera`,
          date: record.date,
          source: '카메라',
          value: record.cameraKg,
          counterpart: record.scaleKg,
          differenceRate: diff,
          excluded: record.excluded || record.cameraOutlier,
          memo: record.memo,
        });
      }
      return rows;
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}
