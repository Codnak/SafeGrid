'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { id: 'medical',      emoji: '🩺', label: 'Medical Emergency' },
  { id: 'fire',         emoji: '🔥', label: 'Fire Hazard' },
  { id: 'harassment',   emoji: '⚠️', label: 'Harassment' },
  { id: 'unsafe',       emoji: '🚧', label: 'Unsafe Area' },
  { id: 'infra',        emoji: '🔧', label: 'Infrastructure Failure' },
  { id: 'other',        emoji: '❓', label: 'Other' },
];

const ZONES = [
  'Academic Block A', 'Academic Block B', 'Science Complex',
  'Hostel Block A', 'Hostel Block B', 'Library',
  'Sports Complex', 'North Parking Lot', 'Main Gate', 'Admin Block',
];

export default function ReportPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const [desc, setDesc] = useState('');
  const [anon, setAnon] = useState(false);
  const [zone, setZone] = useState('Academic Block A');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!selected) {
      toast.error('Please select an incident type');
      return;
    }
    setSubmitted(true);
    toast.success('Emergency report broadcasted to dispatchers!');
    setTimeout(() => setSubmitted(false), 3500);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* ─── TOP BAR ─────────────────────────────────────────────── */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'var(--card)', borderBottom: '1px solid var(--border)',
        height: '60px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', padding: '0 24px',
        boxShadow: 'var(--shadow-sm)',
      }}>
        <Link href="/" className="btn btn-outline" style={{ padding: '6px 14px', fontSize: '0.82rem', borderRadius: '8px' }}>
          ← Back
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>🛡️</span>
          <span style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '1rem' }}>SafeGrid</span>
        </div>
        <Link href="/login" className="btn btn-primary" style={{ padding: '6px 14px', fontSize: '0.82rem', borderRadius: '8px' }}>
          Sign In
        </Link>
      </header>

      {/* ─── CONTENT ─────────────────────────────────────────────── */}
      <main style={{
        marginTop: '60px', padding: '32px 20px 120px',
        maxWidth: '560px', width: '100%', margin: '60px auto 0', flexGrow: 1,
      }}>
        <h1 style={{ fontWeight: 900, color: 'var(--navy)', marginBottom: '8px', fontSize: '1.75rem' }}>
          Submit Emergency Report
        </h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-2)', marginBottom: '24px' }}>
          Real-time intake engine triages your alert and dispatches closest active responders.
        </p>

        {/* CATEGORY */}
        <div className="card" style={{ padding: '24px', marginBottom: '16px' }}>
          <p style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--muted)', marginBottom: '16px' }}>
            Incident Type (Select One)
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelected(cat.id)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', padding: '16px 10px', minHeight: '94px',
                  border: selected === cat.id ? '2px solid var(--red)' : '1.5px solid var(--border)',
                  borderRadius: '12px', background: selected === cat.id ? '#fff5f5' : '#ffffff',
                  cursor: 'pointer', transition: 'all 0.15s',
                  boxShadow: selected === cat.id ? '0 4px 14px rgba(200,16,46,0.18)' : 'var(--shadow-xs)',
                }}
              >
                <span style={{ fontSize: '1.8rem', marginBottom: '6px' }}>{cat.emoji}</span>
                <span style={{
                  fontSize: '0.8rem', fontWeight: selected === cat.id ? 800 : 600,
                  color: selected === cat.id ? 'var(--red)' : 'var(--navy)',
                  textAlign: 'center', lineHeight: 1.25,
                }}>
                  {cat.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* DESCRIPTION */}
        <div className="card" style={{ padding: '24px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <label style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--muted)' }}>
              Description &amp; Hazard Details
            </label>
            <span style={{
              fontSize: '0.68rem', fontWeight: 800, padding: '3px 8px',
              borderRadius: '99px', background: 'var(--surface-2)',
              color: 'var(--teal)', border: '1px solid var(--border)',
            }}>
              ⚡ EVALUATING
            </span>
          </div>
          <textarea
            className="sg-textarea"
            value={desc}
            onChange={e => setDesc(e.target.value.slice(0, 500))}
            placeholder="Describe what is happening (e.g., Smoke visible from 3rd floor chemistry lab)..."
            rows={4}
          />
          <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--muted)', marginTop: '6px', fontWeight: 600 }}>
            {desc.length}/500
          </div>
        </div>

        {/* EVIDENCE + ANON */}
        <div className="card" style={{ padding: '24px', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <button
            type="button"
            onClick={() => toast.success('Photo capture / file picker ready')}
            className="btn btn-outline"
            style={{ width: '100%', padding: '14px', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 700 }}
          >
            📷 Take or Upload Photo Evidence
          </button>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--navy)' }}>Report Anonymously</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-2)', marginTop: '2px' }}>
                Your identity and student ID will remain hidden from field responders.
              </div>
            </div>
            <label className="sg-toggle">
              <input type="checkbox" checked={anon} onChange={e => setAnon(e.target.checked)} />
              <span className="sg-toggle-slider" />
            </label>
          </div>
        </div>

        {/* LOCATION */}
        <div className="card" style={{ padding: '24px', marginBottom: '16px' }}>
          <p style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--muted)', marginBottom: '14px' }}>
            Location &amp; Geofence
          </p>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            background: 'var(--surface-2)', borderRadius: '10px', padding: '14px',
            border: '1px solid var(--border)', marginBottom: '12px',
          }}>
            <span style={{ fontSize: '1.4rem' }}>📍</span>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '0.9rem' }}>KIIT University, Bhubaneswar</div>
              <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--muted)', marginTop: '2px' }}>
                20.3547° N, 85.8174° E (Campus Core)
              </div>
            </div>
          </div>
          <div style={{ position: 'relative' }}>
            <select className="sg-select" value={zone} onChange={e => setZone(e.target.value)} style={{ padding: '11px 14px', fontWeight: 600 }}>
              {ZONES.map(z => <option key={z}>{z}</option>)}
            </select>
            <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--muted)', fontSize: '12px' }}>▼</span>
          </div>
        </div>
      </main>

      {/* ─── STICKY SUBMIT ──────────────────────────────────────── */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
        padding: '16px 20px', background: 'rgba(255,255,255,0.96)',
        backdropFilter: 'blur(8px)', borderTop: '1px solid var(--border)',
        boxShadow: '0 -4px 16px rgba(15,32,68,0.06)',
      }}>
        <div style={{ maxWidth: '560px', margin: '0 auto' }}>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!selected}
            className="btn btn-danger"
            style={{
              width: '100%', padding: '16px', fontSize: '0.95rem',
              fontWeight: 800, letterSpacing: '0.04em', borderRadius: '10px',
              opacity: selected ? 1 : 0.55, cursor: selected ? 'pointer' : 'not-allowed',
              boxShadow: selected ? '0 4px 18px rgba(200,16,46,0.45)' : 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}
          >
            {submitted ? '✅ REPORT BROADCASTED TO DISPATCH' : '🚨 SUBMIT EMERGENCY REPORT'}
          </button>
        </div>
      </div>
    </div>
  );
}
