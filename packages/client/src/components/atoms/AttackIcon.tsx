import React from 'react';

interface AttackIconProps {
  value: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function AttackIcon({ value, size = 'md', className = '' }: AttackIconProps) {
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  return (
    <div className={`attack-sword ${sizeClasses[size]} ${className}`}>
      {value}
    </div>
  );
}