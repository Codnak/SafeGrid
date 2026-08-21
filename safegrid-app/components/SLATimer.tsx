'use client';
import { useEffect, useState } from 'react';

interface Props {
  deadline: Date;
  className?: string;
}

function formatTime(ms: number): string {
  if (ms <= 0) return 'BREACHED';
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function SLATimer({ deadline, className }: Props) {
  const [remaining, setRemaining] = useState<number>(0);

  useEffect(() => {
    setRemaining(deadline.getTime() - Date.now());
    const interval = setInterval(() => {
      setRemaining(deadline.getTime() - Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  const isBreached = remaining <= 0;
  const isWarning = remaining > 0 && remaining < 5 * 60 * 1000;

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[11px] font-bold ${
        isBreached
          ? 'bg-[#ffdad8] text-[#b7102a] animate-pulse border border-[#b7102a]/30'
          : isWarning
          ? 'bg-[#fef3c7] text-[#92400e] border border-[#f59e0b]/30'
          : 'bg-[#edf6ea] text-[#2b6485] border border-[#dce5d9]'
      } ${className || ''}`}
    >
      <span className="material-symbols-outlined text-[14px]">timer</span>
      <span>{isBreached ? 'SLA BREACHED' : `SLA: ${formatTime(remaining)}`}</span>
    </div>
  );
}
