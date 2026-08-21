export type CampusStatusLevel = 'calm' | 'elevated' | 'critical';

export interface StatusAPIResponse {
  activeCritical: number;
  activeHigh: number;
  activeMedium: number;
  activeLow: number;
  totalActive: number;
  campusStatus: CampusStatusLevel;
  lastUpdated: string;
}
