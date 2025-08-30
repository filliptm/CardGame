import { GameConfig } from '../types/game.js';
export declare const DEFAULT_GAME_CONFIG: GameConfig;
export declare const FATIGUE_DAMAGE_INCREMENT = 1;
export declare const COIN_CARD_ID = "spell_coin_001";
export declare const MINION_STAT_FORMULA: (cost: number) => number;
export declare const SPELL_DAMAGE_FORMULA: (cost: number) => number;
export declare const CARD_DRAW_COST = 2;
export declare const KEYWORD_COSTS: {
    TAUNT: number;
    CHARGE: number;
    DIVINE_SHIELD: number;
};
export declare const ZONES: {
    readonly DECK: "DECK";
    readonly HAND: "HAND";
    readonly BOARD: "BOARD";
    readonly GRAVEYARD: "GRAVEYARD";
};
//# sourceMappingURL=game.d.ts.map