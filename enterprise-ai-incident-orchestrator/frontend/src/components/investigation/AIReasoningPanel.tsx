import React, { useEffect, useState, useRef } from 'react';
import { Brain, Clock, Zap } from 'lucide-react';


const riskColor = { Low: '#22C55E', Medium: '#F59E0B', High: '#EF4444' };
const riskStatus = { Low: '🟢 Low', Medium: '🟡 Medium', High: '🔴 High' };

/* ── Curated Electric Blue pairings matching the new design system ── */
const BLUE = {
  text:       '#F2F2FA',   // Primary value: Bright white
  label:      '#60A5FA',   // Secondary / AI Thinking label: Electric Blue
  muted:      '#8080A0',   // Muted label: Cool gray
  business:   '#3B82F6',   // System agents / Business flow pill: Blue
};

function useCountUp(target: number, active: boolean, delay = 800) {
  const [v, setV] = useState(0);
  const raf = useRef<number>(0);
  useEffect(() => {
    if (!active || target === 0) { setV(0); return; }
    const t = setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min((now - start) / 1200, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        setV(Math.round(eased * target));
        if (p < 1) raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    }, delay);
    return () => { clearTimeout(t); cancelAnimationFrame(raf.current); };
  }, [target, active, delay]);
  return v;
}

import { useInvestigation } from '../../hooks/useInvestigation';

interface AIReasoningPanelProps {
  isActive: boolean;
}

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p style={{
    fontSize: 13, color: BLUE.label, letterSpacing: '0.12em',
    fontWeight: 700, marginBottom: 6, textTransform: 'uppercase',
  }}>
    {children}
  </p>
);

