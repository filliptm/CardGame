export type PlayerId = string;
export interface Player {
    id: PlayerId;
    name: string;
    health: number;
    maxHealth: number;
    mana: number;
    maxMana: number;
    deck: string[];
    hand: string[];
    board: string[];
    graveyard: string[];
    canPlay: boolean;
    hasAttacked: boolean;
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
export declare enum ActionType {
    PLAY_CARD = "PLAY_CARD",
    ATTACK = "ATTACK",
    END_TURN = "END_TURN",
    MULLIGAN = "MULLIGAN",
    CONCEDE = "CONCEDE",
    EMOTE = "EMOTE"
}
//# sourceMappingURL=player.d.ts.map