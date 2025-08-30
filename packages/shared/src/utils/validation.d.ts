import { CardInstance } from '../types/card.js';
import { Player } from '../types/player.js';
import { GameState } from '../types/game.js';
export declare const isValidCardPlay: (card: CardInstance, player: Player, gameState: GameState) => boolean;
export declare const isValidAttack: (attacker: CardInstance, target: CardInstance | Player, gameState: GameState) => boolean;
export declare const isValidTarget: (card: CardInstance, target: CardInstance | Player | null) => boolean;
//# sourceMappingURL=validation.d.ts.map