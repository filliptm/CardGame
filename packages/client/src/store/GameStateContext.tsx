import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { GameState, GameAction, ActionType, PlayCardAction, AttackAction } from '@cardgame/shared';
import { gameEngine, cardLoader } from '@cardgame/game-engine';

interface GameStateContextType {
  gameState: GameState | null;
  isConnected: boolean;
  currentPlayerId: string | null;
  isMyTurn: boolean;
  startGame: (opponentId: string) => void;
  playCard: (cardId: string, targetId?: string, position?: number) => void;
  attack: (attackerId: string, targetId: string) => void;
  endTurn: () => void;
  concede: () => void;
}

const GameStateContext = createContext<GameStateContextType | undefined>(undefined);

type GameStateAction = 
  | { type: 'SET_GAME_STATE'; payload: GameState }
  | { type: 'SET_CONNECTED'; payload: boolean }
  | { type: 'SET_PLAYER_ID'; payload: string };

interface GameStateReducerState {
  gameState: GameState | null;
  isConnected: boolean;
  currentPlayerId: string | null;
}

function gameStateReducer(state: GameStateReducerState, action: GameStateAction): GameStateReducerState {
  switch (action.type) {
    case 'SET_GAME_STATE':
      return { ...state, gameState: action.payload };
    case 'SET_CONNECTED':
      return { ...state, isConnected: action.payload };
    case 'SET_PLAYER_ID':
      return { ...state, currentPlayerId: action.payload };
    default:
      return state;
  }
}

export function GameStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameStateReducer, {
    gameState: null,
    isConnected: false,
    currentPlayerId: null,
  });

  // Load cards when provider initializes
  React.useEffect(() => {
    cardLoader.loadCards();
  }, []);

  const startGame = useCallback((opponentId: string) => {
    // For demo purposes, create a local game
    const playerId = 'player1';
    dispatch({ type: 'SET_PLAYER_ID', payload: playerId });
    
    // Create basic decks for both players - only cards that exist in card loader
    const deck1 = [
      'minion_recruit_001', 'minion_recruit_001',
      'minion_grunt_002', 'minion_grunt_002', 
      'minion_guardian_005', 'minion_guardian_005',
      'minion_charger_006', 'minion_charger_006',
      'spell_bolt_011', 'spell_bolt_011',
    ];
    
    const deck2 = [...deck1]; // Create separate array for player 2
    const newGame = gameEngine.createGame(playerId, opponentId, [deck1, deck2]);
    dispatch({ type: 'SET_GAME_STATE', payload: newGame });
    dispatch({ type: 'SET_CONNECTED', payload: true });
  }, []);

  const processGameAction = useCallback((action: GameAction) => {
    if (state.gameState) {
      const newState = gameEngine.processAction(state.gameState, action);
      dispatch({ type: 'SET_GAME_STATE', payload: newState });
    }
  }, [state.gameState]);

  const playCard = useCallback((cardId: string, targetId?: string, position?: number) => {
    if (state.gameState) {
      const activePlayer = state.gameState.players[state.gameState.activePlayer];
      const action: GameAction = {
        type: ActionType.PLAY_CARD,
        playerId: activePlayer.id,
        data: { cardId, targetId, position } as PlayCardAction,
        timestamp: Date.now(),
      };
      processGameAction(action);
    }
  }, [state.gameState, processGameAction]);

  const attack = useCallback((attackerId: string, targetId: string) => {
    if (state.gameState) {
      const activePlayer = state.gameState.players[state.gameState.activePlayer];
      console.log('🎯 CLIENT: Initiating attack:', attackerId, '→', targetId, 'by player:', activePlayer.id);
      const action: GameAction = {
        type: ActionType.ATTACK,
        playerId: activePlayer.id,
        data: { attackerId, targetId } as AttackAction,
        timestamp: Date.now(),
      };
      processGameAction(action);
    }
  }, [state.gameState, processGameAction]);

  const endTurn = useCallback(() => {
    if (state.gameState) {
      const activePlayer = state.gameState.players[state.gameState.activePlayer];
      const action: GameAction = {
        type: ActionType.END_TURN,
        playerId: activePlayer.id,
        data: {},
        timestamp: Date.now(),
      };
      processGameAction(action);
    }
  }, [state.gameState, processGameAction]);

  const concede = useCallback(() => {
    if (state.currentPlayerId) {
      const action: GameAction = {
        type: ActionType.CONCEDE,
        playerId: state.currentPlayerId,
        data: {},
        timestamp: Date.now(),
      };
      processGameAction(action);
    }
  }, [state.currentPlayerId, processGameAction]);

  // In demo mode, allow controlling both players
  const isMyTurn = state.gameState ? true : false;

  const value: GameStateContextType = {
    gameState: state.gameState,
    isConnected: state.isConnected,
    currentPlayerId: state.currentPlayerId,
    isMyTurn,
    startGame,
    playCard,
    attack,
    endTurn,
    concede,
  };

  return (
    <GameStateContext.Provider value={value}>
      {children}
    </GameStateContext.Provider>
  );
}

export function useGameState() {
  const context = useContext(GameStateContext);
  if (context === undefined) {
    throw new Error('useGameState must be used within a GameStateProvider');
  }
  return context;
}