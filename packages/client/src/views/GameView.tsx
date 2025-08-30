import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameState } from '../store/GameStateContext';
import GameBoard from '../components/organisms/GameBoard';
import Button from '../components/atoms/Button';

export default function GameView() {
  const navigate = useNavigate();
  const { gameState, isConnected } = useGameState();

  if (!isConnected || !gameState) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl text-white mb-4">Connecting to game...</h2>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <Button 
            onClick={() => navigate('/')}
            variant="secondary"
          >
            Back to Menu
          </Button>
        </div>
      </div>
    );
  }

  // Check if game is over
  const gameOver = gameState.players.some(p => p.health <= 0);
  const winner = gameState.players.find(p => p.health > 0);

  if (gameOver) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-4xl text-white mb-4">
            {winner ? `${winner.name} Wins!` : "It's a Draw!"}
          </h2>
          <div className="space-y-4">
            <Button 
              onClick={() => navigate('/')}
              size="lg"
            >
              Back to Menu
            </Button>
            <Button 
              onClick={() => window.location.reload()}
              variant="secondary"
              size="lg"
            >
              Play Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Game Header */}
      <div className="bg-gray-900/80 border-b border-gray-700 px-4 py-2">
        <div className="flex justify-between items-center">
          <h1 className="text-white text-xl font-bold">Card Clash</h1>
          <div className="flex gap-2">
            <span className="text-green-400 text-sm">Turn {gameState.turn}</span>
            <Button 
              onClick={() => {
                if (confirm('Are you sure you want to leave the game?')) {
                  navigate('/');
                }
              }}
              variant="secondary"
              size="sm"
            >
              Leave Game
            </Button>
          </div>
        </div>
      </div>

      {/* Game Board */}
      <GameBoard gameState={gameState} />
    </div>
  );
}