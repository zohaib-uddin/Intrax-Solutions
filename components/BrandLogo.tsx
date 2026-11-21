import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showWordmark = true,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg sm:text-xl',
    lg: 'text-2xl',
  };

  const primaryWordmarkColor = variant === 'dark' ? 'text-white' : 'text-[#10213B]';
  const accentWordmarkColor = variant === 'dark' ? 'text-[#0B8FF3]' : 'text-[#086CE8]';
  const hexStroke = variant === 'dark' ? '#086CE8' : '#102B58';
  const lowerChevronStroke = variant === 'dark' ? '#25344B' : '#102B58';

  return (
    <div className={`inline-flex items-center gap-3 shrink-0 select-none ${className}`}>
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
            <linearGradient id="intraxSymbolGrad" x1="18" y1="18" x2="102" y2="102" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#086CE8" />
              <stop offset="100%" stopColor="#0B8FF3" />
            </linearGradient>
          </defs>
          <path
            d="M60 10L103 35V85L60 110L17 85V35L60 10Z"
            stroke={hexStroke}
            strokeWidth="7.5"
            strokeLinejoin="round"
          />
          <path
            d="M36 45L60 31L84 45"
            stroke="#0B8FF3"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M36 75L60 89L84 75"
            stroke={lowerChevronStroke}
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="54" y="42" width="12" height="36" rx="4" fill="url(#intraxSymbolGrad)" />
          <circle cx="60" cy="23" r="5" fill="#0B8FF3" />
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
