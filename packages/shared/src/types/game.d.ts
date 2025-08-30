import { PlayerId, Player, PlayerAction } from './player.js';
import { CardInstance } from './card.js';
export type GameId = string;
export declare enum GamePhase {
    MULLIGAN = "MULLIGAN",
    MAIN = "MAIN",
    COMBAT = "COMBAT",
    END = "END"
}
export declare enum GameResult {
    PLAYER_1_WIN = "PLAYER_1_WIN",
    PLAYER_2_WIN = "PLAYER_2_WIN",
    DRAW = "DRAW"
}
export interface GameState {
    id: GameId;
    players: [Player, Player];
    activePlayer: 0 | 1;
    turn: number;
    phase: GamePhase;
    cards: Map<string, CardInstance>;
    history: PlayerAction[];
    result?: GameResult;
    winner?: PlayerId;
    startedAt: Date;
    lastAction: Date;
}
export interface GameConfig {
    startingHealth: number;
    startingMana: number;
    maxMana: number;
    maxHandSize: number;
    maxBoardSize: number;
    deckSize: number;
    startingHandSize: {
        first: number;
        second: number;
    };
    turnTimeLimit?: number;
}
export interface GameAction {
    type: string;
    playerId: PlayerId;
    data: any;
    timestamp: number;
}
export interface AttackAction {
    attackerId: string;
    targetId: string;
}
export interface PlayCardAction {
    cardId: string;
    targetId?: string;
    position?: number;
}
export interface EffectContext {
    game: GameState;
    source: CardInstance;
    target?: CardInstance | Player;
    trigger: string;
    parameters?: Record<string, any>;
}
//# sourceMappingURL=game.d.ts.map