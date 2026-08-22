import React from 'react';

const nodes = [
  { cx: '12%',  cy: '20%', r: 380, delay: '0s',   duration: '25s', class: 'animate-float-slow'   },
  { cx: '75%',  cy: '15%', r: 320, delay: '3s',   duration: '18s', class: 'animate-float-medium' },
  { cx: '55%',  cy: '70%', r: 400, delay: '6s',   duration: '22s', class: 'animate-float-fast'   },
  { cx: '90%',  cy: '60%', r: 260, delay: '1.5s', duration: '20s', class: 'animate-float-slow'   },
  { cx: '30%',  cy: '80%', r: 300, delay: '4s',   duration: '26s', class: 'animate-float-medium' },
  { cx: '60%',  cy: '40%', r: 200, delay: '2s',   duration: '19s', class: 'animate-float-fast'   },
];

export const AnimatedBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <svg
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          {nodes.map((_, i) => (
            <radialGradient key={i} id={`grad-${i}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor="#EF4444" stopOpacity="0.06" />
              <stop offset="50%"  stopColor="#3B82F6" stopOpacity="0.02" />
              <stop offset="100%" stopColor="#0D0D12" stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>

        {/* Glow orbs */}
        {nodes.map((n, i) => (
          <circle
            key={i}
            cx={n.cx}
            cy={n.cy}
            r={n.r}
            fill={`url(#grad-${i})`}
            className={n.class}
            style={{ animationDelay: n.delay, animationDuration: n.duration }}
          />
        ))}

        {/* Neural connector lines — very faint */}
        <g stroke="rgba(239,68,68,0.04)" strokeWidth="1" fill="none">
          <line x1="12%" y1="20%" x2="75%" y2="15%" />
          <line x1="75%" y1="15%" x2="55%" y2="70%" />
          <line x1="55%" y1="70%" x2="30%" y2="80%" />
          <line x1="30%" y1="80%" x2="12%" y2="20%" />
          <line x1="60%" y1="40%" x2="90%" y2="60%" />
          <line x1="60%" y1="40%" x2="75%" y2="15%" />
        </g>

        {/* Node dots */}
        {nodes.map((n, i) => (
          <circle
            key={`dot-${i}`}
            cx={n.cx}
            cy={n.cy}
            r={2}
            fill="rgba(239,68,68,0.12)"
          />
        ))}
      </svg>
    </div>
  );
};

export default AnimatedBackground;
