import { CampusStatusLevel } from '../lib/types';

interface Props {
  status: CampusStatusLevel;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const STATUS_CONFIG: Record<CampusStatusLevel, { color: string; bg: string; label: string; icon: string }> = {
  calm: { color: '#3FB950', bg: '#dcfce7', label: 'Campus is Safe', icon: 'shield' },
  elevated: { color: '#F59E0B', bg: '#fef3c7', label: 'Elevated Safety Activity', icon: 'warning' },
  critical: { color: '#b7102a', bg: '#ffdad8', label: 'Active Emergency in Progress', icon: 'e911_emergency' },
};

export default function StatusShield({ status, size = 'md', animated }: Props) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.calm;
  const iconSize = size === 'sm' ? 'text-4xl' : size === 'lg' ? 'text-7xl' : 'text-5xl';

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={`w-24 h-24 md:w-32 md:h-32 rounded-full flex items-center justify-center border-4 shadow-md ${
          animated && status === 'critical' ? 'animate-pulse' : ''
        }`}
        style={{
          backgroundColor: config.bg,
          borderColor: config.color,
        }}
      >
        <span
          className={`material-symbols-outlined ${iconSize}`}
          style={{ color: config.color }}
        >
          {config.icon}
        </span>
      </div>
      <div className="flex flex-col items-center">
        <span
          className="text-lg md:text-xl font-bold uppercase tracking-wide"
          style={{ color: config.color }}
        >
          {config.label}
        </span>
        <span className="text-xs font-mono text-[#5b403f] mt-0.5">
          Autonomous Campus Safety Sentinel
        </span>
      </div>
    </div>
  );
}
