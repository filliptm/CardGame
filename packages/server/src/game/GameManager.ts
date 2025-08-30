import { GameState, ActionType, PlayerId } from '@cardgame/shared';
import { gameEngine, cardLoader, deckBuilder } from '@cardgame/game-engine';
import { GameSession } from './GameSession.js';
import { logger } from '../utils/logger.js';

export interface GameStats {
  totalGames: number;
  activeGames: number;
  completedGames: number;
  totalPlayers: number;
}

export class GameManager {
  private games = new Map<string, GameSession>();
  private playerGames = new Map<PlayerId, Set<string>>();

  constructor() {
    // Initialize card loader
    cardLoader.loadCards();
    
    // Cleanup completed games every 5 minutes
    setInterval(() => {
      this.cleanupCompletedGames();
    }, 5 * 60 * 1000);
  }

  createGame(player1Id: PlayerId, player2Id: PlayerId, deckIds: [string[], string[]]): GameState {
    try {
      const gameState = gameEngine.createGame(player1Id, player2Id, deckIds);
      const session = new GameSession(gameState);
      
      this.games.set(gameState.id, session);
      
      // Track player games
      if (!this.playerGames.has(player1Id)) {
        this.playerGames.set(player1Id, new Set());
      }
      if (!this.playerGames.has(player2Id)) {
        this.playerGames.set(player2Id, new Set());
      }
      
      this.playerGames.get(player1Id)!.add(gameState.id);
      this.playerGames.get(player2Id)!.add(gameState.id);
      
      logger.info('Game created', {
        gameId: gameState.id,
        player1Id,
        player2Id,
        turn: gameState.turn,
      });
      
      return gameState;
    } catch (error) {
      logger.error('Failed to create game', { error, player1Id, player2Id });
      throw error;
    }
  }

  getGame(gameId: string): GameState | null {
    const session = this.games.get(gameId);
    return session ? session.getGameState() : null;
  }

  getGameSession(gameId: string): GameSession | null {
    return this.games.get(gameId) || null;
  }

  processAction(gameId: string, action: any): GameState | null {
    const session = this.games.get(gameId);
    if (!session) {
      logger.warn('Attempted to process action on non-existent game', { gameId });
      return null;
    }

    try {
      const newState = session.processAction(action);
      
      logger.info('Action processed', {
        gameId,
        actionType: action.type,
        playerId: action.playerId,
        turn: newState.turn,
      });
      
      return newState;
    } catch (error) {
      logger.error('Failed to process action', { error, gameId, action });
      throw error;
    }
  }

  removeGame(gameId: string): void {
    const session = this.games.get(gameId);
    if (session) {
      const gameState = session.getGameState();
      
      // Remove from player tracking
      gameState.players.forEach(player => {
        const playerGames = this.playerGames.get(player.id);
        if (playerGames) {
          playerGames.delete(gameId);
          if (playerGames.size === 0) {
            this.playerGames.delete(player.id);
          }
        }
      });
      
      this.games.delete(gameId);
      
      logger.info('Game removed', { gameId });
    }
  }

  getPlayerGames(playerId: PlayerId): GameState[] {
    const gameIds = this.playerGames.get(playerId);
    if (!gameIds) {
      return [];
    }

    return Array.from(gameIds)
      .map(gameId => this.getGame(gameId))
      .filter((game): game is GameState => game !== null);
  }

  getStats(): GameStats {
    const games = Array.from(this.games.values());
    const activeGames = games.filter(session => !session.isCompleted()).length;
    const completedGames = games.filter(session => session.isCompleted()).length;
    
    return {
      totalGames: games.length,
      activeGames,
      completedGames,
      totalPlayers: this.playerGames.size,
    };
  }

  private cleanupCompletedGames(): void {
    const cutoffTime = Date.now() - (60 * 60 * 1000); // 1 hour ago
    let cleanedCount = 0;

    this.games.forEach((session, gameId) => {
      if (session.isCompleted() && session.getCompletedAt() < cutoffTime) {
        this.removeGame(gameId);
        cleanedCount++;
      }
    });

    if (cleanedCount > 0) {
      logger.info(`Cleaned up ${cleanedCount} completed games`);
    }
  }
}

export const gameManager = new GameManager();