'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useAuth } from '../../lib/auth';
import { IncidentRecord, AlertRecord, CAMPUS_CENTER } from '../../lib/types';
import { subscribeToAllIncidents, subscribeToAlerts } from '../../lib/modules/map';
import { claimIncident } from '../../lib/modules/responder';
import AlertBanner from '../../components/AlertBanner';
import toast from 'react-hot-toast';

const IncidentMap = dynamic(() => import('../../components/IncidentMap'), { ssr: false });

export default function MapPage() {
  const { role } = useAuth();
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [alerts, setAlerts] = useState<AlertRecord[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number }>({
    lat: CAMPUS_CENTER.lat,
    lng: CAMPUS_CENTER.lng,
  });

  useEffect(() => {
    const unsub1 = subscribeToAllIncidents(setIncidents);
    const unsub2 = subscribeToAlerts(setAlerts);
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {}
    );
  }, []);

  const handleClaim = async (incidentId: string) => {
    try {
      await claimIncident(incidentId, 'Security Officer');
      toast.success('Incident claimed! Responder dispatched.');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Claim failed');
    }
  };

  const activeCount = incidents.filter(i => i.status !== 'resolved').length;
  const criticalCount = incidents.filter(i => i.severity === 'critical' && i.status !== 'resolved').length;

  return (
    <div className="relative flex-1 w-full" style={{ height: 'calc(100vh - 61px)' }}>
      {/* Geofence Alert Banner */}
      <AlertBanner alerts={alerts} incidents={incidents} userLocation={userLocation} />

      {/* Map */}
      <IncidentMap
        incidents={incidents}
        userLocation={userLocation}
        onClaimIncident={handleClaim}
        showClaimButton={true}
      />

      {/* Top Left Campus HUD overlay */}
      <div className="absolute top-4 left-4 z-[990] hidden md:flex flex-col gap-1.5 bg-[#ffffff]/90 backdrop-blur-md p-3 rounded-2xl border border-[#e4bebc]/60 shadow-md">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="SafeGrid" className="h-5 w-5 object-contain" />
          <span className="font-bold text-xs text-[#161d16]">KIIT Mesh Map</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-mono mt-1">
          <span className="text-[#b7102a] font-bold">{criticalCount} Critical</span>
          <span className="text-[#5b403f]">·</span>
          <span className="text-[#2b6485] font-bold">{activeCount} Active Total</span>
        </div>
      </div>

      {/* Bottom Left Legend Card */}
      <div className="absolute bottom-6 left-4 z-[990] bg-[#ffffff]/95 backdrop-blur-md rounded-2xl border border-[#e4bebc]/60 shadow-md p-3 text-xs hidden sm:block">
        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5b403f] mb-2">
          Marker Classification
        </p>
        <div className="flex flex-col gap-1.5">
          {[
            { color: '#E63946', label: 'Critical Alert', desc: 'Active Emergency' },
            { color: '#F59E0B', label: 'High Urgency', desc: 'Immediate Response' },
            { color: '#FBBF24', label: 'Medium', desc: 'Standard Triage' },
            { color: '#3FB950', label: 'Resolved Case', desc: 'Cleared Hazard' },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: s.color }} />
              <span className="font-semibold text-[#161d16] text-[11px]">{s.label}</span>
              <span className="text-[#5b403f] text-[10px]">({s.desc})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Bottom Right Report CTA Button (Stitch pulse) */}
      <div className="absolute bottom-6 right-6 z-[990]">
        <Link
          href="/report"
          className="flex items-center gap-2 bg-[#E63946] hover:bg-[#b7102a] text-white px-5 py-3.5 rounded-full font-bold text-sm shadow-xl btn-pulse active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">campaign</span>
          <span>Report Incident</span>
        </Link>
      </div>
    </div>
  );
}
