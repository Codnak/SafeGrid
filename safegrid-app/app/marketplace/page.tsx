'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const MODULES = [
  { id: 'M1', name: 'GridReport',   icon: '📋', tag: 'Incident Intake & Keyword Triage Engine.',     standalone: 'Corporate HR / Whistleblower.',     price: '$299/mo' },
  { id: 'M2', name: 'GridPulse',    icon: '🛰️', tag: 'Live Geofenced Map & Proximity Broadcast.',    standalone: 'Event & stadium safety.',            price: '$499/mo' },
  { id: 'M3', name: 'GridOps',      icon: '⚡', tag: 'Responder Dispatch & SLA State Machine.',      standalone: 'Facilities ticketing CAD.',          price: '$899/mo' },
  { id: 'M4', name: 'GridVault',    icon: '🔒', tag: 'Evidence Vault & Chain-of-Custody Logging.',   standalone: 'Title IX compliance.',              price: '$599/mo' },
  { id: 'M5', name: 'GridEscalate', icon: '⏱️', tag: 'Dynamic SLA Breach & Escalation Engine.',     standalone: 'Helpdesk escalation plugin.',        price: '$349/mo' },
  { id: 'M6', name: 'GridTrust',    icon: '🛡️', tag: 'Reporter Reputation & Anti-Spam Scoring.',    standalone: 'Civic crowd-reporting.',             price: '$199/mo' },
  { id: 'M7', name: 'GridStatus',   icon: '🌐', tag: 'Public Transparency Shield & REST API.',       standalone: 'Municipal status boards.',           price: '$449/mo' },
  { id: 'M8', name: 'GridForecast', icon: '📈', tag: 'Hotspot Intelligence & Risk Export.',          standalone: 'Campus insurance underwriting.',     price: '$1299/mo' },
];

const NAV_ITEMS = [
  { icon: '🛒', label: 'Marketplace',  active: true,  href: '/marketplace' },
  { icon: '🗺️', label: 'Live Map',     active: false, href: '/map' },
  { icon: '🎧', label: 'Dashboard',    active: false, href: '/dashboard' },
  { icon: '📊', label: 'Analytics',    active: false, href: '/analytics' },
  { icon: '🌐', label: 'Public Status',active: false, href: '/status' },
];

