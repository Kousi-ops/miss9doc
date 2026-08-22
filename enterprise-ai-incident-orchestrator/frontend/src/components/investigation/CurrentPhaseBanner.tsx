import React from 'react';
import { useInvestigation } from '../../hooks/useInvestigation';

export const CurrentPhaseBanner: React.FC = () => {
  const { investigation } = useInvestigation();

  if (!investigation || investigation.status === 'COMPLETED') return null;

  const currentPhase = investigation.metadata.current_phase || '';
  const timeline = investigation.timeline;

  // Determine current active agent/phase details
  const isReasoning = currentPhase.includes('Reasoning') || timeline.length <= 3;
  const isRca = currentPhase.includes('RCA') || currentPhase.includes('Correlation');

  // Find which agent is currently running
  const runningAgent = investigation.execution_plan.execution_steps.find(s => s.status === 'RUNNING')?.name || 'Agent';

  // Config mapping based on current execution stage
  let bannerHeader = "🔵 EVIDENCE COLLECTION";
  let bannerColor = "#3B82F6"; // Electric Blue
  let bannerLogs = [
    `Initializing ${runningAgent}...`,
    "Connecting to service endpoints...",
    "Collecting telemetry snapshots..."
  ];

  if (isReasoning) {
    bannerHeader = "🟣 AI REASONING";
    bannerColor = "#8B5CF6"; // AI Purple
    bannerLogs = [
      "Understanding customer issue request...",
      "Performing Intent & Entity Detection...",
      "Determining affected business flows...",
      "Selecting target applications for investigation plan..."
    ];
  } else if (isRca) {
    bannerHeader = "🟠 ROOT CAUSE ANALYSIS";
    bannerColor = "#F97316"; // Analysis Orange
    bannerLogs = [
      "Correlating collected evidence items...",
      "Comparing telemetry spikes with historical root causes...",
      "Formulating primary failure hypothesis...",
      "Generating action recommendation items..."
    ];
  } else if (runningAgent.includes('Database')) {
    bannerHeader = "🔵 DATABASE AGENT";
    bannerColor = "#3B82F6";
    bannerLogs = [
      "Checking transaction locks...",
      "Searching failed payment states in myspot-db-prod...",
      "Reading connection pool telemetry metrics...",
      "3/5 Query Pipelines Executed"
    ];
  } else if (runningAgent.includes('Application')) {
    bannerHeader = "🔵 APPLICATION AGENT";
    bannerColor = "#3B82F6";
    bannerLogs = [
      "Checking health endpoints for MySpot API...",
      "Scanning HTTP failure logs in middleware...",
      "Checking active gateway session limits..."
    ];
  } else if (runningAgent.includes('CloudWatch')) {
    bannerHeader = "🔵 CLOUDWATCH AGENT";
    bannerColor = "#3B82F6";
    bannerLogs = [
      "Scanning /aws/ecs/myspot-prod log stream group...",
      "Filtering logs for timeout exceptions...",
      "Correlating CloudWatch warning counts..."
    ];
  }

  return (
    <div 
      className="glass-card animate-fade-in-up" 
      style={{ 
        padding: '16px 20px', 
        border: `1px solid ${bannerColor}30`, 
        boxShadow: `0 0 20px ${bannerColor}08`,
        marginBottom: 14,
        background: `${bannerColor}04`
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <div style={{
          width: 6, height: 6, borderRadius: '50%',
          background: bannerColor, boxShadow: `0 0 8px ${bannerColor}`,
          animation: 'thinking-pulse 1s ease-in-out infinite'
        }} />
        <span style={{ color: bannerColor, fontSize: 11, fontWeight: 800, letterSpacing: '0.12em' }}>
          {bannerHeader}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingLeft: 14 }}>
        {bannerLogs.map((log, idx) => {
          const isLatest = idx === bannerLogs.length - 1;
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: isLatest ? bannerColor : '#5A5A72', fontSize: 12 }}>
                {isLatest ? '▶' : '✓'}
              </span>
              <span style={{ 
                color: isLatest ? '#F2F2FA' : '#8080A0', 
                fontSize: 12.5,
                fontWeight: isLatest ? 600 : 400,
                transition: 'color 0.2s ease'
              }}>
                {log}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CurrentPhaseBanner;
