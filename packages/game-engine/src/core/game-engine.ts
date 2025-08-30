import {
  GameState,
  GamePhase,
  Player,
  CardInstance,
  PlayCardAction,
  AttackAction,
  ActionType,
  GameResult,
  Zone,
  KeywordAbility,
  deepClone,
  DEFAULT_GAME_CONFIG,
  generateGameId,
} from '@cardgame/shared';

import { manaSystem } from '../systems/mana-system.js';
import { drawSystem } from '../systems/draw-system.js';
import { combatSystem } from '../systems/combat-system.js';
import { cardRegistry } from './card-registry.js';

export interface GameAction {
  type: ActionType;
  playerId: string;
  data: any;
}

export interface GameEngine {
  createGame(player1Id: string, player2Id: string, deckIds: [string[], string[]]): GameState;
  processAction(gameState: GameState, action: GameAction): GameState;
  isValidAction(gameState: GameState, action: GameAction): boolean;
  isGameOver(gameState: GameState): boolean;
  getWinner(gameState: GameState): string | null;
}

class DefaultGameEngine implements GameEngine {
  createGame(player1Id: string, player2Id: string, deckIds: [string[], string[]]): GameState {
    const config = DEFAULT_GAME_CONFIG;
    
    // Create players
    const player1: Player = {
      id: player1Id,
      name: `Player ${player1Id}`,
      health: config.startingHealth,
      maxHealth: config.startingHealth,
      mana: config.startingMana,
      maxMana: config.startingMana,
      deck: [],
      hand: [],
      board: [],
      graveyard: [],
      canPlay: true,
      hasAttacked: false,
      cardsDrawn: 0,
      cardsPlayed: 0,
      damageDealt: 0,
      damageTaken: 0,
    };

    const player2: Player = {
      ...player1,
      id: player2Id,
      name: `Player ${player2Id}`,
    };

    // Create game state
    const gameState: GameState = {
      id: generateGameId(),
      players: [player1, player2],
      activePlayer: 0,
      turn: 1,
      phase: GamePhase.MULLIGAN,
      cards: new Map(),
      history: [],
      startedAt: new Date(),
      lastAction: new Date(),
    };

    // Create card instances for decks
    deckIds[0].forEach(definitionId => {
      const instance = cardRegistry.createInstance(definitionId, player1Id);
      if (instance) {
        gameState.cards.set(instance.id, instance);
        player1.deck.push(instance.id);
      }
    });

    deckIds[1].forEach(definitionId => {
      const instance = cardRegistry.createInstance(definitionId, player2Id);
      if (instance) {
        gameState.cards.set(instance.id, instance);
        player2.deck.push(instance.id);
      }
    });

    // Shuffle decks
    drawSystem.shuffleDeck(player1, gameState);
    drawSystem.shuffleDeck(player2, gameState);

    // Draw starting hands
    drawSystem.drawCards(player1, gameState, config.startingHandSize.first);
    drawSystem.drawCards(player2, gameState, config.startingHandSize.second);

    // Player 2 gets "The Coin" (simplified - just extra mana this turn)
    // In a full implementation, this would be a special card

    // Skip mulligan phase for demo - go straight to main game
    gameState.phase = GamePhase.MAIN;

    return gameState;
  }

  processAction(gameState: GameState, action: GameAction): GameState {
    // Validate game state first
    if (!this.validateGameState(gameState)) {
      console.error('Invalid game state');
      return gameState;
    }

    if (!this.isValidAction(gameState, action)) {
      console.warn('Invalid action attempted:', action);
      return gameState; // Invalid action, return unchanged state
    }

    const newState = deepClone(gameState);
    const player = newState.players.find(p => p.id === action.playerId);
    if (!player) {
      console.error('Player not found:', action.playerId);
      return gameState;
    }

    switch (action.type) {
      case ActionType.PLAY_CARD:
        console.log('✅ Processing PLAY_CARD action');
        return this.processPlayCard(newState, player, action.data as PlayCardAction);
      
      case ActionType.ATTACK:
        console.log('✅ Processing ATTACK action');
        const attackResult = this.processAttack(newState, player, action.data as AttackAction);
        console.log('⚔️ Attack processed, activePlayer now:', attackResult.activePlayer);
        return attackResult;
      
      case ActionType.END_TURN:
        console.log('✅ Processing END_TURN action');
        const endTurnResult = this.processEndTurn(newState);
        console.log('🔄 End turn processed, activePlayer now:', endTurnResult.activePlayer);
        return endTurnResult;
      
      case ActionType.MULLIGAN:
        return this.processMulligan(newState, player, action.data.cardIds);
      
      default:
        return gameState;
    }
  }

