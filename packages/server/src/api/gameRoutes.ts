import { Router } from 'express';
import { gameManager } from '../game/GameManager.js';
import { createError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';

export const gameRoutes = Router();

// Get game state
gameRoutes.get('/game/:gameId', (req, res, next) => {
  try {
    const { gameId } = req.params;
    const gameState = gameManager.getGame(gameId);
    
    if (!gameState) {
      throw createError('Game not found', 404);
    }
    
    res.json({ gameState });
  } catch (error) {
    next(error);
  }
});

// Create new game
gameRoutes.post('/game/create', (req, res, next) => {
  try {
    const { player1Id, player2Id, deck1, deck2 } = req.body;
    
    if (!player1Id || !player2Id || !deck1 || !deck2) {
      throw createError('Missing required fields: player1Id, player2Id, deck1, deck2', 400);
    }
    
    const gameState = gameManager.createGame(player1Id, player2Id, [deck1, deck2]);
    
    logger.info('New game created', { 
      gameId: gameState.id, 
      player1Id, 
      player2Id 
    });
    
    res.status(201).json({ gameState });
  } catch (error) {
    next(error);
  }
});

// Get player's games
gameRoutes.get('/player/:playerId/games', (req, res, next) => {
  try {
    const { playerId } = req.params;
    const games = gameManager.getPlayerGames(playerId);
    
    res.json({ games });
  } catch (error) {
    next(error);
  }
});

// Get game statistics
gameRoutes.get('/stats', (req, res, next) => {
  try {
    const stats = gameManager.getStats();
    res.json({ stats });
  } catch (error) {
    next(error);
  }
});