import { GameConfig } from '../types/game.js';

export const DEFAULT_GAME_CONFIG: GameConfig = {
  startingHealth: 20,
  startingMana: 1,
  maxMana: 10,
  maxHandSize: 10,
  maxBoardSize: 7,
  deckSize: 30,
  startingHandSize: {
    first: 3,
    second: 4,
  },
  turnTimeLimit: 90, // 90 seconds per turn
};

export const FATIGUE_DAMAGE_INCREMENT = 1;
export const COIN_CARD_ID = 'spell_coin_001';

// Balance formulas
export const MINION_STAT_FORMULA = (cost: number): number => cost * 2 + 1;
export const SPELL_DAMAGE_FORMULA = (cost: number): number => Math.floor(cost * 1.5);
export const CARD_DRAW_COST = 2; // 2 mana per card drawn

// Keyword ability costs (stat reduction)
export const KEYWORD_COSTS = {
  TAUNT: 1,
  CHARGE: 1,
  DIVINE_SHIELD: 1,
};

export const ZONES = {
  DECK: 'DECK',
  HAND: 'HAND', 
  BOARD: 'BOARD',
  GRAVEYARD: 'GRAVEYARD',
} as const;