  private processPlayCard(gameState: GameState, player: Player, data: PlayCardAction): GameState {
    const card = gameState.cards.get(data.cardId);
    if (!card) {
      console.error('Card not found:', data.cardId);
      return gameState;
    }

    // Validate card is in hand
    if (!player.hand.includes(data.cardId)) {
      console.error('Card not in hand:', data.cardId);
      return gameState;
    }

    // Spend mana
    if (!manaSystem.spendMana(player, card.cost)) {
      console.error('Not enough mana:', card.cost, 'available:', player.mana);
      return gameState;
    }

    // Remove from hand
    const handIndex = player.hand.indexOf(data.cardId);
    if (handIndex === -1) {
      console.error('Card not found in hand during removal:', data.cardId);
      return gameState;
    }
    player.hand.splice(handIndex, 1);

    // Process based on card type
    if (card.attack !== undefined && card.health !== undefined) {
      // Minion card
      player.board.push(data.cardId);
      card.zone = Zone.BOARD;
      
      // Set can attack based on charge
      card.canAttack = card.keywords.has(KeywordAbility.CHARGE);
      
      // Apply position if specified
      if (data.position !== undefined && data.position < player.board.length - 1) {
        const cardId = player.board.pop()!;
        player.board.splice(data.position, 0, cardId);
      }
    } else {
      // Spell card - goes directly to graveyard after effects
      player.graveyard.push(data.cardId);
      card.zone = Zone.GRAVEYARD;
      
      // Process spell effects (simplified)
      this.processSpellEffects(gameState, card, data.targetId);
    }

    player.cardsPlayed++;
    
    // Add to history
    gameState.history.push({
      playerId: player.id,
      type: ActionType.PLAY_CARD,
      timestamp: Date.now(),
      data: data,
    });

    return gameState;
  }

  private processAttack(gameState: GameState, player: Player, data: AttackAction): GameState {
    const attacker = gameState.cards.get(data.attackerId);
    if (!attacker) return gameState;

    let target: CardInstance | Player;
    
    // Determine target (card or player)
    const targetCard = gameState.cards.get(data.targetId);
    if (targetCard) {
      target = targetCard;
    } else {
      const targetPlayer = gameState.players.find(p => p.id === data.targetId);
      if (!targetPlayer) return gameState;
      target = targetPlayer;
    }

    // Execute combat
    const result = combatSystem.attack(attacker, target, gameState);
    
    // Update damage dealt stats
    player.damageDealt += result.damageToDefender;

    // Add to history
    gameState.history.push({
      playerId: player.id,
      type: ActionType.ATTACK,
      timestamp: Date.now(),
      data: data,
    });

    return gameState;
  }

  private processEndTurn(gameState: GameState): GameState {
    const currentPlayer = gameState.players[gameState.activePlayer];
    
    // Reset minion attack status
    currentPlayer.board.forEach(cardId => {
      const card = gameState.cards.get(cardId);
      if (card && !card.keywords.has(KeywordAbility.CHARGE)) {
        card.canAttack = true;
      }
    });

    // Switch to next player
    gameState.activePlayer = gameState.activePlayer === 0 ? 1 : 0;
    
    // If back to player 1, increment turn
    if (gameState.activePlayer === 0) {
      gameState.turn++;
    }

    const nextPlayer = gameState.players[gameState.activePlayer];
    
    // Start of turn: gain mana and draw card
    manaSystem.gainMana(nextPlayer, gameState);
    drawSystem.drawCard(nextPlayer, gameState);

    // Enable minion attacks
    nextPlayer.board.forEach(cardId => {
      const card = gameState.cards.get(cardId);
      if (card) {
        card.canAttack = true;
      }
    });

    gameState.lastAction = new Date();

    return gameState;
  }

  private processMulligan(gameState: GameState, player: Player, cardIds: string[]): GameState {
    drawSystem.mulligan(player, gameState, cardIds);
    
    // Check if both players have completed mulligan
    // (This is simplified - would need more state tracking in a full implementation)
    gameState.phase = GamePhase.MAIN;
    
    return gameState;
  }

  private processSpellEffects(gameState: GameState, spell: CardInstance, targetId?: string): void {
    // This is a simplified spell effect processor
    // In a full implementation, this would use the plugin system
    
    const definition = cardRegistry.get(spell.definitionId);
    if (!definition) return;

    // Simple spell effects based on card name (temporary implementation)
    switch (definition.name.toLowerCase()) {
      case 'bolt':
      case 'fireball':
      case 'strike':
        if (targetId) {
          const target = gameState.cards.get(targetId) || 
                        gameState.players.find(p => p.id === targetId);
          if (target) {
            const damage = definition.cost === 1 ? 2 : definition.cost === 2 ? 3 : 4;
            combatSystem.dealDamage(target, damage, gameState);
          }
        }
        break;
      
      case 'draw power':
        const caster = gameState.players.find(p => p.id === spell.ownerId);
        if (caster) {
          drawSystem.drawCards(caster, gameState, 2);
        }
        break;
      
      case 'clear':
        // Destroy all minions with 2 or less attack
        gameState.players.forEach(player => {
          const toDestroy = player.board.filter(cardId => {
            const card = gameState.cards.get(cardId);
            return card && (card.attack || 0) <= 2;
          });
          
          toDestroy.forEach(cardId => {
            const card = gameState.cards.get(cardId);
            if (card) {
              combatSystem.destroyMinion(card, gameState);
            }
          });
        });
        break;
    }
  }

