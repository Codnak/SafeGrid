'use client';
import { useEffect, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { IncidentRecord, AlertRecord, CAMPUS_CENTER, LatLng } from '../../lib/types';
import { subscribeToAllIncidents, subscribeToAlerts } from '../../lib/modules/map/index';
import { claimIncident } from '../../lib/modules/responder';

const GridPulseMap = dynamic(() => import('../../components/IncidentMap'), {
  ssr: false,
  loading: () => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', width: '100%', background: '#e8edf3' }}>
      <div style={{ textAlign: 'center', color: '#1d6e7e' }}>
        <div style={{ fontSize: '28px', marginBottom: '8px' }}>🛰️</div>
        <div style={{ fontSize: '13px', fontWeight: 700 }}>Initializing GridPulse Engine...</div>
      </div>
    </div>
  ),
});

export default function MapPage() {
  const [incidents,       setIncidents]      = useState<IncidentRecord[]>([]);
  const [alerts,          setAlerts]         = useState<AlertRecord[]>([]);
  const [userLocation,    setUserLocation]   = useState<LatLng>({ lat: CAMPUS_CENTER.lat, lng: CAMPUS_CENTER.lng });
  const [isLocating,      setIsLocating]     = useState(false);
  const [lastUpdate,      setLastUpdate]     = useState('');
  const [connectionLabel, setConnectionLabel] = useState<'LIVE' | 'RECONNECTING'>('LIVE');
  const [dismissedAlert,  setDismissedAlert] = useState(false);

  useEffect(() => {
    const unsub1 = subscribeToAllIncidents((data) => {
      setIncidents(data);
      setLastUpdate(new Date().toLocaleTimeString());
    });
    const unsub2 = subscribeToAlerts(setAlerts);
    return () => { unsub1(); unsub2(); };
  }, []);

  const locateUser = useCallback(() => {
    setIsLocating(true);
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setIsLocating(false);
        toast.success('📍 Location acquired!');
      },
      () => {
        setIsLocating(false);
        toast.error('Location access denied — defaulting to KIIT Core.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  useEffect(() => { locateUser(); }, [locateUser]);

  useEffect(() => {
    const poll = setInterval(() => setLastUpdate(new Date().toLocaleTimeString()), 30000);
    return () => clearInterval(poll);
  }, []);

  const handleClaim = useCallback(async (incidentId: string) => {
    try {
      await claimIncident(incidentId, 'Security Officer');
      toast.success('✅ Incident claimed — Responder dispatched!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Claim failed');
    }
  }, []);

  const criticalAlert = alerts.find(a => a.type === 'proximity' && a.severity === 'critical') || alerts[0];

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: 'var(--bg)' }}>
      {/* ─── LEFT SIDEBAR NAV ─────────────────────────────────────── */}
      <aside style={{
        width: '260px', flexShrink: 0, background: 'var(--card)',
        borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
        zIndex: 20, height: '100vh', overflowY: 'auto',
      }}>
        {/* Logo */}
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border)' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <span style={{ fontSize: '20px' }}>🛡️</span>
            <span style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '1rem' }}>SafeGrid</span>
          </Link>
        </div>

        {/* Nav */}
        <nav style={{ flexGrow: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <p style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--muted)', padding: '4px 8px', marginBottom: '4px' }}>Navigation</p>

          {[
            { icon: '🏠', label: 'Dashboard',       href: '/dashboard', active: false },
            { icon: '🚨', label: 'Incident Reports', href: '/report',    active: false },
            { icon: '🗺️', label: 'Live Map',         href: '/map',       active: true  },
            { icon: '📊', label: 'Analytics',        href: '/analytics', active: false },
            { icon: '🛒', label: 'Marketplace',       href: '/marketplace', active: false },
            { icon: '🌐', label: 'Public Status',    href: '/status',    active: false },
          ].map(item => (
            <Link key={item.label} href={item.href} className={`nav-item ${item.active ? 'active' : ''}`} style={{ textDecoration: 'none' }}>
              <span style={{ fontSize: '1rem' }}>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* System status */}
        <div style={{ padding: '16px', borderTop: '1px solid var(--border)', margin: '0 12px 16px' }}>
          <div style={{ background: 'var(--surface-2)', borderRadius: '10px', padding: '12px', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '1rem' }}>📡</span>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)' }}>System Status</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--green)' }}>
              All Systems Operational
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '4px' }}>
              <span className="status-dot live" style={{ marginRight: '4px' }} />
              {connectionLabel} · {lastUpdate || 'Live'}
            </div>
          </div>
        </div>
      </aside>

      {/* ─── RIGHT: MAP AREA ──────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', position: 'relative', minWidth: 0 }}>
        {/* Top Critical Alert Banner if present & not dismissed */}
        {criticalAlert && !dismissedAlert && (
          <div style={{
            background: 'var(--red)', color: 'white',
            padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            fontSize: '0.82rem', fontWeight: 600, zIndex: 30, flexShrink: 0,
            boxShadow: '0 2px 8px rgba(200,16,46,0.3)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '16px' }}>🚨</span>
              <span><strong>CRITICAL BROADCAST:</strong> {criticalAlert.message || 'Active critical incident in immediate campus perimeter.'}</span>
            </div>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexShrink: 0 }}>
              <Link href="/dashboard" style={{ color: 'white', textDecoration: 'underline', fontSize: '0.8rem', fontWeight: 700 }}>
                View In Dashboard &rarr;
              </Link>
              <button
                onClick={() => setDismissedAlert(true)}
                style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.85)', cursor: 'pointer', fontSize: '1rem', padding: '0 4px' }}
                title="Dismiss"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Map Container */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden', minHeight: 0 }}>
          <div style={{ position: 'absolute', inset: 0 }}>
            <GridPulseMap
              incidents={incidents}
              userLocation={userLocation}
              onClaimIncident={handleClaim}
              showClaimButton={true}
              onLocateUser={locateUser}
              isLocating={isLocating}
            />
          </div>
        </div>

        {/* Floating Action Button: Report Incident */}
        <Link
          href="/report"
          style={{
            position: 'absolute', bottom: '24px', right: '150px', zIndex: 1000,
            background: 'var(--red)', color: 'white',
            borderRadius: '99px', padding: '10px 18px',
            display: 'flex', alignItems: 'center', gap: '6px',
            fontWeight: 700, fontSize: '0.82rem',
            boxShadow: '0 4px 16px rgba(200,16,46,0.45)',
            textDecoration: 'none',
            transition: 'transform 0.15s ease',
          }}
          title="Report Emergency Incident"
        >
          <span style={{ fontSize: '16px' }}>📢</span>
          <span>Report Incident</span>
        </Link>
      </div>
    </div>
  );
}
