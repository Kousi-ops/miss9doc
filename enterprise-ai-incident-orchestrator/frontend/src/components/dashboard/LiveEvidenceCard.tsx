import React, { useState } from 'react';
import { useInvestigation } from '../../hooks/useInvestigation';
import { CheckCircle, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface EvidenceDetail {
  label: string;
  value: string;
}

export const LiveEvidenceCard: React.FC = () => {
  const { investigation } = useInvestigation();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  if (!investigation) return null;

  const steps = investigation.execution_plan.execution_steps;
  
  // Find individual agent statuses
  const appStatus = steps.find(s => s.name === 'ApplicationAgent')?.status || 'WAITING';
  const dbStatus = steps.find(s => s.name === 'DatabaseAgent')?.status || 'WAITING';
  const cwStatus = steps.find(s => s.name === 'CloudWatchAgent')?.status || 'WAITING';

  // Toggle expanded item
  const toggle = (name: string) => {
    setExpanded(prev => ({ ...prev, [name]: !prev[name] }));
  };

  // Map to visual state
  const getStatusDetails = (agentStatus: string, successLabel: string, runningLabel: string) => {
    if (agentStatus === 'SUCCESS') {
      return {
        label: successLabel,
        color: '#22C55E',
        icon: <CheckCircle style={{ width: 14, height: 14, color: '#22C55E' }} />,
        isReady: true,
      };
    }
    if (agentStatus === 'RUNNING') {
      return {
        label: runningLabel,
        color: '#F59E0B',
        icon: <div style={{
          width: 12, height: 12, borderRadius: '50%',
          border: '1.5px solid #F59E0B', borderTopColor: 'transparent',
          animation: 'spin 0.8s linear infinite'
        }} />,
        isReady: false,
      };
    }
    return {
      label: 'Pending',
      color: '#8080A0',
      icon: <HelpCircle style={{ width: 14, height: 14, color: '#4A4A62' }} />,
      isReady: false,
    };
  };

  const appDetails = getStatusDetails(appStatus, 'Healthy', 'Analyzing API...');
  const dbDetails = getStatusDetails(dbStatus, 'Online', 'Querying DB...');
  const cwDetails = getStatusDetails(cwStatus, '2 Errors Found', 'Scanning logs...');

  // ── Resolution Metrics Formatter ──
  const getResolutionStatusLabel = (resStatus: string) => {
    const s = resStatus.toUpperCase();
    if (s === 'NOT_ASSIGNED') return { label: 'Waiting for Owner', color: '#8080A0', isReady: false };
    if (s === 'ASSIGNED') return { label: 'Assigned', color: '#3B82F6', isReady: true };
    if (s === 'FIX_STARTED') return { label: 'Fix Started', color: '#F59E0B', isReady: true };
    if (s === 'VALIDATION_PASSED') return { label: 'Validation Passed', color: '#22C55E', isReady: true };
    if (s === 'RESOLVED') return { label: 'Incident Resolved', color: '#22C55E', isReady: true };
    if (s === 'CLOSED') return { label: 'Closed', color: '#22C55E', isReady: true };
    return { label: resStatus, color: '#E8E8F0', isReady: true };
  };

  const getMeetingLabel = (meetStatus: string) => {
    const s = meetStatus.toUpperCase();
    if (s === 'NOT_EVALUATED') return { label: 'Evaluating...', color: '#8080A0', isReady: false };
    if (s === 'NOT_REQUIRED') return { label: 'Not Required', color: '#8080A0', isReady: true };
    if (s === 'OPTIONAL') return { label: 'Optional', color: '#F59E0B', isReady: true };
    if (s === 'REQUIRED') return { label: 'Required', color: '#EF4444', isReady: true };
    return { label: meetStatus, color: '#E8E8F0', isReady: true };
  };

  const getJiraLabel = (jiraStatus: string) => {
    const s = jiraStatus.toUpperCase();
    if (s === 'OPEN') return { label: 'Open', color: '#F59E0B', isReady: true };
    if (s === 'UPDATED') return { label: 'Updated', color: '#22C55E', isReady: true };
    return { label: jiraStatus, color: '#E8E8F0', isReady: true };
  };

  const teamVal = investigation.assigned_team || 'Waiting for Owner';
  const teamColor = investigation.assigned_team ? '#22C55E' : '#8080A0';

  const resDetails = getResolutionStatusLabel(investigation.resolution_status);
  const meetDetails = getMeetingLabel(investigation.meeting_status);
  const jiraDetails = getJiraLabel(investigation.jira_status);

  // Expanded dictionaries
  const detailsMap: Record<string, EvidenceDetail[]> = {
    Application: [
      { label: 'Latency', value: '23 ms' },
      { label: 'Load', value: '2 requests' },
      { label: 'Errors', value: '0 errors' }
    ],
    Database: [
      { label: 'Connections', value: '85 Active' },
      { label: 'Failed Tx', value: '2 errors' },
      { label: 'Latency', value: '180 ms' }
    ],
    CloudWatch: [
      { label: 'Log Group', value: '/aws/ecs/myspot-prod' },
      { label: 'Exceptions', value: 'Transaction timeout' },
      { label: 'Errors Count', value: '2 critical' }
    ],
    'Assigned Team': [
      { label: 'Lead Owner', value: investigation.assigned_team || 'Not assigned yet' },
      { label: 'Assignment Time', value: 'Real-time via AI' }
    ],
    Meeting: [
      { label: 'Meeting Level', value: investigation.meeting_status },
      { label: 'Required Teams', value: 'Database, App Support' }
    ],
    Jira: [
      { label: 'Ticket Link', value: 'JIRA-INV-00291' },
      { label: 'Status', value: investigation.jira_status }
    ],
    'Fix Status': [
      { label: 'Resolution Code', value: investigation.resolution_status },
      { label: 'Automation Playbook', value: 'Restart connection pool' }
    ]
  };

  const items = [
    { name: 'Application', isReady: appDetails.isReady, label: appDetails.label, color: appDetails.color, icon: appDetails.icon },
    { name: 'Database', isReady: dbDetails.isReady, label: dbDetails.label, color: dbDetails.color, icon: dbDetails.icon },
    { name: 'CloudWatch', isReady: cwDetails.isReady, label: cwDetails.label, color: cwDetails.color, icon: cwDetails.icon },
    { name: 'Assigned Team', isReady: !!investigation.assigned_team, label: teamVal, color: teamColor, icon: <CheckCircle style={{ width: 14, height: 14, color: teamColor }} /> },
    { name: 'Meeting', isReady: meetDetails.isReady, label: meetDetails.label, color: meetDetails.color, icon: <CheckCircle style={{ width: 14, height: 14, color: meetDetails.color }} /> },
    { name: 'Jira', isReady: jiraDetails.isReady, label: jiraDetails.label, color: jiraDetails.color, icon: <CheckCircle style={{ width: 14, height: 14, color: jiraDetails.color }} /> },
    { name: 'Fix Status', isReady: resDetails.isReady, label: resDetails.label, color: resDetails.color, icon: <CheckCircle style={{ width: 14, height: 14, color: resDetails.color }} /> },
  ];

  return (
    <div className="glass-card" style={{ padding: '16px 14px' }}>
      <p className="text-gradient uppercase" style={{ fontSize: 11, letterSpacing: '0.12em', fontWeight: 700, marginBottom: 12 }}>
        📡 Live Evidence & Resolution
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 9 }}>
        {items.map((item) => {
          const isItemExpanded = !!expanded[item.name] && item.isReady;
          return (
            <div 
              key={item.name} 
              style={{ 
                display: 'flex', 
                flexDirection: 'column',
                background: 'rgba(255,255,255,0.015)', 
                border: '1px solid rgba(255,255,255,0.03)',
                borderRadius: 8,
                overflow: 'hidden',
                transition: 'all 0.2s ease',
              }}
            >
              {/* Main row click to toggle */}
              <div 
                onClick={() => item.isReady && toggle(item.name)}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  padding: '10px 12px',
                  cursor: item.isReady ? 'pointer' : 'default',
                  userSelect: 'none',
                }}
                onMouseEnter={(e) => item.isReady && (e.currentTarget.style.background = 'rgba(255,255,255,0.025)')}
                onMouseLeave={(e) => item.isReady && (e.currentTarget.style.background = '')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: '#F2F2FA' }}>{item.name}</span>
                  {item.isReady && (
                    isItemExpanded ? <ChevronUp style={{ width: 12, height: 12, color: '#5A5A72' }} /> : <ChevronDown style={{ width: 12, height: 12, color: '#5A5A72' }} />
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {item.icon}
                  <span style={{ fontSize: 12, fontWeight: 600, color: item.color }}>{item.label}</span>
                </div>
              </div>

              {/* Detail section */}
              {isItemExpanded && detailsMap[item.name] && (
                <div style={{
                  padding: '8px 12px 12px',
                  background: 'rgba(0,0,0,0.15)',
                  borderTop: '1px solid rgba(255,255,255,0.02)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}>
                  {detailsMap[item.name].map((detail, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }}>
                      <span style={{ color: '#8080A0' }}>{detail.label}</span>
                      <span style={{ color: '#B8B8D0', fontWeight: 600 }}>{detail.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LiveEvidenceCard;
