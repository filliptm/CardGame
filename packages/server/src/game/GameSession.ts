import { GameState, GameAction } from '@cardgame/shared';
import { gameEngine } from '@cardgame/game-engine';
import { logger } from '../utils/logger.js';

export class GameSession {
  private gameState: GameState;
  private completedAt?: number;
  private lastActivity: number;

  constructor(initialGameState: GameState) {
    this.gameState = initialGameState;
    this.lastActivity = Date.now();
  }

  getGameState(): GameState {
    return this.gameState;
  }

  processAction(action: GameAction): GameState {
    if (this.isCompleted()) {
      throw new Error('Cannot process action on completed game');
    }

    // Validate action
    if (!gameEngine.isValidAction(this.gameState, action)) {
      throw new Error('Invalid action');
    }

    try {
      // Process the action
      const newState = gameEngine.processAction(this.gameState, action);
      this.gameState = newState;
      this.lastActivity = Date.now();

      // Check if game is completed
      if (gameEngine.isGameOver(newState)) {
        this.completedAt = Date.now();
        
        const winner = gameEngine.getWinner(newState);
        logger.info('Game completed', {
          gameId: newState.id,
          winner,
          turn: newState.turn,
          duration: this.getDuration(),
        });
      }

      return newState;
    } catch (error) {
      logger.error('Error processing action in game session', {
        gameId: this.gameState.id,
        action,
        error,
      });
      throw error;
    }
  }

  isCompleted(): boolean {
    return this.completedAt !== undefined;
  }

  getCompletedAt(): number {
    return this.completedAt || 0;
  }

  getLastActivity(): number {
    return this.lastActivity;
  }

  getDuration(): number {
    const endTime = this.completedAt || Date.now();
    return endTime - this.gameState.startedAt.getTime();
  }

  isTimeout(): boolean {
    const TIMEOUT_DURATION = 30 * 60 * 1000; // 30 minutes
    return Date.now() - this.lastActivity > TIMEOUT_DURATION;
  }

  getGameInfo() {
    return {
      id: this.gameState.id,
      players: this.gameState.players.map(p => ({
        id: p.id,
        name: p.name,
        health: p.health,
      })),
      turn: this.gameState.turn,
      phase: this.gameState.phase,
      isCompleted: this.isCompleted(),
      lastActivity: this.lastActivity,
      duration: this.getDuration(),
    };
  }
}