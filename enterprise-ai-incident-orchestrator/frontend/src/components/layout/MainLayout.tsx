import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import AICommandRibbon from './AICommandRibbon';
import AnimatedBackground from '../effects/AnimatedBackground';

interface MainLayoutProps {
  children: React.ReactNode;
  isThinking?: boolean;
  onNavigate?: (item: string) => void;
  activeItem?: string;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children, isThinking = false, onNavigate, activeItem,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ background: '#0D0D12', position: 'relative' }}
    >
      <AnimatedBackground />

      <Sidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(v => !v)}
        activeItem={activeItem}
        onNavigate={onNavigate}
      />

      <div className="flex-1 flex flex-col overflow-hidden" style={{ position: 'relative', zIndex: 1 }}>
        <Topbar isThinking={isThinking} />
        <AICommandRibbon isActive={isThinking} />
        <main className="flex-1 overflow-hidden" style={{ display: 'flex', flexDirection: 'column' }}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
