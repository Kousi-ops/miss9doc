import React from 'react';
import { useInvestigation } from '../../hooks/useInvestigation';

// ── NodeCategory type system ──────────────────────────────────────────────
// Colors are driven by category, not hardcoded node names.
// Adding a new agent only requires assigning the correct category.
type NodeCategory = 'AI' | 'SYSTEM' | 'BUSINESS' | 'ANALYSIS' | 'COMPLETE';

const CATEGORY_COLOR: Record<NodeCategory, string> = {
  AI:       '#8B5CF6',  // purple  — Customer, Reasoning, Planner
  SYSTEM:   '#3B82F6',  // blue    — ApplicationAgent, DatabaseAgent, CloudWatchAgent
  BUSINESS: '#22C55E',  // green   — TransactionAgent, BusinessAgent
  ANALYSIS: '#F97316',  // orange  — Correlation, RCA
  COMPLETE: '#22C55E',  // green   — Completed
};

interface ChainNode {
  id: string;
  label: string;
  sublabel: string;
  category: NodeCategory;
  status: 'done' | 'running' | 'pending';
  duration?: string;
}

interface WorkflowGraphProps {
  isActive: boolean;
}

/** Derive NodeCategory from a step name. New agents automatically classified. */
const getCategory = (name: string): NodeCategory => {
  const n = name.toLowerCase();
  if (n.includes('customer') || n.includes('reason') || n.includes('plan')) return 'AI';
  if (n.includes('application') || n.includes('database') || n.includes('cloudwatch')) return 'SYSTEM';
  if (n.includes('transaction') || n.includes('business') || n.includes('payment')) return 'BUSINESS';
  if (n.includes('correlation') || n.includes('rca') || n.includes('recommend')) return 'ANALYSIS';
  if (n.includes('complete')) return 'COMPLETE';
  return 'SYSTEM'; // safe default for unknown agents
};

const nodeColor = (node: ChainNode) => CATEGORY_COLOR[node.category];

const getSublabel = (name: string): string => {
  const n = name.toLowerCase();
  if (n.includes('database'))    return 'Aurora PostgreSQL';
  if (n.includes('cloudwatch'))  return 'AWS Logs';
  if (n.includes('transaction')) return 'Business Logic';
  if (n.includes('application')) return 'MySpot API';
  if (n.includes('payment'))     return 'Payment Gateway';
  if (n.includes('correlation')) return 'Pattern Analysis';
  if (n.includes('rca'))         return 'RCA Output';
  return 'Sub-Agent';
};

