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
  Sparkles,
} from 'lucide-react';

interface AnimatedSectionBgProps {
  mode: 'icons' | 'ambient' | 'light-icons' | 'light-ambient';
  seed?: number;
}

const ICONS = [Zap, Target, TrendingUp, Globe, Layers, BarChart, Shield, Cpu, Award, ShoppingCart, Compass, Sparkles];

export const AnimatedSectionBg: React.FC<AnimatedSectionBgProps> = ({ mode, seed = 0 }) => {
  const isDark = mode === 'icons' || mode === 'ambient';
  const showIcons = mode === 'icons' || mode === 'light-icons';

  const floatingPositions = [
    { top: '10%', left: '6%', size: 32, delay: '0s', duration: '11s' },
    { top: '22%', right: '8%', size: 40, delay: '1.5s', duration: '13s' },
    { top: '55%', left: '4%', size: 28, delay: '2.2s', duration: '10s' },
    { bottom: '18%', right: '10%', size: 36, delay: '0.8s', duration: '12s' },
    { top: '42%', right: '18%', size: 26, delay: '3s', duration: '14s' },
    { bottom: '12%', left: '20%', size: 30, delay: '1.8s', duration: '11.5s' },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0" aria-hidden="true">
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: isDark
            ? 'linear-gradient(to right, rgba(8, 108, 232, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(8, 108, 232, 0.06) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(16, 43, 88, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 43, 88, 0.04) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Continuous Ambient Glowing Orbs */}
      <div
        className={`animate-pulse-glow absolute -top-28 -right-24 w-[440px] h-[440px] rounded-full blur-[120px] ${
          isDark ? 'bg-[#086CE8]/15' : 'bg-[#086CE8]/8'
        }`}
      />
      <div
        className={`animate-pulse-glow absolute -bottom-28 -left-24 w-[380px] h-[380px] rounded-full blur-[110px] ${
          isDark ? 'bg-[#0B8FF3]/12' : 'bg-[#102B58]/6'
        }`}
        style={{ animationDelay: '2.5s' }}
      />

      {/* Ambient-only geometric orbital rings (when mode has no icons) */}
      {!showIcons && (
        <>
          <div
            className={`animate-spin-slow absolute top-12 right-12 w-72 h-72 rounded-full border ${
              isDark ? 'border-[#086CE8]/15' : 'border-[#086CE8]/10'
            }`}
          />
          <div
            className={`animate-spin-slow absolute bottom-12 left-12 w-56 h-56 rounded-full border border-dashed ${
              isDark ? 'border-[#0B8FF3]/15' : 'border-[#102B58]/10'
            }`}
            style={{ animationDirection: 'reverse', animationDuration: '24s' }}
          />
        </>
      )}

      {/* Continuous Floating Theme Icons (when mode includes icons) */}
      {showIcons &&
        floatingPositions.map((pos, idx) => {
          const IconComponent = ICONS[(idx + seed) % ICONS.length];
          return (
            <div
              key={idx}
              className={`animate-float-slow absolute ${
                isDark ? 'text-[#0B8FF3]/[0.12]' : 'text-[#086CE8]/[0.09]'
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
              <IconComponent size={pos.size} strokeWidth={1.5} />
            </div>
          );
        })}
    </div>
  );
};
