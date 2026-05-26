import React from 'react';
import { MatchStats } from '../types';
import { Trophy, Flame, Watch, Target, Coins, RotateCcw, Award } from 'lucide-react';
import { motion } from 'motion/react';

interface GameOverProps {
  stats: MatchStats;
  onRestart: () => void;
}

export default function GameOver({ stats, onRestart }: GameOverProps) {
  const isBooyah = stats.booyah || stats.rank === 1;

  // Format survival time to nice mm:ss format
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div id="gameover-container" className="relative w-full h-full min-h-[600px] flex flex-col justify-center items-center bg-[#0c0d12] geo-radial-atmosphere text-white font-sans overflow-x-hidden p-4 select-none">
      
      {/* Background radial colors mapping to state */}
      <div className={`absolute inset-0 z-0 opacity-20 pointer-events-none transition duration-1000 ${
        isBooyah 
          ? 'bg-[radial-gradient(circle_at_center,_#eab308_0%,_transparent_65%)]'
          : 'bg-[radial-gradient(circle_at_center,_#ef4444_0%,_transparent_65%)]'
      }`} />

      {/* Main Stats Celebration Card */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 0.8 }}
        className="relative z-10 w-full max-w-xl bg-black/40 backdrop-blur-md border p-6 md:p-8 text-center shadow-2xl rounded-none relative"
        style={{ 
          borderColor: isBooyah ? '#eab308' : '#ef4444', 
          boxShadow: isBooyah ? '0 0 35px rgba(234, 179, 8, 0.15)' : '0 0 35px rgba(239, 68, 68, 0.15)' 
        }}
      >
        <div className={`absolute top-0 left-0 w-3 h-3 ${isBooyah ? 'bg-amber-500' : 'bg-red-500'}`} />
        <div className={`absolute bottom-0 right-0 w-3 h-3 bg-blue-500`} />
        
        {/* BOOYAH! or ELIMINATED Display banner with responsive keyframes */}
        <AnimateHeader isBooyah={isBooyah} />

        {/* Rank Placement rotated Diamond */}
        <div className="flex flex-col items-center justify-center my-8">
          <div className="relative w-28 h-28 flex items-center justify-center">
            {/* Background rotated diamond */}
            <div className={`absolute inset-0 rotate-45 border-2 transition-all duration-300 ${
              isBooyah 
                ? 'bg-amber-500/10 border-amber-500 glow-yellow' 
                : 'bg-red-500/10 border-red-500'
            }`} />
            
            {/* Upright label content */}
            <div className="text-center z-10 -rotate-45">
              <span className="text-[10px] uppercase font-mono font-bold tracking-tight text-zinc-400 leading-none">RANKING</span>
              <span className="font-display font-black text-3xl leading-none text-white my-1 block">#{stats.rank}</span>
              <span className="text-[9px] text-[#64748b] font-mono">DE 50</span>
            </div>
          </div>
          <p className="text-xs font-mono font-bold text-zinc-400 mt-6 uppercase tracking-wider">
            {isBooyah ? 'SOBREVIVENTE LENDÁRIO!' : 'FALHOU EM CONQUISTAR A SAFE!'}
          </p>
        </div>

        {/* Detailed Statistics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 my-6">
          
          {/* Abates Stats */}
          <div className="bg-black/40 p-3.5 rounded-none border-l-2 border-amber-500 flex flex-col items-center justify-center">
            <Flame className="w-5 h-5 text-amber-500 mb-1.5" />
            <span className="text-[9px] text-zinc-500 font-mono uppercase font-bold">ABATES</span>
            <span className="font-display font-black text-xl text-white">{stats.kills}</span>
          </div>

          {/* Damage Dealt Stats */}
          <div className="bg-black/40 p-3.5 rounded-none border-l-2 border-blue-400 flex flex-col items-center justify-center">
            <Target className="w-5 h-5 text-blue-400 mb-1.5" />
            <span className="text-[9px] text-zinc-500 font-mono uppercase font-bold">DANO TOTAL</span>
            <span className="font-display font-black text-xl text-white">{stats.damageDealt}</span>
          </div>

          {/* Survival Time Stats */}
          <div className="bg-black/40 p-3.5 rounded-none border-l-2 border-emerald-400 flex flex-col items-center justify-center">
            <Watch className="w-5 h-5 text-emerald-400 mb-1.5" />
            <span className="text-[9px] text-zinc-500 font-mono uppercase font-bold">TEMPO</span>
            <span className="font-display font-black text-xl text-white">{formatTime(stats.survivalTime)}</span>
          </div>

          {/* Gold Points Earned */}
          <div className="bg-black/40 p-3.5 rounded-none border-l-2 border-amber-450 flex flex-col items-center justify-center">
            <Coins className="w-5 h-5 text-amber-450 mb-1.5" />
            <span className="text-[9px] text-zinc-500 font-mono uppercase font-bold">OURO RECOMP.</span>
            <span className="font-display font-black text-xl text-yellow-500">+{stats.goldEarned}</span>
          </div>

        </div>

        {/* Award/Trophy motivation badge */}
        <div className="bg-black/40 p-4 border border-white/5 rounded-none text-xs text-zinc-400 flex items-center space-x-3.5 text-left mb-6 font-mono">
          <div className="bg-amber-500/10 p-2 border border-amber-500/20 text-amber-500 shrink-0">
            <Award className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-xs">REGISTRO DE PATENTE</h4>
            <p className="text-zinc-500 leading-normal mt-1">Seus dados de performance militar em Bermuda foram arquivados com sucesso. Use novos setups no Lobby para galgar patentes ranqueadas!</p>
          </div>
        </div>

        {/* Restart / Play Again Controls */}
        <button
          id="btn-restart-lobby"
          onClick={onRestart}
          className="w-full h-14 bg-amber-500 hover:bg-amber-400 text-black font-display font-black text-xl italic tracking-tighter uppercase border-l-4 border-blue-500 flex items-center justify-center gap-2 rounded-none cursor-pointer shadow-xl glow-yellow transitionduration-200"
        >
          <RotateCcw className="w-5 h-5 text-black" />
          <span>REINICIAR LOBBY</span>
        </button>

      </motion.div>
    </div>
  );
}

// Subcomponent to trigger header entrance anims beautifully
function AnimateHeader({ isBooyah }: { isBooyah: boolean }) {
  if (isBooyah) {
    return (
      <div className="text-center py-2">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="inline-block"
        >
          <span className="text-xl filter drop-shadow">🏆</span>
        </motion.div>
        
        {/* Giant Yellow BOOYAH! title */}
        <h1 className="font-display font-black text-5xl tracking-tighter italic text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 drop-shadow-md uppercase mt-1">
          BOOYAH!
        </h1>
        <p className="text-xs font-mono text-amber-500 uppercase tracking-widest mt-1 font-bold">SOBREVIVENTE VITORIOSO</p>
      </div>
    );
  } else {
    return (
      <div className="text-center py-2">
        <span className="text-xl filter drop-shadow">💀</span>
        {/* Eliminated Title */}
        <h1 className="font-display font-black text-5xl tracking-tighter italic text-[#ff3366] drop-shadow-md uppercase mt-1">
          ELIMINADO
        </h1>
        <p className="text-xs font-mono text-zinc-500 tracking-widest mt-1 uppercase font-bold">MISSÃO ENCERRADA</p>
      </div>
    );
  }
}
