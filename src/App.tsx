/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GameState, CharacterId, LocationArea, MatchStats } from './types';
import Menu from './components/Menu';
import Parachute from './components/Parachute';
import GameCanvas from './components/GameCanvas';
import GameOver from './components/GameOver';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('LOBBY');
  
  // Custom characters states
  const [selectedChar, setSelectedChar] = useState<CharacterId>(CharacterId.ALOK);
  const [selectedPet, setSelectedPet] = useState<string>('mr_waggor');
  const [chosenLocation, setChosenLocation] = useState<LocationArea | null>(null);
  const [recentMatchStats, setRecentMatchStats] = useState<MatchStats | null>(null);

  // Persistent Leaderboard Stats from standard Client localStorage
  const [savedKills, setSavedKills] = useState<number>(0);
  const [savedWins, setSavedWins] = useState<number>(0);

  useEffect(() => {
    const kSum = localStorage.getItem('ff_2d_kills_sum');
    const wSum = localStorage.getItem('ff_2d_wins_sum');

    if (kSum) setSavedKills(parseInt(kSum, 10));
    if (wSum) setSavedWins(parseInt(wSum, 10));
  }, []);

  // Update lobby matchmaking trigger
  const handleStartMatchmaking = (characterId: CharacterId, petId: string) => {
    setSelectedChar(characterId);
    setSelectedPet(petId);
    setGameState('PARACHUTE');
  };

  // Ejected landing phase resolved coordinates
  const handleLanded = (area: LocationArea) => {
    setChosenLocation(area);
    setGameState('GAMEPLAY');
  };

  // Match ending callback
  const handleGameOver = (stats: MatchStats) => {
    setRecentMatchStats(stats);
    
    // Increment stats
    const nextKills = savedKills + stats.kills;
    const nextWins = savedWins + (stats.booyah || stats.rank === 1 ? 1 : 0);

    setSavedKills(nextKills);
    setSavedWins(nextWins);

    localStorage.setItem('ff_2d_kills_sum', nextKills.toString());
    localStorage.setItem('ff_2d_wins_sum', nextWins.toString());

    setGameState('GAMEOVER');
  };

  const handleRestartLobby = () => {
    setGameState('LOBBY');
    setChosenLocation(null);
  };

  return (
    <div className="w-full min-h-screen bg-zinc-950 flex flex-col justify-between select-none">
      
      {/* Dynamic orchestrator state router */}
      {gameState === 'LOBBY' && (
        <Menu 
          onStartMatch={handleStartMatchmaking} 
          savedKills={savedKills} 
          savedWins={savedWins} 
        />
      )}

      {gameState === 'PARACHUTE' && (
        <Parachute onLanded={handleLanded} />
      )}

      {gameState === 'GAMEPLAY' && chosenLocation && (
        <GameCanvas
          selectedCharId={selectedChar}
          selectedPetId={selectedPet}
          startingArea={chosenLocation}
          onGameOver={handleGameOver}
        />
      )}

      {gameState === 'GAMEOVER' && recentMatchStats && (
        <GameOver 
          stats={recentMatchStats} 
          onRestart={handleRestartLobby} 
        />
      )}

    </div>
  );
}
