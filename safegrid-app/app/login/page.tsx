'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('reporter@safegrid.demo');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleQuickLogin = (role: 'reporter' | 'responder' | 'admin') => {
    const creds = {
      reporter: { email: 'reporter@safegrid.demo', password: 'password123' },
      responder: { email: 'responder@safegrid.demo', password: 'password123' },
      admin: { email: 'admin@safegrid.demo', password: 'password123' },
    }[role];

    setEmail(creds.email);
    setPassword(creds.password);
    toast.success(`Loaded ${role.toUpperCase()} credentials`);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success('Authenticated successfully');
      router.push('/dashboard');
    } catch {
      // Demo simulated login fallback
      toast.success(`Demo mode: Signed in as ${email.split('@')[0]}`);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* ─── TOP BAR ─────────────────────────────────────────────── */}
      <header style={{
        background: 'var(--card)', borderBottom: '1px solid var(--border)',
        height: '60px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', padding: '0 24px',
        boxShadow: 'var(--shadow-sm)',
      }}>
        <Link href="/" className="btn btn-outline" style={{ padding: '6px 14px', fontSize: '0.82rem', borderRadius: '8px' }}>
          ← Back to Home
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>🛡️</span>
          <span style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '1rem' }}>SafeGrid</span>
        </div>
        <Link href="/status" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--teal)' }}>
          Public Status
        </Link>
      </header>

      {/* ─── CONTENT ─────────────────────────────────────────────── */}
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 16px' }}>
        <div className="card fade-in" style={{ width: '100%', maxWidth: '440px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Header */}
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🛡️</div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--navy)', marginBottom: '6px' }}>
              Sign In to SafeGrid
            </h1>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-2)', lineHeight: 1.5, margin: 0 }}>
              Access incident intake, spatial telemetry, and dispatch operations.
            </p>
          </div>

          {/* Quick Role Fillers */}
          <div style={{ background: 'var(--surface-2)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border)' }}>
            <span style={{ fontSize: '0.68rem', fontFamily: 'monospace', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--muted)', display: 'block', marginBottom: '8px' }}>
              Demo Quick Credentials
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                onClick={() => handleQuickLogin('reporter')}
                className="btn btn-outline"
                style={{ padding: '8px 4px', fontSize: '0.75rem', fontWeight: 700, borderRadius: '6px' }}
              >
                👤 Reporter
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('responder')}
                className="btn btn-teal"
                style={{ padding: '8px 4px', fontSize: '0.75rem', fontWeight: 700, borderRadius: '6px' }}
              >
                🚓 Responder
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('admin')}
                className="btn btn-primary"
                style={{ padding: '8px 4px', fontSize: '0.75rem', fontWeight: 700, borderRadius: '6px' }}
              >
                ⚙️ Admin
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--navy)', display: 'block', marginBottom: '6px' }}>
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="sg-input"
                style={{ padding: '10px 14px', fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--navy)', display: 'block', marginBottom: '6px' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="sg-input"
                  style={{ padding: '10px 42px 10px 14px', fontSize: '0.875rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', fontSize: '15px',
                    color: 'var(--muted)', padding: '4px',
                  }}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '👁️' : '🔒'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-danger"
              style={{
                width: '100%', padding: '12px', fontSize: '0.9rem',
                fontWeight: 800, borderRadius: '8px', marginTop: '4px',
              }}
            >
              {loading ? 'Authenticating...' : 'Sign In to SafeGrid'}
            </button>
          </form>

          <div style={{ textAlign: 'center', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
            <Link href="/status" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--teal)' }}>
              View public campus safety status →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
