import React from 'react';
import { GameState, Zone, KeywordAbility } from '@cardgame/shared';
import { useGameState } from '../../store/GameStateContext';
import Card from '../molecules/Card';
import PlayerInfo from '../molecules/PlayerInfo';
import Button from '../atoms/Button';

interface GameBoardProps {
  gameState: GameState;
}

export default function GameBoard({ gameState }: GameBoardProps) {
  const { isMyTurn, playCard, attack, endTurn, concede } = useGameState();
  
  // In demo mode, the "current player" is always the active player
  const currentPlayer = gameState.players[gameState.activePlayer];
  const opponent = gameState.players[gameState.activePlayer === 0 ? 1 : 0];

  if (!currentPlayer || !opponent) {
    return <div>Error: Player not found</div>;
  }

  const handleCardPlay = (cardId: string) => {
    if (isMyTurn) {
      playCard(cardId);
    }
  };

  const handleAttack = (attackerId: string, targetId: string) => {
    if (isMyTurn) {
      attack(attackerId, targetId);
    }
  };

  const canPlayCard = (cardId: string) => {
    if (!isMyTurn) return false;
    const card = gameState.cards.get(cardId);
    return card && card.cost <= currentPlayer.mana;
  };

  return (
    <div className="game-board w-full min-h-screen flex flex-col">
      {/* Opponent Area */}
      <div className="flex-1 p-4">
        <PlayerInfo player={opponent} className="mb-4" />
        
        {/* Opponent's Board */}
        <div className="mb-4">
          <h4 className="text-white text-sm mb-2">Opponent's Board</h4>
          <div className="flex gap-2 justify-center min-h-[180px] items-center bg-gray-800/30 rounded-lg p-4">
            {opponent.board.length === 0 ? (
              <div className="text-gray-500 text-center">No minions</div>
            ) : (
              opponent.board.map((cardId, index) => {
                const card = gameState.cards.get(cardId);
                if (!card) return null;
                
                const isTaunt = card.keywords.has(KeywordAbility.TAUNT);
                
                return (
                  <div key={`opponent-${cardId}-${index}`} className="relative">
                    {isTaunt && (
                      <div className="absolute -top-1 -right-1 bg-yellow-500 text-black text-xs px-1 rounded font-bold z-10">
                        🛡️ TAUNT
                      </div>
                    )}
                    <Card
                      card={card}
                      onClick={() => {
                        // Opponent minions - could be implemented for targeting later
                        console.log('Clicked opponent minion:', card.id, 'hasTaunt:', isTaunt);
                      }}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Opponent's Hand (face down) */}
        <div className="flex gap-1 justify-center">
          {Array.from({ length: opponent.hand.length }, (_, i) => (
            <div 
              key={i}
              className="w-20 h-28 bg-blue-900 rounded-lg border border-blue-600"
            />
          ))}
        </div>
      </div>

      {/* Game Controls */}
      <div className="flex justify-center gap-4 py-4">
        <Button 
          onClick={endTurn}
          disabled={!isMyTurn}
          variant="primary"
        >
          End Turn
        </Button>
        <Button 
          onClick={concede}
          variant="danger"
          size="sm"
        >
          Concede
        </Button>
      </div>

      {/* Current Player Area */}
      <div className="flex-1 p-4">
        {/* Current Player's Board */}
        <div className="mb-4">
          <h4 className="text-white text-sm mb-2">Your Board</h4>
          <div className="flex gap-2 justify-center min-h-[180px] items-center bg-blue-900/30 rounded-lg p-4">
            {currentPlayer.board.length === 0 ? (
              <div className="text-gray-500 text-center">No minions</div>
            ) : (
              currentPlayer.board.map((cardId, index) => {
                const card = gameState.cards.get(cardId);
                if (!card) return null;
                
                return (
                  <Card
                    key={`player-${cardId}-${index}`}
                    card={card}
                    onClick={() => {
                      // Handle minion attacks
                      if (card.canAttack) {
                        const opponentTaunts = opponent.board
                          .map(id => gameState.cards.get(id))
                          .filter(c => c && c.keywords.has(KeywordAbility.TAUNT));
                        
                        if (opponentTaunts.length === 0) {
                          // No taunts - attack opponent directly
                          handleAttack(cardId, opponent.id);
                        } else {
                          // Taunts exist - must attack a taunt minion
                          // For now, attack the first taunt automatically
                          const firstTaunt = opponentTaunts[0];
                          if (firstTaunt) {
                            handleAttack(cardId, firstTaunt.id);
                          }
                        }
                      }
                    }}
                    disabled={!card.canAttack}
                  />
                );
              })
            )}
          </div>
        </div>

        <PlayerInfo player={currentPlayer} isCurrentPlayer={isMyTurn} className="mb-4" />

        {/* Current Player's Hand */}
        <div className="flex gap-2 justify-center overflow-x-auto pb-4">
          {currentPlayer.hand.map((cardId, index) => {
            const card = gameState.cards.get(cardId);
            if (!card) return null;
            
            return (
              <Card
                key={`hand-${cardId}-${index}`}
                card={card}
                onClick={() => handleCardPlay(cardId)}
                playable={canPlayCard(cardId)}
                disabled={!canPlayCard(cardId)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}