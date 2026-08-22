import React from 'react';
import { Home, Cpu, Brain, BarChart3, Menu, Search, Settings } from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  activeItem?: string;
  onNavigate?: (item: string) => void;
}

const navGroups = [
  {
    label: 'COMMAND CENTER',
    items: [
      { id: 'dashboard',      label: 'Dashboard',      icon: <Home className="h-5 w-5" /> },
      { id: 'investigation',  label: 'Investigation',   icon: <Search className="h-5 w-5" /> },
    ],
  },
  {
    label: 'OPERATIONS',
    items: [
      { id: 'agents',   label: 'Agents',   icon: <Cpu className="h-5 w-5" /> },
      { id: 'evidence', label: 'Evidence', icon: <Brain className="h-5 w-5" /> },
      { id: 'reports',  label: 'Reports',  icon: <BarChart3 className="h-5 w-5" /> },
    ],
  },
];

const bottomItems = [
  { id: 'settings', label: 'Settings', icon: <Settings className="h-5 w-5" /> },
];

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  onToggleCollapse,
  activeItem = 'dashboard',
  onNavigate,
}) => {
  const handleNav = (id: string) => {
    onNavigate?.(id);
  };

  const NavItem: React.FC<{ id: string; label: string; icon: React.ReactNode }> = ({ id, label, icon }) => {
    const isActive = activeItem === id;
    return (
      <button
        onClick={() => handleNav(id)}
        title={isCollapsed ? label : undefined}
        style={isActive ? {
          background: 'rgba(249,115,22,0.12)',
          color: 'var(--primary)',
          boxShadow: '0 0 16px rgba(249,115,22,0.15), inset 0 0 0 1px rgba(249,115,22,0.2)',
          borderLeft: '3px solid var(--primary)',
          borderRadius: '4px 12px 12px 4px',
        } : {}}
        className={`w-full flex items-center rounded-xl text-[16px] font-medium transition-all duration-200 group
          ${isCollapsed ? 'justify-center p-3' : 'px-3 py-2.5 space-x-3'}
          ${isActive
            ? 'text-orange-400'
            : 'text-[#8B8BA0] hover:text-[#E8E8F0]'
          }`}
        onMouseEnter={e => {
          if (!isActive) {
            (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 0 12px rgba(249,115,22,0.08)';
          }
        }}
        onMouseLeave={e => {
          if (!isActive) {
            (e.currentTarget as HTMLElement).style.background = '';
            (e.currentTarget as HTMLElement).style.boxShadow = '';
          }
        }}
      >
        <span className={`flex-shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-orange-400' : ''}`}>
          {icon}
        </span>
        {!isCollapsed && (
          <span className="truncate">{label}</span>
        )}
        {!isCollapsed && isActive && (
          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-orange-500 flex-shrink-0" />
        )}
      </button>
    );
  };

  return (
    <aside
      style={{
        background: 'rgba(13, 13, 18, 0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        width: isCollapsed ? '80px' : '280px',
        minWidth: isCollapsed ? '80px' : '280px',
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        zIndex: 10,
      }}
      className="h-screen flex flex-col select-none relative"
    >
      {/* Header */}
      <div
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', height: '64px' }}
        className={`flex items-center px-4 flex-shrink-0 ${isCollapsed ? 'justify-center' : 'justify-between'}`}
      >
        {!isCollapsed && (
          <div className="flex items-center space-x-2.5 overflow-hidden">
            <div style={{ background: 'linear-gradient(135deg, var(--primary), #EA580C)', boxShadow: '0 0 20px rgba(249,115,22,0.4)' }}
              className="p-1.5 rounded-lg flex-shrink-0">
              <Cpu className="h-4 w-4 text-white" />
            </div>
            <span className="text-base font-bold text-white tracking-wider whitespace-nowrap">EAIOF</span>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          style={{ color: '#5A5A72' }}
          className="p-2 rounded-lg hover:bg-white/5 hover:text-white transition-all duration-200 flex-shrink-0"
        >
          <Menu className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!isCollapsed && (
              <p className="text-[13px] font-semibold tracking-widest text-[#9CA3AF] px-3 mb-2 uppercase">
                {group.label}
              </p>
            )}
            {isCollapsed && <div className="border-t border-white/5 mb-2" />}
            <div className="space-y-0.5">
              {group.items.map(item => (
                <NavItem key={item.id} {...item} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom — Settings */}
      <div
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        className="px-3 py-3 flex-shrink-0"
      >
        {bottomItems.map(item => (
          <NavItem key={item.id} {...item} />
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
