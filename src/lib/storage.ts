import type { CostSettings, FeedRecord, WeightRecord } from './types';

const STORAGE_KEY = 'piglet-weight-feed-dashboard-v1';

export interface StoredFarmData {
  farmName: string;
  weightRecords: WeightRecord[];
  feedRecords: FeedRecord[];
  costSettings: CostSettings;
  savedAt: string;
}

export function saveFarmData(data: Omit<StoredFarmData, 'savedAt'>) {
  const payload: StoredFarmData = { ...data, savedAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  return payload.savedAt;
}

export function loadFarmData(): StoredFarmData | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredFarmData;
  } catch {
    return null;
  }
}

export function clearFarmData() {
  localStorage.removeItem(STORAGE_KEY);
}
