import React from 'react';
import { CheckCircle, HelpCircle } from 'lucide-react';
import { useInvestigation } from '../../hooks/useInvestigation';

interface Step {
  label: string;
  status: 'waiting' | 'running' | 'done';
  duration?: number;
}

interface InvestigationPanelProps {
  isActive: boolean;
}

export const InvestigationPanel: React.FC<InvestigationPanelProps> = ({ isActive }) => {
  const { investigation } = useInvestigation();

  if (!isActive || !investigation) return null;

  const executionSteps = investigation.execution_plan.execution_steps;
  const currentPhase = investigation.metadata.current_phase;
  const isCompleted = investigation.status === 'COMPLETED';

  const reasoningStatus: 'waiting' | 'running' | 'done' = 
    currentPhase === 'AI Reasoning' ? 'running' : 'done';

  const plannerStatus: 'waiting' | 'running' | 'done' = 
    currentPhase === 'AI Reasoning' ? 'waiting' : 
    (currentPhase === 'AI Planning' ? 'running' : 'done');

  // Build steps list dynamically
  const steps: Step[] = [
    { label: 'Reasoning', status: reasoningStatus },
    { label: 'Planner', status: plannerStatus },
  ];

  executionSteps.forEach((step) => {
    let s: 'waiting' | 'running' | 'done' = 'waiting';
    if (step.status === 'SUCCESS') {
      s = 'done';
    } else if (step.status === 'RUNNING') {
      s = 'running';
    }
    
    steps.push({
      label: step.name,
      status: s,
      duration: s === 'running' ? 2000 : undefined
    });
  });

  steps.push({
    label: 'RCA',
    status: isCompleted ? 'done' : (currentPhase === 'RCA Generation' ? 'running' : 'waiting')
  });

  return (
    <div className="glass-card p-5 animate-fade-in-up">
      <p className="text-gradient uppercase" style={{ fontSize: 10, letterSpacing: '0.12em', fontWeight: 700, marginBottom: 16 }}>
        🧠 AI Processing
      </p>

      <div className="space-y-3">
        {steps.map((step, i) => {
          const status = step.status;
          const isRunning = status === 'running';
          const isDone = status === 'done';
          const isWaiting = status === 'waiting';

          return (
            <div
              key={i}
              className="animate-step-appear"
              style={{
                animationDelay: `${i * 80}ms`,
                opacity: isWaiting ? 0.35 : 1,
                transition: 'opacity 0.3s ease',
              }}
            >
              <div
                className="flex items-center space-x-3 mb-1"
                style={{
                  padding: isRunning ? '5px 8px' : '2px 0',
                  borderRadius: 7,
                  background: isRunning ? 'rgba(239,68,68,0.07)' : 'transparent',
                  border: isRunning ? '1px solid rgba(239,68,68,0.2)' : '1px solid transparent',
                  animation: isRunning ? 'node-pulse 2s ease-in-out infinite' : 'none',
                  transition: 'all 0.3s ease',
                }}
              >
                {isDone && <CheckCircle className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#22C55E' }} />}
                {isRunning && (
                  <div
                    style={{
                      width: 14, height: 14, borderRadius: '50%',
                      border: '2px solid #EF4444',
                      borderTopColor: 'transparent',
                      flexShrink: 0,
                      animation: 'spin 0.8s linear infinite',
                    }}
                  />
                )}
                {isWaiting && (
                  <HelpCircle className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#4A4A62' }} />
                )}
                <span
                  style={{
                    fontSize: 13,
                    color: isDone ? '#22C55E' : isRunning ? '#EF4444' : '#5A5A72',
                    fontWeight: isRunning ? 700 : 400,
                    transition: 'color 0.3s ease',
                  }}
                >
                  {isRunning ? '⚡ ' : ''}{step.label}{isRunning ? '...' : ''}
                </span>
              </div>

              {isRunning && (
                <div style={{
                  height: 2,
                  background: 'rgba(255,255,255,0.06)',
                  borderRadius: 1,
                  overflow: 'hidden',
                  marginLeft: 26,
                }}>
                  <div style={{
                    height: '100%',
                    background: 'linear-gradient(90deg, #EF4444, #F97316)',
                    borderRadius: 1,
                    animation: `progress-fill ${step.duration || 2000}ms linear forwards`,
                    width: '0%',
                  }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default InvestigationPanel;
