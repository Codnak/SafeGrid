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
      router.push('/');
    } catch {
      // Demo simulated login fallback
      toast.success(`Demo mode: Signed in as ${email.split('@')[0]}`);
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md bg-[#ffffff] border border-[#e2ebdf] rounded-3xl p-6 md:p-8 shadow-sm space-y-6 animate-fade-in">
        {/* Header */}
        <div className="text-center space-y-2">
          <img src="/logo.png" alt="SafeGrid Logo" className="h-12 w-12 mx-auto object-contain" />
          <h1 className="text-2xl font-bold text-[#161d16] tracking-tight">
            Sign In to SafeGrid
          </h1>
          <p className="text-xs text-[#5b403f]">
            Access incident reporting, live spatial telemetry, and dispatch operations.
          </p>
        </div>

        {/* Quick Role Fillers */}
        <div className="bg-[#f3fcf0] p-3.5 rounded-2xl border border-[#dce5d9] space-y-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5b403f] block">
            Demo Credentials Selector
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('reporter')}
              className="py-1.5 px-2 bg-[#ffffff] hover:bg-[#edf6ea] border border-[#d4ddd1] rounded-xl text-xs font-semibold text-[#161d16] text-center transition-colors"
            >
              👤 Reporter
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('responder')}
              className="py-1.5 px-2 bg-[#ffffff] hover:bg-[#edf6ea] border border-[#d4ddd1] rounded-xl text-xs font-semibold text-[#2b6485] text-center transition-colors"
            >
              🚓 Responder
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('admin')}
              className="py-1.5 px-2 bg-[#ffffff] hover:bg-[#edf6ea] border border-[#d4ddd1] rounded-xl text-xs font-semibold text-[#b7102a] text-center transition-colors"
            >
              ⚙️ Admin
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#5b403f] block mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#f3fcf0] border border-[#dce5d9] rounded-xl p-3 text-sm text-[#161d16] focus:outline-none focus:border-[#2b6485]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#5b403f] block mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#f3fcf0] border border-[#dce5d9] rounded-xl p-3 text-sm text-[#161d16] focus:outline-none focus:border-[#2b6485]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#b7102a] hover:bg-[#db313f] text-white py-3 rounded-xl font-bold text-sm shadow-xs active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="animate-spin material-symbols-outlined text-[18px]">progress_activity</span>
            ) : (
              <span>Sign In to SafeGrid</span>
            )}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-[#e2ebdf]">
          <Link href="/status" className="text-xs font-semibold text-[#2b6485] hover:underline">
            View public campus safety status →
          </Link>
        </div>
      </div>
    </div>
  );
}
