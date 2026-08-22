import React, { type ReactNode } from 'react';

interface MainLayoutProps {
  isThinking?: boolean;
  activeItem?: string;
  children: ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ isThinking, children }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#0f0f13', color: '#fff' }}>
      <header style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center' }}>
        <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>EAIOF</h2>
        {isThinking && <span style={{ marginLeft: '12px', fontSize: '12px', color: '#F97316' }}>Thinking...</span>}
      </header>
      <main style={{ flex: 1, overflow: 'hidden' }}>
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