export const WorkflowGraph: React.FC<WorkflowGraphProps> = ({ isActive }) => {
  const { investigation } = useInvestigation();
  if (!isActive || !investigation) return null;

  const steps = investigation.execution_plan.execution_steps;
  const currentPhase = investigation.metadata.current_phase;
  const isCompleted = investigation.status === 'COMPLETED';

  const customerStatus: ChainNode['status'] = 'done';
  const reasoningStatus: ChainNode['status'] = currentPhase === 'AI Reasoning' ? 'running' : 'done';
  const planningStatus: ChainNode['status'] =
    currentPhase === 'AI Reasoning' ? 'pending' :
    currentPhase === 'AI Planning'  ? 'running' : 'done';

  // Build chain with typed categories
  const chain: ChainNode[] = [
    { id: 'customer',  label: 'Customer',  sublabel: 'Goal Input',    category: 'AI', status: customerStatus },
    { id: 'reasoning', label: 'Reasoning', sublabel: 'AI Engine',     category: 'AI', status: reasoningStatus },
    { id: 'planning',  label: 'Planning',  sublabel: 'Orchestrator',  category: 'AI', status: planningStatus },
  ];

  steps.forEach(step => {
    const s: ChainNode['status'] =
      step.status === 'SUCCESS' ? 'done' :
      step.status === 'RUNNING' ? 'running' : 'pending';

    chain.push({
      id:       step.name.toLowerCase(),
      label:    step.name,
      sublabel: getSublabel(step.name),
      category: getCategory(step.name),
      status:   s,
      duration: step.duration,
    });
  });

  const correlationStatus: ChainNode['status'] =
    isCompleted ? 'done' :
    currentPhase === 'Correlation Engine' ? 'running' : 'pending';

  const rcaStatus: ChainNode['status'] =
    isCompleted ? 'done' :
    currentPhase === 'RCA Generation' ? 'running' : 'pending';

  chain.push(
    { id: 'correlation', label: 'Correlation',  sublabel: 'Pattern Analysis', category: 'ANALYSIS', status: correlationStatus },
    { id: 'rca',         label: 'RCA',           sublabel: 'Root Cause',       category: 'ANALYSIS', status: rcaStatus },
    { id: 'completed',   label: 'Completed',     sublabel: 'Investigation',    category: 'COMPLETE', status: isCompleted ? 'done' : 'pending' },
  );

  return (
    <div className="glass-card" style={{ padding: '14px 12px', overflow: 'hidden' }}>
      <p className="text-gradient uppercase" style={{ fontSize: 11, letterSpacing: '0.12em', fontWeight: 700, marginBottom: 12 }}>
        Agent Workflow
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {chain.map((node, i) => {
          const isLit     = node.status !== 'pending';
          const isCurrent = node.status === 'running';
          const isLast    = i === chain.length - 1;
          const color     = nodeColor(node);
          const nextColor = i < chain.length - 1 ? nodeColor(chain[i + 1]) : color;

          return (
            <div key={node.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              {/* Node row — compact 36px height */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                width: '100%', padding: '4px 8px', borderRadius: 7,
                background: isLit ? `${color}10` : 'transparent',
                border: `1px solid ${isLit ? color + '30' : 'transparent'}`,
                transition: 'background 0.4s, border-color 0.4s',
                boxShadow: isCurrent ? `0 0 12px ${color}20` : 'none',
                minHeight: 36,
              }}>
                {/* Circle — 20px for compact layout */}
                <div style={{
                  width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                  background: isLit ? `${color}20` : 'rgba(255,255,255,0.03)',
                  border: `1.5px solid ${isLit ? color : 'rgba(255,255,255,0.1)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.4s',
                  animation: isCurrent ? 'node-pulse 1.2s ease-in-out infinite' : 'none',
                  boxShadow: isCurrent ? `0 0 8px ${color}60` : 'none',
                }}>
                  {node.status === 'done' && (
                    <svg width="7" height="7" viewBox="0 0 8 8">
                      <polyline points="1,4 3,6.5 7,1.5" stroke={color} strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  {isCurrent && (
                    <div style={{ width: 5, height: 5, borderRadius: '50%', background: color, animation: 'thinking-pulse 1s ease-in-out infinite' }} />
                  )}
                </div>

                {/* Labels */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: isLit ? '#F2F2FA' : '#8080A0', transition: 'color 0.4s', margin: 0, lineHeight: 1.2 }}>
                    {node.label}
                  </p>
                  <p style={{ fontSize: 10, color: isLit ? '#B8B8D0' : '#5A5A72', transition: 'color 0.4s', margin: 0 }}>
                    {node.sublabel}{node.duration ? ` · ${node.duration}` : ''}
                  </p>
                </div>

                {/* Category dot */}
                <div style={{
                  width: 5, height: 5, borderRadius: '50%',
                  background: isLit ? color : 'rgba(255,255,255,0.1)',
                  flexShrink: 0, opacity: 0.8,
                  animation: isCurrent ? 'thinking-pulse 0.8s ease-in-out infinite' : 'none',
                }} />
              </div>

              {/* Connector — compact 6px */}
              {!isLast && (
                <div style={{ marginLeft: 17, width: 1.5, height: 6, position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.06)' }} />
                  {isLit && (
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: `linear-gradient(180deg, ${color}, ${nextColor})`,
                      opacity: 0.65,
                      boxShadow: `0 0 3px ${color}`,
                    }} />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WorkflowGraph;
