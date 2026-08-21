import { StatusAPIResponse } from './types';

export async function getCampusStatus(): Promise<StatusAPIResponse> {
  return {
    activeCritical: 0,
    activeHigh: 1,
    activeMedium: 2,
    activeLow: 1,
    totalActive: 4,
    campusStatus: 'calm',
    lastUpdated: new Date().toLocaleTimeString(),
  };
}
