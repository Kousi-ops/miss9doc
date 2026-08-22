import React, { useState } from 'react';
import { 
  Activity, 
  Database, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Link2, 
  Users, 
  MessageSquare,
  Download,
  Copy,
  Check,
  X,
  ChevronDown,
  Mail,
  Send,
  ShieldCheck
} from 'lucide-react';

interface RightPanelProps {
  isActive: boolean;
  investigation?: any;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const statusColor: Record<string, string> = {
  SUCCESS: '#22C55E',
  RUNNING: '#F59E0B',
  WAITING: '#6B7280',
  PENDING: '#6B7280',
  ERROR: '#EF4444',
};

const statusDot = (status: string) => (
  <span style={{
    display: 'inline-block', width: 7, height: 7,
    borderRadius: '50%', background: statusColor[status] ?? '#6B7280',
    marginRight: 6, flexShrink: 0,
    boxShadow: status === 'RUNNING' ? `0 0 6px ${statusColor[status]}` : 'none',
  }} />
);

const convertMarkdownToHtml = (md: string) => {
  return md
    .replace(/^# (.*$)/gim, '<h1 style="color:#d9534f; border-bottom: 2px solid #d9534f; padding-bottom: 6px;">$1</h1>')
    .replace(/^## (.*$)/gim, '<h2 style="color:#2b579a; margin-top:20px; border-bottom: 1px solid #eee; padding-bottom:4px;">$1</h2>')
    .replace(/^### (.*$)/gim, '<h3 style="color:#333; margin-top:16px;">$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^> (.*$)/gim, '<blockquote style="background:#fff5f5; border-left:4px solid #d9534f; margin:12px 0; padding:10px 14px; font-style:italic;">$1</blockquote>')
    .replace(/`([^`]+)`/g, '<code style="background:#f4f4f6; padding:2px 6px; border-radius:4px; font-family:monospace; font-size:90%; color:#c7254e;">$1</code>')
    .replace(/^- (.*$)/gim, '<li style="margin-bottom:4px;">$1</li>');
};

const RightPanel: React.FC<RightPanelProps> = ({ isActive, investigation }) => {
  const inv = investigation;
  const timeline: any[] = inv?.timeline ?? [];
  const steps: any[] = inv?.execution_plan?.execution_steps ?? [];
  const reasoning = inv?.reasoning;

  // Extract evidence results
  const evidenceResults = inv?.evidence_results ?? {};

  // Report modal & download states
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportText, setReportText] = useState('');
  const [loadingReport, setLoadingReport] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [modalDropdownOpen, setModalDropdownOpen] = useState(false);
  const [dispatchToast, setDispatchToast] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);

  // Ready condition: enabled ONLY when RCA is complete
  const isReportReady = inv?.status === 'ROOT_CAUSE_IDENTIFIED' || inv?.status === 'COMPLETED';
  const hasNotificationsDispatched = emailSent || inv?.metadata?.notifications_approved || inv?.metadata?.report_distribution;

  // Group evidence by source type
  const apps: any[] = [];
  const dbs: any[] = [];
  const logs: any[] = [];

  Object.entries(evidenceResults).forEach(([key, val]: [string, any]) => {
    if (key.startsWith('app:')) {
      apps.push({ name: key.split(':', 1)[1], data: val });
    } else if (key.startsWith('db:')) {
      dbs.push({ name: key.split(':', 1)[1], data: val });
    } else if (key.startsWith('cw:')) {
      logs.push({ name: key.split(':', 1)[1], data: val });
    }
  });

  const fetchReport = async () => {
    if (!inv?.investigation_id) return '';
    setLoadingReport(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/investigations/${inv.investigation_id}/report`);
      if (res.ok) {
        const data = await res.json();
        setReportText(data.report || '');
        setLoadingReport(false);
        return data.report || '';
      }
    } catch (e) {
      console.error('Failed to fetch report:', e);
    }
    setLoadingReport(false);
    return '';
  };

