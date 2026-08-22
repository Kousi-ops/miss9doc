import React from 'react';
import { Cpu, Database, BookOpen, CheckCircle } from 'lucide-react';

interface AICommandRibbonProps {
  isActive?: boolean;
}

const STATUS_ITEMS = [
  { icon: <Cpu className="h-3 w-3" />,          label: '13 Agents Online',              color: '#22C55E' },
  { icon: <Database className="h-3 w-3" />,      label: '4 Connectors Active',           color: '#3B82F6' },
  { icon: <CheckCircle className="h-3 w-3" />,   label: 'Enterprise Inventory Loaded',   color: '#22C55E' },
  { icon: <BookOpen className="h-3 w-3" />,      label: 'Knowledge Base Loaded',         color: '#8B8BA0' },
];

export const AICommandRibbon: React.FC<AICommandRibbonProps> = ({ isActive = false }) => {
  const accent = isActive ? 'var(--primary)' : '#22C55E';
  return (
    <div
      style={{
        height: 40,
        background: isActive ? 'rgba(249,115,22,0.04)' : 'rgba(255,255,255,0.015)',
        borderBottom: `1px solid ${isActive ? 'rgba(249,115,22,0.12)' : 'rgba(255,255,255,0.04)'}`,
        display: 'flex', alignItems: 'center', paddingLeft: 24, paddingRight: 24,
        gap: 0, flexShrink: 0, overflow: 'hidden',
        transition: 'background 0.5s, border-color 0.5s',
      }}
    >
      {/* AI status pill */}
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0,
          background: isActive ? 'rgba(249,115,22,0.1)' : 'rgba(34,197,94,0.08)',
          border: `1px solid ${isActive ? 'rgba(249,115,22,0.25)' : 'rgba(34,197,94,0.2)'}`,
          borderRadius: 100, padding: '3px 10px', marginRight: 18,
        }}
      >
        <span className="relative flex h-1.5 w-1.5">
          <span
            className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
            style={{ background: accent }}
          />
          <span
            className="relative inline-flex rounded-full h-1.5 w-1.5"
            style={{ background: accent, boxShadow: `0 0 6px ${accent}` }}
          />
        </span>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', color: accent }}>
          {isActive ? 'INVESTIGATING' : 'AI READY'}
        </span>
      </div>

      {/* Separator */}
      <div style={{ width: 1, height: 14, background: 'rgba(255,255,255,0.06)', marginRight: 18, flexShrink: 0 }} />

      {/* Status items */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, overflow: 'hidden', flex: 1 }}>
        {STATUS_ITEMS.map((item, i) => (
          <React.Fragment key={i}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <span style={{ color: item.color }}>{item.icon}</span>
              <span style={{ color: 'var(--text-secondary)', fontSize: 12, fontWeight: 500 }}>{item.label}</span>
            </div>
            {i < STATUS_ITEMS.length - 1 && (
              <div style={{ width: 1, height: 12, background: 'rgba(255,255,255,0.1)', flexShrink: 0 }} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Right — timestamp */}
      <div style={{ flexShrink: 0, marginLeft: 'auto' }}>
        <span style={{ color: '#3D3D50', fontSize: 10, fontFamily: 'monospace' }}>
          {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
        </span>
      </div>
    </div>
  );
};

export default AICommandRibbon;
