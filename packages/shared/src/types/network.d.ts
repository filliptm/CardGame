import { GameState, GameAction } from './game.js';
import { PlayerId } from './player.js';
export interface NetworkMessage {
    type: string;
    payload: any;
    timestamp: number;
}
export interface GameUpdateMessage extends NetworkMessage {
    type: 'GAME_UPDATE';
    payload: {
        gameState: GameState;
        action?: GameAction;
    };
}
export interface PlayerJoinMessage extends NetworkMessage {
    type: 'PLAYER_JOIN';
    payload: {
        playerId: PlayerId;
        playerName: string;
    };
}
export interface PlayerLeaveMessage extends NetworkMessage {
    type: 'PLAYER_LEAVE';
    payload: {
        playerId: PlayerId;
        reason: string;
    };
}
export interface ActionMessage extends NetworkMessage {
    type: 'ACTION';
    payload: GameAction;
}
export interface ErrorMessage extends NetworkMessage {
    type: 'ERROR';
    payload: {
        code: ErrorCode;
        message: string;
        details?: any;
    };
}
export declare enum ErrorCode {
    INVALID_ACTION = "INVALID_ACTION",
    GAME_NOT_FOUND = "GAME_NOT_FOUND",
    PLAYER_NOT_FOUND = "PLAYER_NOT_FOUND",
    INSUFFICIENT_MANA = "INSUFFICIENT_MANA",
    INVALID_TARGET = "INVALID_TARGET",
    BOARD_FULL = "BOARD_FULL",
    HAND_FULL = "HAND_FULL",
    NOT_YOUR_TURN = "NOT_YOUR_TURN",
    CONNECTION_ERROR = "CONNECTION_ERROR",
    SERVER_ERROR = "SERVER_ERROR"
}
export type ClientMessage = ActionMessage;
export type ServerMessage = GameUpdateMessage | PlayerJoinMessage | PlayerLeaveMessage | ErrorMessage;
//# sourceMappingURL=network.d.ts.map