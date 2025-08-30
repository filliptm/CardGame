import { CardInstance } from '../types/card.js';
import { Player } from '../types/player.js';
import { GameState } from '../types/game.js';

export const isValidCardPlay = (card: CardInstance, player: Player, gameState: GameState): boolean => {
  // Check if player has enough mana
  if (card.cost > player.mana) {
    return false;
  }

  // Check if it's the player's turn
  const playerIndex = gameState.players.findIndex(p => p.id === player.id);
  if (playerIndex !== gameState.activePlayer) {
    return false;
  }

  // Check if card is in player's hand
  if (!player.hand.includes(card.id)) {
    return false;
  }

  // For minions, check if board has space
  if (card.attack !== undefined && card.health !== undefined) {
    if (player.board.length >= 7) { // MAX_BOARD_SIZE
      return false;
    }
  }

  return true;
};

export const isValidAttack = (attacker: CardInstance, target: CardInstance | Player, gameState: GameState): boolean => {
  // Check if attacker can attack
  if (!attacker.canAttack) {
    return false;
  }

  // Check if attacker has attack power
  if (!attacker.attack || attacker.attack <= 0) {
    return false;
  }

  // Check if target is valid
  if ('health' in target && target.health !== undefined && target.health <= 0) {
    return false;
  }

  // Check for taunt minions
  const attackerOwner = gameState.players.find(p => p.board.includes(attacker.id));
  const opponent = gameState.players.find(p => p.id !== attackerOwner?.id);
  
  if (opponent && 'maxHealth' in target) { // Targeting player
    // Check if opponent has taunt minions
    const tauntMinions = opponent.board
      .map(cardId => gameState.cards.get(cardId))
      .filter(card => card && card.keywords.has('TAUNT' as any));
    
    if (tauntMinions.length > 0) {
      return false; // Must attack taunt minion first
    }
  }

  return true;
};

export const isValidTarget = (card: CardInstance, target: CardInstance | Player | null): boolean => {
  // This is a simplified validation - in a full game, this would be more complex
  // based on card abilities and spell targeting requirements
  return true;
};