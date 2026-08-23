'use client';

import Link from 'next/link';

const modules = [
  {
    id: 'M1',
    name: 'GRIDREPORT',
    tag: 'M1: INCIDENT INTAKE & TRIAGE',
    desc: 'Streamlined intake forms designed for panic situations. Instantly categorizes and prioritizes alerts based on severity and location.',
    icon: '📋',
    bg: '#fee2e2',
    color: '#c8102e',
    href: '/report',
  },
  {
    id: 'M2',
    name: 'GRIDPULSE',
    tag: 'M2: LIVE MAP & ALERTS',
    desc: 'Real-time geospatial visualization of campus activity, active incidents, and responder locations. Push mass notifications instantly.',
    icon: '🛰️',
    bg: '#e0f7fa',
    color: '#1d6e7e',
    href: '/map',
  },
  {
    id: 'M3',
    name: 'GRIDOPS',
    tag: 'M3: DISPATCH & SLA',
    desc: 'Automated responder routing and task management. Track resolution times to ensure strict adherence to safety SLAs.',
    icon: '⚡',
    bg: '#dbeafe',
    color: '#1a56db',
    href: '/dashboard',
  },
];

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      {/* ─── TOP NAV ────────────────────────────────────────────── */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'var(--card)', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 32px', height: '64px',
        boxShadow: 'var(--shadow-sm)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '22px' }}>🛡️</span>
          <span style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--navy)' }}>SafeGrid</span>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'var(--surface-2)', borderRadius: '99px',
          padding: '5px 14px', border: '1px solid var(--border)',
        }}>
          <span className="status-dot live" />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-2)', fontWeight: 500 }}>Campus is Safe</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Link href="/status" style={{ fontSize: '0.875rem', color: 'var(--text-2)', fontWeight: 500 }}>
            Status
          </Link>
          <Link href="/marketplace" style={{ fontSize: '0.875rem', color: 'var(--text-2)', fontWeight: 500 }}>
            Marketplace
          </Link>
          <Link href="/login" className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
            Sign In
          </Link>
        </div>
      </header>

      {/* ─── HERO ────────────────────────────────────────────────── */}
      <section style={{
        marginTop: '64px',
        background: 'linear-gradient(145deg, var(--navy) 0%, #162d6e 60%, #1a3a7e 100%)',
        padding: '80px 32px 96px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative glow circles */}
        <div style={{
          position: 'absolute', top: '-80px', left: '50%', transform: 'translateX(-50%)',
          width: '600px', height: '600px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(29,110,126,0.2) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div className="page-container fade-in">
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'rgba(255,255,255,0.1)', borderRadius: '99px',
            padding: '6px 16px', marginBottom: '28px',
            border: '1px solid rgba(255,255,255,0.15)',
          }}>
            <span className="status-dot live" />
            <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>
              KIIT University · Live System
            </span>
          </div>

          <h1 style={{
            color: 'white', fontWeight: 900,
            fontSize: 'clamp(2.2rem, 5vw, 3.5rem)',
            lineHeight: 1.1, marginBottom: '20px',
            textShadow: '0 2px 20px rgba(0,0,0,0.3)',
          }}>
            Report. Route. Resolve.<br />
            <span style={{ color: '#5ddde0' }}>In Seconds.</span>
          </h1>

          <p style={{
            color: 'rgba(255,255,255,0.75)', fontSize: '1.1rem',
            maxWidth: '560px', margin: '0 auto 40px',
            lineHeight: 1.7,
          }}>
            The modular campus emergency‑response operating system engineered for high‑stakes environments.
          </p>

          {/* CTAs */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', maxWidth: '400px', margin: '0 auto' }}>
            <Link href="/report" className="btn btn-danger" style={{
              width: '100%', padding: '16px', fontSize: '0.95rem', fontWeight: 700,
              borderRadius: '8px', letterSpacing: '0.02em',
              boxShadow: '0 4px 16px rgba(200,16,46,0.5)',
            }}>
              📢 Report Incident
            </Link>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', width: '100%' }}>
              <Link href="/map" className="btn" style={{
                background: 'rgba(29,110,126,0.85)', color: 'white',
                border: '1px solid rgba(29,110,126,0.4)', padding: '13px',
                borderRadius: '8px',
              }}>
                🗺️ Live Map
              </Link>
              <Link href="/dashboard" className="btn btn-outline" style={{
                color: 'white', border: '1.5px solid rgba(255,255,255,0.3)',
                background: 'rgba(255,255,255,0.07)', padding: '13px',
                borderRadius: '8px',
              }}>
                🎧 Responder Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── STATS TICKER ─────────────────────────────────────────── */}
      <div style={{
        background: 'var(--navy)', color: 'rgba(255,255,255,0.6)',
        padding: '14px 32px', display: 'flex', justifyContent: 'center', gap: '48px',
        fontSize: '0.8rem', fontWeight: 500, letterSpacing: '0.04em',
        borderTop: '1px solid rgba(255,255,255,0.08)',
      }}>
        {[
          ['12', 'Active Incidents'],
          ['48s', 'Avg Dispatch Time'],
          ['96.4%', 'SLA Compliance'],
          ['3', 'Responders On Duty'],
        ].map(([val, label]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#5ddde0', fontWeight: 700, fontSize: '0.9rem' }}>{val}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {/* ─── MODULE CARDS ─────────────────────────────────────────── */}
      <section className="section-gap" style={{ background: 'var(--bg)' }}>
        <div className="page-container">
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', color: 'var(--teal)', textTransform: 'uppercase', marginBottom: '10px' }}>
              Modular Architecture
            </p>
            <h2 style={{ color: 'var(--navy)' }}>Core Safety Modules</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            {modules.map((m, i) => (
              <Link href={m.href} key={m.id} className="card card-hover fade-in" style={{
                padding: '28px', display: 'flex', flexDirection: 'column',
                animationDelay: `${i * 0.1}s`,
              }}>
                <div style={{
                  width: '52px', height: '52px', borderRadius: '12px',
                  background: m.bg, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '1.5rem', marginBottom: '18px',
                }}>
                  {m.icon}
                </div>
                <h3 style={{ fontWeight: 800, color: 'var(--navy)', marginBottom: '4px' }}>{m.name}</h3>
                <p style={{ fontSize: '0.7rem', fontWeight: 700, color: m.color, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
                  {m.tag}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.65, flexGrow: 1 }}>{m.desc}</p>
                <div style={{ marginTop: '18px', fontSize: '0.8rem', color: 'var(--teal)', fontWeight: 600 }}>
                  Open module →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── MORE MODULES ─────────────────────────────────────────── */}
      <section style={{ background: 'var(--surface-2)', padding: '40px 32px' }}>
        <div className="page-container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            {[
              { icon: '🔒', name: 'GridVault', sub: 'M4: Evidence Vault', href: '/vault' },
              { icon: '⏱️', name: 'GridEscalate', sub: 'M5: SLA Engine', href: '/escalations' },
              { icon: '🛡️', name: 'GridTrust', sub: 'M6: Reporter Trust', href: '/trust' },
              { icon: '🌐', name: 'GridStatus', sub: 'M7: Public Status', href: '/status' },
              { icon: '📈', name: 'GridForecast', sub: 'M8: Hotspot AI', href: '/analytics' },
            ].map(m => (
              <Link href={m.href} key={m.name} className="card" style={{
                padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px',
                transition: 'all 0.15s',
              }}>
                <span style={{ fontSize: '1.3rem' }}>{m.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--navy)' }}>{m.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{m.sub}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── B2B BANNER ───────────────────────────────────────────── */}
      <section style={{ padding: '40px 32px' }}>
        <div className="page-container">
          <Link href="/marketplace" className="card card-hover" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '28px 32px',
          }}>
            <div>
              <h3 style={{ color: 'var(--navy)', marginBottom: '6px' }}>Explore B2B Marketplace</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>
                Discover enterprise integrations and specialized hardware solutions.
              </p>
            </div>
            <div style={{
              width: '44px', height: '44px', borderRadius: '50%',
              background: 'var(--navy)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', color: 'white', fontSize: '1.2rem',
              flexShrink: 0,
            }}>
              →
            </div>
          </Link>
        </div>
      </section>

      {/* ─── FOOTER ───────────────────────────────────────────────── */}
      <footer style={{
        marginTop: 'auto', background: 'var(--card)',
        borderTop: '1px solid var(--border)', padding: '24px 32px',
      }}>
        <div className="page-container" style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontWeight: 800, color: 'var(--navy)' }}>SafeGrid</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>© 2024 SafeGrid. All rights reserved.</span>
          </div>
          <nav style={{ display: 'flex', gap: '24px' }}>
            {['About', 'Privacy Policy', 'Contact', 'B2B Marketplace'].map(l => (
              <Link key={l} href="#" style={{ fontSize: '0.85rem', color: 'var(--text-2)' }}>{l}</Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
