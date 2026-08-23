'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCampusStatus } from '../../lib/modules/status';
import { StatusAPIResponse } from '../../lib/types';
import toast from 'react-hot-toast';

const CAMPUS_ZONES_STATUS = [
  { name: 'KIIT Campus Core', status: 'Operational', hazard: 'None', responders: 2, icon: '🏛️', safe: true },
  { name: 'Academic Zone (Block A/B)', status: 'Active Dispatch', hazard: 'Fire Hazard (#inc-001)', responders: 1, icon: '🏫', safe: false },
  { name: 'Hostel & Residential Cluster', status: 'Operational', hazard: 'None', responders: 1, icon: '🏢', safe: true },
  { name: 'Patia Perimeter', status: 'Operational', hazard: 'Minor Obstruction Resolved', responders: 1, icon: '🛣️', safe: true },
  { name: 'Chandrasekharpur Sector', status: 'Operational', hazard: 'None', responders: 1, icon: '📍', safe: true },
];

export default function PublicStatusPage() {
  const [status, setStatus] = useState<StatusAPIResponse | null>(null);
  const [embedOpen, setEmbedOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [searchZone, setSearchZone] = useState('');

  useEffect(() => {
    getCampusStatus().then(setStatus).catch(() => {});
    const interval = setInterval(() => getCampusStatus().then(setStatus).catch(() => {}), 15000);
    return () => clearInterval(interval);
  }, []);

  const embedCode = `<iframe src="https://safegrid.campus/status?embed=true" width="340" height="240" frameborder="0" style="border:none;border-radius:16px;box-shadow:0 4px 12px rgba(0,0,0,0.08);" />`;

  const copyEmbed = () => {
    navigator.clipboard?.writeText(embedCode);
    setCopied(true);
    toast.success('Embed snippet copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  const campusStatus = status?.campusStatus || 'calm';
  const isCalm = campusStatus === 'calm';

  const filteredZones = CAMPUS_ZONES_STATUS.filter(z =>
    z.name.toLowerCase().includes(searchZone.toLowerCase()) ||
    z.status.toLowerCase().includes(searchZone.toLowerCase()) ||
    z.hazard.toLowerCase().includes(searchZone.toLowerCase())
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* ─── TOP NAV ─────────────────────────────────────────────── */}
      <header style={{
        background: 'var(--card)', borderBottom: '1px solid var(--border)',
        padding: '0 32px', height: '60px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', boxShadow: 'var(--shadow-sm)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
          <span style={{ fontSize: '20px' }}>🛡️</span>
          <span style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '1rem' }}>SafeGrid</span>
        </Link>
        <nav style={{ display: 'flex', gap: '28px', alignItems: 'center' }}>
          {[
            { name: 'Dashboard', href: '/dashboard' },
            { name: 'Live Map', href: '/map' },
            { name: 'Analytics', href: '/analytics' },
            { name: 'Marketplace', href: '/marketplace' },
          ].map(l => (
            <Link key={l.name} href={l.href} style={{
              fontSize: '0.875rem', fontWeight: 500,
              color: 'var(--text-2)',
              transition: 'color 0.15s',
            }}>
              {l.name}
            </Link>
          ))}
        </nav>
        <Link href="/login" className="btn btn-primary" style={{ padding: '7px 16px', fontSize: '0.82rem' }}>
          Sign In
        </Link>
      </header>

      {/* ─── MAIN ────────────────────────────────────────────────── */}
      <main style={{ padding: '40px 24px', maxWidth: '1040px', margin: '0 auto', width: '100%', flexGrow: 1 }}>
        {/* ─── HERO STATUS CARD ─────────────────────────────── */}
        <div style={{
          background: `linear-gradient(145deg, var(--navy) 0%, ${isCalm ? '#1a3a7e' : '#6b111f'} 100%)`,
          borderRadius: '20px', padding: '48px 36px', textAlign: 'center',
          marginBottom: '32px', position: 'relative', overflow: 'hidden',
          boxShadow: '0 10px 30px rgba(15,32,68,0.15)',
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '14px', position: 'relative', zIndex: 1 }}>
            {isCalm ? '🛡️' : '⚠️'}
          </div>

          <h1 style={{
            color: '#ffffff', fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)', fontWeight: 900, letterSpacing: '0.03em',
            textTransform: 'uppercase', marginBottom: '12px', position: 'relative', zIndex: 1,
          }}>
            CAMPUS STATUS: {campusStatus.toUpperCase()}
          </h1>

          <p style={{ color: 'rgba(255,255,255,0.85)', maxWidth: '560px', margin: '0 auto 20px', position: 'relative', zIndex: 1, lineHeight: 1.6, fontSize: '0.95rem' }}>
            {isCalm
              ? 'All KIIT campus faculties & residential zones operating normally under standard safety protocols.'
              : 'Critical incident active in campus zone. Security and emergency responders dispatched.'}
          </p>

          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'rgba(255,255,255,0.12)', borderRadius: '99px',
            padding: '8px 18px', border: '1px solid rgba(255,255,255,0.2)',
            fontSize: '0.8rem', color: '#ffffff',
            fontFamily: 'monospace', position: 'relative', zIndex: 1,
          }}>
            <span className="status-dot live" />
            <span>Telemetry: Live System Connection Active</span>
          </div>
        </div>

        {/* ─── ACTIVE INCIDENTS SUMMARY ─────────────────────── */}
        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '16px' }}>
          Active Incidents Summary
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          {[
            { icon: '🩺', count: status?.activeMedium || 1,   label: 'Medium Severity',      sub: 'Non-critical medical / facility requests active.' },
            { icon: '🔧', count: status?.activeLow || 2,      label: 'Low / Maintenance',    sub: 'Active facilities maintenance tickets reported.' },
            { icon: '⚠️', count: status?.activeCritical || 0, label: 'Critical Hazards',     sub: 'Active high-priority environmental / perimeter alerts.' },
          ].map(item => (
            <div key={item.label} className="card fade-in" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '1.5rem' }}>{item.icon}</span>
                <span style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--navy)' }}>{item.count}</span>
              </div>
              <div style={{ fontWeight: 800, color: 'var(--navy)', marginBottom: '4px', fontSize: '0.9rem' }}>{item.label}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-2)', lineHeight: 1.5 }}>{item.sub}</div>
            </div>
          ))}
        </div>

        {/* ─── ZONE INTEGRITY SEARCH & LIST ─────────────────── */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy)', margin: 0 }}>
              Campus Zone Operational Integrity
            </h2>
            <input
              type="text"
              placeholder="Search campus zone or hazard..."
              value={searchZone}
              onChange={(e) => setSearchZone(e.target.value)}
              className="sg-input"
              style={{ maxWidth: '280px', padding: '8px 12px', fontSize: '0.82rem' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filteredZones.map((z) => (
              <div
                key={z.name}
                className="card"
                style={{
                  padding: '16px 20px', display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px',
                  borderLeft: z.safe ? '4px solid var(--green)' : '4px solid var(--red)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '1.5rem' }}>{z.icon}</span>
                  <div>
                    <div style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '0.95rem' }}>{z.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>Hazard: {z.hazard}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'monospace' }}>
                    {z.responders} on duty
                  </span>
                  <span className={`badge ${z.safe ? 'badge-green' : 'badge-critical'}`}>
                    {z.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ─── EMBED WIDGET ─────────────────────────────────── */}
        <div className="card" style={{ padding: '24px' }}>
          <button
            onClick={() => setEmbedOpen(!embedOpen)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '1.4rem' }}>{'</>'}</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '0.95rem' }}>
                  Embed Live Status Widget on Campus Portals
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>
                  Add this live safety status indicator to student portals or departmental websites
                </div>
              </div>
            </div>
            <span style={{ fontSize: '1.2rem', color: 'var(--muted)', transform: embedOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }}>▾</span>
          </button>

          {embedOpen && (
            <div style={{ marginTop: '16px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
              <div style={{ background: 'var(--navy)', borderRadius: '10px', padding: '16px', fontFamily: 'monospace', fontSize: '0.78rem', color: '#5ddde0', wordBreak: 'break-all', marginBottom: '14px', lineHeight: 1.6 }}>
                {embedCode}
              </div>
              <button onClick={copyEmbed} className="btn btn-teal" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
                {copied ? '✅ Copied to Clipboard!' : '📋 Copy Embed Snippet'}
              </button>
            </div>
          )}
        </div>
      </main>

      {/* ─── FOOTER ───────────────────────────────────────────────── */}
      <footer style={{
        borderTop: '1px solid var(--border)', padding: '20px 32px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: 'var(--card)', flexWrap: 'wrap', gap: '12px',
      }}>
        <span style={{ fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          © 2024 SafeGrid Campus Security Infrastructure. All Rights Reserved.
        </span>
        <nav style={{ display: 'flex', gap: '20px' }}>
          {['Privacy Policy', 'Terms of Service', 'Security Disclosure', 'Support'].map(l => (
            <Link key={l} href="#" style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>{l}</Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}
