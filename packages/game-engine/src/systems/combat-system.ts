import { CardInstance, Player, GameState, Zone, KeywordAbility } from '@cardgame/shared';

export interface CombatResult {
  attackerDied: boolean;
  defenderDied: boolean;
  damageToAttacker: number;
  damageToDefender: number;
}

export interface CombatSystem {
  attack(attacker: CardInstance, target: CardInstance | Player, gameState: GameState): CombatResult;
  dealDamage(target: CardInstance | Player, amount: number, gameState: GameState): number;
  destroyMinion(minion: CardInstance, gameState: GameState): void;
  canAttackTarget(attacker: CardInstance, target: CardInstance | Player, gameState: GameState): boolean;
}

class DefaultCombatSystem implements CombatSystem {
  attack(attacker: CardInstance, target: CardInstance | Player, gameState: GameState): CombatResult {
    const attackPower = attacker.attack || 0;
    
    if ('health' in target && 'maxHealth' in target && target.maxHealth !== undefined) {
      // Attacking a minion
      return this.minionCombat(attacker, target as CardInstance, gameState);
    } else {
      // Attacking a player
      return this.attackPlayer(attacker, target as Player, gameState);
    }
  }

  private minionCombat(attacker: CardInstance, defender: CardInstance, gameState: GameState): CombatResult {
    const attackerPower = attacker.attack || 0;
    const defenderPower = defender.attack || 0;

    // Apply damage
    const damageToDefender = this.dealDamage(defender, attackerPower, gameState);
    const damageToAttacker = this.dealDamage(attacker, defenderPower, gameState);

    // Check if minions died
    const attackerDied = (attacker.health || 0) <= 0;
    const defenderDied = (defender.health || 0) <= 0;

    // Clean up dead minions
    if (attackerDied) {
      this.destroyMinion(attacker, gameState);
    }
    if (defenderDied) {
      this.destroyMinion(defender, gameState);
    }

    // Mark attacker as having attacked
    attacker.canAttack = false;

    return {
      attackerDied,
      defenderDied,
      damageToAttacker,
      damageToDefender,
    };
  }

  private attackPlayer(attacker: CardInstance, player: Player, gameState: GameState): CombatResult {
    const attackPower = attacker.attack || 0;
    
    // Deal damage to player
    const damageToDefender = this.dealDamage(player, attackPower, gameState);
    
    // Mark attacker as having attacked
    attacker.canAttack = false;

    return {
      attackerDied: false,
      defenderDied: player.health <= 0,
      damageToAttacker: 0,
      damageToDefender,
    };
  }

  dealDamage(target: CardInstance | Player, amount: number, gameState: GameState): number {
    if (amount <= 0) return 0;

    if ('keywords' in target && target.keywords) {
      // Targeting a minion
      const minion = target as CardInstance;
      
      // Check for Divine Shield
      if (minion.keywords.has(KeywordAbility.DIVINE_SHIELD)) {
        minion.keywords.delete(KeywordAbility.DIVINE_SHIELD);
        return 0; // Divine Shield blocks all damage
      }

      // Apply damage
      const actualDamage = Math.min(amount, minion.health || 0);
      minion.health = (minion.health || 0) - actualDamage;
      
      return actualDamage;
    } else {
      // Targeting a player
      const player = target as Player;
      const actualDamage = Math.min(amount, player.health);
      player.health -= actualDamage;
      player.damageTaken += actualDamage;
      
      return actualDamage;
    }
  }

  destroyMinion(minion: CardInstance, gameState: GameState): void {
    // Find the owner and remove from board
    const owner = gameState.players.find(p => p.board.includes(minion.id));
    if (owner) {
      const boardIndex = owner.board.indexOf(minion.id);
      if (boardIndex !== -1) {
        owner.board.splice(boardIndex, 1);
        owner.graveyard.push(minion.id);
        minion.zone = Zone.GRAVEYARD;
      }
    }
  }

  canAttackTarget(attacker: CardInstance, target: CardInstance | Player, gameState: GameState): boolean {
    console.log('⚔️ Combat system checking target:', {
      attacker: attacker.id,
      target: 'id' in target ? target.id : 'player-' + (target as Player).id,
      targetIsPlayer: 'maxHealth' in target && target.maxHealth !== undefined
    });

    // Find the attacker's owner
    const attackerOwner = gameState.players.find(p => p.board.includes(attacker.id));
    if (!attackerOwner) {
      console.error('❌ Attacker owner not found for:', attacker.id);
      return false;
    }

    // Find the opponent
    const opponent = gameState.players.find(p => p.id !== attackerOwner.id);
    if (!opponent) {
      console.error('❌ Opponent not found');
      return false;
    }

    console.log('⚔️ Attacker owner:', attackerOwner.id, 'Opponent:', opponent.id);

    // If targeting the opponent player, check for taunt minions
    if ('maxHealth' in target && target.maxHealth !== undefined) {
      // Targeting player
      const tauntMinions = opponent.board
        .map(cardId => gameState.cards.get(cardId))
        .filter(card => card && card.keywords.has(KeywordAbility.TAUNT));
      
      console.log('🎯 Targeting player, taunt minions:', tauntMinions.length);
      return tauntMinions.length === 0;
    } else {
      // Targeting a minion - always valid (taunt enforcement handled elsewhere)
      console.log('🎯 Targeting minion - should be valid');
      return true;
    }
  }
}

export const combatSystem: CombatSystem = new DefaultCombatSystem();