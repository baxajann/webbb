import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { TrendingUp } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  accentColor?: string;
  subtitle?: string;
  trend?: { value: number; label: string };
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  iconColor = 'color: #60a5fa',
  iconBg = 'rgba(59,130,246,0.12)',
  accentColor = '#3b82f6',
  subtitle,
  trend,
}) => {
  return (
    <div className="stat-card" style={{ '--accent-color': accentColor } as React.CSSProperties}>
      <div className="stat-card-header">
        <div>
          <div className="stat-card-value">{value}</div>
          <div className="stat-card-label">{title}</div>
        </div>
        <div className="stat-card-icon" style={{ background: iconBg }}>
          <Icon size={20} style={{ color: iconColor }} />
        </div>
      </div>
      {(subtitle || trend) && (
        <div className="stat-card-sub">
          {trend && (
            <span style={{ color: trend.value >= 0 ? '#34d399' : '#f87171', display: 'flex', alignItems: 'center', gap: 2 }}>
              <TrendingUp size={11} />
              {trend.value >= 0 ? '+' : ''}{trend.value}%
            </span>
          )}
          {subtitle && <span>{subtitle}</span>}
        </div>
      )}
    </div>
  );
};

export default StatCard;
