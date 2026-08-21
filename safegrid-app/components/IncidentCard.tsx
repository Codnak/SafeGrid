'use client';
import { IncidentRecord, Severity, CATEGORY_ICONS, CATEGORY_LABELS, ZONE_LABELS } from '../lib/types';
import SLATimer from './SLATimer';

interface Props {
  incident: IncidentRecord;
  isSelected?: boolean;
  onClick?: () => void;
  onClaim?: () => void;
  showClaimButton?: boolean;
}

const SEVERITY_BARS: Record<Severity, string> = {
  critical: 'bg-[#E63946]',
  high: 'bg-[#F59E0B]',
  medium: 'bg-[#FBBF24]',
  low: 'bg-[#64748B]',
};

function formatTimeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

export default function IncidentCard({ incident, isSelected, onClick, onClaim, showClaimButton }: Props) {
  const barColor = SEVERITY_BARS[incident.severity] || 'bg-[#64748B]';

  return (
    <div
      onClick={onClick}
      className={`relative pl-3.5 pr-3 py-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-1.5 overflow-hidden ${
        isSelected
          ? 'bg-[#ffffff] border-[#b7102a] shadow-sm ring-1 ring-[#b7102a]/20'
          : 'bg-[#ffffff] border-[#e2ebdf] hover:border-[#8f6f6e]/40 hover:bg-[#edf6ea]/50'
      }`}
    >
      {/* 4px Vertical Severity Bar on the leading edge */}
      <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${barColor}`} />

      {/* Top Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-base">{CATEGORY_ICONS[incident.category] || '⚠️'}</span>
          <span className="font-bold text-xs text-[#161d16] truncate">
            {CATEGORY_LABELS[incident.category]}
          </span>
        </div>
        <span className="font-mono text-[10px] text-[#5b403f] flex-shrink-0">
          {formatTimeAgo(incident.createdAt)}
        </span>
      </div>

      {/* Description */}
      <p className="text-xs text-[#5b403f] line-clamp-2 leading-relaxed font-normal">
        {incident.description}
      </p>

      {/* Meta Footer */}
      <div className="flex items-center justify-between gap-1.5 mt-1 pt-1.5 border-t border-[#e2ebdf]/60 flex-wrap">
        <span className="text-[11px] font-mono font-medium text-[#2b6485]">
          📍 {ZONE_LABELS[incident.campusZone || 'academic_block_a']}
        </span>

        <div className="flex items-center gap-2">
          {incident.slaDeadline && incident.status !== 'resolved' && (
            <SLATimer deadline={incident.slaDeadline} />
          )}

          {showClaimButton && incident.status === 'received' && !incident.assignedResponderId && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClaim?.();
              }}
              className="px-2.5 py-1 bg-[#b7102a] hover:bg-[#db313f] text-white rounded-lg font-bold text-[10px] shadow-xs active:scale-95 transition-all"
            >
              Claim
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
