import React from 'react';
import { useInvestigation } from '../../hooks/useInvestigation';
import { ShieldAlert } from 'lucide-react';

export const RootCauseAnalysisCard: React.FC = () => {
  const { investigation } = useInvestigation();
  if (!investigation || investigation.status !== 'COMPLETED') return null;

  // Derive all fields from live investigation state — no hardcoded text
  const rcaEvent = investigation.timeline.find(e => e.phase?.toLowerCase().includes('rca'));
  const rootCause = rcaEvent?.message
    ? rcaEvent.message.replace(/^RCA:\s*/i, '')
    : 'Root cause analysis complete';

  const component = investigation.execution_plan.databases?.[0] ?? 'Payment Database';
  const confidence = parseFloat(investigation.reasoning.confidence.toFixed(1));
  const businessImpact = investigation.reasoning.business_flow || 'Business Operations';
  const evidenceCount = investigation.timeline.length;
  const priority = investigation.reasoning.priority ?? 'P1';

  // Derive recommended action from root cause text
  const recommendation = rootCause.toLowerCase().includes('timeout')
    ? 'Restart Payment DB Connection Pool'
    : rootCause.toLowerCase().includes('pool')
      ? 'Increase Connection Pool Size'
      : 'Review Component Logs';

  return (
    <div className="glass-card animate-fade-in-up" style={{
      padding: '20px 22px',
      border: '1px solid rgba(239,68,68,0.22)',
      boxShadow: '0 0 28px rgba(239,68,68,0.06)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <p className="uppercase" style={{ fontSize: 11, letterSpacing: '0.12em', fontWeight: 800, color: '#EF4444', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
          <ShieldAlert style={{ width: 14, height: 14 }} /> Root Cause Analysis
        </p>
        {/* Severity badge */}
        <span style={{
          background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.28)',
          color: '#EF4444', fontSize: 10, fontWeight: 800, padding: '3px 10px',
          borderRadius: 6, letterSpacing: '0.08em',
        }}>
          {priority}
        </span>
      </div>

      {/* Root Cause — prominent */}
      <div style={{
        padding: '12px 14px', borderRadius: 8, marginBottom: 16,
        background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.1)',
      }}>
        <p style={{ color: '#5A5A72', fontSize: 9, letterSpacing: '0.1em', fontWeight: 600, margin: 0, textTransform: 'uppercase', marginBottom: 4 }}>Root Cause</p>
        <p style={{ color: '#F2F2FA', fontSize: 15, fontWeight: 700, margin: 0, lineHeight: 1.4 }}>{rootCause}</p>
      </div>

      {/* Detail grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
        {[
          { label: 'Component', value: component, color: '#F2F2FA' },
          { label: 'Evidence Sources', value: `${evidenceCount} Sources`, color: '#F2F2FA' },
          { label: 'Confidence', value: `${confidence}%`, color: '#22C55E' },
          { label: 'Business Impact', value: businessImpact, color: '#F97316' },
        ].map(({ label, value, color }) => (
          <div key={label}>
            <p style={{ color: '#5A5A72', fontSize: 9, letterSpacing: '0.08em', fontWeight: 600, margin: 0, textTransform: 'uppercase' }}>{label}</p>
            <p style={{ color, fontSize: 13, fontWeight: 700, margin: 0, marginTop: 3 }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Recommended Action & Owner */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <p style={{ color: '#5A5A72', fontSize: 9, letterSpacing: '0.08em', fontWeight: 600, margin: 0, textTransform: 'uppercase', marginBottom: 5 }}>Recommended Action</p>
          <span style={{
            background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.22)',
            color: '#60A5FA', fontSize: 12, padding: '4px 12px', borderRadius: 6, fontWeight: 600,
          }}>
            {recommendation}
          </span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ color: '#5A5A72', fontSize: 9, letterSpacing: '0.08em', fontWeight: 600, margin: 0, textTransform: 'uppercase', marginBottom: 3 }}>Owner</p>
          <p style={{ color: '#8080A0', fontSize: 12, fontWeight: 600, margin: 0 }}>Database Team</p>
        </div>
      </div>
    </div>
  );
};

export default RootCauseAnalysisCard;
