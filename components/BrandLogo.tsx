import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  size = 'md',
  showWordmark = true,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-7 h-7 sm:w-8 sm:h-8',
    md: 'w-8 h-8 sm:w-10 sm:h-10',
    lg: 'w-10 h-10 sm:w-11 sm:h-11',
  };

  const textSizes = {
    sm: 'text-sm sm:text-base',
    md: 'text-base sm:text-xl',
    lg: 'text-xl sm:text-2xl',
  };

  const primaryWordmarkColor = variant === 'dark' ? 'text-white' : 'text-[#081B38]';
  const accentWordmarkColor = variant === 'dark' ? 'text-[#0B8FF3]' : 'text-[#086CE8]';
  const pillarFill = variant === 'dark' ? '#FFFFFF' : '#081B38';

  const uid = React.useId().replace(/:/g, '');

  return (
    <div className={`inline-flex items-center gap-2 sm:gap-2.5 shrink-0 select-none ${className}`}>
      <div className={`${iconSizes[size]} shrink-0 flex items-center justify-center`}>
        <svg
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`cap-${uid}`} x1="36" y1="44" x2="78" y2="12" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#086CE8" />
              <stop offset="100%" stopColor="#0B8FF3" />
            </linearGradient>
            <linearGradient id={`ribTop-${uid}`} x1="72" y1="39" x2="112" y2="74" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0B8FF3" />
              <stop offset="100%" stopColor="#005CE6" />
            </linearGradient>
            <linearGradient id={`ribBot-${uid}`} x1="15" y1="112" x2="110" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0B8FF3" />
              <stop offset="65%" stopColor="#086CE8" />
              <stop offset="100%" stopColor="#0447B8" />
            </linearGradient>
          </defs>

          {/* Top slanted electric-blue I-cap */}
          <path d="M42 24L79 11L72 33L35 46L42 24Z" fill={`url(#cap-${uid})`} />

          {/* Main deep-navy slanted pillar */}
          <path d="M33 52L70 39L52 93L20 105L33 52Z" fill={pillarFill} />

          {/* Lower folded electric-blue ribbon tail */}
          <path
            d="M15 113L96 71C103 67 109 64 111 71C113 78 106 85 96 89L15 113Z"
            fill={`url(#ribBot-${uid})`}
          />

          {/* Upper sweeping electric-blue ribbon arm */}
          <path
            d="M74 39L105 58C115 64 116 74 107 83C104 86 99 88 94 88C101 82 103 75 94 69L69 54L74 39Z"
            fill={`url(#ribTop-${uid})`}
          />
        </svg>
      </div>

      {showWordmark && (
        <span
          className={`font-display font-extrabold tracking-tight leading-none whitespace-nowrap ${textSizes[size]} ${primaryWordmarkColor}`}
        >
          INTRAX <span className={accentWordmarkColor}>SOLUTIONS</span>
        </span>
      )}
    </div>
  );
};
