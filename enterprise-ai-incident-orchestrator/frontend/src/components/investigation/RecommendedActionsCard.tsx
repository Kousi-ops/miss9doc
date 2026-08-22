import React, { useState } from 'react';
import { CheckSquare, Square, Zap } from 'lucide-react';

type AutomationType = 'Auto' | 'Manual' | 'AI Assisted' | 'Scheduled';

interface RecommendedAction {
  title: string;
  owner: string;
  eta: string;
  automation: AutomationType;
}

const ACTION_RUNBOOK: RecommendedAction[] = [
  {
    title: 'Restart DB Connection Pool',
    owner: 'Database Team',
    eta: '2 min',
    automation: 'AI Assisted',
  },
  {
    title: 'Verify Barrier Controller',
    owner: 'Operations',
    eta: '5 min',
    automation: 'Manual',
  },
  {
    title: 'Create Jira Problem Record',
    owner: 'Service Desk',
    eta: 'Instant',
    automation: 'Auto',
  },
  {
    title: 'Monitor Queue Length',
    owner: 'Operations Team',
    eta: 'Real-time',
    automation: 'Scheduled',
  },
  {
    title: 'Notify Operations',
    owner: 'Service Desk',
    eta: 'Instant',
    automation: 'Auto',
  }
];

export const RecommendedActionsCard: React.FC = () => {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const toggle = (idx: number) => {
    setChecked(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const getAutoColor = (auto: AutomationType) => {
    if (auto === 'Auto') return '#22C55E';        // green
    if (auto === 'AI Assisted') return '#8B5CF6'; // purple
    if (auto === 'Scheduled') return '#F59E0B';   // amber
    return '#8080A0';                             // gray
  };

  const getAutoLabel = (auto: AutomationType) => {
    if (auto === 'Auto') return '⚡ Auto';
    if (auto === 'Manual') return '👤 Manual';
    if (auto === 'AI Assisted') return '🤖 AI Assisted';
    if (auto === 'Scheduled') return '🔁 Scheduled';
    return auto;
  };

  return (
    <div className="glass-card animate-fade-in-up" style={{ padding: '20px 22px' }}>
      <p className="uppercase" style={{ fontSize: 11, letterSpacing: '0.12em', fontWeight: 800, color: 'var(--primary)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
        <Zap style={{ width: 14, height: 14 }} /> Recommended Actions Runbook
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {ACTION_RUNBOOK.map((act, idx) => {
          const isDone = !!checked[idx];
          const color = getAutoColor(act.automation);
          return (
            <div
              key={idx}
              onClick={() => toggle(idx)}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 12,
                padding: '12px 14px', borderRadius: 8,
                background: isDone ? 'rgba(34,197,94,0.04)' : 'rgba(255,255,255,0.015)',
                border: `1px solid ${isDone ? 'rgba(34,197,94,0.22)' : 'rgba(255,255,255,0.04)'}`,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {/* Checkbox indicator */}
              <div style={{ marginTop: 2 }}>
                {isDone ? (
                  <CheckSquare style={{ width: 16, height: 16, color: '#22C55E', flexShrink: 0 }} />
                ) : (
                  <Square style={{ width: 16, height: 16, color: '#8080A0', flexShrink: 0 }} />
                )}
              </div>

              {/* Action content + metadata */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                  fontSize: 13.5,
                  color: isDone ? '#22C55E' : '#E8E8F0',
                  fontWeight: isDone ? 600 : 500,
                  textDecoration: isDone ? 'line-through' : 'none',
                  margin: 0,
                  lineHeight: 1.3,
                  transition: 'all 0.2s ease',
                }}>
                  {act.title}
                </p>
                
                {/* Metadata tag row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, color: '#8080A0' }}>
                    Owner: <strong style={{ color: '#B8B8D0' }}>{act.owner}</strong>
                  </span>
                  <span style={{ fontSize: 11, color: '#8080A0' }}>
                    ETA: <strong style={{ color: '#B8B8D0' }}>{act.eta}</strong>
                  </span>
                  <span style={{
                    fontSize: 10,
                    background: `${color}12`,
                    border: `1px solid ${color}28`,
                    color: color,
                    borderRadius: 4, padding: '1px 6px', fontWeight: 600,
                  }}>
                    {getAutoLabel(act.automation)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecommendedActionsCard;