  const dispatchNotifications = async (format: string) => {
    if (!inv?.investigation_id) return;
    try {
      await fetch(`${API_BASE}/api/v1/investigations/${inv.investigation_id}/dispatch-report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format_type: format }),
      });
      setEmailSent(true);
      const channel = inv?.slack_channel || '#incident-channel';
      setDispatchToast(`📧 Executive Email Sent & 💬 RCA Report posted to ${channel}!`);
      setTimeout(() => setDispatchToast(null), 5000);
    } catch (e) {
      console.error('Dispatch notification failed:', e);
    }
  };

  const handleApproveNotifications = async () => {
    if (!inv?.investigation_id || !isReportReady) return;
    try {
      const res = await fetch(`${API_BASE}/api/v1/investigations/${inv.investigation_id}/approve-notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approver: 'Incident Commander', format_type: 'pdf' }),
      });
      if (res.ok) {
        setEmailSent(true);
        const channel = inv?.slack_channel || '#incident-channel';
        setDispatchToast(`📧 Executive Email Sent & 💬 RCA Report posted to ${channel}!`);
        setTimeout(() => setDispatchToast(null), 5000);
      }
    } catch (e) {
      console.error('Approve notifications failed:', e);
    }
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadFormat = async (format: 'doc' | 'pdf' | 'md') => {
    if (!isReportReady) return;
    dispatchNotifications(format);
    let content = reportText;
    if (!content) {
      content = await fetchReport();
    }
    if (!content) return;

    const invId = inv?.investigation_id || 'INCIDENT';

    if (format === 'md') {
      const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
      downloadBlob(blob, `Incident_RCA_Report_${invId}.md`);
    } else if (format === 'doc') {
      const bodyHtml = convertMarkdownToHtml(content);
      const docHtml = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head>
          <meta charset='utf-8'>
          <title>Incident RCA Report - ${invId}</title>
          <style>
            body { font-family: 'Segoe UI', 'Calibri', Arial, sans-serif; margin: 40px; color: #222233; font-size: 11pt; line-height: 1.5; }
            h1 { color: #d9534f; font-size: 18pt; margin-bottom: 12px; border-bottom: 2px solid #d9534f; padding-bottom: 6px; }
            h2 { color: #2b579a; font-size: 14pt; margin-top: 20px; border-bottom: 1px solid #eeeeee; padding-bottom: 4px; }
            table { border-collapse: collapse; width: 100%; margin: 16px 0; font-size: 10pt; }
            th, td { border: 1px solid #dddddd; padding: 8px 10px; text-align: left; }
            th { background-color: #f2f4f8; font-weight: bold; color: #2b579a; }
            code { font-family: 'Consolas', monospace; background-color: #f4f4f6; color: #c7254e; padding: 2px 4px; }
            blockquote { background: #fff5f5; border-left: 4px solid #d9534f; padding: 8px 12px; margin: 10px 0; }
          </style>
        </head>
        <body>${bodyHtml}</body>
        </html>`;
      const blob = new Blob([docHtml], { type: 'application/msword;charset=utf-8' });
      downloadBlob(blob, `Incident_RCA_Report_${invId}.doc`);
    } else if (format === 'pdf') {
      const bodyHtml = convertMarkdownToHtml(content);
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Incident RCA Report - ${invId}</title>
            <style>
              body { font-family: 'Segoe UI', system-ui, sans-serif; margin: 40px; color: #111118; line-height: 1.6; }
              h1 { color: #d9534f; border-bottom: 2px solid #d9534f; padding-bottom: 8px; font-size: 22px; }
              h2 { color: #1e3a8a; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-top: 24px; font-size: 16px; }
              table { border-collapse: collapse; width: 100%; margin: 16px 0; }
              th, td { border: 1px solid #cbd5e1; padding: 8px 12px; font-size: 13px; text-align: left; }
              th { background-color: #f1f5f9; font-weight: 700; color: #1e293b; }
              code { font-family: monospace; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; color: #b91c1c; font-size: 12px; }
              blockquote { background: #fef2f2; border-left: 4px solid #ef4444; margin: 12px 0; padding: 10px 14px; }
              @media print {
                body { margin: 20px; }
              }
            </style>
          </head>
          <body>
            ${bodyHtml}
            <script>
              window.onload = function() {
                window.print();
              };
            </script>
          </body>
          </html>
        `);
        printWindow.document.close();
      }
    }
  };

  const handleOpenModal = async () => {
    if (!isReportReady) return;
    setShowReportModal(true);
    if (!reportText) {
      await fetchReport();
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      width: '380px', flexShrink: 0,
      background: 'rgba(14,14,20,0.85)',
      borderLeft: '1px solid rgba(255,255,255,0.06)',
      padding: '20px 18px',
      display: 'flex', flexDirection: 'column',
      overflowY: 'auto', gap: 20,
    }}>
      {/* Header */}
      <div>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#E8E8F0', margin: 0, marginBottom: 4, letterSpacing: '0.04em' }}>
          Investigation Details
        </h3>
        {inv && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 10, color: '#6B7280', fontFamily: 'monospace' }}>{inv.investigation_id}</span>
            <span style={{
              fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 100,
              background: isReportReady ? 'rgba(34,197,94,0.12)' : 'rgba(245,158,11,0.12)',
              color: isReportReady ? '#22C55E' : '#F59E0B',
              border: `1px solid ${isReportReady ? 'rgba(34,197,94,0.25)' : 'rgba(245,158,11,0.25)'}`,
              letterSpacing: '0.06em',
            }}>
              {inv.status?.replace('_', ' ')}
            </span>
          </div>
        )}
      </div>

      {/* Not active */}
      {!isActive && (
        <p style={{ color: '#55556A', fontSize: 13 }}>
          Start a new investigation to see live details here.
        </p>
      )}

      {/* Download / Stakeholder Report Action Bar */}
      {isActive && inv && (
        <div style={{ display: 'flex', gap: 8 }}>
          {!isReportReady ? (
            <button
              disabled
              title="Report is being generated and will be available when RCA completes"
              style={{
                flex: 1,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: '#6B7280',
                borderRadius: 8,
                padding: '9px 12px',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                opacity: 0.6
              }}>
              <Activity style={{ width: 13, height: 13, color: '#F59E0B' }} /> RCA Pending...
            </button>
          ) : (
            <div style={{ position: 'relative', flex: 1 }}>
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg, #F97316, #EA580C)',
                  border: 'none',
                  color: '#ffffff',
                  borderRadius: 8,
                  padding: '9px 12px',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: '0 0 16px rgba(249, 115, 22, 0.35)',
                  transition: 'all 200ms ease'
                }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Download style={{ width: 13, height: 13 }} /> Download RCA Report
                </div>
                <ChevronDown style={{ width: 13, height: 13, transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>

              {dropdownOpen && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, zIndex: 100,
                  background: '#181822', border: '1px solid rgba(249, 115, 22, 0.35)',
                  borderRadius: 8, padding: '4px 0', boxShadow: '0 10px 30px rgba(0,0,0,0.7)',
                  overflow: 'hidden'
                }}>
                  <button
                    onClick={() => { setDropdownOpen(false); handleDownloadFormat('pdf'); }}
                    style={{
                      width: '100%', background: 'transparent', border: 'none', color: '#E8E8F0',
                      padding: '8px 12px', fontSize: 11, fontWeight: 600, textAlign: 'left',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(249, 115, 22, 0.15)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <span>📕</span> PDF Document (.pdf)
                  </button>
                  <button
                    onClick={() => { setDropdownOpen(false); handleDownloadFormat('doc'); }}
                    style={{
                      width: '100%', background: 'transparent', border: 'none', color: '#E8E8F0',
                      padding: '8px 12px', fontSize: 11, fontWeight: 600, textAlign: 'left',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(249, 115, 22, 0.15)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <span>📝</span> Word Document (.doc)
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={!isReportReady}
            onClick={handleOpenModal}
            style={{
              background: isReportReady ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: isReportReady ? '#E8E8F0' : '#55556A',
              borderRadius: 8,
              padding: '9px 12px',
              fontSize: 11,
              fontWeight: 600,
              cursor: isReportReady ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              gap: 5
            }}>
            <FileText style={{ width: 13, height: 13 }} /> Preview
          </button>
        </div>
      )}

      {/* Dispatch Notification Toast Banner */}
      {dispatchToast && (
        <div style={{
          padding: '10px 12px', background: 'rgba(34, 197, 94, 0.1)',
          border: '1px solid rgba(34, 197, 94, 0.3)', borderRadius: 8,
          color: '#22C55E', fontSize: 11, fontWeight: 600, display: 'flex',
          alignItems: 'center', gap: 6, boxShadow: '0 0 12px rgba(34, 197, 94, 0.2)'
        }}>
          <Mail style={{ width: 14, height: 14, flexShrink: 0 }} /> {dispatchToast}
        </div>
      )}

      {/* Persistent Email & Chat Notification Status Display */}
      {isActive && hasNotificationsDispatched && (
        <section style={{
          background: 'rgba(34, 197, 94, 0.04)',
          border: '1px solid rgba(34, 197, 94, 0.22)',
          borderRadius: 8,
          padding: 12
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#22C55E', letterSpacing: '0.1em', marginBottom: 8, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 style={{ width: 13, height: 13 }} /> Stakeholder Email & Chat Sent
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 11 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <Mail style={{ width: 14, height: 14, color: '#22C55E', marginTop: 1, flexShrink: 0 }} />
              <div>
                <span style={{ color: '#E8E8F0', fontWeight: 600 }}>Executive Email Broadcast:</span>
                <div style={{ fontSize: 10, color: '#9CA3AF', marginTop: 2, lineHeight: 1.4 }}>
                  Sent to {inv?.required_teams?.map((t: string) => `${t.toLowerCase().replace(/\s+/g, '.')}@enterprise.com`).join(', ') || 'barrier.team@enterprise.com, infrastructure.team@enterprise.com'}, incident-commander@enterprise.com
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <MessageSquare style={{ width: 14, height: 14, color: '#3B82F6', marginTop: 1, flexShrink: 0 }} />
              <div>
                <span style={{ color: '#E8E8F0', fontWeight: 600 }}>Chat Notification:</span>
                <div style={{ fontSize: 10, color: '#9CA3AF', marginTop: 2 }}>
                  Posted to Slack channel <span style={{ color: '#3B82F6', fontWeight: 600 }}>{inv?.slack_channel || '#incident-barrier-controller'}</span>
                </div>
              </div>
            </div>

            <div style={{ fontSize: 10, color: '#22C55E', background: 'rgba(34,197,94,0.1)', padding: '5px 8px', borderRadius: 4, marginTop: 4, fontWeight: 600, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <ShieldCheck style={{ width: 12, height: 12 }} /> RCA Report Attached (PDF / Word)
            </div>
          </div>
        </section>
      )}

      {/* AI Reasoning Summary */}
      {isActive && reasoning && (
        <section style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: 8, padding: 12 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#F97316', letterSpacing: '0.1em', marginBottom: 10, textTransform: 'uppercase' }}>
            AI Reasoning
          </div>
          {[
            { label: 'Customer Goal', value: reasoning.customer_goal },
            { label: 'Business Flow', value: reasoning.business_flow },
            { label: 'Application', value: reasoning.application },
            { label: 'Priority', value: reasoning.priority },
            { label: 'Confidence', value: `${parseFloat(reasoning.confidence?.toFixed(1) ?? '0')}%` },
          ].map(({ label, value }) => (
            <div key={label} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
              padding: '5px 0', borderBottom: '1px solid rgba(255,255,255,0.03)',
            }}>
              <span style={{ color: '#6B7280', fontSize: 11 }}>{label}</span>
              <span style={{ color: '#C8C8E0', fontSize: 11, fontWeight: 600, textAlign: 'right' }}>
                {value || '—'}
              </span>
            </div>
          ))}
        </section>
      )}

      {/* Incident Commander Panel */}
      {isActive && inv && (inv.confidence_decision || inv.jira_ticket || inv.slack_channel) && (
        <section style={{ 
          background: 'rgba(249, 115, 22, 0.03)', 
          border: '1px solid rgba(249, 115, 22, 0.12)', 
          borderRadius: 8, 
          padding: 12 
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#F97316', letterSpacing: '0.1em', marginBottom: 10, textTransform: 'uppercase' }}>
            Incident Commander Actions
          </div>
          
          {inv.confidence_decision && (
            <div style={{ marginBottom: 12 }}>
              <span style={{ 
                fontSize: 10, 
                fontWeight: 800, 
                padding: '3px 8px', 
                borderRadius: 4,
                background: inv.confidence_decision === 'WAR_ROOM' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(34, 197, 94, 0.15)',
                color: inv.confidence_decision === 'WAR_ROOM' ? '#EF4444' : '#22C55E',
              }}>
                ⚡ Decision: {inv.confidence_decision.replace('_', ' ')}
              </span>
            </div>
          )}

          {inv.required_teams && inv.required_teams.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <Users style={{ width: 12, height: 12, color: '#8888A8' }} />
              <span style={{ fontSize: 11, color: '#8888A8' }}>Teams:</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {inv.required_teams.map((t: string, idx: number) => (
                  <span key={idx} style={{ background: 'rgba(255,255,255,0.06)', color: '#E8E8F0', padding: '1px 6px', borderRadius: 3, fontSize: 10 }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Links Grid */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {inv.jira_ticket && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: '#6B7280' }}>Jira Ticket</span>
                <a href="#jira" onClick={(e) => e.preventDefault()} style={{ color: '#3B82F6', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3, textDecoration: 'none' }}>
                  {inv.jira_ticket} <Link2 style={{ width: 10, height: 10 }} />
                </a>
              </div>
            )}
            {inv.slack_channel && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: '#6B7280' }}>Slack Alert</span>
                <span style={{ color: '#E8E8F0', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
                  <MessageSquare style={{ width: 10, height: 10, color: '#8888A8' }} /> {inv.slack_channel}
                </span>
              </div>
            )}
            {inv.war_room_url && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: '#6B7280' }}>War Room Meet</span>
                <a href={inv.war_room_url} target="_blank" rel="noreferrer" style={{ color: '#22C55E', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3, textDecoration: 'none' }}>
                  Join Meet <Link2 style={{ width: 10, height: 10 }} />
                </a>
              </div>
            )}
          </div>

          {/* Approval & Dispatch Notification Button */}
          <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            {!isReportReady ? (
              <div style={{ fontSize: 10, color: '#8888A8', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Activity style={{ width: 11, height: 11, color: '#F59E0B' }} />
                <span>Approval unlocked when RCA completes</span>
              </div>
            ) : hasNotificationsDispatched ? (
              <div style={{
                background: 'rgba(34, 197, 94, 0.08)',
                border: '1px solid rgba(34, 197, 94, 0.25)',
                borderRadius: 6,
                padding: '8px 10px',
                fontSize: 11,
                color: '#22C55E',
                fontWeight: 600
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 2 }}>
                  <Check style={{ width: 12, height: 12 }} /> Email & Chat Notifications Sent
                </div>
                <div style={{ fontSize: 9, color: '#8080A0', fontWeight: 400 }}>
                  Emailed Stakeholder Teams & Posted to {inv.slack_channel || '#incident-channel'}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleApproveNotifications}
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                  border: 'none',
                  color: '#ffffff',
                  borderRadius: 6,
                  padding: '8px 12px',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  boxShadow: '0 0 14px rgba(34, 197, 94, 0.35)',
                  transition: 'all 200ms ease'
                }}>
                <Send style={{ width: 12, height: 12 }} /> Approve & Send Email & Chat Alert
              </button>
            )}
          </div>
        </section>
      )}

      {/* Root Cause Analysis Card */}
      {isActive && inv && inv.root_cause_component && (
        <section style={{
          background: 'rgba(239, 68, 68, 0.04)',
          border: '1px solid rgba(239, 68, 68, 0.18)',
          borderRadius: 8,
          padding: 12
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#EF4444', letterSpacing: '0.1em', marginBottom: 10, textTransform: 'uppercase' }}>
            🔍 Root Cause Analysis
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: 5 }}>
              <span style={{ color: '#6B7280' }}>Component</span>
              <span style={{ color: '#EF4444', fontWeight: 700 }}>{inv.root_cause_component}</span>
            </div>
            <div style={{ fontSize: 11, color: '#C8C8E0', lineHeight: 1.5 }}>
              {inv.root_cause_reason}
            </div>
            {inv.correlation_summary && (
              <div style={{ fontSize: 10, color: '#6B7280', fontStyle: 'italic', marginTop: 4, lineHeight: 1.5 }}>
                {inv.correlation_summary}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Parallel Evidence Sources Grid */}
      {isActive && (apps.length > 0 || dbs.length > 0 || logs.length > 0) && (
        <section>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#F97316', letterSpacing: '0.1em', marginBottom: 10, textTransform: 'uppercase' }}>
            Evidence Sources
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Applications */}
            {apps.length > 0 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 600, color: '#8888A8', marginBottom: 6 }}>
                  <Activity style={{ width: 12, height: 12 }} /> Applications ({apps.length})
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 5 }}>
                  {apps.map((app, idx) => {
                    const isHealthy = app.data?.success;
                    return (
                      <div key={idx} style={{ 
                        background: 'rgba(255,255,255,0.02)', 
                        border: '1px solid rgba(255,255,255,0.04)',
                        padding: '6px 8px', borderRadius: 6,
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                          {isHealthy ? <CheckCircle2 style={{ width: 11, height: 11, color: '#22C55E', marginRight: 6 }} /> : <AlertTriangle style={{ width: 11, height: 11, color: '#EF4444', marginRight: 6 }} />}
                          <span style={{ fontSize: 11, color: '#E8E8F0' }}>{app.name}</span>
                        </div>
                        <span style={{ fontSize: 9, color: isHealthy ? '#22C55E' : '#EF4444', fontWeight: 600 }}>
                          {isHealthy ? 'Healthy' : 'Timeout'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Databases */}
            {dbs.length > 0 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 600, color: '#8888A8', marginBottom: 6 }}>
                  <Database style={{ width: 12, height: 12 }} /> Databases ({dbs.length})
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 5 }}>
                  {dbs.map((db, idx) => {
                    const status = db.data?.status;
                    return (
                      <div key={idx} style={{ 
                        background: 'rgba(255,255,255,0.02)', 
                        border: '1px solid rgba(255,255,255,0.04)',
                        padding: '6px 8px', borderRadius: 6,
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                          <CheckCircle2 style={{ width: 11, height: 11, color: '#22C55E', marginRight: 6 }} />
                          <span style={{ fontSize: 11, color: '#E8E8F0' }}>{db.name}</span>
                        </div>
                        <span style={{ fontSize: 9, color: '#22C55E', fontWeight: 600 }}>{status}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* CloudWatch logs */}
            {logs.length > 0 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 600, color: '#8888A8', marginBottom: 6 }}>
                  <FileText style={{ width: 12, height: 12 }} /> CloudWatch Logs ({logs.length})
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 5 }}>
                  {logs.map((log, idx) => {
                    const errorCount = log.data?.error_count ?? 0;
                    return (
                      <div key={idx} style={{ 
                        background: 'rgba(255,255,255,0.02)', 
                        border: '1px solid rgba(255,255,255,0.04)',
                        padding: '6px 8px', borderRadius: 6,
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                          {errorCount === 0 ? <CheckCircle2 style={{ width: 11, height: 11, color: '#22C55E', marginRight: 6 }} /> : <AlertTriangle style={{ width: 11, height: 11, color: '#EF4444', marginRight: 6 }} />}
                          <span style={{ fontSize: 11, color: '#E8E8F0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' }}>{log.name}</span>
                        </div>
                        <span style={{ fontSize: 9, color: errorCount === 0 ? '#22C55E' : '#EF4444', fontWeight: 600 }}>
                          {errorCount === 0 ? 'No Errors' : `${errorCount} Errors`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Agent Execution Steps */}
      {isActive && steps.length > 0 && (
        <section>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#F97316', letterSpacing: '0.1em', marginBottom: 10, textTransform: 'uppercase' }}>
            Agent Execution
          </div>
          {steps.map((step: any, i: number) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '6px 10px', marginBottom: 4, borderRadius: 7,
              background: step.status === 'RUNNING'
                ? 'rgba(245,158,11,0.07)' : 'rgba(255,255,255,0.02)',
              border: `1px solid ${step.status === 'RUNNING'
                ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.04)'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                {statusDot(step.status)}
                <span style={{ fontSize: 12, color: '#B0B0C8', fontWeight: 500 }}>{step.name}</span>
              </div>
              <span style={{ fontSize: 10, color: statusColor[step.status] ?? '#6B7280', fontWeight: 600 }}>
                {step.duration || step.status}
              </span>
            </div>
          ))}
        </section>
      )}

      {/* Live Timeline */}
      {isActive && timeline.length > 0 && (
        <section>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#F97316', letterSpacing: '0.1em', marginBottom: 10, textTransform: 'uppercase' }}>
            Timeline
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[...timeline].reverse().map((evt: any, i: number) => (
              <div key={i} style={{
                padding: '8px 10px', borderRadius: 7,
                background: 'rgba(255,255,255,0.025)',
                border: '1px solid rgba(255,255,255,0.05)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 2 }}>
                  {statusDot(evt.status)}
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#C0C0D8' }}>{evt.phase}</span>
                  {evt.duration && (
                    <span style={{ marginLeft: 'auto', fontSize: 9, color: '#55556A' }}>{evt.duration}</span>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: 11, color: '#6B7280', paddingLeft: 13 }}>{evt.message}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Waiting state */}
      {isActive && !inv && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, paddingTop: 20 }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            border: '2px solid rgba(249,115,22,0.3)',
            borderTopColor: '#F97316',
            animation: 'spin 1s linear infinite',
          }} />
          <p style={{ color: '#55556A', fontSize: 12, textAlign: 'center' }}>
            Connecting to backend...
          </p>
        </div>
      )}

      {/* Stakeholder Report Modal */}
      {showReportModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 20
        }}>
          <div style={{
            background: '#111118', border: '1px solid rgba(249,115,22,0.35)',
            borderRadius: 16, width: '100%', maxWidth: 740, maxHeight: '85vh',
            display: 'flex', flexDirection: 'column', boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: 'rgba(249,115,22,0.04)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileText style={{ width: 18, height: 18, color: '#F97316' }} />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#E8E8F0' }}>
                  Stakeholder Incident & RCA Report
                </h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button onClick={handleCopy} style={{
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                  color: '#E8E8F0', padding: '6px 12px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5
                }}>
                  {copied ? <Check style={{ width: 12, height: 12, color: '#22C55E' }} /> : <Copy style={{ width: 12, height: 12 }} />}
                  {copied ? 'Copied!' : 'Copy Markdown'}
                </button>

                {/* Modal Format Dropdown */}
                <div style={{ position: 'relative' }}>
                  <button onClick={() => setModalDropdownOpen(!modalDropdownOpen)} style={{
                    background: 'linear-gradient(135deg, #F97316, #EA580C)', border: 'none', color: '#fff',
                    padding: '6px 12px', borderRadius: 6, fontSize: 11, fontWeight: 700,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
                    boxShadow: '0 0 12px rgba(249,115,22,0.4)'
                  }}>
                    <Download style={{ width: 12, height: 12 }} /> Download Format <ChevronDown style={{ width: 11, height: 11 }} />
                  </button>
                  {modalDropdownOpen && (
                    <div style={{
                      position: 'absolute', top: '100%', right: 0, marginTop: 4, zIndex: 1000,
                      background: '#181822', border: '1px solid rgba(249,115,22,0.35)',
                      borderRadius: 8, padding: '4px 0', minWidth: 160, boxShadow: '0 10px 30px rgba(0,0,0,0.8)'
                    }}>
                      <button
                        onClick={() => { setModalDropdownOpen(false); handleDownloadFormat('pdf'); }}
                        style={{
                          width: '100%', background: 'transparent', border: 'none', color: '#E8E8F0',
                          padding: '8px 12px', fontSize: 11, fontWeight: 600, textAlign: 'left',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(249, 115, 22, 0.15)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <span>📕</span> PDF Document (.pdf)
                      </button>
                      <button
                        onClick={() => { setModalDropdownOpen(false); handleDownloadFormat('doc'); }}
                        style={{
                          width: '100%', background: 'transparent', border: 'none', color: '#E8E8F0',
                          padding: '8px 12px', fontSize: 11, fontWeight: 600, textAlign: 'left',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(249, 115, 22, 0.15)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <span>📝</span> Word Document (.doc)
                      </button>
                    </div>
                  )}
                </div>

                <button onClick={() => setShowReportModal(false)} style={{
                  background: 'transparent', border: 'none', color: '#8888A8',
                  fontSize: 20, cursor: 'pointer', padding: '0 4px', marginLeft: 4
                }}>
                  <X style={{ width: 16, height: 16 }} />
                </button>
              </div>
            </div>
            <div style={{ padding: 20, overflowY: 'auto', flex: 1, fontFamily: 'monospace', fontSize: 12, color: '#C8C8E0', whiteSpace: 'pre-wrap', lineHeight: 1.6, background: '#0a0a0f' }}>
              {loadingReport ? 'Generating Stakeholder RCA Report...' : reportText}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RightPanel;
