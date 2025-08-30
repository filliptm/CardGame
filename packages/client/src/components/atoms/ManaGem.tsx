import React from 'react';

interface ManaGemProps {
  current: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function ManaGem({ current, size = 'md', className = '' }: ManaGemProps) {
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
  };

  return (
    <div 
      className={`
        mana-crystal 
        ${sizeClasses[size]} 
        ${current ? 'opacity-100' : 'opacity-40 grayscale'} 
        ${className}
      `}
    >
      <div className="w-2 h-2 bg-white rounded-full opacity-80" />
    </div>
  );
}