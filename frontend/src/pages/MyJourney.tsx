import React, { useState, useEffect } from 'react';
import MainLayout from '../components/layout/MainLayout';
import MetricCard from '../components/common/MetricCard';
import RightPanel from '../components/dashboard/RightPanel';
import InvestigationWorkspace from '../components/investigation/InvestigationWorkspace';
import { AlertCircle, Cpu, CheckCircle, ArrowRight, Activity } from 'lucide-react';
import { useInvestigation } from '../hooks/useInvestigation';
import { dashboardApi } from '../api/dashboardApi';
import type { DashboardStats } from '../types/dashboard';

type ButtonState = 'idle' | 'investigating' | 'complete';

interface InvestigationQuery {
  issue: string;
  location: string;
  product: string;
  priority: string;
}

/* ── Shared input styles ─────────────────────────────────────────────── */
const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 52,
  background: 'rgba(255,255,255,0.035)',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: 9,
  color: 'var(--text)',
  fontSize: 14,
  padding: '0 16px',
  outline: 'none',
  fontFamily: 'inherit',
  transition: 'border-color 0.2s',
};

const labelStyle: React.CSSProperties = {
  color: 'var(--text-muted)',
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: '0.08em',
  display: 'block',
  marginBottom: 6,
  textTransform: 'uppercase',
};

/* ── AI READY Status Bar ─────────────────────────────────────────────── */
const StatusBar: React.FC<{ stats: DashboardStats | null }> = ({ stats }) => {
  const lastUpdated = stats?.last_updated
    ? new Date(stats.last_updated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '—';

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap',
      padding: '8px 16px', marginBottom: 16,
      background: 'rgba(34,197,94,0.04)',
      border: '1px solid rgba(34,197,94,0.12)',
      borderRadius: 10,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E', boxShadow: '0 0 6px #22C55E' }} />
        <span style={{ color: '#22C55E', fontSize: 10, fontWeight: 800, letterSpacing: '0.12em' }}>AI READY</span>
      </div>
      {[
        `${stats?.registered_agents ?? '—'} Agents`,
        `${stats?.active_connectors ?? '—'} Connectors`,
        `${stats?.applications ?? '—'} Applications`,
        `${stats?.registered_playbooks ?? '—'} Playbooks`,
        `${stats?.uptime ?? '—'} Uptime`,
        `${stats?.running_investigations ?? '—'} Active`,
      ].map((item, i) => (
        <span key={i} style={{ color: '#8080A0', fontSize: 11, fontWeight: 500 }}>· {item}</span>
      ))}
      <span style={{ marginLeft: 'auto', color: '#5A5A72', fontSize: 10 }}>
        Updated {lastUpdated}
      </span>
    </div>
  );
};

