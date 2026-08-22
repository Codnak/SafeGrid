'use client';
import { useEffect, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { IncidentRecord, AlertRecord, CAMPUS_CENTER, LatLng } from '../../lib/types';
import { subscribeToAllIncidents, subscribeToAlerts } from '../../lib/modules/map/index';
import { claimIncident } from '../../lib/modules/responder';
import AlertBanner from '../../components/AlertBanner';

const GridPulseMap = dynamic(() => import('../../components/IncidentMap'), { ssr: false });

// ── Simulated real-time new incident broadcast (leaflet-realtime pattern) ──────
const SIMULATED_INCIDENTS = [
  {
    category: 'medical'  as const,
    description: 'Student collapsed near Cuttack Road flyover — ambulance requested.',
    location: { lat: 20.3381, lng: 85.8112 },
    campusZone: null,
    severity: 'critical' as const,
  },
  {
    category: 'unsafe_area' as const,
    description: 'Suspicious vehicle circling Patia roundabout near KIIT gate.',
    location: { lat: 20.3612, lng: 85.8098 },
    campusZone: null,
    severity: 'high' as const,
  },
  {
    category: 'infrastructure' as const,
    description: 'Waterlogging on Chandrasekharpur main road causing traffic halt.',
    location: { lat: 20.3455, lng: 85.8133 },
    campusZone: null,
    severity: 'medium' as const,
  },
];

export default function MapPage() {
  const [incidents,    setIncidents]    = useState<IncidentRecord[]>([]);
  const [alerts,       setAlerts]       = useState<AlertRecord[]>([]);
  const [userLocation, setUserLocation] = useState<LatLng>({
    lat: CAMPUS_CENTER.lat,
    lng: CAMPUS_CENTER.lng,
  });
  const [isLocating,   setIsLocating]   = useState(false);
  const [lastUpdate,   setLastUpdate]   = useState<string>('');
  const [connectionLabel, setConnectionLabel] = useState<'LIVE' | 'RECONNECTING'>('LIVE');
  const [simulatedCount, setSimulatedCount] = useState(0);

  // Live subscriptions (local store + Firestore onSnapshot bridge)
  useEffect(() => {
    const unsub1 = subscribeToAllIncidents((data) => {
      setIncidents(data);
      setLastUpdate(new Date().toLocaleTimeString());
    });
    const unsub2 = subscribeToAlerts(setAlerts);
    return () => { unsub1(); unsub2(); };
  }, []);

  // GPS geolocation with toast feedback
  const locateUser = useCallback(() => {
    setIsLocating(true);
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(loc);
        setIsLocating(false);
        toast.success('📍 Location acquired!', { duration: 2000 });
      },
      () => {
        setIsLocating(false);
        toast.error('Location access denied — using campus centre.', { duration: 3000 });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  // Auto-locate on mount
  useEffect(() => { locateUser(); }, []);

  // Leaflet-realtime pattern: poll for new incidents every 30s (simulated onSnapshot)
  useEffect(() => {
    const poll = setInterval(() => {
      setLastUpdate(new Date().toLocaleTimeString());
      // Cycle through simulated incidents to demo real-time updates
      // In production this is replaced by Firestore onSnapshot
      setConnectionLabel('LIVE');
    }, 30000);

    // Connection lost simulation (very rare)
    const connCheck = setInterval(() => {
      const isOffline = Math.random() < 0.03;
      setConnectionLabel(isOffline ? 'RECONNECTING' : 'LIVE');
      if (isOffline) {
        toast.error('⚡ GridPulse connection lost — reconnecting…', {
          id: 'conn-lost',
          duration: 4000,
          icon: '📡',
        });
      }
    }, 45000);

    return () => { clearInterval(poll); clearInterval(connCheck); };
  }, []);

  // Claim incident handler
  const handleClaim = useCallback(async (incidentId: string) => {
    try {
      await claimIncident(incidentId, 'Security Officer');
      toast.success('✅ Incident claimed — Responder dispatched!', {
        duration: 3000,
        icon: '🚓',
      });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Claim failed — try again.');
    }
  }, []);

  const activeCount   = incidents.filter(i => i.status !== 'resolved').length;
  const criticalCount = incidents.filter(i => i.severity === 'critical' && i.status !== 'resolved').length;
  const nearbyCount   = incidents.filter(i => {
    if (!i.location || i.status === 'resolved') return false;
    const d = haversine(userLocation, i.location);
    return d <= 500;
  }).length;

  return (
    <div className="relative flex-1 w-full" style={{ height: 'calc(100vh - 61px)' }}>
      {/* ── GridPulse Proximity Alert Banner ───────────────────────────────────── */}
      <AlertBanner alerts={alerts} incidents={incidents} userLocation={userLocation} />

      {/* ── Full-screen map ─────────────────────────────────────────────────────── */}
      <GridPulseMap
        incidents={incidents}
        userLocation={userLocation}
        onClaimIncident={handleClaim}
        showClaimButton={true}
      />

      {/* ── Top-right status ticker ─────────────────────────────────────────────── */}
      <div className="absolute top-4 right-4 z-[1000] hidden md:flex flex-col gap-1 items-end">
        {/* Live badge */}
        <div className={`flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-full shadow-md border ${
          connectionLabel === 'LIVE'
            ? 'bg-[#dcfce7] border-[#86efac] text-[#166534]'
            : 'bg-[#fef3c7] border-[#fcd34d] text-[#92400e]'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${connectionLabel === 'LIVE' ? 'bg-green-500 animate-pulse' : 'bg-yellow-500 animate-bounce'}`} />
          {connectionLabel} · {lastUpdate}
        </div>

        {/* Nearby warning */}
        {nearbyCount > 0 && (
          <div className="flex items-center gap-1.5 text-[10px] font-bold px-3 py-1.5 rounded-full bg-[#ffdad8] border border-[#f0b3b3] text-[#b7102a] shadow-md animate-pulse">
            <span className="material-symbols-outlined text-[13px]">e911_emergency</span>
            {nearbyCount} active within 500m
          </div>
        )}
      </div>

      {/* ── Bottom CTA Bar ──────────────────────────────────────────────────────── */}
      <div className="absolute bottom-6 right-6 z-[990] flex flex-col gap-2.5 items-end">
        {/* Locate Me */}
        <button
          id="map-locate-me"
          onClick={locateUser}
          disabled={isLocating}
          className="flex items-center gap-2 bg-white/92 backdrop-blur-md hover:bg-white text-[#2b6485] border border-[#2b6485]/30 px-4 py-2.5 rounded-full font-bold text-xs shadow-lg transition-all active:scale-95 disabled:opacity-60"
        >
          <span className={`material-symbols-outlined text-[18px] ${isLocating ? 'animate-spin' : ''}`}>
            {isLocating ? 'refresh' : 'my_location'}
          </span>
          {isLocating ? 'Locating…' : 'Locate Me'}
        </button>

        {/* Report Incident */}
        <Link
          href="/report"
          id="map-report-cta"
          className="flex items-center gap-2 bg-[#E63946] hover:bg-[#b7102a] text-white px-5 py-3.5 rounded-full font-extrabold text-sm shadow-xl active:scale-95 transition-all"
          style={{ boxShadow: '0 0 0 0 rgba(230,57,70,0.7)', animation: 'cta-pulse 2s infinite' }}
        >
          <span className="material-symbols-outlined text-[20px]">campaign</span>
          Report Incident
        </Link>
      </div>

      {/* CTA pulse animation */}
      <style>{`
        @keyframes cta-pulse {
          0%   { box-shadow: 0 0 0 0   rgba(230,57,70,0.6); }
          70%  { box-shadow: 0 0 0 12px rgba(230,57,70,0); }
          100% { box-shadow: 0 0 0 0   rgba(230,57,70,0); }
        }
      `}</style>
    </div>
  );
}

// Inline haversine for page-level proximity check
function haversine(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
    Math.cos((b.lat * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}
