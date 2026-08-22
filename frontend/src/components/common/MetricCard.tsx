import React, { type ReactNode } from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: ReactNode;
  iconColor: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, change, trend, icon, iconColor }) => {
  return (
    <div className="glass-card" style={{
      padding: '16px',
      background: 'rgba(25,25,30,0.5)',
      border: '1px solid rgba(255,255,255,0.05)',
      borderRadius: '12px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <h3 style={{ color: 'var(--text-muted, #8080A0)', fontSize: '13px', margin: 0, fontWeight: 600 }}>{title}</h3>
        <div style={{ color: iconColor }}>{icon}</div>
      </div>
      <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>{value}</div>
      <div style={{ fontSize: '12px', color: trend === 'up' ? '#22C55E' : trend === 'down' ? '#EF4444' : '#8080A0' }}>
        {change}
      </div>
    </div>
  );
};

export default MetricCard;
