export declare enum CardType {
    MINION = "MINION",
    SPELL = "SPELL"
}
export declare enum Rarity {
    COMMON = "COMMON",
    RARE = "RARE",
    EPIC = "EPIC",
    LEGENDARY = "LEGENDARY"
}
export declare enum KeywordAbility {
    TAUNT = "TAUNT",
    CHARGE = "CHARGE",
    DIVINE_SHIELD = "DIVINE_SHIELD"
}
export declare enum TriggerType {
    PLAY = "PLAY",
    DEATH = "DEATH",
    ATTACK = "ATTACK",
    DAMAGE_TAKEN = "DAMAGE_TAKEN",
    TURN_START = "TURN_START",
    TURN_END = "TURN_END"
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
    attack?: number;
    health?: number;
    keywords?: KeywordAbility[];
    abilities?: AbilityDefinition[];
    tags?: string[];
    balanceVersion?: number;
}
export interface CardInstance {
    id: string;
    definitionId: string;
    ownerId: string;
    cost: number;
    attack?: number;
    health?: number;
    maxHealth?: number;
    keywords: Set<KeywordAbility>;
    canAttack: boolean;
    zone: Zone;
    position?: number;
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
export declare enum ModifierType {
    ATTACK = "ATTACK",
    HEALTH = "HEALTH",
    COST = "COST"
}
export declare enum Zone {
    DECK = "DECK",
    HAND = "HAND",
    BOARD = "BOARD",
    GRAVEYARD = "GRAVEYARD"
}
//# sourceMappingURL=card.d.ts.map