/* ── Dashboard ───────────────────────────────────────────────────────── */
export const Dashboard: React.FC = () => {
  const [query, setQuery] = useState<InvestigationQuery>({
    issue: '', location: '', product: '', priority: 'auto',
  });
  const [btnHover, setBtnHover] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const { investigation, loading, triggerInvestigation, resetInvestigation } = useInvestigation();

  const buttonState: ButtonState = loading
    ? 'investigating'
    : investigation
      ? 'complete'
      : 'idle';

  const isInvestigating = !!investigation;
  const isThinking = loading || (investigation !== null && investigation.status !== 'COMPLETED');

  /* ── Stats polling: every 10s, cleanup on unmount ─────────────────── */
  const loadStats = async () => {
    try {
      const data = await dashboardApi.getStats();
      setStats(data);
    } catch {
      // Backend may not be running — fail silently
    }
  };

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 10000);
    return () => clearInterval(interval);
  }, []);

  // Also refresh immediately when investigation status changes
  useEffect(() => {
    if (investigation) loadStats();
  }, [investigation?.status]);

  const handleInvestigate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.issue.trim() || buttonState !== 'idle') return;
    triggerInvestigation(query.issue, query.location, query.product, query.priority);
  };

  const handleReset = () => {
    resetInvestigation();
    setQuery({ issue: '', location: '', product: '', priority: 'auto' });
  };

  const focusInput = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    e.target.style.borderColor = 'rgba(249, 115, 22, 0.4)';
  };
  const blurInput = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    e.target.style.borderColor = 'rgba(255,255,255,0.07)';
  };

  /* ── Active KPI derivations ────────────────────────────────────────── */
  const doneSteps = investigation?.execution_plan?.execution_steps?.filter((s: any) => s.status === 'SUCCESS')?.length ?? 0;
  const totalSteps = investigation?.execution_plan?.execution_steps?.length ?? 0;
  const isComplete = investigation?.status === 'COMPLETED' || investigation?.status === 'ROOT_CAUSE_IDENTIFIED';
  const agentTrend = isComplete ? 'Completed' : `${doneSteps} / ${totalSteps} Executing`;

  // RCA Status: show meaningful phase labels, not raw agent names
  const getRcaLabel = (phase: string | undefined, done: boolean): string => {
    if (investigation?.status === 'ROOT_CAUSE_IDENTIFIED') return 'RCA Generated';
    if (done) return 'Resolved';
    if (!phase) return 'Pending';
    const p = phase.toLowerCase();
    if (p.includes('rca')) return 'RCA Running';
    if (p.includes('correlation')) return 'Correlating';
    if (p.includes('reasoning')) return 'Analyzing Intent';
    if (p.includes('planning')) return 'Building Plan';
    if (p.includes('agent') || p.includes('application') || p.includes('database') || p.includes('cloudwatch') || p.includes('transaction')) return 'Collecting Evidence';
    return 'Processing';
  };
  const rcaValue = getRcaLabel(investigation?.metadata?.current_phase, investigation?.status === 'COMPLETED');
  const rcaTrend = isComplete
    ? (investigation?.root_cause || 'Pool timeout')
    : investigation?.metadata?.current_phase ?? 'Analyzing Logs';

  // Round confidence to 1 decimal to avoid floating-point noise (e.g. 82.8000000000000001)
  const confidenceDisplay = investigation?.reasoning?.confidence != null
    ? `${parseFloat(Number(investigation.reasoning.confidence).toFixed(1))}%`
    : '0%';

  return (
    <MainLayout isThinking={isThinking} activeItem="dashboard">
      <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

        {/* ══ LEFT COLUMN — scrollable ═══════════════════════ */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 40px' }}>
          <div style={{ width: '100%' }}>

            {/* ── AI READY status bar ──────────────────────────────────── */}
            <StatusBar stats={stats} />

            {/* ── Hero — compact ───────────────────────────────────────── */}
            <div style={{
              marginBottom: 20,
              padding: '22px 32px',
              background: 'rgba(25, 25, 30, 0.55)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(249, 115, 22, 0.08)',
              boxShadow: '0 15px 40px rgba(0, 0, 0, 0.25)',
              borderRadius: 16,
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute', inset: 0,
                background: 'radial-gradient(circle at left, rgba(249, 115, 22, 0.06), transparent 60%)',
                pointerEvents: 'none',
              }} />
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 7,
                    background: 'rgba(249, 115, 22, 0.07)', border: '1px solid rgba(249, 115, 22, 0.18)',
                    borderRadius: 100, padding: '3px 12px', marginBottom: 10,
                  }}>
                    <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--primary)', boxShadow: '0 0 8px var(--primary)' }} />
                    <span style={{ color: 'var(--primary)', fontSize: 9, fontWeight: 700, letterSpacing: '0.15em' }}>COMMAND CENTER</span>
                  </div>
                  <h1 className="text-gradient" style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em', margin: 0 }}>
                    Enterprise AI Operations Command Center
                  </h1>
                  <p style={{ color: '#B0B0C8', fontSize: 14, margin: '8px 0 0', fontWeight: 500 }}>
                    AI-powered enterprise operations and incident orchestration platform (EAIOF)
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <Activity style={{ width: 13, height: 13, color: '#22C55E' }} />
                  <span style={{ color: '#22C55E', fontSize: 11, fontWeight: 600 }}>
                    {stats?.running_investigations ?? 0} Active Investigations
                  </span>
                </div>
              </div>
            </div>

            {/* ── Investigation Form ─────────────────────────────────── */}
            <form onSubmit={handleInvestigate}>
              <div className="glass-card" style={{ padding: '20px 22px', marginBottom: 18 }}>
                <div style={{ marginBottom: 14 }}>
                  <label style={labelStyle}>Describe the customer issue</label>
                  <textarea
                    value={query.issue}
                    onChange={e => setQuery(q => ({ ...q, issue: e.target.value }))}
                    placeholder="e.g. Customer paid successfully but barrier did not open."
                    rows={2}
                    disabled={buttonState !== 'idle'}
                    style={{ ...inputStyle, height: 'auto', minHeight: 80, padding: '14px 16px', resize: 'none' }}
                    onFocus={focusInput}
                    onBlur={blurInput}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
                  <div>
                    <label style={labelStyle}>Location</label>
                    <input type="text" value={query.location}
                      onChange={e => setQuery(q => ({ ...q, location: e.target.value }))}
                      placeholder="e.g. Mumbai, India" disabled={buttonState !== 'idle'}
                      style={inputStyle} onFocus={focusInput} onBlur={blurInput} />
                  </div>
                  <div>
                    <label style={labelStyle}>Affected Product</label>
                    <input type="text" value={query.product}
                      onChange={e => setQuery(q => ({ ...q, product: e.target.value }))}
                      placeholder="Auto Detect" disabled={buttonState !== 'idle'}
                      style={inputStyle} onFocus={focusInput} onBlur={blurInput} />
                  </div>
                  <div>
                    <label style={labelStyle}>Priority</label>
                    <select value={query.priority}
                      onChange={e => setQuery(q => ({ ...q, priority: e.target.value }))}
                      disabled={buttonState !== 'idle'}
                      style={{ ...inputStyle, color: query.priority === 'auto' ? 'var(--text-muted)' : 'var(--text)' }}
                      onFocus={focusInput} onBlur={blurInput}>
                      <option value="auto"     style={{ background: '#13131A' }}>Auto Detect</option>
                      <option value="critical" style={{ background: '#13131A' }}>Critical</option>
                      <option value="high"     style={{ background: '#13131A' }}>High</option>
                      <option value="medium"   style={{ background: '#13131A' }}>Medium</option>
                      <option value="low"      style={{ background: '#13131A' }}>Low</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {buttonState === 'idle' && (
                    <button type="submit" disabled={!query.issue.trim()}
                      onMouseEnter={() => setBtnHover(true)}
                      onMouseLeave={() => setBtnHover(false)}
                      style={{
                        background: query.issue.trim() ? 'linear-gradient(135deg, #F97316, #EA580C)' : 'rgba(255,255,255,0.04)',
                        border: query.issue.trim() ? 'none' : '1px solid rgba(255,255,255,0.07)',
                        color: query.issue.trim() ? '#ffffff' : 'var(--text-muted)',
                        borderRadius: 9, padding: '11px 36px', fontSize: 13, fontWeight: 700,
                        cursor: query.issue.trim() ? 'pointer' : 'not-allowed',
                        boxShadow: query.issue.trim() && btnHover ? '0 0 24px rgba(249, 115, 22, 0.45)' : 'none',
                        transition: 'all 200ms ease', display: 'flex', alignItems: 'center', gap: 7,
                      }}>
                      <span style={{ display: 'inline-block', transform: btnHover && query.issue.trim() ? 'translateX(3px)' : 'none', transition: 'transform 0.2s ease' }}>🚀</span>
                      Investigate <ArrowRight style={{ width: 14, height: 14 }} />
                    </button>
                  )}

                  {buttonState === 'investigating' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 280 }}>
                      <button disabled style={{
                        background: 'rgba(249,115,22,0.12)', border: '1px solid rgba(249,115,22,0.28)',
                        color: 'var(--primary)', borderRadius: 9, padding: '10px 22px', fontSize: 13, fontWeight: 700,
                        cursor: 'not-allowed', display: 'flex', alignItems: 'center', gap: 8,
                      }}>⚡ Building Investigation Plan...</button>
                      <div style={{ height: 3, background: 'rgba(255,255,255,0.05)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%', width: '100%',
                          background: 'linear-gradient(90deg, var(--primary), var(--primary-hover), var(--primary))',
                          backgroundSize: '200% 100%',
                          animation: 'shimmer 1.5s linear infinite', borderRadius: 2,
                        }} />
                      </div>
                    </div>
                  )}

                  {buttonState === 'complete' && (
                    <>
                      {investigation?.status !== 'COMPLETED' ? (
                        <button disabled style={{
                          background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.22)',
                          color: '#F59E0B', borderRadius: 9, padding: '10px 22px', fontSize: 13, fontWeight: 700,
                          cursor: 'default', display: 'flex', alignItems: 'center', gap: 8,
                        }}>⚡ Investigation Running</button>
                      ) : (
                        <button disabled style={{
                          background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.22)',
                          color: '#22C55E', borderRadius: 9, padding: '10px 22px', fontSize: 13, fontWeight: 700,
                          cursor: 'default', display: 'flex', alignItems: 'center', gap: 8,
                        }}>✔ Investigation Complete</button>
                      )}
                      <button type="button" onClick={handleReset} style={{
                        background: 'transparent', border: '1px solid rgba(255,255,255,0.07)',
                        color: 'var(--text-muted)', borderRadius: 9, padding: '10px 16px', fontSize: 12, cursor: 'pointer',
                        transition: 'all 200ms ease',
                      }}>New Investigation</button>
                    </>
                  )}
                </div>
              </div>

              {/* ── Idle KPI Cards — live from stats ─────────────────── */}
              {!isInvestigating && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 4 }}>
                  <MetricCard
                    title="Today's Incidents" value={String(stats?.incidents_today ?? '—')}
                    change={`▲ +${stats?.running_investigations ?? 0} Running`} trend="up"
                    icon={<AlertCircle style={{ width: 18, height: 18 }} />}
                    iconColor="rgba(239,68,68,0.9)"
                  />
                  <MetricCard
                    title="AI Agents Online" value={String(stats?.registered_agents ?? '—')}
                    change={`${stats?.business_agents ?? '—'} Business · ${stats?.system_agents ?? '—'} System`} trend="neutral"
                    icon={<Cpu style={{ width: 18, height: 18 }} />}
                    iconColor="rgba(245,158,11,0.9)"
                  />
                  <MetricCard
                    title="Framework Health" value={stats?.uptime ?? '—'}
                    change={`${stats?.completed_today ?? 0} Resolved Today`} trend="neutral"
                    icon={<CheckCircle style={{ width: 18, height: 18 }} />}
                    iconColor="rgba(34,197,94,0.9)"
                  />
                </div>
              )}
            </form>

            {/* ── Investigation Workspace ───────────────────────────── */}
            {isInvestigating && (
              <div style={{ marginTop: 4 }}>
                {/* Active KPI Cards — all dynamic from investigation state */}
                {investigation && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 11, marginBottom: 20 }}>
                    <MetricCard
                      title="Apps Investigated"
                      value={String(investigation.execution_plan?.applications?.length ?? 0)}
                      change={`${investigation.execution_plan?.applications?.join(', ') ?? 'None'}`}
                      trend="neutral"
                      icon={<AlertCircle style={{ width: 15, height: 15 }} />}
                      iconColor="rgba(59,130,246,0.9)"
                    />
                    <MetricCard
                      title="Agents Executed"
                      value={`${doneSteps}/${totalSteps}`}
                      change={agentTrend}
                      trend="neutral"
                      icon={<Cpu style={{ width: 15, height: 15 }} />}
                      iconColor="rgba(245,158,11,0.9)"
                    />
                    <MetricCard
                      title="Evidence Items"
                      value={String(Object.keys(investigation.evidence_results ?? {}).length)}
                      change={`${Object.keys(investigation.evidence_results ?? {}).length} Parallel Sources`}
                      trend="up"
                      icon={<CheckCircle style={{ width: 15, height: 15 }} />}
                      iconColor="rgba(34,197,94,0.9)"
                    />
                    <MetricCard
                      title="Confidence"
                      value={confidenceDisplay}
                      change="AI Confidence"
                      trend="neutral"
                      icon={<AlertCircle style={{ width: 15, height: 15 }} />}
                      iconColor="rgba(249,115,22,0.9)"
                    />
                    <MetricCard
                      title="RCA Status"
                      value={rcaValue}
                      change={rcaTrend}
                      trend={isComplete ? 'neutral' : 'up'}
                      icon={<CheckCircle style={{ width: 15, height: 15 }} />}
                      iconColor={isComplete ? 'rgba(34,197,94,0.9)' : 'rgba(255,255,255,0.2)'}
                    />
                  </div>
                )}
                <InvestigationWorkspace isActive={isInvestigating} />
              </div>
            )}

          </div>
        </div>

        {/* ══ RIGHT PANEL — fixed 360px ═══════════════════════ */}
        <RightPanel isActive={isInvestigating} investigation={investigation} />
      </div>
    </MainLayout>
  );
};

export default Dashboard;
