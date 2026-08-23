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

const SEVERITY_COLORS: Record<Severity, { bar: string; badgeBg: string; badgeText: string }> = {
  critical: { bar: '#c8102e', badgeBg: '#fee2e2', badgeText: '#c8102e' },
  high:     { bar: '#d97706', badgeBg: '#fef3c7', badgeText: '#d97706' },
  medium:   { bar: '#2563eb', badgeBg: '#dbeafe', badgeText: '#2563eb' },
  low:      { bar: '#16a34a', badgeBg: '#d1fae5', badgeText: '#16a34a' },
};

function formatTimeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

export default function IncidentCard({ incident, isSelected, onClick, onClaim, showClaimButton }: Props) {
  const sev = SEVERITY_COLORS[incident.severity] || SEVERITY_COLORS.low;

  return (
    <div
      onClick={onClick}
      style={{
        position: 'relative',
        padding: '12px 14px 12px 16px',
        borderRadius: '10px',
        border: isSelected ? '2px solid var(--navy)' : '1px solid var(--border)',
        background: isSelected ? '#ffffff' : '#ffffff',
        boxShadow: isSelected ? '0 4px 12px rgba(15,32,68,0.12)' : '0 1px 3px rgba(15,32,68,0.04)',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        transition: 'all 0.15s ease',
        overflow: 'hidden',
      }}
      onMouseEnter={(e) => {
        if (!isSelected) {
          e.currentTarget.style.borderColor = 'var(--teal)';
          e.currentTarget.style.transform = 'translateY(-1px)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected) {
          e.currentTarget.style.borderColor = 'var(--border)';
          e.currentTarget.style.transform = 'none';
        }
      }}
    >
      {/* Vertical Severity Indicator */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: '5px',
          background: sev.bar,
        }}
      />

      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
          <span style={{ fontSize: '16px' }}>{CATEGORY_ICONS[incident.category] || '⚠️'}</span>
          <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--navy)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {CATEGORY_LABELS[incident.category]}
          </span>
        </div>
        <span style={{ fontSize: '0.72rem', color: 'var(--muted)', fontFamily: 'monospace', flexShrink: 0 }}>
          {formatTimeAgo(incident.createdAt)}
        </span>
      </div>

      {/* Description */}
      <p style={{
        fontSize: '0.78rem',
        color: 'var(--text-2)',
        lineHeight: 1.45,
        margin: 0,
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        {incident.description}
      </p>

      {/* Meta Footer */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        marginTop: '2px',
        paddingTop: '6px',
        borderTop: '1px solid var(--surface-2)',
        flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: '0.72rem', color: 'var(--teal)', fontWeight: 600 }}>
          📍 {ZONE_LABELS[incident.campusZone || 'academic_block_a']}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {incident.slaDeadline && incident.status !== 'resolved' && (
            <SLATimer deadline={incident.slaDeadline} />
          )}

          {showClaimButton && incident.status === 'received' && !incident.assignedResponderId && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClaim?.();
              }}
              style={{
                padding: '4px 10px',
                background: 'var(--red)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(200,16,46,0.25)',
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--red-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--red)'; }}
            >
              Claim
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
