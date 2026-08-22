import React from 'react';
import AIReasoningPanel from '../investigation/AIReasoningPanel';
import EnterpriseInventoryCard from '../dashboard/EnterpriseInventoryCard';
import LiveEvidenceCard from '../dashboard/LiveEvidenceCard';

interface RightPanelProps {
  isActive: boolean;
}

export const RightPanel: React.FC<RightPanelProps> = ({ isActive }) => {
  return (
    <div
      style={{
        width: 360,
        minWidth: 360,
        maxWidth: 360,
        height: '100%',
        borderLeft: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(13,13,18,0.7)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {/* Enterprise Inventory — Shown at the top when NOT active */}
      {!isActive && (
        <div style={{ padding: 14, borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
          <EnterpriseInventoryCard />
        </div>
      )}

      {/* AI Reasoning Panel */}
      <div
        style={{
          flex: isActive ? '0 0 auto' : '1 1 auto',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          borderBottom: isActive ? '1px solid rgba(255,255,255,0.06)' : 'none',
          height: isActive ? '45%' : 'auto',
          minHeight: isActive ? '45%' : '0',
        }}
      >
        <AIReasoningPanel isActive={isActive} />
      </div>

      {/* Live Evidence — Shown at the bottom when active */}
      {isActive && (
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            padding: 14,
          }}
        >
          <LiveEvidenceCard />
        </div>
      )}
    </div>
  );
};

export default RightPanel;

