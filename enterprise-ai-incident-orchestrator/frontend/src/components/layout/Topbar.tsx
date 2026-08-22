import React from 'react';
import { Bell, User } from 'lucide-react';

interface TopbarProps {
  isThinking?: boolean;
}

export const Topbar: React.FC<TopbarProps> = ({ isThinking = false }) => {
  return (
    <header
      style={{
        height: '64px',
        background: 'rgba(13, 13, 18, 0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        zIndex: 9,
      }}
      className="flex items-center justify-between px-6 flex-shrink-0"
    >
      {/* Left — breadcrumb */}
      <div className="flex items-center space-x-2 text-sm">
        <span style={{ color: '#5A5A72' }}>EAIOF</span>
        <span style={{ color: '#5A5A72' }}>›</span>
        <span style={{ color: '#E8E8F0' }} className="font-medium">Command Center</span>
      </div>

      {/* Right — AI Pulse + actions */}
      <div className="flex items-center space-x-4">

        {/* AI Pulse Indicator */}
        <div
          style={{
            background: isThinking
              ? 'rgba(245, 158, 11, 0.1)'
              : 'rgba(34, 197, 94, 0.1)',
            border: isThinking
              ? '1px solid rgba(245, 158, 11, 0.25)'
              : '1px solid rgba(34, 197, 94, 0.25)',
            borderRadius: '100px',
          }}
          className="flex items-center space-x-2 px-3 py-1.5"
        >
          <span className="relative flex h-2 w-2">
            <span
              className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{ background: isThinking ? '#F59E0B' : '#22C55E' }}
            />
            <span
              className="relative inline-flex rounded-full h-2 w-2"
              style={{
                background: isThinking ? '#F59E0B' : '#22C55E',
                boxShadow: isThinking
                  ? '0 0 8px rgba(245,158,11,0.8)'
                  : '0 0 8px rgba(34,197,94,0.8)',
              }}
            />
          </span>
          <span
            className="text-xs font-semibold tracking-widest"
            style={{ color: isThinking ? '#F59E0B' : '#22C55E' }}
          >
            {isThinking ? 'THINKING...' : 'AI READY'}
          </span>
        </div>

        {/* Bell */}
        <button
          style={{ color: '#5A5A72' }}
          className="p-2 rounded-lg hover:bg-white/5 hover:text-white transition-all"
        >
          <Bell className="h-4 w-4" />
        </button>

        {/* Avatar */}
        <div
          style={{
            width: 32, height: 32,
            background: 'linear-gradient(135deg, #EF4444, #B91C1C)',
            borderRadius: '50%',
          }}
          className="flex items-center justify-center"
        >
          <User className="h-3.5 w-3.5 text-white" />
        </div>
      </div>
    </header>
  );
};

export default Topbar;
