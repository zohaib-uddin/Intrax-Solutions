import React from 'react';
import {
  Zap,
  Target,
  TrendingUp,
  Globe,
  Layers,
  BarChart,
  Shield,
  Cpu,
  Award,
  ShoppingCart,
  Compass,
  Rocket,
  Activity,
  PieChart,
  Briefcase,
  MousePointerClick,
  LineChart,
  Code2,
} from 'lucide-react';

interface AnimatedSectionBgProps {
  mode: 'icons' | 'ambient' | 'light-icons' | 'light-ambient';
  seed?: number;
}

const ICONS = [
  Zap,
  Target,
  TrendingUp,
  Globe,
  Layers,
  BarChart,
  Shield,
  Cpu,
  Award,
  ShoppingCart,
  Compass,
  Rocket,
  Activity,
  PieChart,
  Briefcase,
  MousePointerClick,
  LineChart,
  Code2,
];

export const AnimatedSectionBg: React.FC<AnimatedSectionBgProps> = ({ mode, seed = 0 }) => {
  const isDark = mode === 'icons' || mode === 'ambient';
  const showIcons = mode === 'icons' || mode === 'light-icons';

  // Richer, denser icon matrix with vibrant contrast and responsive visibility across mobile/tablet/desktop
  const floatingPositions = [
    { top: '6%', left: '3%', size: 32, delay: '0s', duration: '7.5s', anim: 'animate-drift-lr', badge: true },
    { top: '12%', right: '5%', size: 38, delay: '0.6s', duration: '8.5s', anim: 'animate-drift-rl', badge: false },
    { top: '26%', left: '14%', size: 28, delay: '1.1s', duration: '9s', anim: 'animate-sweep-lr', badge: false },
    { top: '30%', right: '16%', size: 30, delay: '0.3s', duration: '8s', anim: 'animate-sweep-rl', badge: true },
    { top: '46%', left: '5%', size: 34, delay: '1.8s', duration: '7.2s', anim: 'animate-drift-rl', badge: false },
    { top: '50%', right: '6%', size: 34, delay: '0.9s', duration: '8.8s', anim: 'animate-drift-lr', badge: true },
    { top: '66%', left: '18%', size: 26, delay: '2.2s', duration: '9.6s', anim: 'animate-sweep-lr', badge: false },
    { top: '70%', right: '20%', size: 28, delay: '1.4s', duration: '7.8s', anim: 'animate-sweep-rl', badge: false },
    { bottom: '12%', left: '7%', size: 36, delay: '0.4s', duration: '8.4s', anim: 'animate-drift-lr', badge: true },
    { bottom: '10%', right: '8%', size: 36, delay: '2.5s', duration: '9.2s', anim: 'animate-drift-rl', badge: false },
    { top: '18%', left: '42%', size: 26, delay: '1.6s', duration: '10.2s', anim: 'animate-sweep-rl', badge: false, desktopOnly: true },
    { bottom: '20%', right: '38%', size: 26, delay: '0.8s', duration: '10.6s', anim: 'animate-sweep-lr', badge: false, desktopOnly: true },
    { top: '82%', left: '34%', size: 30, delay: '2.0s', duration: '8.6s', anim: 'animate-drift-lr', badge: true, desktopOnly: true },
    { top: '38%', left: '48%', size: 24, delay: '1.2s', duration: '11s', anim: 'animate-drift-rl', badge: false, desktopOnly: true },
  ];

  // Richer geometric ambient shapes (WITHOUT icons) with clearly visible contrast & smooth continuous motion
  const ambientShapes = [
    { top: '7%', left: '4%', size: 'w-20 h-20 sm:w-24 sm:h-24', shape: 'rounded-2xl rotate-12', anim: 'animate-drift-lr', delay: '0s', fill: true },
    { top: '15%', right: '6%', size: 'w-28 h-28 sm:w-32 sm:h-32', shape: 'rounded-full', anim: 'animate-drift-rl', delay: '0.7s', fill: false },
    { top: '36%', left: '10%', size: 'w-16 h-16 sm:w-20 sm:h-20', shape: 'rounded-full border-dashed', anim: 'animate-sweep-lr', delay: '1.4s', fill: false },
    { top: '44%', right: '12%', size: 'w-20 h-20 sm:w-24 sm:h-24', shape: 'rounded-3xl -rotate-12', anim: 'animate-sweep-rl', delay: '0.5s', fill: true },
    { top: '62%', left: '6%', size: 'w-24 h-24', shape: 'rounded-2xl rotate-45', anim: 'animate-drift-rl', delay: '1.9s', fill: false },
    { bottom: '12%', right: '8%', size: 'w-24 h-24 sm:w-28 sm:h-28', shape: 'rounded-3xl rotate-12', anim: 'animate-drift-lr', delay: '0.9s', fill: true },
    { bottom: '18%', left: '24%', size: 'w-14 h-14', shape: 'rounded-xl -rotate-6', anim: 'animate-sweep-rl', delay: '2.4s', fill: false },
    { top: '26%', right: '28%', size: 'w-14 h-14', shape: 'rounded-full', anim: 'animate-sweep-lr', delay: '1.2s', fill: true },
    { top: '76%', right: '26%', size: 'w-16 h-16', shape: 'rounded-2xl rotate-12 border-dashed', anim: 'animate-drift-lr', delay: '2.1s', fill: false },
    { top: '14%', left: '36%', size: 'w-12 h-12', shape: 'rounded-lg rotate-45', anim: 'animate-drift-rl', delay: '1.6s', fill: false },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0" aria-hidden="true">
      {/* Crisp Architectural Grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: isDark
            ? 'linear-gradient(to right, rgba(8, 108, 232, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(8, 108, 232, 0.1) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(8, 108, 232, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(8, 108, 232, 0.08) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />

      {/* High-Clarity Continuous Ambient Glowing Orbs */}
      <div
        className={`animate-pulse-glow absolute -top-24 -right-20 w-[380px] sm:w-[460px] h-[380px] sm:h-[460px] rounded-full blur-[95px] ${
          isDark ? 'bg-[#086CE8]/24' : 'bg-[#086CE8]/[0.14]'
        }`}
      />
      <div
        className={`animate-pulse-glow absolute -bottom-24 -left-20 w-[340px] sm:w-[420px] h-[340px] sm:h-[420px] rounded-full blur-[90px] ${
          isDark ? 'bg-[#0B8FF3]/22' : 'bg-[#0B8FF3]/[0.13]'
        }`}
        style={{ animationDelay: '2.1s' }}
      />

      {/* Horizontal Sliding Accent Bars (both modes, extra kinetic depth) */}
      <div
        className={`animate-sweep-lr absolute top-[22%] left-0 right-0 h-[1px] ${
          isDark ? 'bg-gradient-to-r from-transparent via-[#0B8FF3]/35 to-transparent' : 'bg-gradient-to-r from-transparent via-[#086CE8]/25 to-transparent'
        }`}
      />
      <div
        className={`animate-sweep-rl absolute bottom-[24%] left-0 right-0 h-[1px] ${
          isDark ? 'bg-gradient-to-r from-transparent via-[#086CE8]/35 to-transparent' : 'bg-gradient-to-r from-transparent via-[#0B8FF3]/25 to-transparent'
        }`}
      />

      {/* Mode WITHOUT Icons: Continuous Left-Right / Rotating High-Contrast Geometric Outlines */}
      {!showIcons && (
        <>
          <div
            className={`animate-spin-slow absolute top-8 right-8 w-56 sm:w-72 h-56 sm:h-72 rounded-full border-2 ${
              isDark ? 'border-[#086CE8]/25' : 'border-[#086CE8]/22'
            }`}
          />
          <div
            className={`animate-spin-slow absolute bottom-8 left-8 w-44 sm:w-60 h-44 sm:h-60 rounded-full border-2 border-dashed ${
              isDark ? 'border-[#0B8FF3]/25' : 'border-[#0B8FF3]/28'
            }`}
            style={{ animationDirection: 'reverse', animationDuration: '20s' }}
          />
          {ambientShapes.map((item, idx) => (
            <div
              key={idx}
              className={`absolute ${item.size} ${item.shape} ${item.anim} border-2 ${
                isDark
                  ? `border-[#0B8FF3]/28 ${item.fill ? 'bg-[#086CE8]/10' : ''}`
                  : `border-[#086CE8]/26 ${item.fill ? 'bg-[#086CE8]/[0.06]' : ''}`
              }`}
              style={{
                top: item.top,
                left: item.left,
                right: item.right,
                bottom: item.bottom,
                animationDelay: item.delay,
              }}
            />
          ))}
        </>
      )}

      {/* Mode WITH Icons: Dense, Higher-Contrast Drifting Marketing & Tech Icons */}
      {showIcons && (
        <>
          <div
            className={`animate-spin-slow hidden sm:block absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full border border-dashed ${
              isDark ? 'border-[#0B8FF3]/20' : 'border-[#086CE8]/20'
            }`}
          />
          {floatingPositions.map((pos, idx) => {
            const IconComponent = ICONS[(idx + seed) % ICONS.length];
            const isAltColor = idx % 3 === 1;
            return (
              <div
                key={idx}
                className={`absolute ${pos.anim} ${pos.desktopOnly ? 'hidden md:flex' : 'flex'} items-center justify-center ${
                  pos.badge
                    ? isDark
                      ? 'p-2.5 rounded-2xl bg-[#111C2E]/70 border border-[#0B8FF3]/30 shadow-sm'
                      : 'p-2.5 rounded-2xl bg-white/80 border border-[#086CE8]/25 shadow-[0_6px_18px_rgba(8,108,232,0.1)]'
                    : ''
                } ${
                  isDark
                    ? isAltColor
                      ? 'text-[#0B8FF3]/35'
                      : 'text-[#086CE8]/35'
                    : isAltColor
                      ? 'text-[#102B58]/26'
                      : 'text-[#086CE8]/30'
                }`}
                style={{
                  top: pos.top,
                  left: pos.left,
                  right: pos.right,
                  bottom: pos.bottom,
                  animationDelay: pos.delay,
                  animationDuration: pos.duration,
                }}
              >
                <IconComponent size={pos.size} strokeWidth={1.8} />
              </div>
            );
          })}
        </>
      )}
    </div>
  );
};
