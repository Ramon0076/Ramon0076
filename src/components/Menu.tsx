import React, { useState, useEffect } from 'react';
import { CHARACTERS, PETS, CharacterId, AVAILABLE_WEAPONS } from '../types';
import { Play, Shield, Trophy, Users, Star, Volume2, VolumeX, MessageSquare, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MenuProps {
  onStartMatch: (characterId: CharacterId, petId: string) => void;
  savedKills: number;
  savedWins: number;
}

// Custom simulated battle royale chat lines to replicate Free Fire Brazilian community vibe.
const SIMULATED_CHAT = [
  { sender: 'Nobru_App', msg: 'Alguém para Squad ranqueada? Sou Mestre!' },
  { sender: 'Cerol_FC', msg: 'Dá gélido na guilda rapaziada' },
  { sender: 'KellyApelona', msg: 'Me dá presente ou codiguinho de passe de elite pfvr' },
  { sender: 'B4_Dantes', msg: 'Peak hoje vai estar insano, só drop de lenda!' },
  { sender: 'LOUD_Will', msg: 'GG! Ganhei BOOYAH ontem de AWM!' },
  { sender: 'FreeFireBoy', msg: 'Vem X1 contra squad sem gelo e de desert eagle' },
  { sender: 'Bak_Zera', msg: 'Alok ativo na safe rapaziada, só call do líder' },
];

export default function Menu({ onStartMatch, savedKills, savedWins }: MenuProps) {
  const [selectedChar, setSelectedChar] = useState(CharacterId.ALOK);
  const [selectedPet, setSelectedPet] = useState('mr_waggor');
  const [isMatching, setIsMatching] = useState(false);
  const [matchmakingTime, setMatchmakingTime] = useState(0);
  const [muted, setMuted] = useState(false);
  const [chatList, setChatList] = useState<typeof SIMULATED_CHAT>(SIMULATED_CHAT.slice(0, 4));

  // Matchmaking counter
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isMatching) {
      interval = setInterval(() => {
        setMatchmakingTime((prev) => {
          if (prev >= 4) { // Matches fast at 4 seconds for immediate dynamic play!
            clearInterval(interval);
            setTimeout(() => {
              onStartMatch(selectedChar, selectedPet);
            }, 300);
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      setMatchmakingTime(0);
    }
    return () => clearInterval(interval);
  }, [isMatching, selectedChar, selectedPet, onStartMatch]);

  // Rotates chat list to make it look like a real live chat lobby
  useEffect(() => {
    const chatInterval = setInterval(() => {
      setChatList((prev) => {
        const nextIndex = Math.floor(Math.random() * SIMULATED_CHAT.length);
        const nextChat = SIMULATED_CHAT[nextIndex];
        // Ensure we don't repeat the exact duplicate back-to-back
        if (prev[prev.length - 1]?.sender === nextChat.sender) {
          return prev;
        }
        return [...prev.slice(1), nextChat];
      });
    }, 4000);
    return () => clearInterval(chatInterval);
  }, []);

  const character = CHARACTERS.find((c) => c.id === selectedChar) || CHARACTERS[0];
  const pet = PETS.find((p) => p.id === selectedPet) || PETS[0];

  return (
    <div id="lobby-container" className="relative w-full h-full min-h-[600px] flex flex-col justify-between bg-[#0c0d12] geo-radial-atmosphere font-sans text-white overflow-y-auto overflow-x-hidden select-none">
      
      {/* Decorative Geometric Shapes for "Geometric Balance" */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-amber-500/5 rotate-45 translate-x-1/2 -translate-y-1/2 border border-amber-500/10 z-0 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/5 rotate-12 -translate-x-1/4 translate-y-1/4 border border-blue-500/10 z-0 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 w-[800px] h-[800px] -translate-x-1/2 -translate-y-1/2 border border-white/[0.02] rotate-45 pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-amber-500 to-transparent z-10" />

      {/* Top Header Row */}
      <header id="lobby-header" className="relative z-10 p-4 max-w-7xl mx-auto w-full flex items-center justify-between border-b border-white/10 bg-black/50 backdrop-blur-md">
        <div className="flex items-center space-x-5">
          {/* Rotated frame highlight */}
          <div className="relative w-12 h-12 flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500 to-amber-600 rotate-45 rounded-sm glow-yellow border border-white/20 transform hover:rotate-90 transition-transform duration-300" />
            <Flame className="w-6 h-6 text-black fill-black relative z-10 animate-pulse" />
          </div>
          <div>
            <h1 className="font-display font-black text-2xl tracking-tighter italic uppercase text-amber-500">
              FREE FIRE <span className="text-white">2D</span>
            </h1>
            <p className="text-[9px] text-blue-400 font-extrabold uppercase tracking-widest font-mono">Bermuda Remastered • Geo Balanced</p>
          </div>
        </div>

        {/* Stats Summary & Sound panel */}
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-4 bg-black/40 px-4 py-2 border border-white/10 rounded-none relative">
            <div className="absolute top-0 left-0 w-1.5 h-1.5 bg-amber-500" />
            <div className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-blue-500" />
            <div className="text-center">
              <p className="text-[9px] text-zinc-500 uppercase font-mono tracking-wider font-bold">Abates Totais</p>
              <div className="flex items-center justify-center space-x-1">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span className="font-display font-extrabold text-sm text-amber-500">{savedKills}</span>
              </div>
            </div>
            <div className="h-6 w-px bg-white/10" />
            <div className="text-center">
              <p className="text-[9px] text-zinc-500 uppercase font-mono tracking-wider font-bold">Booyahs!</p>
              <div className="flex items-center justify-center space-x-1">
                <Trophy className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-display font-extrabold text-sm text-blue-400">{savedWins}</span>
              </div>
            </div>
          </div>

          <button 
            id="sound-toggle"
            onClick={() => setMuted(!muted)} 
            className="p-2.5 bg-black/40 hover:bg-white/5 border border-white/10 transition text-zinc-400 hover:text-white"
          >
            {muted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-blue-400" />}
          </button>
        </div>
      </header>

      {/* Main Grid: Selection and Layout */}
      <main id="lobby-main" className="relative z-10 flex-1 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 md:p-6">
        
        {/* Left Aspect: Character Custom Selection */}
        <div id="character-panel" className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="bg-black/40 backdrop-blur-sm border border-white/10 p-5 rounded-none shadow-2xl flex-1 flex flex-col justify-between relative">
            <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-amber-500 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-blue-500 pointer-events-none" />
            
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
                <span className="text-xs font-mono font-bold tracking-wider text-amber-500 uppercase bg-amber-500/10 px-3 py-1 border border-amber-500/20">
                  ESCOLHA SEU COMBATENTE
                </span>
                <span className="flex items-center space-x-1 text-blue-400 text-xs font-bold font-mono uppercase">
                  <Star className="w-3 h-3 fill-current" />
                  <span>Max Level</span>
                </span>
              </div>

              {/* Characters Selection Grid */}
              <div className="grid grid-cols-4 gap-3 mb-5">
                {CHARACTERS.map((char) => {
                  const isSelected = char.id === selectedChar;
                  return (
                    <button
                      id={`char-select-${char.id}`}
                      key={char.id}
                      onClick={() => !isMatching && setSelectedChar(char.id)}
                      className={`relative flex flex-col items-center justify-center p-3 rounded-none border transition-all ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500 glow-yellow scale-[1.02]'
                          : 'bg-[#12131a] hover:bg-white/5 border-white/10'
                      } ${isMatching ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <span className="text-2xl mb-1.5 filter drop-shadow">{char.avatar}</span>
                      <span className="text-[11px] font-black leading-none tracking-tight font-display uppercase">{char.name.split(' ')[0]}</span>
                      {isSelected && (
                        <div className="absolute top-1 right-1 bg-amber-500 w-2.5 h-2.5 rotate-45 border border-white/20" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Character Details Display */}
              <div className="p-4 bg-black/60 rounded-none border border-white/5 mb-4 h-[110px] overflow-y-auto">
                <div className="flex items-center space-x-2 border-b border-white/5 pb-1.5 mb-1.5">
                  <span className="text-xl">{character.avatar}</span>
                  <h3 className="font-display font-black text-white text-base tracking-tight uppercase italic">{character.name}</h3>
                </div>
                <p className="text-xs text-zinc-400 italic font-mono">"{character.bio}"</p>
              </div>

              {/* Character Skill Info Box */}
              <div id="character-skill" className="p-4 bg-black/60 rounded-none border border-blue-500/30 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-blue-500 text-black px-3 py-0.5 text-[8px] uppercase tracking-widest font-mono font-black">
                  {character.skillType}
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-blue-500/15 p-2.5 border border-blue-500/35 text-blue-400 self-start rounded-none">
                    <Shield className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-display font-black text-xs tracking-wider text-blue-400 uppercase">
                        Habilidade: {character.skillName}
                      </h4>
                    </div>
                    <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                      {character.skillDescription}
                    </p>
                    {character.skillCooldown > 0 && (
                      <p className="text-[9px] text-zinc-500 font-mono mt-1.5 uppercase font-bold">Instabilidade/Recarga: {character.skillCooldown}s</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Center Aspect: Live Character Preview with highly refined geometric framing */}
        <div id="lobby-preview" className="lg:col-span-4 flex flex-col items-center justify-center relative min-h-[300px] bg-black/20 rounded-none border border-white/5 overflow-hidden py-6">
          {/* Neon Ring Geometric Laser Effect */}
          <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
            {/* Double rotated diamond backdrops */}
            <div className="w-64 h-64 border-2 border-amber-500/20 rotate-45 animate-pulse-ring absolute" />
            <div className="w-52 h-52 border border-blue-400/20 -rotate-12 animate-pulse absolute" />
            <div className="w-40 h-40 border border-white/[0.04] rotate-12 absolute" />
          </div>

          <div className="relative text-center z-10 flex flex-col items-center h-full justify-between w-full">
            <div className="text-center pt-1">
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#0c0d12] bg-amber-500 px-3 py-0.5 border border-white/20">
                PRONTO PARA COMBATE
              </span>
            </div>

            {/* Rotated Diamond Character Frame */}
            <motion.div 
              key={selectedChar}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 100 }}
              className="my-auto flex flex-col items-center"
            >
              <div className="relative w-36 h-36 flex items-center justify-center mb-5">
                {/* Rotated background card for the avatar */}
                <div 
                  className="absolute inset-0 rotate-45 border-2 transition-all duration-300"
                  style={{ 
                    borderColor: character.color, 
                    boxShadow: `0 0 35px ${character.color}40`, 
                    backgroundColor: `${character.color}10` 
                  }}
                />
                <span className="text-6xl relative z-10 filter drop-shadow-2xl">{character.avatar}</span>
              </div>
              <p className="font-display text-2xl font-black italic tracking-tighter mt-1 uppercase text-white drop-shadow-lg">
                {character.name}
              </p>
              <p className="text-[10px] text-blue-400 font-mono tracking-wider mt-1 uppercase font-bold">SQUAD COMPANION {pet.name}</p>
            </motion.div>

            {/* Pet Quick Display Selection bar */}
            <div className="mt-auto w-full px-4">
              <div className="bg-black/60 backdrop-blur border border-white/10 p-3 rounded-none w-full relative">
                <div className="absolute top-0 left-0 w-1.5 h-1.5 bg-amber-500" />
                <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono text-left mb-1.5 font-bold">Selecione seu Pet de Apoio</p>
                <div className="flex items-center justify-between gap-2">
                  {PETS.map((p) => {
                    const isSelectedPet = p.id === selectedPet;
                    return (
                      <button
                        id={`pet-select-${p.id}`}
                        key={p.id}
                        onClick={() => !isMatching && setSelectedPet(p.id)}
                        className={`flex-1 flex items-center justify-center space-x-1.5 py-1.5 px-2 rounded-none border text-[11px] font-black uppercase tracking-tight font-display transition ${
                          isSelectedPet 
                            ? 'bg-blue-500/10 border-blue-400 text-blue-400'
                            : 'bg-[#12131a] border-white/10 text-zinc-400'
                        } ${isMatching ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        <span className="text-sm">{p.avatar}</span>
                        <span>{p.name.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-zinc-400 mt-2 text-left bg-black/40 p-2 border border-white/5 font-mono leading-normal">
                  <strong className="text-blue-400 font-bold">VANTAGEM:</strong> {pet.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Aspect: Community lobby chat */}
        <div id="lobby-side-panel" className="lg:col-span-3 flex flex-col justify-between space-y-4">
          <div className="bg-black/40 backdrop-blur-sm border border-white/10 p-4 rounded-none flex-1 flex flex-col justify-between relative overflow-hidden h-[240px] lg:h-auto">
            <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-amber-500/40 pointer-events-none" />
            <div>
              <div className="flex items-center space-x-2 mb-3 border-b border-white/5 pb-2">
                <MessageSquare className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-black uppercase tracking-wider text-amber-500 font-display">CHATS DO LOBBY</span>
              </div>
              <div className="space-y-2.5 h-[155px] lg:h-[220px] overflow-y-auto no-scrollbar">
                <AnimatePresence initial={false}>
                  {chatList.map((chat, idx) => (
                    <motion.div 
                      key={chat.sender + idx}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs bg-black/60 px-3 py-2 rounded-none border-l-2 border-amber-500/60 font-mono"
                    >
                      <span className="font-bold text-amber-500 mr-1 hover:underline cursor-pointer">{chat.sender}:</span>
                      <span className="text-zinc-300 font-light leading-snug">{chat.msg}</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Quick weapon visual locker */}
            <div className="mt-4 pt-3 border-t border-white/5">
              <span className="text-[8px] uppercase font-mono tracking-widest text-[#94a3b8] font-bold block mb-2">LOOT DISPONÍVEL NO MAPA</span>
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {AVAILABLE_WEAPONS.map((w) => (
                  <div key={w.id} className="p-1 bg-[#12131a] rounded-none border border-white/5 flex flex-col items-center justify-between">
                    <span className="text-[8px] text-white font-black tracking-tight uppercase font-display leading-none">{w.name}</span>
                    <span 
                      className="w-1.5 h-1.5 rounded-none mt-1" 
                      style={{ backgroundColor: w.color }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </main>

      {/* Bottom Start Play Controls */}
      <footer id="lobby-start-bar" className="relative z-10 w-full p-4 md:p-6 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between border-t border-white/10 bg-black/50 backdrop-blur-md">
        <div className="text-center md:text-left mb-4 md:mb-0">
          <div className="flex items-center justify-center md:justify-start space-x-2 text-blue-400">
            <Users className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wider font-mono font-bold">SOLO BATTLE ROYALE MODE • 50 PLAYERS SIMULATED</span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-1 max-w-md font-mono">
            Sobreviva na ilha de Bermuda! Reúna armas lendárias, use gelo para proteção tática imediata e derrote os adversários para carimbar o BOOYAH original!
          </p>
        </div>

        <div>
          <AnimatePresence mode="wait">
            {!isMatching ? (
              <motion.button
                id="btn-start-matchmaking"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsMatching(true)}
                className="w-full md:w-64 h-14 bg-amber-500 hover:bg-amber-400 text-black font-display font-black text-2xl italic tracking-tighter uppercase px-8 border-l-4 border-blue-500 relative overflow-hidden transition-all duration-300 shadow-xl glow-yellow rounded-none cursor-pointer"
              >
                {/* Glow skew slide design */}
                <div className="absolute inset-0 bg-white/20 translate-x-full hover:translate-x-0 transition-transform skew-x-12 duration-500" />
                <div className="flex items-center justify-center gap-3 relative z-10">
                  <Play className="w-6 h-6 fill-current animate-pulse" />
                  <span>COMEÇAR</span>
                </div>
              </motion.button>
            ) : (
              <motion.div
                key="matching"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex items-center space-x-4 bg-[#12131a] border border-blue-500 px-6 py-3 rounded-none glow-blue"
              >
                <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-none animate-spin" />
                <div>
                  <p className="font-display font-extrabold text-sm tracking-tight text-blue-400 uppercase animate-pulse">EM BUSCA DE PARTIDA...</p>
                  <p className="text-[10px] text-zinc-500 font-mono font-bold uppercase">FILA INDIVIDUAL • {matchmakingTime}s / 4s EST.</p>
                </div>
                <button
                  id="btn-cancel-matchmaking"
                  onClick={() => setIsMatching(false)}
                  className="font-mono font-bold text-[10px] text-red-500 px-3 py-1 bg-red-950/20 rounded-none border border-red-500/30 hover:bg-red-500/20 transition ml-2 uppercase"
                >
                  CANCELAR
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </footer>
    </div>
  );
}
