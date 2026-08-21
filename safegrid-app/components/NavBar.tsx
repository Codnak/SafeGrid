'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { getCampusStatus } from '../lib/modules/status';
import { CampusStatusLevel } from '../lib/types';

export default function NavBar() {
  const { user, userRecord, role } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [notifCount, setNotifCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [campusStatus, setCampusStatus] = useState<CampusStatusLevel>('calm');

  useEffect(() => {
    getCampusStatus().then(s => setCampusStatus(s.campusStatus)).catch(() => {});
  }, [pathname]);

  // Subscribe to unread notifications if user logged in
  useEffect(() => {
    if (!user) return;
    try {
      const q = query(
        collection(db, 'notifications', user.uid, 'items'),
        where('isRead', '==', false)
      );
      const unsub = onSnapshot(q, snap => setNotifCount(snap.size), () => {});
      return unsub;
    } catch {
      // fallback
    }
  }, [user]);

  const handleSignOut = async () => {
    try {
      await signOut(auth as import('firebase/auth').Auth);
    } catch {
      // ignore
    }
    router.push('/login');
  };

  const navLinks = [
    { href: '/', label: 'Home', icon: 'home' },
    { href: '/report', label: 'Report Incident', icon: 'campaign', highlight: true },
    { href: '/map', label: 'Live Map', icon: 'map' },
    { href: '/dashboard', label: 'Responder Ops', icon: 'security' },
    { href: '/analytics', label: 'Analytics', icon: 'monitoring' },
    { href: '/status', label: 'Public Status', icon: 'health_and_safety' },
    { href: '/marketplace', label: 'B2B Marketplace', icon: 'storefront' },
  ];

  return (
    <header className="sticky top-0 w-full z-50 bg-[#f3fcf0]/95 backdrop-blur-md border-b border-[#e4bebc]/60 shadow-xs px-4 md:px-8 py-3">
      <div className="max-w-[1440px] mx-auto flex justify-between items-center">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <img
            alt="SafeGrid Logo"
            className="h-9 w-9 rounded-lg object-contain shadow-xs group-hover:scale-105 transition-transform"
            src="/logo.png"
            onError={(e) => {
              // fallback if logo fails
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-[#b7102a] tracking-tight flex items-center gap-1">
              SafeGrid
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#e7f0e5] p-1 rounded-xl border border-[#dce5d9]">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#ffffff] text-[#b7102a] shadow-xs'
                    : link.highlight
                    ? 'text-[#b7102a] hover:bg-[#ffffff]/60'
                    : 'text-[#5b403f] hover:text-[#161d16] hover:bg-[#ffffff]/50'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Action Bar */}
        <div className="flex items-center gap-3">
          {/* Status Indicator Pill */}
          <Link
            href="/status"
            className="hidden sm:flex items-center gap-2 bg-[#e2ebdf] hover:bg-[#dce5d9] px-3 py-1.5 rounded-full text-xs font-medium border border-[#d4ddd1] transition-colors"
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                campusStatus === 'critical'
                  ? 'bg-[#E63946] animate-ping'
                  : campusStatus === 'elevated'
                  ? 'bg-[#F59E0B] pulse-dot'
                  : 'bg-[#3FB950] pulse-dot'
              }`}
            />
            <span className="font-semibold text-[#161d16] capitalize">
              {campusStatus === 'calm' ? 'Campus is Safe' : campusStatus === 'critical' ? 'Active Emergency' : 'Elevated Alert'}
            </span>
          </Link>

          {/* User Section */}
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="relative p-2 text-[#5b403f] hover:bg-[#e7f0e5] rounded-full transition-colors"
                title="Notifications"
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                {notifCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#E63946] rounded-full border-2 border-[#f3fcf0]"></span>
                )}
              </Link>

              <div className="flex items-center gap-2 pl-2 border-l border-[#d4ddd1]">
                <div className="w-8 h-8 rounded-full bg-[#2b6485] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  {userRecord?.displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="hidden xl:flex flex-col text-left">
                  <span className="text-xs font-bold text-[#161d16] leading-tight">
                    {userRecord?.displayName || user.email?.split('@')[0]}
                  </span>
                  <span className="text-[10px] font-mono text-[#5b403f] uppercase">
                    {role || 'Reporter'}
                  </span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="p-1 text-[#5b403f] hover:text-[#b7102a] hover:bg-[#e7f0e5] rounded-md text-xs font-semibold ml-1"
                  title="Sign Out"
                >
                  <span className="material-symbols-outlined text-[18px]">logout</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="bg-[#b7102a] text-white hover:bg-[#db313f] active:scale-95 transition-all text-xs font-bold px-4 py-2 rounded-lg shadow-xs flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">login</span>
                <span>Sign In</span>
              </Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-[#5b403f] hover:bg-[#e7f0e5] transition-colors"
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined text-[24px]">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden mt-3 pt-3 border-t border-[#e4bebc]/50 flex flex-col gap-1.5">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#b7102a] text-white font-bold'
                    : 'text-[#161d16] hover:bg-[#e7f0e5]'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
