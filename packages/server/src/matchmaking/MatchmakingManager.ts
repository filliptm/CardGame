import { logger } from '../utils/logger.js';

export interface MatchmakingPlayer {
  id: string;
  socketId: string;
  joinedAt: number;
}

export interface Match {
  player1: string;
  player2: string;
  sockets: [string, string];
}

export class MatchmakingManager {
  private waitingPlayers = new Map<string, MatchmakingPlayer>();
  private matchTimeout = 30 * 1000; // 30 seconds

  constructor() {
    // Clean up stale matchmaking requests every minute
    setInterval(() => {
      this.cleanupStaleRequests();
    }, 60 * 1000);
  }

  addPlayer(playerId: string, socketId: string): Match | null {
    // Remove player if already in queue
    this.removePlayer(playerId);

    const player: MatchmakingPlayer = {
      id: playerId,
      socketId,
      joinedAt: Date.now(),
    };

    // Try to find a match immediately
    const opponent = this.findOpponent(player);
    if (opponent) {
      // Remove opponent from waiting list
      this.waitingPlayers.delete(opponent.id);
      
      const match: Match = {
        player1: player.id,
        player2: opponent.id,
        sockets: [player.socketId, opponent.socketId],
      };

      logger.info('Match found', {
        player1: player.id,
        player2: opponent.id,
        waitTime: Date.now() - opponent.joinedAt,
      });

      return match;
    }

    // No match found, add to waiting list
    this.waitingPlayers.set(playerId, player);
    
    logger.info('Player added to matchmaking queue', {
      playerId,
      queueSize: this.waitingPlayers.size,
    });

    return null;
  }

  removePlayer(playerId: string): boolean {
    const removed = this.waitingPlayers.delete(playerId);
    
    if (removed) {
      logger.info('Player removed from matchmaking queue', {
        playerId,
        queueSize: this.waitingPlayers.size,
      });
    }

    return removed;
  }

  private findOpponent(player: MatchmakingPlayer): MatchmakingPlayer | null {
    // Simple matchmaking - just return the first waiting player
    // In a more sophisticated system, you'd consider skill ratings, connection quality, etc.
    
    for (const [playerId, waitingPlayer] of this.waitingPlayers) {
      if (playerId !== player.id) {
        return waitingPlayer;
      }
    }

    return null;
  }

  private cleanupStaleRequests(): void {
    const cutoffTime = Date.now() - this.matchTimeout;
    let cleanedCount = 0;

    this.waitingPlayers.forEach((player, playerId) => {
      if (player.joinedAt < cutoffTime) {
        this.waitingPlayers.delete(playerId);
        cleanedCount++;
      }
    });

    if (cleanedCount > 0) {
      logger.info(`Cleaned up ${cleanedCount} stale matchmaking requests`);
    }
  }

  getQueueSize(): number {
    return this.waitingPlayers.size;
  }

  getQueueInfo() {
    return {
      size: this.waitingPlayers.size,
      players: Array.from(this.waitingPlayers.values()).map(p => ({
        id: p.id,
        waitTime: Date.now() - p.joinedAt,
      })),
    };
  }
}

export const matchmakingManager = new MatchmakingManager();