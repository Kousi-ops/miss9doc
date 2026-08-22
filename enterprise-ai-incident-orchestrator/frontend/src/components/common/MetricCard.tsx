import React from 'react';

type TrendType = 'up' | 'down' | 'neutral';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  trend?: TrendType;
  icon?: React.ReactNode;
  iconColor?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title, value, change, trend, icon, iconColor = 'rgba(239,68,68,0.7)',
}) => {
  const trendColor =
    trend === 'up'   ? 'var(--primary)' :
    trend === 'down' ? '#22C55E' :
                       'var(--text-muted)';

  const trendBg =
    trend === 'up'   ? 'rgba(249,115,22,0.1)' :
    trend === 'down' ? 'rgba(34,197,94,0.1)' :
                       'rgba(255,255,255,0.03)';

  const trendPrefix = trend === 'up' ? '▲ ' : trend === 'down' ? '▼ ' : '';

  return (
    <div
      className="glass-card p-6 flex flex-col items-center text-center space-y-3 transition-all duration-200 ease-in-out hover:-translate-y-[3px] hover:scale-[1.01] hover:shadow-[0_12px_24px_rgba(249,115,22,0.15)] group"
      style={{ cursor: 'default' }}
    >
      {icon && (
        <div
          className="transition-transform duration-300 group-hover:rotate-6"
          style={{
            width: 52, height: 52,
            background: `${iconColor}18`,
            border: `1px solid ${iconColor}33`,
            borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: iconColor,
            boxShadow: `0 0 20px ${iconColor}12`,
          }}
        >
          <div style={{ transform: 'scale(1.4)' }}>
            {icon}
          </div>
        </div>
      )}

      <div>
        <p style={{ color: 'var(--text-muted)', fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>
          {title}
        </p>
        <p style={{
          color: 'var(--text)',
          fontSize: String(value).length <= 4 ? 40 : String(value).length <= 7 ? 28 : 20,
          fontWeight: 800,
          lineHeight: 1.1,
          marginTop: 6,
          wordBreak: 'break-all',
        }}>
          {value}
        </p>
      </div>

      {change && (
        <span
          style={{
            color: trendColor,
            background: trendBg,
            border: `1px solid ${trendColor}25`,
            borderRadius: 100,
            padding: '3px 12px',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {trendPrefix}{change}
        </span>
      )}
    </div>
  );
};

export default MetricCard;