export default function MarketplacePage() {
  const [viewing, setViewing] = useState<string | null>(null);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)' }}>
      {/* ─── SIDEBAR ─────────────────────────────────────────────── */}
      <aside style={{
        width: '250px', flexShrink: 0, background: 'var(--navy)', color: 'white',
        display: 'flex', flexDirection: 'column', padding: '24px 0', minHeight: '100vh',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ padding: '0 24px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <span style={{ fontSize: '20px' }}>🛡️</span>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'white' }}>SafeGrid OS</div>
          </Link>
          <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', marginTop: '2px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Enterprise B2B Catalog</div>
        </div>

        <nav style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '4px', padding: '16px 12px' }}>
          {NAV_ITEMS.map(item => (
            <Link key={item.label} href={item.href} style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '10px 14px', borderRadius: '8px',
              background: item.active ? 'rgba(255,255,255,0.18)' : 'transparent',
              color: item.active ? 'white' : 'rgba(255,255,255,0.7)',
              textDecoration: 'none',
              fontSize: '0.875rem', fontWeight: item.active ? 700 : 500,
              transition: 'all 0.15s',
            }}>
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div style={{ padding: '16px 16px 0', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <button
            onClick={() => toast.success('New enterprise bundle order flow initiated!')}
            className="btn btn-danger"
            style={{ width: '100%', padding: '12px', fontSize: '0.85rem', fontWeight: 700, borderRadius: '8px' }}
          >
            + New Order Bundle
          </button>
        </div>
      </aside>

      {/* ─── MAIN ────────────────────────────────────────────────── */}
      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top bar */}
        <header style={{
          background: 'var(--card)', borderBottom: '1px solid var(--border)',
          padding: '0 32px', height: '60px', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <nav style={{ display: 'flex', gap: '24px' }}>
            {['Ecosystem', 'Safety Modules', 'Fleet Data', 'Compliance', 'Support'].map(l => (
              <Link key={l} href="#" style={{ fontSize: '0.875rem', color: 'var(--text-2)', fontWeight: 500 }}>{l}</Link>
            ))}
          </nav>
          <Link href="/login" className="btn btn-primary" style={{ padding: '7px 16px', fontSize: '0.82rem' }}>
            Sign In
          </Link>
        </header>

        <main style={{ padding: '32px', flexGrow: 1 }}>
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--navy)', lineHeight: 1.2 }}>
              SafeGrid Modular Safety OS — <span style={{ color: 'var(--red)' }}>Marketplace</span>
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', marginTop: '8px' }}>
              Procure only the modules your campus, venue, or hospital requires. Genuinely decoupled, microservice-ready APIs.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
            {MODULES.map((m, i) => (
              <div
                key={m.id}
                className="card card-hover fade-in"
                style={{ padding: '24px', animationDelay: `${i * 0.04}s`, display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '1.6rem' }}>{m.icon}</span>
                  <div>
                    <div style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '1rem' }}>{m.name}</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--muted)', fontWeight: 700 }}>({m.id})</div>
                  </div>
                </div>

                <p style={{ fontSize: '0.8rem', color: 'var(--text-2)', lineHeight: 1.55, marginBottom: '14px', flexGrow: 1 }}>{m.tag}</p>

                <div style={{ background: 'var(--surface-2)', borderRadius: '8px', padding: '10px 12px', marginBottom: '16px', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--muted)', letterSpacing: '0.08em', marginBottom: '4px' }}>
                    Standalone Use Case
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--navy)', fontWeight: 600 }}>{m.standalone}</div>
                </div>

                {/* Footer Section: Clean & Non-clipping */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--border)', paddingTop: '14px', marginTop: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Licensing</span>
                    <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--navy)' }}>From {m.price}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <button
                      onClick={() => setViewing(m.id)}
                      className="btn btn-outline"
                      style={{ padding: '8px 6px', fontSize: '0.75rem', fontWeight: 700, borderRadius: '6px' }}
                    >
                      API Spec
                    </button>
                    <button
                      onClick={() => toast.success(`${m.name} sandbox deploying...`)}
                      className="btn btn-danger"
                      style={{ padding: '8px 6px', fontSize: '0.75rem', fontWeight: 700, borderRadius: '6px' }}
                    >
                      Deploy
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>

        {/* Footer */}
        <footer style={{
          background: 'var(--card)', borderTop: '1px solid var(--border)',
          padding: '20px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: '12px',
        }}>
          <span style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '0.9rem' }}>SafeGrid Ops</span>
          <nav style={{ display: 'flex', gap: '20px' }}>
            {['Privacy Policy', 'Terms of Service', 'API Documentation', 'Security Trust', 'Support'].map(l => (
              <Link key={l} href="#" style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>{l}</Link>
            ))}
          </nav>
          <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>© 2024 SafeGrid Ops. All rights reserved.</span>
        </footer>
      </div>

      {/* ─── API SPEC MODAL ────────────────────────────────────────── */}
      {viewing && (
        <div
          onClick={() => setViewing(null)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15,32,68,0.65)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="card"
            style={{ width: '500px', maxWidth: '90vw', padding: '28px', maxHeight: '85vh', overflowY: 'auto' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ color: 'var(--navy)', fontSize: '1.15rem', fontWeight: 800 }}>
                {MODULES.find(m => m.id === viewing)?.name} — API Specification
              </h3>
              <button onClick={() => setViewing(null)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: 'var(--muted)' }}>✕</button>
            </div>
            <div style={{ background: 'var(--navy)', borderRadius: '10px', padding: '18px', color: '#5ddde0', fontFamily: 'monospace', fontSize: '0.8rem', lineHeight: 1.8 }}>
              <div style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '8px' }}>// SafeGrid {viewing} Microservice Endpoints</div>
              <div>POST /api/v1/{viewing?.toLowerCase()}/submit</div>
              <div>GET  /api/v1/{viewing?.toLowerCase()}/status/:id</div>
              <div>WS   /ws/{viewing?.toLowerCase()}/live</div>
            </div>
            <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
              <button onClick={() => setViewing(null)} className="btn btn-outline" style={{ flex: 1, padding: '10px' }}>Close</button>
              <button onClick={() => { toast.success('Sandbox deploying!'); setViewing(null); }} className="btn btn-danger" style={{ flex: 1, padding: '10px' }}>
                🚀 Deploy Sandbox
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
