import type { CostSettings, FeedRecord, WeightRecord } from './types';

export const sampleWeightRecords: WeightRecord[] = [
  { id: 'w-1', date: '2025-09-25', scaleKg: 8.12, cameraKg: 9.6, scaleOutlier: false, cameraOutlier: false, excluded: false, memo: '엑셀 무게측정 A3 기준' },
  { id: 'w-2', date: '2025-09-27', scaleKg: 10.13, cameraKg: 9.9, scaleOutlier: true, cameraOutlier: false, excluded: false, memo: '체중계 이상치 체크' },
  { id: 'w-3', date: '2025-09-29', scaleKg: 9.4, cameraKg: 10.5, scaleOutlier: false, cameraOutlier: false, excluded: false, memo: '' },
  { id: 'w-4', date: '2025-10-01', scaleKg: 10.16, cameraKg: 11.1, scaleOutlier: false, cameraOutlier: false, excluded: false, memo: '' },
  { id: 'w-5', date: '2025-10-04', scaleKg: 11.7, cameraKg: 13.3, scaleOutlier: false, cameraOutlier: false, excluded: false, memo: '' },
  { id: 'w-6', date: '2025-10-21', scaleKg: 23.35, cameraKg: 27.2, scaleOutlier: true, cameraOutlier: true, excluded: false, memo: '엑셀에서 양쪽 이상치 체크' },
];

export const sampleFeedRecords: FeedRecord[] = [
  { id: 'f-1', date: '2025-09-25', pigCount: 24, bagCount: 1, bagWeightKg: 20, feedRemainKg: 0, equalizedIntakeKg: 0, segmentId: '2', memo: '초기 재고 확인' },
  { id: 'f-2', date: '2025-09-26', pigCount: 24, bagCount: 1, bagWeightKg: 20, feedRemainKg: 14, equalizedIntakeKg: 0, segmentId: '3', memo: '1포대 급이' },
  { id: 'f-3', date: '2025-09-27', pigCount: 24, bagCount: 0, bagWeightKg: 20, feedRemainKg: 26, equalizedIntakeKg: 2.33, segmentId: '3', memo: '잔량 기준 소비' },
  { id: 'f-4', date: '2025-09-28', pigCount: 24, bagCount: 0, bagWeightKg: 20, feedRemainKg: 16, equalizedIntakeKg: 2.33, segmentId: '3', memo: '잔량 기준 소비' },
  { id: 'f-5', date: '2025-09-29', pigCount: 24, bagCount: 2, bagWeightKg: 20, feedRemainKg: 5, equalizedIntakeKg: 9.75, segmentId: '4', memo: '2포대 급이' },
  { id: 'f-6', date: '2025-09-30', pigCount: 24, bagCount: 0, bagWeightKg: 20, feedRemainKg: 34, equalizedIntakeKg: 9.75, segmentId: '4', memo: '잔량 기준 소비' },
  { id: 'f-7', date: '2025-10-01', pigCount: 24, bagCount: 0, bagWeightKg: 20, feedRemainKg: 22, equalizedIntakeKg: 9.75, segmentId: '4', memo: '잔량 기준 소비' },
  { id: 'f-8', date: '2025-10-02', pigCount: 24, bagCount: 1, bagWeightKg: 20, feedRemainKg: 9, equalizedIntakeKg: 9.75, segmentId: '4', memo: '1포대 급이' },
  { id: 'f-9', date: '2025-10-03', pigCount: 24, bagCount: 0, bagWeightKg: 20, feedRemainKg: 14, equalizedIntakeKg: 9.67, segmentId: '5', memo: '잔량 기준 소비' },
  { id: 'f-10', date: '2025-10-04', pigCount: 24, bagCount: 0, bagWeightKg: 20, feedRemainKg: 0, equalizedIntakeKg: 9.67, segmentId: '5', memo: '잔량 기준 소비' },
];

export const sampleCostSettings: CostSettings = {
  pricePerBag: 30000,
  bagWeightKg: 20,
  startDate: '2025-09-29',
  endDate: '2025-10-21',
  totalFeedIntakeKg: 120,
};
