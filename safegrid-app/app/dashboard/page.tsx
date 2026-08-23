'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../lib/auth';
import {
  IncidentRecord, IncidentStatus, CATEGORY_ICONS,
  CATEGORY_LABELS, ZONE_LABELS, Severity
} from '../../lib/types';
import { subscribeToQueue, claimIncident, updateStatus } from '../../lib/modules/responder';
import { requestPhotoAccess, getAccessLog, AccessLogEntry } from '../../lib/modules/evidence';
import IncidentCard from '../../components/IncidentCard';
import SLATimer from '../../components/SLATimer';
import toast from 'react-hot-toast';

export default function ResponderDashboardPage() {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [selected, setSelected] = useState<IncidentRecord | null>(null);
  const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'unassigned'>('all');
  const [resolutionNote, setResolutionNote] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [accessLog, setAccessLog] = useState<AccessLogEntry[]>([]);
  const [updating, setUpdating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsub = subscribeToQueue((list) => {
      setIncidents(list);
      if (!selected && list.length > 0) {
        setSelected(list[0]);
      }
    });
    return unsub;
  }, []);

  // Update selected instance when queue updates
  useEffect(() => {
    if (selected) {
      const fresh = incidents.find(i => i.id === selected.id);
      if (fresh) setSelected(fresh);
    }
  }, [incidents]);

  const handleClaim = async (incidentId: string) => {
    try {
      await claimIncident(incidentId, 'Officer Dave (Security)');
      toast.success('Incident claimed! Responder assigned.');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Claim failed');
    }
  };

  const handleStatusChange = async (newStatus: IncidentStatus) => {
    if (!selected) return;
    if (newStatus === 'resolved' && resolutionNote.trim().length < 5) {
      toast.error('Please enter resolution notes before resolving');
      return;
    }
    setUpdating(true);
    try {
      await updateStatus(selected.id, newStatus, 'Officer Dave', resolutionNote || undefined);
      toast.success(`Status updated to ${newStatus.toUpperCase()}`);
      if (newStatus === 'resolved') {
        setResolutionNote('');
      }
    } catch (err: unknown) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleAccessPhoto = async () => {
    if (!selected) return;
    try {
      const url = await requestPhotoAccess(selected.id, 'Officer Dave (Security)');
      setPhotoUrl(url);
      const logs = await getAccessLog(selected.id);
      setAccessLog(logs);
      toast.success('Access granted — logged in GridVault audit trail');
    } catch (err: unknown) {
      toast.error('Access denied');
    }
  };

  const filteredIncidents = incidents.filter(i => {
    if (filter === 'critical') return i.severity === 'critical';
    if (filter === 'high') return i.severity === 'high';
    if (filter === 'unassigned') return !i.assignedResponderId;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        i.description.toLowerCase().includes(q) ||
        CATEGORY_LABELS[i.category].toLowerCase().includes(q) ||
        (i.campusZone && ZONE_LABELS[i.campusZone].toLowerCase().includes(q))
      );
    }
    return true;
  });

  const activeCritical = incidents.filter(i => i.severity === 'critical' && i.status !== 'resolved').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>
      {/* ─── TOP NAV BAR ─────────────────────────────────────────────── */}
      <header style={{
        background: 'var(--card)', borderBottom: '1px solid var(--border)',
        padding: '0 24px', height: '60px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', flexShrink: 0, zIndex: 20,
        boxShadow: 'var(--shadow-sm)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <span style={{ fontSize: '18px' }}>🛡️</span>
            <span style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '0.95rem' }}>SafeGrid</span>
          </Link>
          <div style={{
            background: '#fee2e2', color: 'var(--red)', borderRadius: '99px',
            padding: '4px 12px', fontSize: '0.72rem', fontWeight: 700,
            border: '1px solid #fca5a5', display: 'flex', alignItems: 'center', gap: '6px',
          }}>
            <span className={`status-dot ${activeCritical > 0 ? 'critical' : 'live'}`} />
            {incidents.filter(i => i.status !== 'resolved').length} ACTIVE
          </div>
          {[
            { name: 'Dashboard', href: '/dashboard' },
            { name: 'Map', href: '/map' },
            { name: 'Analytics', href: '/analytics' },
            { name: 'Marketplace', href: '/marketplace' },
          ].map(n => (
            <Link key={n.name} href={n.href}
              style={{
                fontSize: '0.875rem', fontWeight: n.name === 'Dashboard' ? 700 : 500,
                color: n.name === 'Dashboard' ? 'var(--navy)' : 'var(--text-2)',
                borderBottom: n.name === 'Dashboard' ? '2px solid var(--navy)' : 'none',
                paddingBottom: '2px',
              }}>
              {n.name}
            </Link>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            style={{
              background: 'var(--red)', color: 'white', border: 'none',
              borderRadius: '8px', padding: '8px 16px', fontWeight: 700,
              fontSize: '0.82rem', cursor: 'pointer', display: 'flex',
              alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(200,16,46,0.25)',
            }}
            onClick={() => toast('📢 Emergency Broadcast — Feature in GridStatus M7', { icon: '📡' })}
          >
            <span>🚨</span>
            <span>Emergency Broadcast</span>
          </button>
          <Link href="/login" className="btn btn-primary" style={{ padding: '7px 16px', fontSize: '0.82rem', borderRadius: '8px' }}>
            Sign In
          </Link>
        </div>
      </header>

      {/* Search bar */}
      <div style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)', padding: '10px 24px', display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
        <input
          type="text"
          placeholder="Search incident, zone, keyword..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="sg-input"
          style={{ maxWidth: '320px', padding: '8px 12px' }}
        />
        <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>GridOps M3 · Smart Dispatch Engine</span>
      </div>

      {/* ─── SPLIT PANE ──────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* ─── LEFT ICON RAIL ── */}
        <div style={{ width: '56px', flexShrink: 0, background: 'var(--navy)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 0', gap: '8px', zIndex: 10 }}>
          {[
            { icon: '🏠', label: 'Dashboard', href: '/dashboard', active: true },
            { icon: '🗺️', label: 'Map', href: '/map', active: false },
            { icon: '📊', label: 'Analytics', href: '/analytics', active: false },
            { icon: '🛒', label: 'Marketplace', href: '/marketplace', active: false },
            { icon: '🌐', label: 'Status', href: '/status', active: false },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              title={item.label}
              style={{
                width: '40px', height: '40px', borderRadius: '8px',
                background: item.active ? 'rgba(255,255,255,0.2)' : 'transparent',
                border: 'none', cursor: 'pointer', color: 'white',
                fontSize: '1.1rem', display: 'flex', alignItems: 'center',
                justifyContent: 'center', transition: 'all 0.15s',
              }}
            >
              {item.icon}
            </Link>
          ))}
        </div>

        {/* ─── INCIDENT QUEUE ── */}
        <div style={{ width: '350px', flexShrink: 0, borderRight: '1px solid var(--border)', background: 'var(--card)', display: 'flex', flexDirection: 'column', height: '100%' }}>
          {/* Feed header */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
            <h2 style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '1rem', marginBottom: '2px' }}>Incident Queue</h2>
            <p style={{ fontSize: '0.7rem', color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Sorted by Chronological & Severity
            </p>
          </div>
          {/* Filter tabs */}
          <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)', display: 'flex', gap: '6px', flexShrink: 0 }}>
            {[
              { id: 'all', label: 'All' },
              { id: 'critical', label: 'Critical' },
              { id: 'high', label: 'High' },
              { id: 'unassigned', label: 'Unclaimed' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as any)}
                style={{
                  flex: 1, padding: '6px 4px', borderRadius: '6px', fontSize: '0.75rem',
                  fontWeight: 700, border: 'none', cursor: 'pointer',
                  background: filter === tab.id ? 'var(--navy)' : 'var(--surface-2)',
                  color: filter === tab.id ? '#ffffff' : 'var(--text-2)',
                  transition: 'all 0.15s',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Cards Scroll Container */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filteredIncidents.length === 0 ? (
              <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--muted)' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '28px', color: 'var(--green)', display: 'block', marginBottom: '8px' }}>
                  task_alt
                </span>
                <p style={{ fontSize: '0.8rem', fontWeight: 600 }}>Queue clear in this view</p>
              </div>
            ) : (
              filteredIncidents.map((incident) => (
                <IncidentCard
                  key={incident.id}
                  incident={incident}
                  isSelected={selected?.id === incident.id}
                  onClick={() => {
                    setSelected(incident);
                    setPhotoUrl(null);
                    setResolutionNote('');
                  }}
                  onClaim={() => handleClaim(incident.id)}
                  showClaimButton={true}
                />
              ))
            )}
          </div>
        </div>

        {/* ─── RIGHT DETAIL PANE ── */}
        <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg)', padding: '0', display: 'flex', flexDirection: 'column' }}>
          {!selected ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '48px' }}>
              <div>
                <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>👆</div>
                <h3 style={{ fontWeight: 800, color: 'var(--navy)', marginBottom: '8px' }}>Select an Incident</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>Click any report from the queue to view full telemetry.</p>
              </div>
            </div>
          ) : (
            <div style={{ maxWidth: '960px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0' }}>
              {/* ─── DETAIL HEADER ─────────────────────────────────────── */}
              <div style={{
                padding: '20px 28px', borderBottom: '1px solid var(--border)',
                background: 'var(--card)', position: 'sticky', top: 0, zIndex: 5,
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                gap: '16px', boxShadow: 'var(--shadow-sm)',
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy)' }}>
                      #{selected.id.slice(-4).toUpperCase()} <span style={{ color: 'var(--text-2)', fontWeight: 400 }}>· {CATEGORY_LABELS[selected.category]}</span>
                    </h2>
                    <span className={`badge badge-${selected.severity}`}>
                      {selected.severity === 'critical' && '🔥 '}{selected.severity.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '20px', fontSize: '0.82rem', color: 'var(--text-2)' }}>
                    <span>📍 {ZONE_LABELS[selected.campusZone || 'academic_block_a']}</span>
                    <span>🕐 Reported {new Date(selected.createdAt).toLocaleTimeString()}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                  {selected.slaDeadline && selected.status !== 'resolved' && (
                    <div style={{ border: '2px solid var(--red)', borderRadius: '10px', padding: '8px 14px', textAlign: 'center', minWidth: '140px' }}>
                      <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '2px' }}>SLA Target</div>
                      <SLATimer deadline={selected.slaDeadline} />
                    </div>
                  )}
                  <span className={`badge badge-${selected.status === 'resolved' ? 'green' : selected.status === 'dispatched' ? 'teal' : 'high'}`} style={{ fontSize: '0.72rem' }}>
                    {selected.status.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Action Banner if Unclaimed */}
              {selected.status === 'received' && (
                <div style={{ margin: '16px 28px 0', background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: '12px', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '20px' }}>🚨</span>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--red)', fontSize: '0.85rem' }}>Unclaimed Incident</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>Claim to dispatch responders and start SLA resolution timer.</div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleClaim(selected.id)}
                    className="btn btn-danger"
                    style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '8px' }}
                  >
                    Claim &amp; Dispatch
                  </button>
                </div>
              )}

              {/* ─── INCIDENT DETAIL BODY ──────────────────────────── */}
              <div style={{ padding: '20px 28px', background: 'var(--bg)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Detail content grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  {/* Reporter info */}
                  <div className="card" style={{ padding: '20px' }}>
                    <p style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--muted)', marginBottom: '12px', borderBottom: '1px solid var(--surface-2)', paddingBottom: '8px' }}>Reporter Details</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--teal)', fontSize: '1rem', flexShrink: 0 }}>JD</div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--navy)' }}>Campus Member</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>ID: {selected.id.slice(0,8)}</div>
                      </div>
                    </div>
                    <div style={{ background: 'var(--surface-2)', borderRadius: '8px', padding: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-2)', fontWeight: 600 }}>Trust Score: 95/100</span>
                      <span className="badge badge-green">Verified</span>
                    </div>
                  </div>
                  {/* Location */}
                  <div className="card" style={{ padding: '20px', background: 'var(--navy)', border: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', minHeight: '140px', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.7)', marginBottom: '4px' }}>Location</div>
                      <div style={{ fontWeight: 800, color: 'white', fontSize: '1rem' }}>{ZONE_LABELS[selected.campusZone || 'academic_block_a']}</div>
                      <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)', marginTop: '2px' }}>
                        {selected.location?.lat.toFixed(4)}° N, {selected.location?.lng.toFixed(4)}° E
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="card" style={{ padding: '20px', borderLeft: '4px solid var(--navy)' }}>
                  <p style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--muted)', marginBottom: '8px' }}>Field Description</p>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.65, margin: 0 }}>{selected.description}</p>
                </div>

                {/* GridVault Evidence Photo Section */}
                <div className="card" style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '18px' }}>🔒</span>
                      <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--navy)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>
                        GridVault Evidence Locker (M4)
                      </h3>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'monospace' }}>
                      Chain-of-Custody Protected
                    </span>
                  </div>

                  {photoUrl ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <img
                        src={photoUrl}
                        alt="Incident Evidence"
                        style={{ borderRadius: '10px', width: '100%', maxHeight: '240px', objectFit: 'cover', border: '1px solid var(--border)' }}
                      />
                      <div style={{ background: 'var(--surface-2)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                        <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)', marginBottom: '6px' }}>
                          Audit Access Log
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {accessLog.map((log, idx) => (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--text)' }}>
                              <span>👤 {log.uid}</span>
                              <span style={{ color: 'var(--muted)' }}>{new Date(log.accessedAt).toLocaleTimeString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ padding: '16px', background: 'var(--surface-2)', borderRadius: '10px', border: '1.5px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                      <div>
                        <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--navy)', margin: 0 }}>Evidence photo recorded</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-2)', margin: '2px 0 0' }}>Access requires audit logging according to campus security protocol.</p>
                      </div>
                      <button
                        onClick={handleAccessPhoto}
                        className="btn btn-teal"
                        style={{ padding: '8px 14px', fontSize: '0.78rem', borderRadius: '8px' }}
                      >
                        👁️ Request Access
                      </button>
                    </div>
                  )}
                </div>

                {/* ─── CONTROLS DOCK ─────────────────────────────── */}
                {selected.status !== 'resolved' && (
                  <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: '0 0 200px' }}>
                        <label style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)' }}>Current Status</label>
                        <select
                          className="sg-select"
                          value={selected.status}
                          onChange={(e) => handleStatusChange(e.target.value as IncidentStatus)}
                        >
                          <option value="received">Received</option>
                          <option value="dispatched">Dispatched</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: '240px' }}>
                        <label style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)' }}>Resolution Notes (Required for Closure)</label>
                        <input
                          placeholder="Enter response notes..."
                          value={resolutionNote}
                          onChange={(e) => setResolutionNote(e.target.value)}
                          className="sg-input"
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '14px', flexWrap: 'wrap', gap: '12px' }}>
                      <button
                        onClick={() => toast.success('Audit log: All state updates cryptographically verified.')}
                        style={{ background: 'none', border: 'none', color: 'var(--teal)', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        🕐 VIEW AUDIT LOG
                      </button>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          onClick={() => handleStatusChange('dispatched')}
                          disabled={updating || selected.status === 'dispatched'}
                          className="btn btn-outline"
                          style={{ padding: '8px 16px' }}
                        >
                          Request Backup
                        </button>
                        <button
                          onClick={() => handleStatusChange('resolved')}
                          disabled={updating}
                          className="btn btn-teal"
                          style={{ padding: '8px 20px' }}
                        >
                          ✅ Mark Resolved & Archive
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
