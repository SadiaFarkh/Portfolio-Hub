import React from 'react';

export default function Card({
  children,
  className = '',
  onClick,
  hover = true,
  glow = 'none', // 'primary', 'success', 'crypto', or 'none'
  padding = 'md'
}) {
  const paddingStyles = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  const glowStyles = {
    none: '',
    primary: 'glow-primary',
    success: 'glow-success',
    crypto: 'glow-crypto'
  };

  return (
    <div
      onClick={onClick}
      className={`glass-card rounded-2xl ${paddingStyles[padding]} ${glowStyles[glow]} ${
        onClick && hover ? 'cursor-pointer hover:-translate-y-1 transform transition-all duration-300' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
