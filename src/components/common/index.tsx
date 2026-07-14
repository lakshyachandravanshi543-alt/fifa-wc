// =============================================================================
// Common Components – Badge, ProgressBar, AlertBanner, OccupancyRing
// =============================================================================

import React from 'react';
import type { SeverityLevel, CongestionLevel } from '../../types';

// ─── Badge ────────────────────────────────────────────────────────────────────

interface BadgeProps {
  label: string;
  severity?: SeverityLevel;
  congestion?: CongestionLevel;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ label, severity, congestion, className = '' }) => {
  let cls = '';
  if (severity) {
    cls = `severity-${severity}`;
  } else if (congestion) {
    cls = `congestion-${congestion} border rounded-full px-2 py-0.5 text-xs font-medium`;
  }
  return (
    <span className={`${cls} ${className}`} aria-label={`Status: ${label}`}>
      {label}
    </span>
  );
};

// ─── Progress Bar ─────────────────────────────────────────────────────────────

interface ProgressBarProps {
  value: number; // 0–100
  congestion?: CongestionLevel;
  label?: string;
  showPattern?: boolean;
  'aria-label'?: string;
}

const CONGESTION_FILL: Record<CongestionLevel, string> = {
  clear: 'bg-emerald-500',
  moderate: 'bg-amber-500',
  heavy: 'bg-orange-500',
  critical: 'bg-red-500',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  congestion = 'clear',
  label,
  showPattern = false,
  'aria-label': ariaLabel,
}) => {
  const fillColor = CONGESTION_FILL[congestion];
  const patternClass = showPattern ? `pattern-${congestion}` : '';

  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel ?? label ?? `${value}%`}
    >
      {label && (
        <div className="flex justify-between text-xs text-slate-400 mb-1">
          <span>{label}</span>
          <span className={`font-mono font-medium ${congestion === 'critical' ? 'text-red-400' : congestion === 'heavy' ? 'text-orange-400' : 'text-slate-300'}`}>{value}%</span>
        </div>
      )}
      <div className="progress-bar-track">
        <div
          className={`h-full rounded-full transition-all duration-700 ${fillColor} ${patternClass}`}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
    </div>
  );
};

// ─── Alert Banner ─────────────────────────────────────────────────────────────

interface AlertBannerProps {
  type: 'info' | 'warning' | 'danger' | 'success';
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}

const ALERT_ICONS: Record<string, string> = {
  info: '💡',
  warning: '⚠',
  danger: '🚨',
  success: '✅',
};

export const AlertBanner: React.FC<AlertBannerProps> = ({
  type, title, body, actionLabel, onAction, onDismiss
}) => (
  <div
    className={`alert-${type} rounded-xl p-4 flex gap-3 animate-slide-up`}
    role="alert"
    aria-live="polite"
  >
    <span className="text-xl shrink-0" aria-hidden="true">{ALERT_ICONS[type]}</span>
    <div className="flex-1 min-w-0">
      <p className="font-semibold text-sm">{title}</p>
      {body && <p className="text-xs mt-1 opacity-80">{body}</p>}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-2 text-xs underline opacity-90 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current rounded"
          aria-label={`${actionLabel} – ${title}`}
        >
          {actionLabel} →
        </button>
      )}
    </div>
    {onDismiss && (
      <button
        onClick={onDismiss}
        aria-label="Dismiss alert"
        className="shrink-0 opacity-60 hover:opacity-100 transition-opacity text-lg leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current rounded"
      >
        ×
      </button>
    )}
  </div>
);

// ─── Occupancy Ring (SVG Donut) ───────────────────────────────────────────────

interface OccupancyRingProps {
  current: number;
  total: number;
  label?: string;
  size?: number;
}

export const OccupancyRing: React.FC<OccupancyRingProps> = ({
  current, total, label = 'Occupancy', size = 120
}) => {
  const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;
  const color = pct >= 95 ? '#ef4444' : pct >= 80 ? '#f97316' : pct >= 60 ? '#f59e0b' : '#10b981';

  return (
    <div
      className="flex flex-col items-center gap-2"
      role="img"
      aria-label={`${label}: ${pct}% (${current.toLocaleString()} of ${total.toLocaleString()})`}
    >
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 50 50)"
          style={{ transition: 'stroke-dashoffset 1s ease-out, stroke 0.5s' }}
        />
        <text x="50" y="44" textAnchor="middle" fill="white" fontSize="16" fontWeight="700" fontFamily="Inter, sans-serif">
          {pct}%
        </text>
        <text x="50" y="58" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8" fontFamily="Inter, sans-serif">
          {(current / 1000).toFixed(0)}K
        </text>
      </svg>
      <span className="text-xs text-slate-400">{label}</span>
    </div>
  );
};

// ─── Spinner ──────────────────────────────────────────────────────────────────

export const Spinner: React.FC<{ size?: 'sm' | 'md' | 'lg'; label?: string }> = ({
  size = 'md',
  label = 'Loading…'
}) => {
  const sizeClass = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-10 h-10' : 'w-6 h-6';
  return (
    <div role="status" aria-label={label} className="inline-flex items-center gap-2">
      <svg
        className={`${sizeClass} animate-spin text-brand-400`}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
};

// ─── Stat Card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: string;
  trend?: 'up' | 'down' | 'stable';
  highlight?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  label, value, sublabel, icon, trend, highlight
}) => (
  <div className={`stat-card ${highlight ? 'border-brand-500/30 bg-brand-600/10' : ''}`}>
    <div className="flex items-start justify-between">
      <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">{label}</span>
      {icon && <span className="text-xl" aria-hidden="true">{icon}</span>}
    </div>
    <div className="flex items-end gap-2">
      <span className="text-2xl font-display font-bold text-white">{value}</span>
      {trend && (
        <span
          className={`text-xs mb-1 ${trend === 'up' ? 'text-red-400' : trend === 'down' ? 'text-emerald-400' : 'text-slate-400'}`}
          aria-label={`Trend: ${trend}`}
        >
          {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
        </span>
      )}
    </div>
    {sublabel && <span className="text-xs text-slate-500">{sublabel}</span>}
  </div>
);
