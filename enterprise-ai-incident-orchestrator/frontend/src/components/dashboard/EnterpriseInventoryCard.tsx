import React, { useEffect, useRef, useState } from 'react';
import { Layers, GitBranch, Plug, BookOpen } from 'lucide-react';

interface StatItem {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}

const STATS: StatItem[] = [
  { icon: <Layers className="h-4 w-4" />,    label: 'Applications',  value: 13, color: '#EF4444' },
  { icon: <GitBranch className="h-4 w-4" />, label: 'Business Flows', value: 21, color: '#3B82F6' },
  { icon: <Plug className="h-4 w-4" />,      label: 'Connectors',    value: 9,  color: '#F59E0B' },
  { icon: <BookOpen className="h-4 w-4" />,  label: 'Playbooks',     value: 46, color: '#22C55E' },
];

function useCountUp(target: number, duration = 1200, active = false) {
  const [count, setCount] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!active) return;
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out-cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration, active]);

  return count;
}

const StatCell: React.FC<{ item: StatItem; active: boolean }> = ({ item, active }) => {
  const count = useCountUp(item.value, 1400, active);
  return (
    <div
      style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 6, padding: '14px 8px',
        borderRight: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      <div
        style={{
          width: 32, height: 32, borderRadius: 8,
          background: `${item.color}18`,
          border: `1px solid ${item.color}33`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: item.color,
        }}
      >
        {item.icon}
      </div>
      <span style={{ color: '#E8E8F0', fontSize: 22, fontWeight: 700, lineHeight: 1 }}>
        {active ? count : item.value}
      </span>
      <span style={{ fontSize: 9, color: '#4080A8', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', textAlign: 'center' }}>
        {item.label}
      </span>
    </div>
  );
};

interface EnterpriseInventoryCardProps {
  animateOnMount?: boolean;
}

export const EnterpriseInventoryCard: React.FC<EnterpriseInventoryCardProps> = ({ animateOnMount = true }) => {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!animateOnMount) return;
    const t = setTimeout(() => setActive(true), 300);
    return () => clearTimeout(t);
  }, [animateOnMount]);

  return (
    <div className="glass-card" style={{ overflow: 'hidden' }}>
      {/* Header */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}
      >
        <span className="text-gradient uppercase" style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em' }}>
          Enterprise Inventory
        </span>
        <span
          style={{
            background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)',
            color: '#22C55E', fontSize: 9, fontWeight: 700, letterSpacing: '0.1em',
            borderRadius: 100, padding: '2px 8px',
          }}
        >
          LOADED
        </span>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex' }}>
        {STATS.map((stat, i) => (
          <StatCell key={i} item={stat} active={active} />
        ))}
      </div>
    </div>
  );
};

export default EnterpriseInventoryCard;
