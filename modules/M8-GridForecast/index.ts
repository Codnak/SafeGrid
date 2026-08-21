import { HotspotCell } from './types';

export async function getHotspotReport(topN = 5): Promise<HotspotCell[]> {
  return [
    { id: '20.356_85.818', lat: 20.3559, lng: 85.8182, incidentCount: 6, dominantCategory: 'fire', avgSeverityScore: 92, lastIncidentDate: new Date(), trendDirection: 'up' },
    { id: '20.353_85.819', lat: 20.3526, lng: 85.8189, incidentCount: 4, dominantCategory: 'medical', avgSeverityScore: 88, lastIncidentDate: new Date(), trendDirection: 'up' },
    { id: '20.358_85.819', lat: 20.3582, lng: 85.8194, incidentCount: 3, dominantCategory: 'medical', avgSeverityScore: 78, lastIncidentDate: new Date(), trendDirection: 'flat' },
  ].slice(0, topN);
}

export function exportHotspotsAsCSV(hotspots: HotspotCell[]): string {
  const headers = 'zone,lat,lng,incidentCount,dominantCategory,avgSeverityScore,trend\n';
  const rows = hotspots.map(h => `${h.id},${h.lat},${h.lng},${h.incidentCount},${h.dominantCategory},${h.avgSeverityScore},${h.trendDirection}`).join('\n');
  return headers + rows;
}
