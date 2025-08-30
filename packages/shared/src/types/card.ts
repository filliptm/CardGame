export enum CardType {
  MINION = 'MINION',
  SPELL = 'SPELL',
}

export enum Rarity {
  COMMON = 'COMMON',
  RARE = 'RARE',
  EPIC = 'EPIC',
  LEGENDARY = 'LEGENDARY',
}

export enum KeywordAbility {
  TAUNT = 'TAUNT',
  CHARGE = 'CHARGE',
  DIVINE_SHIELD = 'DIVINE_SHIELD',
}

export enum TriggerType {
  PLAY = 'PLAY',
  DEATH = 'DEATH',
  ATTACK = 'ATTACK',
  DAMAGE_TAKEN = 'DAMAGE_TAKEN',
  TURN_START = 'TURN_START',
  TURN_END = 'TURN_END',
}

export interface CardArt {
  image: string;
  artist?: string;
}

export interface AbilityDefinition {
  id: string;
  type: TriggerType;
  effect: string;
  parameters?: Record<string, any>;
}

export interface CardDefinition {
  id: string;
  name: string;
  cost: number;
  type: CardType;
  rarity: Rarity;
  set: string;
  art: CardArt;
  text: string;
  flavourText?: string;

  // Minion specific
  attack?: number;
  health?: number;

  // Abilities
  keywords?: string[];  // Changed to string[] to match JSON
  abilities?: AbilityDefinition[];

  // Metadata
  tags?: string[];
  balanceVersion?: number;
}

export interface CardInstance {
  id: string;
  definitionId: string;
  ownerId: string;
  
  // Current state (may differ from definition due to buffs/debuffs)
  cost: number;
  attack?: number;
  health?: number;
  maxHealth?: number;
  
  // Status effects
  keywords: Set<KeywordAbility>;
  canAttack: boolean;
  
  // Position
  zone: Zone;
  position?: number;
  
  // Buffs/debuffs
  modifiers: CardModifier[];
}

export interface CardModifier {
  id: string;
  source: string;
  type: ModifierType;
  value: number;
  permanent: boolean;
  duration?: number;
}

export enum ModifierType {
  ATTACK = 'ATTACK',
  HEALTH = 'HEALTH',
  COST = 'COST',
}

export enum Zone {
  DECK = 'DECK',
  HAND = 'HAND',
  BOARD = 'BOARD',
  GRAVEYARD = 'GRAVEYARD',
}