import React, { useState, useEffect } from 'react';
import { BERMUDA_AREAS, LocationArea } from '../types';
import { Plane, Navigation, ShieldAlert, Award, Star, ArrowDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ParachuteProps {
  onLanded: (area: LocationArea) => void;
}

export default function Parachute({ onLanded }: ParachuteProps) {
  const [selectedArea, setSelectedArea] = useState<LocationArea>(BERMUDA_AREAS[0]);
  const [ejected, setEjected] = useState(false);
  const [altitude, setAltitude] = useState(1500); // 1500m to 0m (landed)
  const [progress, setProgress] = useState(0);

  // Flight route updates
  const [planeIndex, setPlaneIndex] = useState(0);

  useEffect(() => {
    // Slowly change recommendation to simulate plane flying over areas
    const interval = setInterval(() => {
      setPlaneIndex((prev) => {
        const next = (prev + 1) % BERMUDA_AREAS.length;
        if (!ejected) {
          setSelectedArea(BERMUDA_AREAS[next]);
        }
        return next;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [ejected]);

  // Handle eject trigger
  const handleEject = () => {
    setEjected(true);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (ejected) {
      interval = setInterval(() => {
        setAltitude((prev) => {
          if (prev <= 100) {
            clearInterval(interval);
            onLanded(selectedArea);
            return 0;
          }
          return prev - 150;
        });
      }, 350);
    }
    return () => clearInterval(interval);
  }, [ejected, selectedArea, onLanded]);

  return (
    <div id="parachute-container" className="relative w-full h-full min-h-[600px] flex flex-col justify-between bg-[#0c0d12] geo-radial-atmosphere text-white font-sans overflow-x-hidden p-4 md:p-6 select-none">
      
      {/* Decorative Geometric Shapes */}
      <div className="absolute top-0 left-0 w-[300px] h-[300px] bg-amber-500/[0.03] rotate-12 -translate-x-1/4 -translate-y-1/4 border border-amber-500/5 z-0 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-blue-500/[0.03] rotate-[30deg] translate-x-1/3 translate-y-1/3 border border-blue-500/5 z-0 pointer-events-none" />

      {/* Top Header HUD bar */}
      <div id="parachute-hud" className="relative z-10 w-full max-w-7xl mx-auto flex items-center justify-between border-b border-white/10 bg-black/40 backdrop-blur p-4 rounded-none">
        <div className="flex items-center space-x-4">
          <div className="relative w-10 h-10 flex items-center justify-center">
            <div className="absolute inset-0 bg-blue-500 rotate-45 rounded-none border border-white/20 glow-blue text-black" />
            <Plane className="w-5 h-5 text-black relative z-10 transform -rotate-45 animate-pulse" />
          </div>
          <div>
            <h2 className="font-display font-black text-base tracking-tight text-amber-500 uppercase italic">ROTA DE VOO DO AVIÃO</h2>
            <p className="text-[9px] text-blue-400 font-mono tracking-wider font-bold">Bermuda Airspace • Descent Navigation</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 font-mono text-xs">
          <div className="bg-black/40 border border-white/5 px-3 py-1 rounded-none font-bold">
            <span className="text-zinc-500">JOGADORES: </span>
            <span className="text-white">50 / 50</span>
          </div>
          <div className="bg-black/40 border border-white/5 px-3 py-1 rounded-none text-amber-500 font-bold">
            <span className="text-zinc-500">VELOCIDADE: </span>
            <span>240 KM/H</span>
          </div>
        </div>
      </div>

      {/* Main Tactical Map View */}
      <div id="parachute-map" className="relative z-10 flex-1 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 my-4 md:my-6 items-stretch">
        
        {/* Left Side: Land locations listing */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-none flex-1 flex flex-col justify-between relative">
            <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-amber-500/40 pointer-events-none" />
            
            <div>
              <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-3">
                <span className="text-xs font-black font-display uppercase tracking-wider text-amber-500">COORDENADAS DE ENTRADA</span>
                <span className="text-[9px] font-mono text-zinc-500 font-bold">BERMUDA RADAR</span>
              </div>

              {/* Grid of Locations */}
              <div className="grid grid-cols-2 md:grid-cols-1 gap-2 max-h-[280px] md:max-h-[380px] overflow-y-auto pr-1 no-scrollbar">
                {BERMUDA_AREAS.map((area) => {
                  const isRecommended = area.name === selectedArea.name;
                  // Custom Risk factor metrics based on canonical Free Fire hotdrops
                  const getLootRisk = (name: string) => {
                    switch (name) {
                      case 'Peak': return { loot: 'Extremo', risk: 'Crítico', color: '#f87171' };
                      case 'Clock Tower': return { loot: 'M. Alto', risk: 'Perigoso', color: '#ff5722' };
                      case 'Mill': return { loot: 'M. Alto', risk: 'Perigoso', color: '#ff5722' };
                      case 'Pochinok': return { loot: 'Alto', risk: 'Moderado', color: '#fbbf24' };
                      case 'Factory': return { loot: 'Alto', risk: 'Perigoso', color: '#ff5722' };
                      case 'Bimasakti Strip': return { loot: 'Médio', risk: 'Moderado', color: '#fbbf24' };
                      default: return { loot: 'Médio', risk: 'Baixo', color: '#34d399' };
                    }
                  };
                  const stats = getLootRisk(area.name);

                  return (
                    <button
                      id={`area-spot-${area.name.replace(' ', '-')}`}
                      key={area.name}
                      onClick={() => !ejected && setSelectedArea(area)}
                      className={`relative p-3 rounded-none border transition text-left flex items-center justify-between ${
                        isRecommended
                          ? 'bg-amber-500/10 border-amber-500 scale-[1.01] glow-yellow'
                          : 'bg-[#12131a] border-white/10 hover:bg-white/5'
                      } ${ejected ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-none bg-black/50 border border-white/10 flex items-center justify-center font-mono text-xs font-bold text-amber-500">
                          {area.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-display font-black text-xs uppercase tracking-wide text-white">{area.name}</h4>
                          <p className="text-[9px] text-[#64748b] font-mono">GRID: {area.x} , {area.y}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[8px] uppercase font-mono px-1.5 py-0.5 rounded-none mr-2 block md:inline font-bold" style={{ backgroundColor: `${stats.color}15`, color: stats.color, border: `1px solid ${stats.color}30` }}>
                          Loot: {stats.loot}
                        </span>
                        <span className="text-[9px] uppercase font-mono font-bold" style={{ color: stats.color }}>
                          {stats.risk}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Map metadata warning */}
            <div className="mt-4 p-3 bg-[#12131a] rounded-none border border-white/5 text-xs text-zinc-400 flex items-start space-x-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-500 self-start shrink-0" />
              <span className="font-mono text-[11px] leading-relaxed">
                <strong className="text-amber-500 font-bold uppercase">ALERTA TÁTICO:</strong> Peak e Clock Tower possuem a maior concentração de Bots agressivos e armas de Tier Alto. Recomendamos saltar em zonas isoladas se preferir sobrevivência passiva.
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Animated Map Parachute View */}
        <div className="lg:col-span-7 bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-none flex flex-col justify-between items-center relative overflow-hidden">
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-blue-500/40 pointer-events-none" />
          
          <AnimatePresence mode="wait">
            {!ejected ? (
              <motion.div
                key="plane-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full flex-1 flex flex-col justify-between items-center py-6"
              >
                {/* Bermuda visual blueprint grid */}
                <div className="relative w-full h-[280px] bg-black/40 border border-white/10 rounded-none overflow-hidden flex items-center justify-center">
                  
                  {/* Grid overlay */}
                  <div className="absolute inset-0 bg-zinc-950 opacity-40" style={{ backgroundImage: 'radial-gradient(#eab308 0.7px, transparent 0.7px)', backgroundSize: '24px 24px' }} />

                  {/* Locations Map markings */}
                  {BERMUDA_AREAS.slice(0, 5).map((area) => (
                    <div
                      key={area.name}
                      className="absolute p-1.5 border border-dashed border-white/10 bg-black/50 text-center rounded-none"
                      style={{
                        left: `${(area.x / 3000) * 80 + 10}%`,
                        top: `${(area.y / 3000) * 70 + 15}%`,
                      }}
                    >
                      <span className="text-[9px] text-[#94a3b8] block leading-none font-mono font-bold uppercase">{area.name}</span>
                    </div>
                  ))}

                  {/* Flight Plane Vector line */}
                  <div className="absolute w-[80%] h-[1px] bg-gradient-to-r from-transparent via-amber-500/60 to-transparent" />

                  {/* Plane Icon cruising */}
                  <motion.div
                    animate={{
                      x: [-150, 150],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 8,
                      ease: "linear"
                    }}
                    className="absolute z-10 bg-amber-500 text-black p-2.5 rounded-none shadow-lg glow-yellow flex items-center justify-center"
                  >
                    <Plane className="w-5 h-5 transform rotate-45" />
                  </motion.div>
                </div>

                <div className="text-center mt-4">
                  <h3 className="font-display font-black text-[10px] tracking-widest text-amber-500 uppercase mb-1">RECOMENDAÇÃO DE INGRESSO</h3>
                  <p className="font-display font-black text-2xl text-white uppercase tracking-tight italic">{selectedArea.name}</p>
                  <p className="text-xs text-zinc-400 mt-1 font-mono">Pressione SALTAR para iniciar queda livre no ponto selecionado.</p>
                </div>

                <motion.button
                  id="btn-parachute-eject"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleEject}
                  className="mt-4 w-56 h-14 bg-amber-500 hover:bg-amber-400 text-black font-display font-black text-lg tracking-widest uppercase border-l-4 border-blue-500 flex items-center justify-center gap-2 rounded-none cursor-pointer shadow-xl glow-yellow"
                >
                  <ArrowDown className="w-5 h-5 animate-bounce" />
                  <span>SALTAR</span>
                </motion.button>
              </motion.div>
            ) : (
              <motion.div
                key="falling-view"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full flex-1 flex flex-col justify-center items-center py-6"
              >
                {/* Parachuting Descent Visual with Rotated Diamond Radar */}
                <div className="relative w-full max-w-sm flex flex-col items-center">
                  
                  {/* Rotated Diamond Altitude Gauge */}
                  <div className="relative w-40 h-40 border-2 border-dashed border-blue-500/40 rotate-45 flex items-center justify-center mb-10 mt-4 shadow-xl">
                    <div className="absolute inset-2 border border-amber-500/20 animate-spin duration-[6000ms]" />
                    
                    {/* Rotate upright back for the text */}
                    <div className="text-center -rotate-45 relative z-10">
                      <p className="text-[9px] text-[#94a3b8] uppercase tracking-wider font-mono font-extrabold">ALTITUDE</p>
                      <p className="font-display font-black text-3.5xl text-blue-400 tracking-tighter">
                        {altitude}<span className="text-xs ml-0.5">M</span>
                      </p>
                      <p className="text-[8px] text-zinc-500 font-mono mt-0.5 uppercase">ALVO</p>
                      <p className="text-xs font-black text-amber-500 font-display tracking-tight uppercase leading-none mt-1">{selectedArea.name}</p>
                    </div>
                  </div>

                  {/* Falling indicators line block */}
                  <div className="w-full bg-[#12131a] h-2.5 overflow-hidden border border-white/10 rounded-none relative">
                    <motion.div 
                      className="bg-gradient-to-r from-amber-500 to-blue-400 h-full"
                      animate={{ width: `${(1500 - altitude) / 15}%` }}
                      transition={{ ease: "linear" }}
                    />
                  </div>

                  <div className="text-center mt-6">
                    <span className="text-xs uppercase bg-blue-500/10 border border-blue-500/20 text-blue-400 px-4 py-1 rounded-none font-black tracking-widest font-display animate-pulse">
                      PARAQUEDAS DISPARADO
                    </span>
                    <p className="text-[11px] text-[#94a3b8] font-mono mt-3 max-w-xs mx-auto leading-normal">
                      Ajustando prumo de aterrissagem em <span className="text-white font-bold">{selectedArea.name}</span>. Prepare-se para coleta de loot instantânea!
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
 
      </div>

      {/* Footer copyright space */}
      <footer className="relative z-10 w-full text-center py-2 mt-2 border-t border-white/5">
        <span className="text-[8px] text-zinc-650 font-mono tracking-widest uppercase font-bold">
          DIREITOS DE VOO • GRUPO MILITAR DE BERMUDA © FREE FIRE 2D CO.
        </span>
      </footer>
    </div>
  );
}
