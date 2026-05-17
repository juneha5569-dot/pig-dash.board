import type { CostSettings, FeedRecord } from '../types';
import { getTotalFeedIntake } from './feed';
import { round } from './weight';

export function getFeedUnitPrice(settings: CostSettings) {
  return settings.bagWeightKg ? round(settings.pricePerBag / settings.bagWeightKg, 0) : 0;
}

export function getFeedCost(feedKg: number, settings: CostSettings) {
  return round(feedKg * getFeedUnitPrice(settings), 0);
}

export function getPeriodFeedCost(records: FeedRecord[], settings: CostSettings) {
  return getFeedCost(getTotalFeedIntake(records, settings.startDate, settings.endDate), settings);
}
