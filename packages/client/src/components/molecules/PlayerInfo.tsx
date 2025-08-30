import React from 'react';
import { Player } from '@cardgame/shared';
import { DEFAULT_GAME_CONFIG } from '@cardgame/shared';
import HealthIcon from '../atoms/HealthIcon';
import ManaGem from '../atoms/ManaGem';

interface PlayerInfoProps {
  player: Player;
  isCurrentPlayer?: boolean;
  className?: string;
}

export default function PlayerInfo({ 
  player, 
  isCurrentPlayer = false, 
  className = '' 
}: PlayerInfoProps) {
  return (
    <div className={`
      flex items-center gap-4 p-4 rounded-lg
      ${isCurrentPlayer ? 'bg-blue-900/50 border border-blue-500' : 'bg-gray-800/50'}
      ${className}
    `}>
      {/* Player Name */}
      <div className="flex-1">
        <h3 className="text-white font-semibold">{player.name}</h3>
        {isCurrentPlayer && (
          <span className="text-blue-400 text-sm">Your Turn</span>
        )}
      </div>

      {/* Health */}
      <div className="flex items-center gap-2">
        <HealthIcon value={player.health} size="lg" />
      </div>

      {/* Mana */}
      <div className="flex items-center gap-1">
        {Array.from({ length: DEFAULT_GAME_CONFIG.maxMana }, (_, i) => (
          <ManaGem 
            key={i}
            current={i < player.mana}
            size="sm"
          />
        ))}
        <span className="text-white text-sm ml-2">
          {player.mana}/{player.maxMana}
        </span>
      </div>

      {/* Deck Count */}
      <div className="text-white text-sm">
        <div className="bg-gray-700 px-2 py-1 rounded">
          Deck: {player.deck.length}
        </div>
      </div>
    </div>
  );
}