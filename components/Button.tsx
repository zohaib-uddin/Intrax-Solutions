import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'black';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center rounded-xl font-display font-bold whitespace-nowrap transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#086CE8] focus:ring-offset-2 focus:ring-offset-[#080D18] disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] tracking-wide cursor-pointer';

  const variants = {
    primary:
      'bg-[#086CE8] text-white border border-[#086CE8] hover:bg-[#0B8FF3] hover:border-[#0B8FF3] shadow-[0_6px_24px_rgba(8,108,232,0.32)] hover:shadow-[0_8px_28px_rgba(11,143,243,0.45)]',
    secondary:
      'bg-transparent text-white border border-[#086CE8] hover:bg-[#086CE8]/15 hover:border-[#0B8FF3] shadow-sm',
    outline:
      'bg-white text-[#10213B] border border-[#086CE8] hover:bg-[#086CE8] hover:text-white shadow-sm',
    black:
      'bg-[#111C2E] text-white border border-[#25344B] hover:bg-[#17243A] hover:border-[#086CE8] shadow-[0_6px_20px_rgba(8,13,24,0.35)] hover:shadow-[0_8px_24px_rgba(8,108,232,0.28)]',
  };

  const sizes = {
    sm: 'px-5 py-2.5 text-xs sm:text-sm',
    md: 'px-7 py-3 text-sm sm:text-base',
    lg: 'px-9 py-4 text-base sm:text-lg',
  };

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};