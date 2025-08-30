import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGameState } from '../store/GameStateContext';
import Button from '../components/atoms/Button';

export default function MainMenu() {
  const navigate = useNavigate();
  const { startGame } = useGameState();

  const handleStartGame = () => {
    // Start a game against AI/another player
    startGame('ai_opponent');
    navigate('/game');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
      <motion.div 
        className="text-center"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        {/* Game Title */}
        <motion.h1 
          className="text-6xl font-bold text-white mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"
          initial={{ scale: 0.5 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Card Clash
        </motion.h1>
        
        <motion.p 
          className="text-xl text-gray-300 mb-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          A strategic card battle game
        </motion.p>

        {/* Menu Buttons */}
        <motion.div 
          className="space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <Button 
            onClick={handleStartGame}
            size="lg"
            className="w-64"
          >
            Start Game
          </Button>
          
          <Button 
            variant="secondary"
            size="lg" 
            className="w-64"
            onClick={() => {
              // TODO: Implement deck builder
              alert('Deck Builder coming soon!');
            }}
          >
            Deck Builder
          </Button>
          
          <Button 
            variant="secondary"
            size="lg"
            className="w-64"
            onClick={() => {
              // TODO: Implement settings
              alert('Settings coming soon!');
            }}
          >
            Settings
          </Button>
        </motion.div>

        {/* Game Info */}
        <motion.div 
          className="mt-16 text-gray-400 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
        >
          <p>Created with TypeScript, React, and ❤️</p>
        </motion.div>
      </motion.div>
    </div>
  );
}