export const AIReasoningPanel: React.FC<AIReasoningPanelProps> = ({ isActive }) => {
  const { investigation } = useInvestigation();

  const lit = isActive && !!investigation;

  const hasReasoning = !!(investigation?.reasoning.customer_goal);
  const customerGoal = investigation?.reasoning.customer_goal || (hasReasoning ? '' : 'Reasoning in progress...');
  const businessFlow = investigation?.reasoning.business_flow || 'Detecting...';
  const intent = investigation?.reasoning.customer_goal || (investigation ? 'Detecting Intent...' : '—');
  const priority = investigation?.reasoning.priority || '—';
  const applications = (investigation?.execution_plan.databases && investigation.execution_plan.databases.length > 0)
    ? [investigation.reasoning.application, ...investigation.execution_plan.databases]
    : [investigation?.reasoning.application || '—'];
  const confidence = investigation?.reasoning.confidence || 0;
  const expectedTime = investigation?.execution_plan.estimated_duration || '—';
  const nextAgent = investigation?.execution_plan.execution_steps?.[0]?.name || '—';
  const risk = investigation?.reasoning.priority === 'P1' ? 'High' : (investigation?.reasoning.priority === 'P2' ? 'Medium' : 'Low');
  const affectedTeams = ['Support', 'QA', 'Operations'];

  const confidenceVal = useCountUp(confidence, lit, 1200);

  const d = {
    customerGoal,
    businessFlow,
    applications,
    confidence,
    expectedTime,
    nextAgent,
    risk: risk as 'Low' | 'Medium' | 'High',
    affectedTeams,
  };

  const dim = !lit;

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      opacity: dim ? 0.8 : 1, transition: 'opacity 0.6s ease',
    }}>
      {/* Header */}
      <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Brain style={{
              color: lit ? '#60A5FA' : BLUE.muted,
              width: 15, height: 15, transition: 'color 0.5s',
            }} />
            <span className="text-gradient" style={{ fontSize: 14, fontWeight: 700, letterSpacing: '0.06em' }}>
              🧠 AI THINKING
            </span>
            {lit && (
              <span style={{
                marginLeft: 'auto',
                background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.3)',
                color: '#60A5FA', fontSize: 9, fontWeight: 700, letterSpacing: '0.1em',
                borderRadius: 100, padding: '2px 8px',
              }}>LIVE</span>
            )}
          </div>
          <span style={{ color: '#8B8BA0', fontSize: 11.5, fontWeight: 500, paddingLeft: 23 }}>
            Live Investigation Context
          </span>
        </div>
        {/* Subtle orange accent line below header */}
        <div style={{ position: 'absolute', bottom: -1, left: 18, right: 18, height: 2, background: 'linear-gradient(90deg, var(--primary), transparent)' }} />
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px' }}>
        
        {/* CASE A: Active Investigation State */}
        {lit ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Status indicator */}
            <div>
              <SectionLabel>Status</SectionLabel>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500" style={{ boxShadow: '0 0 6px #F97316' }} />
                </span>
                <span style={{ color: '#FB923C', fontSize: 13, fontWeight: 700 }}>
                  ⚡ Investigating...
                </span>
              </div>
            </div>

            {/* Customer Goal */}
            <div>
              <SectionLabel>🎯 Customer Goal</SectionLabel>
              <p style={{ color: BLUE.text, fontSize: 14, fontWeight: 500, lineHeight: 1.5, margin: 0 }}>
                {d.customerGoal}
              </p>
            </div>

            {/* Intent + Priority inline */}
            {(intent !== '—' || priority !== '—') && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <SectionLabel>🔍 Intent</SectionLabel>
                  <p style={{ color: BLUE.text, fontSize: 12, fontWeight: 600, margin: 0 }}>{intent}</p>
                </div>
                <div>
                  <SectionLabel>🚨 Priority</SectionLabel>
                  <span style={{
                    color: priority === 'P1' ? '#EF4444' : priority === 'P2' ? '#F59E0B' : '#22C55E',
                    fontSize: 13, fontWeight: 700,
                  }}>{priority}</span>
                </div>
              </div>
            )}

            {/* Business Flow */}
            <div>
              <SectionLabel>🔄 Business Flow</SectionLabel>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.28)',
                borderRadius: 7, padding: '5px 11px',
              }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: BLUE.business }} />
                <span style={{ color: BLUE.business, fontSize: 14, fontWeight: 600 }}>
                  {d.businessFlow}
                </span>
              </div>
            </div>

            {/* Applications */}
            <div>
              <SectionLabel>🖥 Applications</SectionLabel>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {d.applications.map((app, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#60A5FA', flexShrink: 0 }} />
                    <span style={{ color: BLUE.text, fontSize: 14 }}>{app}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Confidence Gauge */}
            <div>
              <SectionLabel>📊 Confidence</SectionLabel>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 8 }}>
                <span style={{ color: '#22C55E', fontSize: 28, fontWeight: 700, lineHeight: 1 }}>
                  {confidenceVal}%
                </span>
              </div>
              <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', width: `${confidenceVal}%`,
                  background: 'linear-gradient(90deg, #22C55E, #16A34A)',
                  borderRadius: 3,
                  boxShadow: '0 0 10px rgba(34,197,94,0.5)',
                  transition: 'width 0.05s linear',
                }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                {['0', '25', '50', '75', '100'].map(v => (
                  <span key={v} style={{ color: BLUE.muted, fontSize: 10 }}>{v}</span>
                ))}
              </div>
            </div>

            {/* Expected Time */}
            <div>
              <SectionLabel>⏱ ETA</SectionLabel>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Clock style={{ width: 14, height: 14, color: BLUE.label }} />
                <span style={{ color: BLUE.text, fontSize: 15, fontWeight: 600 }}>
                  {d.expectedTime}
                </span>
              </div>
            </div>

            {/* Next Agent */}
            <div>
              <SectionLabel>⚡ Next Agent</SectionLabel>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Zap style={{ width: 14, height: 14, color: '#F59E0B' }} />
                <span style={{ color: BLUE.text, fontSize: 15, fontWeight: 600 }}>
                  {d.nextAgent}
                </span>
              </div>
            </div>

            {/* Risk */}
            <div>
              <SectionLabel>⚠ Risk</SectionLabel>
              <span style={{
                color: riskColor[d.risk],
                background: `${riskColor[d.risk]}18`,
                border: `1px solid ${riskColor[d.risk]}44`,
                borderRadius: 100, padding: '3px 12px', fontSize: 12, fontWeight: 700,
              }}>
                {riskStatus[d.risk]}
              </span>
            </div>

            {/* Affected Teams */}
            {d.affectedTeams.length > 0 && (
              <div>
                <SectionLabel>👥 Affected Teams</SectionLabel>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {d.affectedTeams.map((team, i) => (
                    <span key={i} style={{
                      color: BLUE.text,
                      background: 'rgba(96,165,250,0.06)',
                      border: '1px solid rgba(96,165,250,0.15)',
                      borderRadius: 5, padding: '3px 9px', fontSize: 12,
                    }}>{team}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* CASE B: Idle Workflow Preview Layout */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Status */}
            <div style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: 14 }}>
              <SectionLabel>Status</SectionLabel>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" style={{ boxShadow: '0 0 6px #22C55E' }} />
                </span>
                <span style={{ color: '#22C55E', fontSize: 13, fontWeight: 700 }} className="animate-pulse">
                  🟢 Ready
                </span>
              </div>
            </div>

            {/* AI Workflow Preview */}
            <div style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: 14 }}>
              <p style={{ fontSize: 12, color: BLUE.label, letterSpacing: '0.12em', fontWeight: 700, marginBottom: 12, textTransform: 'uppercase' }}>
                AI WORKFLOW PREVIEW
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingLeft: 6 }}>
                {/* Intent */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <span style={{ color: '#22C55E', fontWeight: 'bold' }}>✔</span>
                  <span style={{ color: 'var(--text-secondary)' }}>Customer Intent</span>
                </div>
                
                {/* Arrow */}
                <div style={{ paddingLeft: 4, color: 'rgba(255,255,255,0.15)', fontSize: 11, lineHeight: 1 }}>↓</div>

                {/* Flow */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <span style={{ color: '#22C55E', fontWeight: 'bold' }}>✔</span>
                  <span style={{ color: 'var(--text-secondary)' }}>Business Flow</span>
                </div>

                {/* Arrow */}
                <div style={{ paddingLeft: 4, color: 'rgba(255,255,255,0.15)', fontSize: 11, lineHeight: 1 }}>↓</div>

                {/* Planner */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <span style={{ color: '#F97316', animation: 'thinking-pulse 1.5s ease-in-out infinite' }}>⏳</span>
                  <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Investigation Planner</span>
                </div>

                {/* Arrow */}
                <div style={{ paddingLeft: 4, color: 'rgba(255,255,255,0.05)', fontSize: 11, lineHeight: 1 }}>↓</div>

                {/* Transaction */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, opacity: 0.35 }}>
                  <span style={{ color: '#8B8BA0', fontWeight: 'bold' }}>⚪</span>
                  <span style={{ color: 'var(--text-muted)' }}>TransactionAgent</span>
                </div>

                {/* Arrow */}
                <div style={{ paddingLeft: 4, color: 'rgba(255,255,255,0.05)', fontSize: 11, lineHeight: 1 }}>↓</div>

                {/* Database */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, opacity: 0.35 }}>
                  <span style={{ color: '#8B8BA0', fontWeight: 'bold' }}>⚪</span>
                  <span style={{ color: 'var(--text-muted)' }}>DatabaseAgent</span>
                </div>

                {/* Arrow */}
                <div style={{ paddingLeft: 4, color: 'rgba(255,255,255,0.05)', fontSize: 11, lineHeight: 1 }}>↓</div>

                {/* CloudWatch */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, opacity: 0.35 }}>
                  <span style={{ color: '#8B8BA0', fontWeight: 'bold' }}>⚪</span>
                  <span style={{ color: 'var(--text-muted)' }}>CloudWatchAgent</span>
                </div>
              </div>
            </div>

            {/* System resources details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}>
                <span style={{ color: 'var(--text-muted)' }}>Next Action</span>
                <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Reasoning Engine</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}>
                <span style={{ color: 'var(--text-muted)' }}>Available Agents</span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>13</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}>
                <span style={{ color: 'var(--text-muted)' }}>Available Connectors</span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>4</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}>
                <span style={{ color: 'var(--text-muted)' }}>Knowledge Base</span>
                <span style={{ color: '#22C55E', fontWeight: 600 }}>Loaded</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIReasoningPanel;
