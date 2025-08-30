import React from 'react';
import { motion } from 'framer-motion';
import { CardInstance, CardDefinition, CardType, KeywordAbility } from '@cardgame/shared';
import { cardRegistry } from '@cardgame/game-engine';
import AttackIcon from '../atoms/AttackIcon';
import HealthIcon from '../atoms/HealthIcon';
import ManaGem from '../atoms/ManaGem';

interface CardProps {
  card: CardInstance;
  onClick?: () => void;
  onRightClick?: () => void;
  disabled?: boolean;
  playable?: boolean;
  className?: string;
}

export default function Card({ 
  card, 
  onClick, 
  onRightClick, 
  disabled = false, 
  playable = false,
  className = '' 
}: CardProps) {
  const definition = cardRegistry.get(card.definitionId);
  
  if (!definition) {
    return (
      <div className="w-32 h-44 bg-red-500 rounded-lg flex items-center justify-center text-white">
        Unknown Card
      </div>
    );
  }

  const isMinion = definition.type === CardType.MINION;
  const isSpell = definition.type === CardType.SPELL;

  return (
    <motion.div
      className={`
        relative w-32 h-44 rounded-lg overflow-hidden cursor-pointer
        border-2 border-gray-600 bg-gradient-to-b from-gray-800 to-gray-900
        ${playable ? 'border-green-400 shadow-lg shadow-green-400/50' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
      onClick={disabled ? undefined : onClick}
      onContextMenu={(e) => {
        e.preventDefault();
        if (!disabled && onRightClick) {
          onRightClick();
        }
      }}
      whileHover={disabled ? {} : { scale: 1.05, y: -8 }}
      whileTap={disabled ? {} : { scale: 0.95 }}
    >
      {/* Mana Cost */}
      <div className="absolute top-2 left-2 z-10">
        <ManaGem current={true} size="sm" />
        <div className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold">
          {card.cost}
        </div>
      </div>

      {/* Card Art */}
      <div className="w-full h-24 bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center">
        <div className="text-white font-bold text-lg opacity-50">
          {definition.name.charAt(0)}
        </div>
      </div>

      {/* Card Name */}
      <div className="px-2 py-1 bg-gray-700">
        <h3 className="text-white text-xs font-semibold truncate">
          {definition.name}
        </h3>
      </div>

      {/* Card Text */}
      <div className="px-2 py-1 flex-1">
        <p className="text-gray-300 text-xs leading-tight">
          {definition.text || definition.flavourText}
        </p>
        
        {/* Keywords */}
        {definition.keywords && definition.keywords.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {definition.keywords.map((keyword) => (
              <span 
                key={keyword} 
                className="text-xs bg-blue-600 text-white px-1 rounded"
              >
                {keyword.replace('_', ' ')}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      {isMinion && (
        <>
          {/* Attack */}
          <div className="absolute bottom-2 left-2">
            <AttackIcon value={card.attack || 0} size="sm" />
          </div>
          
          {/* Health */}
          <div className="absolute bottom-2 right-2">
            <HealthIcon value={card.health || 0} size="sm" />
          </div>
        </>
      )}

      {/* Visual Effects */}
      {card.keywords.has(KeywordAbility.DIVINE_SHIELD) && (
        <div className="absolute inset-0 border-2 border-yellow-400 rounded-lg pointer-events-none" />
      )}
      
      {card.keywords.has(KeywordAbility.TAUNT) && (
        <div className="absolute inset-0 border-2 border-orange-400 rounded-lg pointer-events-none" />
      )}
      
      {!card.canAttack && isMinion && card.zone === 'BOARD' && (
        <div className="absolute inset-0 bg-gray-500 bg-opacity-50 rounded-lg pointer-events-none">
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white font-bold text-xs">SLEEP</span>
          </div>
        </div>
      )}
    </motion.div>
  );
}