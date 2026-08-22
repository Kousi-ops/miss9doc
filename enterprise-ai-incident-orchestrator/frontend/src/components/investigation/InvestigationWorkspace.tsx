import React from 'react';
import CurrentPhaseBanner from './CurrentPhaseBanner';
import LangGraphTimeline from './LangGraphTimeline';
import RootCauseAnalysisCard from './RootCauseAnalysisCard';
import RecommendedActionsCard from './RecommendedActionsCard';
import InvestigationSummaryCard from './InvestigationSummaryCard';
import { useInvestigation } from '../../hooks/useInvestigation';

const AIDecisionBanner: React.FC = () => {
  const { investigation } = useInvestigation();
  if (!investigation) return null;

  const fields: { label: string; value: string; color?: string }[] = [
    { label: 'Investigation Type', value: 'Transaction Investigation' },
    { label: 'Priority', value: investigation.reasoning.priority ?? 'P1', color: '#EF4444' },
    { label: 'Detected Intent', value: investigation.reasoning.customer_goal || 'Parking Exit' },
    { label: 'Business Flow', value: investigation.reasoning.business_flow },
    { label: 'Application', value: investigation.reasoning.application },
    { label: 'Confidence', value: `${investigation.reasoning.confidence}%`, color: '#22C55E' },
  ];

  return (
    <div
      className="animate-fade-in-up"
      style={{
        background: 'rgba(239,68,68,0.06)',
        border: '1px solid rgba(239,68,68,0.18)',
        borderRadius: 12, padding: '10px 18px',
        display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap',
        boxShadow: '0 0 24px rgba(239,68,68,0.07)',
        marginBottom: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
        <span style={{ fontSize: 13 }}>🧠</span>
        <span style={{ color: '#EF4444', fontSize: 9, fontWeight: 700, letterSpacing: '0.12em' }}>AI DECISION</span>
      </div>
      {fields.map(f => (
        <div key={f.label}>
          <p style={{ color: '#5A5A72', fontSize: 8, letterSpacing: '0.1em', fontWeight: 600, margin: 0, textTransform: 'uppercase' }}>{f.label}</p>
          <p style={{ color: f.color ?? '#E8E8F0', fontSize: 12, fontWeight: 600, margin: 0 }}>{f.value}</p>
        </div>
      ))}
    </div>
  );
};

interface InvestigationWorkspaceProps {
  isActive: boolean;
}

export const InvestigationWorkspace: React.FC<InvestigationWorkspaceProps> = ({ isActive }) => {
  const { investigation } = useInvestigation();

  if (!isActive || !investigation) return null;

  const isCompleted = investigation.status === 'COMPLETED';

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <CurrentPhaseBanner />
      <AIDecisionBanner />
      {isCompleted && <InvestigationSummaryCard />}
      <LangGraphTimeline isActive={isActive} />
      {isCompleted && <RootCauseAnalysisCard />}
      {isCompleted && <RecommendedActionsCard />}
    </div>
  );
};

export default InvestigationWorkspace;
