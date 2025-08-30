export type PlayerId = string;

export interface Player {
  id: PlayerId;
  name: string;
  health: number;
  maxHealth: number;
  mana: number;
  maxMana: number;
  
  // Card zones
  deck: string[]; // Card instance IDs
  hand: string[];
  board: string[];
  graveyard: string[];
  
  // Game state
  canPlay: boolean;
  hasAttacked: boolean;
  
  // Stats for this game
  cardsDrawn: number;
  cardsPlayed: number;
  damageDealt: number;
  damageTaken: number;
}

export interface PlayerAction {
  playerId: PlayerId;
  type: ActionType;
  timestamp: number;
  data: any;
}

export enum ActionType {
  PLAY_CARD = 'PLAY_CARD',
  ATTACK = 'ATTACK',
  END_TURN = 'END_TURN',
  MULLIGAN = 'MULLIGAN',
  CONCEDE = 'CONCEDE',
  EMOTE = 'EMOTE',
}