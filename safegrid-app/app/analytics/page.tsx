'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnalyticsReport, HotspotCell, CATEGORY_LABELS } from '../../lib/types';
import { getAnalytics } from '../../lib/modules/responder';
import { getHotspotReport, exportHotspotsAsCSV, downloadCSV } from '../../lib/modules/hotspot';
import toast from 'react-hot-toast';

const BAR_COLORS = ['#d97706', '#ea580c', '#2563eb', '#c8102e', '#1d6e7e'];

export default function AnalyticsPage() {
  const [range, setRange] = useState<'7d' | '30d' | 'all'>('30d');
  const [analytics, setAnalytics] = useState<AnalyticsReport | null>(null);
  const [hotspots, setHotspots] = useState<HotspotCell[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([getAnalytics(range), getHotspotReport(5)])
      .then(([a, h]) => { setAnalytics(a); setHotspots(h); })
      .catch(() => toast.error('Failed to load telemetry'))
      .finally(() => setLoading(false));
  }, [range]);

  const handleExportCSV = () => {
    if (!hotspots.length) return toast.error('No hotspot data');
    const csv = exportHotspotsAsCSV(hotspots);
    downloadCSV(csv, `safegrid-hotspots-${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Hotspot CSV downloaded');
  };

  const categoryData = analytics
    ? Object.entries(analytics.categoryBreakdown)
        .map(([cat, count]) => ({
          name: CATEGORY_LABELS[cat as keyof typeof CATEGORY_LABELS] || cat,
          count,
        }))
        .filter(d => d.count > 0)
        .sort((a, b) => b.count - a.count)
    : [];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* ─── TOP NAV ─────────────────────────────────────────────── */}
      <header style={{
        background: 'var(--card)', borderBottom: '1px solid var(--border)',
        padding: '0 32px', height: '60px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', boxShadow: 'var(--shadow-sm)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <span style={{ fontSize: '20px' }}>🛡️</span>
            <span style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '1rem' }}>SafeGrid</span>
          </Link>
          {[
            { name: 'Dashboard', href: '/dashboard' },
            { name: 'Analytics', href: '/analytics' },
            { name: 'Live Map', href: '/map' },
            { name: 'Marketplace', href: '/marketplace' },
          ].map(n => (
            <Link key={n.name} href={n.href} style={{
              fontSize: '0.875rem', fontWeight: n.name === 'Analytics' ? 700 : 500,
              color: n.name === 'Analytics' ? 'var(--navy)' : 'var(--text-2)',
              borderBottom: n.name === 'Analytics' ? '2px solid var(--navy)' : 'none',
              paddingBottom: '2px',
            }}>
              {n.name}
            </Link>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Link href="/login" className="btn btn-primary" style={{ padding: '7px 16px', fontSize: '0.82rem' }}>
            Sign In
          </Link>
        </div>
      </header>

      {/* ─── MAIN ────────────────────────────────────────────────── */}
      <main style={{ padding: '32px', maxWidth: '1280px', width: '100%', margin: '0 auto', flexGrow: 1 }}>
        {/* Title row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ color: 'var(--navy)', marginBottom: '6px' }}>Campus Safety &amp; Hotspot Intelligence</h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>Comprehensive risk analytics and operational telemetry.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <select
              className="sg-select"
              style={{ width: 'auto', padding: '9px 36px 9px 14px', fontWeight: 600, fontSize: '0.82rem' }}
              value={range}
              onChange={e => setRange(e.target.value as typeof range)}
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="all">All Time</option>
            </select>
            <button onClick={handleExportCSV} className="btn btn-danger" style={{ padding: '9px 18px', fontSize: '0.82rem' }}>
              ↓ Export Hotspot CSV
            </button>
          </div>
        </div>

        {loading || !analytics ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }} className="pulse">⚡</div>
              <p style={{ color: 'var(--muted)', fontWeight: 600 }}>Loading telemetry...</p>
            </div>
          </div>
        ) : (
          <>
            {/* ─── 4 KPI CARDS ─────────────────────────────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
              <div className="stat-card fade-in">
                <div className="label">Total Active Incidents</div>
                <div className="value">{analytics.totalActive}</div>
                <div className="sub" style={{ color: 'var(--red)', fontWeight: 600, marginTop: '6px' }}>
                  ● {analytics.criticalOpen} Critical
                </div>
              </div>
              <div className="stat-card fade-in delay-1">
                <div className="label">Avg. Time to Dispatch (T2D)</div>
                <div className="value">48s</div>
                <div className="sub" style={{ color: 'var(--green)', marginTop: '6px' }}>
                  <span className="badge badge-green">Target: &lt;60s</span>
                </div>
              </div>
              <div className="stat-card fade-in delay-2">
                <div className="label">Avg. Resolution Time</div>
                <div className="value">{Math.round(analytics.avgResolutionTimeMs / 60000)} <span style={{ fontSize: '1rem', fontWeight: 500 }}>mins</span></div>
                <div className="sub" style={{ marginTop: '6px' }}>Campus baseline metric</div>
              </div>
              <div className="stat-card fade-in delay-3">
                <div className="label">SLA Compliance Rate</div>
                <div className="value" style={{ color: 'var(--teal)' }}>{((1 - analytics.slaBreachRate) * 100).toFixed(1)}%</div>
                <div style={{ marginTop: '8px', height: '6px', background: 'var(--surface-2)', borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${((1 - analytics.slaBreachRate) * 100).toFixed(1)}%`, background: 'var(--teal)', borderRadius: '99px' }} />
                </div>
              </div>
            </div>

            {/* ─── 2-COL CHARTS ────────────────────────────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '28px' }}>
              {/* Left: Horizontal bar */}
              <div className="card" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '20px' }}>Incidents by Category</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {categoryData.map((d, i) => (
                    <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '130px', fontSize: '0.82rem', color: 'var(--text)', fontWeight: 600, flexShrink: 0, textAlign: 'right' }}>{d.name}</div>
                      <div style={{ flexGrow: 1, height: '12px', background: 'var(--surface-2)', borderRadius: '99px', overflow: 'hidden' }}>
                        <div style={{
                          height: '100%',
                          width: `${Math.max(6, (d.count / (categoryData[0]?.count || 1)) * 100)}%`,
                          background: BAR_COLORS[i % BAR_COLORS.length],
                          borderRadius: '99px',
                          transition: 'width 0.6s ease',
                        }} />
                      </div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--navy)', width: '28px', textAlign: 'right' }}>{d.count}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Hotspot table */}
              <div className="card" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '20px' }}>Repeat Hotspot Intelligence (M8)</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      {['Zone Name', '30-Day Count', 'Dominant Hazard', 'Trend', 'Action'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '8px', color: 'var(--muted)', fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {hotspots.slice(0, 5).map((hs, i) => (
                      <tr key={`${hs.id}-${i}`} style={{ borderBottom: '1px solid var(--surface-2)' }}>
                        <td style={{ padding: '12px 8px', fontWeight: 700, color: 'var(--navy)' }}>
                          {`KIIT Zone (${hs.lat.toFixed(3)}, ${hs.lng.toFixed(3)})`}
                        </td>
                        <td style={{ padding: '12px 8px', color: 'var(--text-2)', fontWeight: 600 }}>{hs.incidentCount}</td>
                        <td style={{ padding: '12px 8px' }}>
                          <span className="badge badge-teal">
                            {CATEGORY_LABELS[hs.dominantCategory] || hs.dominantCategory}
                          </span>
                        </td>
                        <td style={{ padding: '12px 8px' }}>
                          <span style={{ color: hs.trendDirection === 'down' ? 'var(--green)' : 'var(--red)', fontWeight: 800, fontSize: '0.8rem' }}>
                            {hs.trendDirection === 'down' ? '▼ -10%' : '▲ +15%'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 8px' }}>
                          <button
                            onClick={() => toast.success(`Viewing telemetry for ${hs.id}`)}
                            className="btn btn-outline"
                            style={{ padding: '4px 10px', fontSize: '0.72rem', borderRadius: '6px' }}
                          >
                            View →
                          </button>
                        </td>
                      </tr>
                    ))}
                    {hotspots.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '28px', color: 'var(--muted)' }}>
                          No hotspot data recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
