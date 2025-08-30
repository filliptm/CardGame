import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { GameStateProvider } from './store/GameStateContext';
import MainMenu from './views/MainMenu';
import GameView from './views/GameView';
import './App.css';

function App() {
  return (
    <GameStateProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<MainMenu />} />
            <Route path="/game" element={<GameView />} />
          </Routes>
        </div>
      </Router>
    </GameStateProvider>
  );
}

export default App;