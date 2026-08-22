import React from 'react';

interface TimelineEvent {
  time: string;
  label: string;
  status: 'done' | 'running' | 'pending';
  agent?: string;
}

const MOCK_EVENTS: TimelineEvent[] = [
  { time: '0:00', label: 'Investigation Started',      status: 'done',    agent: 'Orchestrator' },
  { time: '0:04', label: 'Intent Classification',      status: 'done',    agent: 'ReasoningAgent' },
  { time: '0:08', label: 'Business Flow Matched',      status: 'done',    agent: 'PlannerAgent' },
  { time: '0:15', label: 'TransactionAgent Invoked',   status: 'running', agent: 'TransactionAgent' },
  { time: '0:32', label: 'CloudWatch Log Fetch',       status: 'pending', agent: 'CloudWatchAgent' },
  { time: '0:58', label: 'Correlation Analysis',       status: 'pending', agent: 'CorrelationAgent' },
  { time: '1:15', label: 'RCA Generation',             status: 'pending', agent: 'RCAAgent' },
];

const statusColor = { done: '#22C55E', running: '#F59E0B', pending: '#3D3D50' };
const statusBg    = { done: 'rgba(34,197,94,0.1)', running: 'rgba(245,158,11,0.1)', pending: 'rgba(255,255,255,0.02)' };

interface AgentTimelineProps {
  isActive: boolean;
}

export const AgentTimeline: React.FC<AgentTimelineProps> = ({ isActive }) => {
  if (!isActive) return null;

  return (
    <div className="glass-card p-5 animate-fade-in-up" style={{ height: '100%' }}>
      <p style={{ color: '#8B8BA0', fontSize: 10, letterSpacing: '0.12em', fontWeight: 700, marginBottom: 16 }} className="uppercase">
        Agent Timeline
      </p>

      <div className="relative">
        {/* Vertical line */}
        <div style={{
          position: 'absolute', left: 11, top: 0, bottom: 0, width: 1,
          background: 'rgba(255,255,255,0.06)',
        }} />

        <div className="space-y-4">
          {MOCK_EVENTS.map((event, i) => (
            <div
              key={i}
              className="flex items-start space-x-3 animate-step-appear"
              style={{ animationDelay: `${i * 150}ms` }}
            >
              {/* Dot */}
              <div style={{
                width: 23, height: 23, borderRadius: '50%', flexShrink: 0,
                background: statusBg[event.status],
                border: `1.5px solid ${statusColor[event.status]}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginTop: 1,
                boxShadow: event.status === 'running' ? `0 0 10px ${statusColor.running}55` : undefined,
                animation: event.status === 'running' ? 'node-pulse 1.5s ease-in-out infinite' : undefined,
              }}>
                {event.status === 'done' && (
                  <svg width="8" height="8" viewBox="0 0 8 8">
                    <polyline points="1,4 3,6.5 7,1.5" stroke="#22C55E" strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                {event.status === 'running' && (
                  <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#F59E0B' }} />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between">
                  <p style={{ color: event.status === 'pending' ? '#5A5A72' : '#E8E8F0', fontSize: 12, fontWeight: event.status === 'running' ? 600 : 400 }}>
                    {event.label}
                  </p>
                  <span style={{ color: '#5A5A72', fontSize: 10, flexShrink: 0, marginLeft: 8 }}>{event.time}</span>
                </div>
                {event.agent && (
                  <p style={{ color: statusColor[event.status], fontSize: 10, marginTop: 1 }}>{event.agent}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AgentTimeline;
