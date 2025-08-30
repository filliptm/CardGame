import { Player, GameState, DEFAULT_GAME_CONFIG } from '@cardgame/shared';

export interface ManaSystem {
  gainMana(player: Player, gameState: GameState): void;
  spendMana(player: Player, amount: number): boolean;
  refreshMana(player: Player): void;
  canAfford(player: Player, cost: number): boolean;
}

class DefaultManaSystem implements ManaSystem {
  gainMana(player: Player, gameState: GameState): void {
    const config = DEFAULT_GAME_CONFIG;
    
    // Increase max mana by 1 each turn, up to the limit
    if (player.maxMana < config.maxMana) {
      player.maxMana++;
    }
    
    // Refill current mana to max
    player.mana = player.maxMana;
  }

  spendMana(player: Player, amount: number): boolean {
    if (player.mana < amount) {
      return false;
    }
    
    player.mana -= amount;
    return true;
  }

  refreshMana(player: Player): void {
    player.mana = player.maxMana;
  }

  canAfford(player: Player, cost: number): boolean {
    return player.mana >= cost;
  }
}

export const manaSystem: ManaSystem = new DefaultManaSystem();