// SafeGrid — GridForecast Hotspot Intelligence Module API
import Papa from 'papaparse';
import { HotspotCell, IncidentCategory } from '../../types';
import { getHotspots } from '../responder';

export async function getHotspotReport(topN = 5): Promise<HotspotCell[]> {
  const all = await getHotspots(3, 30);
  return all.slice(0, topN);
}

export function exportHotspotsAsCSV(hotspots: HotspotCell[]): string {
  const rows = hotspots.map(h => ({
    zone: h.id,
    lat: h.lat,
    lng: h.lng,
    incidentCount: h.incidentCount,
    dominantCategory: h.dominantCategory,
    avgSeverityScore: h.avgSeverityScore.toFixed(1),
    lastIncidentDate: h.lastIncidentDate.toISOString().split('T')[0],
    trend: h.trendDirection,
  }));
  return Papa.unparse(rows);
}

export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
