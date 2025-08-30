import { Server as SocketIOServer, Socket } from 'socket.io';
import { GameAction, ErrorCode } from '@cardgame/shared';
import { gameManager } from '../game/GameManager.js';
import { matchmakingManager } from '../matchmaking/MatchmakingManager.js';
import { logger } from '../utils/logger.js';

interface ClientToServerEvents {
  join_game: (gameId: string) => void;
  leave_game: (gameId: string) => void;
  game_action: (action: GameAction) => void;
  find_match: () => void;
  cancel_matchmaking: () => void;
}

interface ServerToClientEvents {
  game_update: (data: { gameState: any; action?: GameAction }) => void;
  game_joined: (data: { gameId: string; playerId: string }) => void;
  game_left: (data: { gameId: string }) => void;
  error: (data: { code: ErrorCode; message: string }) => void;
  match_found: (data: { gameId: string; opponent: string }) => void;
  matchmaking_cancelled: () => void;
}

interface InterServerEvents {}

interface SocketData {
  playerId?: string;
  gameId?: string;
  inMatchmaking?: boolean;
}

export function setupWebSocketHandlers(io: SocketIOServer) {
  io.on('connection', (socket: Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>) => {
    logger.info('Client connected', { socketId: socket.id });

    // Generate player ID for this session
    const playerId = `player_${socket.id}`;
    socket.data.playerId = playerId;

    // Join game
    socket.on('join_game', (gameId: string) => {
      try {
        const gameState = gameManager.getGame(gameId);
        if (!gameState) {
          socket.emit('error', {
            code: ErrorCode.GAME_NOT_FOUND,
            message: 'Game not found',
          });
          return;
        }

        // Check if player is part of this game
        const isPlayer = gameState.players.some(p => p.id === playerId);
        if (!isPlayer) {
          socket.emit('error', {
            code: ErrorCode.PLAYER_NOT_FOUND,
            message: 'Player not part of this game',
          });
          return;
        }

        // Leave previous game if any
        if (socket.data.gameId) {
          socket.leave(socket.data.gameId);
        }

        // Join new game room
        socket.join(gameId);
        socket.data.gameId = gameId;

        socket.emit('game_joined', { gameId, playerId });
        socket.emit('game_update', { gameState });

        logger.info('Player joined game', { playerId, gameId, socketId: socket.id });
      } catch (error) {
        logger.error('Error joining game', { error, playerId, gameId });
        socket.emit('error', {
          code: ErrorCode.SERVER_ERROR,
          message: 'Failed to join game',
        });
      }
    });

    // Leave game
    socket.on('leave_game', (gameId: string) => {
      try {
        socket.leave(gameId);
        socket.data.gameId = undefined;
        socket.emit('game_left', { gameId });

        logger.info('Player left game', { playerId, gameId, socketId: socket.id });
      } catch (error) {
        logger.error('Error leaving game', { error, playerId, gameId });
      }
    });

    // Process game action
    socket.on('game_action', (action: GameAction) => {
      try {
        if (!socket.data.gameId) {
          socket.emit('error', {
            code: ErrorCode.GAME_NOT_FOUND,
            message: 'Not in a game',
          });
          return;
        }

        // Verify action comes from the correct player
        if (action.playerId !== playerId) {
          socket.emit('error', {
            code: ErrorCode.INVALID_ACTION,
            message: 'Invalid player ID',
          });
          return;
        }

        const newState = gameManager.processAction(socket.data.gameId, action);
        if (!newState) {
          socket.emit('error', {
            code: ErrorCode.GAME_NOT_FOUND,
            message: 'Game not found',
          });
          return;
        }

        // Broadcast game update to all players in the game
        io.to(socket.data.gameId).emit('game_update', { gameState: newState, action });

        logger.debug('Game action processed', {
          gameId: socket.data.gameId,
          playerId,
          actionType: action.type,
          turn: newState.turn,
        });
      } catch (error) {
        logger.error('Error processing game action', { error, playerId, action });
        socket.emit('error', {
          code: ErrorCode.INVALID_ACTION,
          message: error instanceof Error ? error.message : 'Invalid action',
        });
      }
    });

    // Find match
    socket.on('find_match', () => {
      try {
        if (socket.data.inMatchmaking) {
          socket.emit('error', {
            code: ErrorCode.INVALID_ACTION,
            message: 'Already in matchmaking',
          });
          return;
        }

        socket.data.inMatchmaking = true;
        
        const match = matchmakingManager.addPlayer(playerId, socket.id);
        if (match) {
          // Match found immediately
          const [player1Socket, player2Socket] = match.sockets;
          
          // Create game
          const deck1 = gameManager.deckBuilder.createBasicDeck();
          const deck2 = gameManager.deckBuilder.createBasicDeck();
          const gameState = gameManager.createGame(match.player1, match.player2, [deck1, deck2]);
          
          // Notify both players
          io.to(player1Socket).emit('match_found', {
            gameId: gameState.id,
            opponent: match.player2,
          });
          
          io.to(player2Socket).emit('match_found', {
            gameId: gameState.id,
            opponent: match.player1,
          });
          
          // Update socket data
          io.sockets.sockets.get(player1Socket)!.data.inMatchmaking = false;
          io.sockets.sockets.get(player2Socket)!.data.inMatchmaking = false;
          
          logger.info('Match created', {
            gameId: gameState.id,
            player1: match.player1,
            player2: match.player2,
          });
        }
      } catch (error) {
        logger.error('Error in matchmaking', { error, playerId });
        socket.emit('error', {
          code: ErrorCode.SERVER_ERROR,
          message: 'Matchmaking failed',
        });
      }
    });

    // Cancel matchmaking
    socket.on('cancel_matchmaking', () => {
      try {
        if (socket.data.inMatchmaking) {
          matchmakingManager.removePlayer(playerId);
          socket.data.inMatchmaking = false;
          socket.emit('matchmaking_cancelled');
          
          logger.info('Matchmaking cancelled', { playerId });
        }
      } catch (error) {
        logger.error('Error cancelling matchmaking', { error, playerId });
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      try {
        // Clean up matchmaking
        if (socket.data.inMatchmaking) {
          matchmakingManager.removePlayer(playerId);
        }

        // Leave game room
        if (socket.data.gameId) {
          socket.leave(socket.data.gameId);
        }

        logger.info('Client disconnected', { 
          socketId: socket.id,
          playerId,
          gameId: socket.data.gameId,
        });
      } catch (error) {
        logger.error('Error handling disconnect', { error, socketId: socket.id });
      }
    });
  });
}