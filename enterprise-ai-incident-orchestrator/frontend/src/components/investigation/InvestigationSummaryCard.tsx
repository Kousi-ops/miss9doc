import React, { useState } from 'react';
import { useInvestigation } from '../../hooks/useInvestigation';
import { FileText, Download, Check } from 'lucide-react';

export const InvestigationSummaryCard: React.FC = () => {
  const { investigation } = useInvestigation();
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);

  if (!investigation || investigation.status !== 'COMPLETED') return null;

  const startTime = new Date(investigation.metadata.started_at);
  const lastEvent = investigation.timeline[investigation.timeline.length - 1];
  const lastTime = lastEvent ? new Date(lastEvent.timestamp) : new Date();
  const durationMs = lastTime.getTime() - startTime.getTime();
  const durationSec = Math.max(1, Math.round(durationMs / 1000));
  const durationStr = durationSec >= 60 
    ? `${Math.floor(durationSec / 60)}m ${durationSec % 60}s`
    : `${durationSec}s`;

  const evidenceSources = (investigation.execution_plan.databases?.length || 0) + (investigation.execution_plan.cloudwatch_groups?.length || 0) + 1;
  const completedTimeStr = lastTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const priority = investigation.reasoning.priority || 'P1';

  const leadAgent = investigation.execution_plan.databases?.length > 0
    ? 'DatabaseAgent'
    : 'SystemAgent';

  // Export handlers
  const handleExport = (format: string) => {
    let content = "";
    if (format === 'JSON') {
      content = JSON.stringify(investigation, null, 2);
    } else if (format === 'Markdown') {
      content = `# Incident Report: ${investigation.investigation_id}\n\n` +
                `- **Type**: Transaction\n` +
                `- **Priority**: ${priority}\n` +
                `- **Duration**: ${durationStr}\n` +
                `- **Completed**: ${completedTimeStr}\n` +
                `- **Lead Agent**: ${leadAgent}\n` +
                `- **Outcome**: Resolved - Connection pool timeout identified in Payment DB\n`;
    } else {
      // PDF or Word simulator
      window.print();
      return;
    }

    navigator.clipboard.writeText(content);
    setCopiedFormat(format);
    setTimeout(() => setCopiedFormat(null), 2000);
  };

  return (
    <div className="glass-card animate-fade-in-up" style={{ padding: '20px 22px' }}>
      <p className="uppercase" style={{ fontSize: 11, letterSpacing: '0.12em', fontWeight: 800, color: '#8080A0', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
        <FileText style={{ width: 14, height: 14 }} /> Investigation Summary Report
      </p>

      {/* Structured report grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Investigation ID', value: investigation.investigation_id || 'INV-00291' },
          { label: 'Investigation Type', value: 'Transaction' },
          { label: 'Priority', value: priority, color: priority === 'P1' ? '#EF4444' : '#E8E8F0' },
          { label: 'Completed', value: completedTimeStr },
          { label: 'Duration', value: durationStr },
          { label: 'Lead Agent', value: leadAgent, color: 'var(--primary)' },
          { label: 'Evidence Sources', value: String(evidenceSources) },
          { label: 'Alerts Correlated', value: '2' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ padding: '10px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.03)' }}>
            <p style={{ color: '#5A5A72', fontSize: 9, letterSpacing: '0.08em', fontWeight: 600, margin: 0, textTransform: 'uppercase' }}>{label}</p>
            <p style={{ color: color || '#E8E8F0', fontSize: 13, fontWeight: 700, margin: 0, marginTop: 4 }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Outcome inline row */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '12px 14px', borderRadius: 8,
        background: 'rgba(34,197,94,0.04)', border: '1px solid rgba(34,197,94,0.12)',
        marginBottom: 16
      }}>
        <span style={{ color: '#22C55E', fontSize: 10, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Outcome:</span>
        <span style={{ color: '#22C55E', fontSize: 12, fontWeight: 700 }}>Resolved</span>
        <span style={{ color: '#8080A0', fontSize: 12 }}>—</span>
        <span style={{ color: '#E8E8F0', fontSize: 12, fontWeight: 500 }}>
          Connection pool timeout identified in Payment DB
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 12, flexWrap: 'wrap', gap: 12 }}>
        <span style={{ fontSize: 12, color: '#8080A0' }}>Report Status: <strong style={{ color: '#22C55E' }}>Resolved</strong></span>
        
        {/* Export options */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 11, color: '#5A5A72', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Export:</span>
          {['PDF', 'Word', 'JSON', 'Markdown'].map((format) => (
            <button
              key={format}
              onClick={() => handleExport(format)}
              style={{
                background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.07)',
                color: '#B8B8D0', borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 600,
                cursor: 'pointer', transition: 'all 200ms ease', display: 'flex', alignItems: 'center', gap: 4
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                e.currentTarget.style.color = '#F2F2FA';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.035)';
                e.currentTarget.style.color = '#B8B8D0';
              }}
            >
              {copiedFormat === format ? <Check style={{ width: 11, height: 11, color: '#22C55E' }} /> : <Download style={{ width: 11, height: 11 }} />}
              {format}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InvestigationSummaryCard;