  isValidAction(gameState: GameState, action: GameAction): boolean {
    const player = gameState.players.find(p => p.id === action.playerId);
    if (!player) {
      console.error('❌ Player not found:', action.playerId, 'Available players:', gameState.players.map(p => p.id));
      return false;
    }

    // Check if it's player's turn (except for mulligan)
    if (gameState.phase !== GamePhase.MULLIGAN) {
      const playerIndex = gameState.players.findIndex(p => p.id === action.playerId);
      if (playerIndex !== gameState.activePlayer) {
        console.error('❌ Wrong turn:', action.playerId, '(index:', playerIndex, ') - active player index:', gameState.activePlayer, '(id:', gameState.players[gameState.activePlayer]?.id, ')');
        return false;
      }
    }

    switch (action.type) {
      case ActionType.PLAY_CARD:
        return this.isValidPlayCard(gameState, player, action.data as PlayCardAction);
      
      case ActionType.ATTACK:
        return this.isValidAttack(gameState, player, action.data as AttackAction);
      
      case ActionType.END_TURN:
        return gameState.phase === GamePhase.MAIN;
      
      case ActionType.MULLIGAN:
        return gameState.phase === GamePhase.MULLIGAN;
      
      default:
        return false;
    }
  }

  private isValidPlayCard(gameState: GameState, player: Player, data: PlayCardAction): boolean {
    const card = gameState.cards.get(data.cardId);
    if (!card) return false;

    // Check if card is in hand
    if (!player.hand.includes(data.cardId)) return false;

    // Check mana cost
    if (!manaSystem.canAfford(player, card.cost)) return false;

    // Check board space for minions
    if (card.attack !== undefined && card.health !== undefined) {
      if (player.board.length >= DEFAULT_GAME_CONFIG.maxBoardSize) return false;
    }

    return true;
  }

  private isValidAttack(gameState: GameState, player: Player, data: AttackAction): boolean {
    console.log('🗡️ Validating attack:', data, 'Player:', player.id);
    
    const attacker = gameState.cards.get(data.attackerId);
    if (!attacker) {
      console.error('❌ Attacker not found:', data.attackerId);
      return false;
    }

    // Check if attacker belongs to player and is on board
    if (!player.board.includes(data.attackerId)) {
      console.error('❌ Attacker not on player board:', data.attackerId, 'Player board:', player.board);
      return false;
    }

    // Check if attacker can attack
    if (!attacker.canAttack) {
      console.error('❌ Attacker cannot attack (canAttack=false):', data.attackerId);
      return false;
    }

    // Check target validity
    const targetCard = gameState.cards.get(data.targetId);
    const targetPlayer = gameState.players.find(p => p.id === data.targetId);
    
    if (targetCard) {
      const canAttack = combatSystem.canAttackTarget(attacker, targetCard, gameState);
      console.log('🎯 Can attack target card:', data.targetId, '→', canAttack);
      return canAttack;
    } else if (targetPlayer) {
      const canAttack = combatSystem.canAttackTarget(attacker, targetPlayer, gameState);
      console.log('🎯 Can attack target player:', data.targetId, '→', canAttack);
      return canAttack;
    }

    return false;
  }

  isGameOver(gameState: GameState): boolean {
    return gameState.players.some(player => player.health <= 0) || gameState.turn > 50;
  }

  getWinner(gameState: GameState): string | null {
    const alivePlayers = gameState.players.filter(player => player.health > 0);
    
    if (alivePlayers.length === 1) {
      return alivePlayers[0].id;
    }
    
    if (alivePlayers.length === 0) {
      return null; // Draw
    }
    
    // Game not over
    return null;
  }

  private validateGameState(gameState: GameState): boolean {
    if (!gameState) return false;
    if (!gameState.players || gameState.players.length !== 2) return false;
    if (gameState.activePlayer !== 0 && gameState.activePlayer !== 1) return false;
    if (!gameState.cards) return false;
    if (gameState.turn < 1) return false;
    
    // Validate players
    for (const player of gameState.players) {
      if (!player || !player.id) return false;
      if (typeof player.health !== 'number' || player.health < 0) return false;
      if (typeof player.mana !== 'number' || player.mana < 0) return false;
      if (!Array.isArray(player.hand) || !Array.isArray(player.board)) return false;
    }
    
    return true;
  }
}

export const gameEngine: GameEngine = new DefaultGameEngine();