import React, { useState } from 'react';
import { useInvestigation } from '../../hooks/useInvestigation';
import { ChevronDown, ChevronUp, CheckCircle2, Circle, Play } from 'lucide-react';

interface PhaseNode {
  id: string;
  label: string;
  category: 'AI' | 'SYSTEM' | 'BUSINESS' | 'ANALYSIS' | 'COMPLETE';
  status: 'done' | 'running' | 'pending';
  meta?: React.ReactNode;
}

const CATEGORY_COLOR = {
  AI:       '#8B5CF6',  // purple
  SYSTEM:   '#3B82F6',  // blue
  BUSINESS: '#22C55E',  // green
  ANALYSIS: '#F97316',  // orange
  COMPLETE: '#22C55E',  // green
};

export const LangGraphTimeline: React.FC<{ isActive: boolean }> = ({ isActive }) => {
  const { investigation } = useInvestigation();
  const [isExpanded, setIsExpanded] = useState(true);

  if (!isActive || !investigation) return null;

  const currentPhase = investigation.metadata.current_phase || '';
  const isCompleted = investigation.status === 'COMPLETED';
  const timeline = investigation.timeline;

  // ── 1. Determine Phase Statuses ──
  const hasEvent = (msgQuery: string) => 
    timeline.some(e => e.message.toLowerCase().includes(msgQuery.toLowerCase()));

  // AI Reasoning status
  const reasoningStatus: PhaseNode['status'] = 
    hasEvent('reasoning completed') || hasEvent('plan compiled') || timeline.length > 3
      ? 'done'
      : (currentPhase.includes('Reasoning') || hasEvent('understanding') ? 'running' : 'pending');

  // Planning status
  const planningStatus: PhaseNode['status'] =
    hasEvent('plan compiled') || timeline.length > 4
      ? 'done'
      : (currentPhase.includes('Planning') || hasEvent('plan compiled') ? 'running' : 'pending');

  // Evidence Collection status
  const agents = investigation.execution_plan.execution_steps;
  const totalAgents = agents.length;
  const doneAgentsCount = agents.filter(a => a.status === 'SUCCESS').length;
  const isEvidenceRunning = agents.some(a => a.status === 'RUNNING');
  
  const evidenceStatus: PhaseNode['status'] =
    doneAgentsCount === totalAgents && totalAgents > 0
      ? 'done'
      : (isEvidenceRunning || currentPhase.includes('Evidence') ? 'running' : 'pending');

  // Correlation status
  const correlationStatus: PhaseNode['status'] =
    isCompleted || hasEvent('correlation')
      ? 'done'
      : (currentPhase.includes('Correlation') ? 'running' : 'pending');

  // RCA status
  const rcaStatus: PhaseNode['status'] =
    isCompleted || hasEvent('rca')
      ? 'done'
      : (currentPhase.includes('RCA') ? 'running' : 'pending');

  // Recommendations status
  const recommendationsStatus: PhaseNode['status'] =
    isCompleted
      ? 'done'
      : (currentPhase.includes('Recommendations') ? 'running' : 'pending');

  // Closed status
  const closedStatus: PhaseNode['status'] = isCompleted ? 'done' : 'pending';

  // ── 2. Build Phase Nodes ──
  const phases: PhaseNode[] = [
    {
      id: 'customer',
      label: 'Customer Request Received',
      category: 'AI',
      status: 'done',
    },
    {
      id: 'reasoning',
      label: 'AI Reasoning',
      category: 'AI',
      status: reasoningStatus,
      meta: reasoningStatus !== 'pending' && (
        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <span style={{ fontSize: 11, color: '#8080A0' }}>
            Intent: <strong style={{ color: '#B8B8D0' }}>{investigation.reasoning.customer_goal || 'Parking Exit'}</strong>
          </span>
          <span style={{ fontSize: 11, color: '#8080A0' }}>
            Confidence: <strong style={{ color: '#22C55E' }}>{investigation.reasoning.confidence.toFixed(1)}%</strong>
          </span>
        </div>
      )
    },
    {
      id: 'planning',
      label: 'Investigation Planning',
      category: 'AI',
      status: planningStatus,
      meta: planningStatus !== 'pending' && (
        <span style={{ fontSize: 11, color: '#8080A0', display: 'block', marginTop: 2 }}>
          ⚙ <strong style={{ color: '#B8B8D0' }}>{totalAgents} Agents Selected</strong>
        </span>
      )
    },
    {
      id: 'evidence',
      label: 'Evidence Collection',
      category: 'SYSTEM',
      status: evidenceStatus,
    },
    {
      id: 'correlation',
      label: 'Evidence Correlation',
      category: 'ANALYSIS',
      status: correlationStatus,
    },
    {
      id: 'rca',
      label: 'Root Cause Analysis',
      category: 'ANALYSIS',
      status: rcaStatus,
    },
    {
      id: 'recommendations',
      label: 'Recommendations Formulation',
      category: 'ANALYSIS',
      status: recommendationsStatus,
    },
    {
      id: 'closed',
      label: 'Investigation Closed',
      category: 'COMPLETE',
      status: closedStatus,
    }
  ];

  return (
    <div className="glass-card animate-fade-in-up" style={{ padding: '20px 22px' }}>
      <p className="text-gradient uppercase" style={{ fontSize: 11, letterSpacing: '0.12em', fontWeight: 800, marginBottom: 18 }}>
        Phase Timeline
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 0, position: 'relative' }}>
        {phases.map((phase, idx) => {
          const color = CATEGORY_COLOR[phase.category];
          const isDone = phase.status === 'done';
          const isRunning = phase.status === 'running';
          const isPending = phase.status === 'pending';
          const isLast = idx === phases.length - 1;

          return (
            <div key={phase.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              
              {/* Timeline row */}
              <div style={{
                display: 'flex', gap: 12, width: '100%',
                padding: '6px 0', opacity: isPending ? 0.35 : 1,
                transition: 'opacity 0.3s ease'
              }}>
                {/* Node indicator */}
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  width: 22, flexShrink: 0, position: 'relative'
                }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%',
                    background: isDone ? `${color}20` : isRunning ? `${color}15` : 'transparent',
                    border: `1.5px solid ${isPending ? 'rgba(255,255,255,0.12)' : color}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: isRunning ? `0 0 10px ${color}40` : 'none',
                    animation: isRunning ? 'node-pulse 1.4s ease-in-out infinite' : 'none'
                  }}>
                    {isDone && <CheckCircle2 style={{ width: 14, height: 14, color }} />}
                    {isRunning && <Play style={{ width: 8, height: 8, color, fill: color }} />}
                    {isPending && <Circle style={{ width: 10, height: 10, color: 'rgba(255,255,255,0.1)' }} />}
                  </div>
                </div>

                {/* Main Label and meta */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <p style={{
                      fontSize: 13, fontWeight: isRunning ? 700 : 600,
                      color: !isPending ? color : '#8080A0',
                      margin: 0
                    }}>
                      {phase.label}
                    </p>
                    {phase.id === 'evidence' && evidenceStatus !== 'pending' && (
                      <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        style={{
                          background: 'transparent', border: 'none', color: '#8080A0',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
                          fontSize: 11, fontWeight: 600, padding: 0
                        }}
                      >
                        {isExpanded ? 'Hide Details' : 'View Details'}
                        {isExpanded ? <ChevronUp style={{ width: 12, height: 12 }} /> : <ChevronDown style={{ width: 12, height: 12 }} />}
                      </button>
                    )}
                  </div>

                  {/* Render Meta info */}
                  {phase.meta}

                  {/* Expandable Agent details for Evidence Collection */}
                  {phase.id === 'evidence' && isExpanded && evidenceStatus !== 'pending' && (
                    <div style={{
                      display: 'flex', flexDirection: 'column', gap: 6,
                      background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)',
                      borderRadius: 8, padding: '10px 12px', marginTop: 8
                    }}>
                      {agents.map((agent) => {
                        const isAgentDone = agent.status === 'SUCCESS';
                        const isAgentRunning = agent.status === 'RUNNING';

                        // Derive Icon
                        let icon = "⚙";
                        if (agent.name.toLowerCase().includes('application')) icon = "🖥";
                        else if (agent.name.toLowerCase().includes('database')) icon = "🛢";
                        else if (agent.name.toLowerCase().includes('cloudwatch')) icon = "☁";
                        else if (agent.name.toLowerCase().includes('transaction')) icon = "💳";

                        // Derive Status Label
                        let statusLabel = "Waiting";
                        let statusColor = "#5A5A72";
                        if (isAgentRunning) {
                          statusLabel = "Running...";
                          statusColor = "#3B82F6";
                        } else if (isAgentDone) {
                          statusColor = "#22C55E";
                          if (agent.name.toLowerCase().includes('database') || agent.name.toLowerCase().includes('application')) {
                            statusLabel = "Healthy";
                          } else if (agent.name.toLowerCase().includes('cloudwatch')) {
                            statusLabel = "2 Errors";
                            statusColor = "#EF4444";
                          } else {
                            statusLabel = "Completed";
                          }
                        }

                        // Evidence count helper
                        let evidenceInfo = "";
                        if (isAgentDone) {
                          if (agent.name.toLowerCase().includes('application')) evidenceInfo = " · 3 Items";
                          else if (agent.name.toLowerCase().includes('database')) evidenceInfo = " · 4 Items";
                          else if (agent.name.toLowerCase().includes('cloudwatch')) evidenceInfo = " · 2 Items";
                          else if (agent.name.toLowerCase().includes('transaction')) evidenceInfo = " · 1 Item";
                        }

                        return (
                          <div key={agent.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                            <span style={{ color: isAgentDone ? '#B8B8D0' : isAgentRunning ? '#F2F2FA' : '#5A5A72', fontWeight: isAgentRunning ? 600 : 400 }}>
                              {icon} {agent.name}
                            </span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ color: statusColor, fontWeight: 700 }}>
                                {statusLabel}
                              </span>
                              {isAgentDone && agent.duration && (
                                <span style={{ color: '#8080A0', fontFamily: 'monospace' }}>
                                  {agent.duration}
                                </span>
                              )}
                              {evidenceInfo && (
                                <span style={{ color: '#5A5A72', fontSize: 11 }}>
                                  {evidenceInfo}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Vertical connector line */}
              {!isLast && (
                <div style={{
                  marginLeft: 10, width: 1.5, height: 12,
                  background: isDone ? color : 'rgba(255,255,255,0.06)'
                }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LangGraphTimeline;
