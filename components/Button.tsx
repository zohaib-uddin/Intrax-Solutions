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
    'inline-flex items-center justify-center rounded-xl font-display font-bold whitespace-nowrap transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#086CE8] focus:ring-offset-2 focus:ring-offset-white disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] tracking-wide cursor-pointer';

  const variants = {
    primary:
      'bg-[#086CE8] text-white border border-[#086CE8] hover:bg-[#0B8FF3] hover:border-[#0B8FF3] shadow-[0_8px_24px_rgba(8,108,232,0.28)] hover:shadow-[0_12px_28px_rgba(8,108,232,0.38)]',
    secondary:
      'bg-white text-[#0F172A] border border-slate-300 hover:border-[#086CE8] hover:text-[#086CE8] shadow-sm',
    outline:
      'bg-transparent text-[#086CE8] border border-[#086CE8] hover:bg-[#086CE8] hover:text-white shadow-sm',
    black:
      'bg-[#0F172A] text-white border border-[#0F172A] hover:bg-[#086CE8] hover:border-[#086CE8] shadow-[0_10px_24px_rgba(15,23,42,0.18)] hover:shadow-[0_12px_28px_rgba(8,108,232,0.28)]',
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