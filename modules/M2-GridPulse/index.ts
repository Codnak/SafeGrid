import { LatLng, AlertRecord, MapIncidentPin } from './types';

export function haversineDistanceMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sin2dLat = Math.sin(dLat / 2) ** 2;
  const sin2dLng = Math.sin(dLng / 2) ** 2;
  const a2 =
    sin2dLat +
    Math.cos((a.lat * Math.PI) / 180) *
    Math.cos((b.lat * Math.PI) / 180) *
    sin2dLng;
  return R * 2 * Math.atan2(Math.sqrt(a2), Math.sqrt(1 - a2));
}

export function subscribeToAllIncidents(callback: (incidents: MapIncidentPin[]) => void): () => void {
  return () => {};
}

export function subscribeToAlerts(callback: (alerts: AlertRecord[]) => void): () => void {
  return () => {};
}
