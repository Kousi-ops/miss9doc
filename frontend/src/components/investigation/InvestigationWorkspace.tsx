import React from 'react';

interface InvestigationWorkspaceProps {
  isActive: boolean;
}

const InvestigationWorkspace: React.FC<InvestigationWorkspaceProps> = ({ isActive }) => {
  if (!isActive) return null;
  
  return (
    <div style={{ 
      background: 'rgba(25,25,30,0.5)', 
      border: '1px solid rgba(255,255,255,0.05)', 
      borderRadius: '12px', 
      padding: '20px',
      marginTop: '16px'
    }}>
      <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#fff' }}>Investigation Workspace</h3>
      <p style={{ color: '#8080A0', fontSize: '14px' }}>
        The AI is actively compiling the execution plan and querying relevant systems.
      </p>
    </div>
  );
};

export default InvestigationWorkspace;
