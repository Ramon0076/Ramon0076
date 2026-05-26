import React, { useEffect, useRef, useState } from 'react';
import {
  MAP_SIZE,
  BERMUDA_AREAS,
  AVAILABLE_WEAPONS,
  CHARACTERS,
  CharacterId,
  LocationArea,
  Player,
  GameItem,
  Bullet,
  GlooWall,
  KillFeedEntry,
  MatchStats,
  ItemType,
  WeaponType,
  Weapon
} from '../types';
import { Shield, Flame, Activity, Compass, ChevronUp, ChevronDown, Plus, CornerDownRight, Hand, Navigation } from 'lucide-react';

interface GameCanvasProps {
  selectedCharId: CharacterId;
  selectedPetId: string;
  startingArea: LocationArea;
  onGameOver: (stats: MatchStats) => void;
}

// Generate realistic Brazilian bot names to mimic Free Fire lobbies
const BOT_NAMES = [
  'LOUD_Coringa', 'Cerol_X', 'Nobru_apelão', 'Bak_samurai', 'Fluxo_Syaz', 'Babi_FF', 'Voltan_queen', 'PlayHard',
  'LOUD_Thurzin', 'Dantes_capa', 'Cerol_da_aniquilação', 'Kroonos_god', 'Gid_BR', 'Vini_ff', 'Two9_mito',
  'Peu_sz', 'Ubi_capinha', 'Snoob_99', 'Ghost_atirador', 'Mestre_Platina', 'Calça_Angelical', 'Gelin_Rapido',
  'AWM_Sniper', 'M1014_Rush', 'Bermuda_King', 'P90_Slayer', 'Capa_De_Perto', 'Zé_Guarita', 'Loot_Boxer', 
  'Safe_Zone_Runner', 'Drop_Hunter', 'Mestre_Solo', 'Capinha_Triste', 'Babu_Gamer', 'Zica_do_Corta',
  'Kelson_Costa', 'Tropa_do_Urso', 'Free_Fire_BR', 'Pro_Player_BR', 'Dá_o_Call', 'Vem_X1', 'Desert_Eagle_God',
  'Gelo_Na_Cara', 'Dudu_da_AR', 'Mirei_Capa', 'Sombra_Mestra', 'Velocidade_Kelly', 'Inimigo_Do_Gelo', 'Aura_Alok'
];

export default function GameCanvas({ selectedCharId, selectedPetId, startingArea, onGameOver }: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Game Core States
  const [player, setPlayer] = useState<Player | null>(null);
  const [alivePlayersCount, setAlivePlayersCount] = useState(50);
  const [kills, setKills] = useState(0);
  const [killFeed, setKillFeed] = useState<KillFeedEntry[]>([]);
  const [gameTime, setGameTime] = useState(0); // in seconds
  const [safeZone, setSafeZone] = useState({ x: 1500, y: 1500, currentRadius: 1600, targetRadius: 1600, shrinkTimer: 30 });
  const [activeWeapon, setActiveWeapon] = useState<Weapon | null>(null);

  // Refs to hold mutable real-time state for the high speed animation loop
  const gameStateRef = useRef<{
    player: Player;
    bots: Player[];
    items: GameItem[];
    bullets: Bullet[];
    glooWalls: GlooWall[];
    safeZone: { x: number; y: number; currentRadius: number; targetRadius: number; shrinkTimer: number };
    killFeed: KillFeedEntry[];
    mapObstacles: { x: number; y: number; width: number; height: number; type: 'building' | 'rock' | 'tree' }[];
    keys: { [key: string]: boolean };
    mouse: { x: number; y: number; isDown: boolean; clientX: number; clientY: number };
    lastFrameTime: number;
    gameEnded: boolean;
    damageDealt: number;
    matchStartTime: number;
    joystick: { isActive: boolean; startX: number; startY: number; curX: number; curY: number; vx: number; vy: number };
    shootJoystick: { isActive: boolean; startX: number; startY: number; curX: number; curY: number; angle: number };
  }>({
    player: null as any,
    bots: [],
    items: [],
    bullets: [],
    glooWalls: [],
    safeZone: { x: 1500, y: 1500, currentRadius: 1600, targetRadius: 1600, shrinkTimer: 30 },
    killFeed: [],
    mapObstacles: [],
    keys: {},
    mouse: { x: 0, y: 0, isDown: false, clientX: 0, clientY: 0 },
    lastFrameTime: 0,
    gameEnded: false,
    damageDealt: 0,
    matchStartTime: 0,
    joystick: { isActive: false, startX: 0, startY: 0, curX: 0, curY: 0, vx: 0, vy: 0 },
    shootJoystick: { isActive: false, startX: 0, startY: 0, curX: 0, curY: 0, angle: 0 }
  });

  // Sound cues simulated visually via floating texts
  const [visualSoundCues, setVisualSoundCues] = useState<{ id: string; x: number; y: number; text: string; color: string; duration: number }[]>([]);
  const visualSoundCuesRef = useRef<typeof visualSoundCues>([]);

  // Add a visual sound cue helper
  const addSoundCue = (x: number, y: number, text: string, color: string = '#ff5722') => {
    const id = Math.random().toString();
    visualSoundCuesRef.current.push({ id, x, y, text, color, duration: 60 }); // 1 second duration
    setVisualSoundCues([...visualSoundCuesRef.current]);
  };

  // Setup / Initialization
  useEffect(() => {
    const char = CHARACTERS.find(c => c.id === selectedCharId) || CHARACTERS[0];
    
    // 1. Setup Obstacles/Buildings across map
    const obstacles: typeof gameStateRef.current.mapObstacles = [];
    // Place buildings at named Bermuda locations
    BERMUDA_AREAS.forEach(area => {
      // Place 2 big concrete structures + trees around each area core
      obstacles.push({ x: area.x - 60, y: area.y - 60, width: 120, height: 120, type: 'building' });
      obstacles.push({ x: area.x + 100, y: area.y - 100, width: 80, height: 80, type: 'building' });
      obstacles.push({ x: area.x - 140, y: area.y + 80, width: 90, height: 90, type: 'building' });
      
      // Some trees & rocks
      for (let i = 0; i < 5; i++) {
        const offsetAng = (i / 5) * Math.PI * 2;
        const dist = 140 + Math.random() * 80;
        obstacles.push({
          x: area.x + Math.cos(offsetAng) * dist,
          y: area.y + Math.sin(offsetAng) * dist,
          width: 25,
          height: 25,
          type: Math.random() > 0.4 ? 'tree' : 'rock'
        });
      }
    });

    // Add some random wild rocks and trees in between areas
    for (let i = 0; i < 40; i++) {
      obstacles.push({
        x: Math.random() * (MAP_SIZE - 200) + 100,
        y: Math.random() * (MAP_SIZE - 200) + 100,
        width: 30,
        height: 30,
        type: Math.random() > 0.5 ? 'tree' : 'rock'
      });
    }

    // 2. Spawn 120 Loot Items randomly on the map (concentrated near areas)
    const spawnedItems: GameItem[] = [];
    const lootItems = [
      { name: 'M1014 (Calibre 12)', type: ItemType.WEAPON, weaponData: AVAILABLE_WEAPONS.find(w => w.id === 'm1014'), value: 6 },
      { name: 'SCAR AR', type: ItemType.WEAPON, weaponData: AVAILABLE_WEAPONS.find(w => w.id === 'scar'), value: 30 },
      { name: 'MP40 SMG', type: ItemType.WEAPON, weaponData: AVAILABLE_WEAPONS.find(w => w.id === 'mp40'), value: 40 },
      { name: 'AWM Sniper', type: ItemType.WEAPON, weaponData: AVAILABLE_WEAPONS.find(w => w.id === 'awm'), value: 5 },
      { name: 'Munição AR', type: ItemType.AMMO, value: 60 },
      { name: 'Munição SMG', type: ItemType.AMMO, value: 80 },
      { name: 'Munição Escopeta', type: ItemType.AMMO, value: 12 },
      { name: 'Colete Nível 1', type: ItemType.VEST, value: 1 },
      { name: 'Colete Nível 2', type: ItemType.VEST, value: 2 },
      { name: 'Colete Nível 3', type: ItemType.VEST, value: 3 },
      { name: 'Capacete Nível 1', type: ItemType.HELMET, value: 1 },
      { name: 'Capacete Nível 2', type: ItemType.HELMET, value: 2 },
      { name: 'Capacete Nível 3', type: ItemType.HELMET, value: 3 },
      { name: 'Kit Médico', type: ItemType.MEDKIT, value: 1 },
      { name: 'Granada de Gel', type: ItemType.GLOO_WALL, value: 1 },
      { name: 'Cogumelo Nível 2', type: ItemType.MUSHROOM, value: 50 },
    ];

    // Distribute loot around named areas primarily
    BERMUDA_AREAS.forEach(area => {
      for (let i = 0; i < 10; i++) {
        const itemTemplate = lootItems[Math.floor(Math.random() * lootItems.length)];
        const rx = area.x + (Math.random() - 0.5) * (area.radius * 1.5);
        const ry = area.y + (Math.random() - 0.5) * (area.radius * 1.5);
        spawnedItems.push({
          id: `item-${Math.random()}`,
          x: Math.min(Math.max(rx, 50), MAP_SIZE - 50),
          y: Math.min(Math.max(ry, 50), MAP_SIZE - 50),
          type: itemTemplate.type,
          name: itemTemplate.name,
          value: itemTemplate.value,
          weaponData: itemTemplate.weaponData,
          radius: 14
        });
      }
    });

    // Plus some generic loot in the fields
    for (let i = 0; i < 60; i++) {
      const itemTemplate = lootItems[Math.floor(Math.random() * lootItems.length)];
      spawnedItems.push({
        id: `item-wild-${Math.random()}`,
        x: Math.random() * (MAP_SIZE - 200) + 100,
        y: Math.random() * (MAP_SIZE - 200) + 100,
        type: itemTemplate.type,
        name: itemTemplate.name,
        value: itemTemplate.value,
        weaponData: itemTemplate.weaponData,
        radius: 14
      });
    }

    // 3. Initialize Human Player near landing starting area
    const heroSpeedBase = 4;
    const heroSpeed = heroSpeedBase * (1 + (char.bonusSpeed || 0));
    const initialPlayer: Player = {
      id: 'player-hero',
      name: 'Você (Lenda)',
      isBot: false,
      x: startingArea.x + (Math.random() - 0.5) * 100,
      y: startingArea.y + (Math.random() - 0.5) * 100,
      angle: 0,
      health: 200,
      maxHealth: 200,
      ep: 30, // Starts with some EP
      maxEp: 200,
      shield: 0,
      vestLevel: 0,
      helmetLevel: 0,
      medkits: 2, // Starts with 2 medkits for survivability
      glooWalls: 2, // Starts with 2 gloo walls for quick cover
      activeWeaponId: null,
      ammo: { [WeaponType.AR]: 30, [WeaponType.SMG]: 40, [WeaponType.SHOTGUN]: 6, [WeaponType.SNIPER]: 5 },
      weapons: [],
      characterId: selectedCharId,
      skillCooldownLeft: 0,
      skillActiveDuration: 0,
      kills: 0,
      color: '#ff5722',
      status: 'ALIVE',
      lastShotTime: 0
    };

    // 4. Spawn 49 Bots with random placement, characters, and basic status
    const initialBots: Player[] = [];
    for (let i = 0; i < 49; i++) {
      const randomArea = BERMUDA_AREAS[Math.floor(Math.random() * BERMUDA_AREAS.length)];
      const botChar = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
      const bx = randomArea.x + (Math.random() - 0.5) * (randomArea.radius * 2);
      const by = randomArea.y + (Math.random() - 0.5) * (randomArea.radius * 2);
      
      initialBots.push({
        id: `bot-${i}`,
        name: BOT_NAMES[i % BOT_NAMES.length],
        isBot: true,
        x: Math.min(Math.max(bx, 100), MAP_SIZE - 100),
        y: Math.min(Math.max(by, 100), MAP_SIZE - 100),
        angle: Math.random() * Math.PI * 2,
        health: 200,
        maxHealth: 200,
        ep: 0,
        maxEp: 200,
        shield: 0,
        vestLevel: Math.floor(Math.random() * 3),
        helmetLevel: Math.floor(Math.random() * 3),
        medkits: Math.floor(Math.random() * 3),
        glooWalls: Math.floor(Math.random() * 3),
        activeWeaponId: null,
        ammo: { [WeaponType.AR]: 60, [WeaponType.SMG]: 80, [WeaponType.SHOTGUN]: 12, [WeaponType.SNIPER]: 10 },
        weapons: [],
        characterId: botChar.id,
        skillCooldownLeft: 0,
        skillActiveDuration: 0,
        kills: 0,
        color: botChar.color,
        status: 'ALIVE',
        aiState: 'WANDERING',
        targetX: Math.random() * MAP_SIZE,
        targetY: Math.random() * MAP_SIZE,
        lastShotTime: 0
      });
    }

    // Assign starting weapons to bots so they are challenging immediately
    const startWeapons = [AVAILABLE_WEAPONS[0], AVAILABLE_WEAPONS[1], AVAILABLE_WEAPONS[2]];
    initialBots.forEach(bot => {
      const w = startWeapons[Math.floor(Math.random() * startWeapons.length)];
      bot.weapons = [w];
      bot.activeWeaponId = w.id;
    });

    // Update state ref
    gameStateRef.current = {
      player: initialPlayer,
      bots: initialBots,
      items: spawnedItems,
      bullets: [],
      glooWalls: [],
      safeZone: { x: 1500, y: 1500, currentRadius: 1650, targetRadius: 1650, shrinkTimer: 45 },
      killFeed: [{ id: 'matchstart', killer: 'AEROPORTO', killerColor: '#3b82f6', victim: 'PARTIDA', victimColor: '#ffbb00', weapon: 'QUEDA LIVRE', timestamp: Date.now() }],
      mapObstacles: obstacles,
      keys: {},
      mouse: { x: 0, y: 0, isDown: false, clientX: 0, clientY: 0 },
      lastFrameTime: Date.now(),
      gameEnded: false,
      damageDealt: 0,
      matchStartTime: Date.now(),
      joystick: { isActive: false, startX: 0, startY: 0, curX: 0, curY: 0, vx: 0, vy: 0 },
      shootJoystick: { isActive: false, startX: 0, startY: 0, curX: 0, curY: 0, angle: 0 }
    };

    setPlayer(initialPlayer);
    setKillFeed(gameStateRef.current.killFeed);

    // Initial message
    addSoundCue(initialPlayer.x, initialPlayer.y - 40, 'POUSO REALIZADO!', '#00ffc4');

  }, [selectedCharId, selectedPetId, startingArea]);

  // Handle Event Listeners for Movement Keyboard Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      gameStateRef.current.keys[k] = true;

      // Quick activation bindings
      if (k === 'q' || k === ' ') {
        triggerActiveSkill();
      }
      if (k === 'g') {
        deployPlayerGlooWall();
      }
      if (k === 'h') {
        healPlayer();
      }
      if (k === 'c') {
        toggleCrouch();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      gameStateRef.current.keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [player]);

  // Handle Mouse movement/rotation angles relative to viewport
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const cliX = e.clientX - rect.left;
      const cliY = e.clientY - rect.top;
      
      gameStateRef.current.mouse.clientX = cliX;
      gameStateRef.current.mouse.clientY = cliY;
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0) { // Left Click
        gameStateRef.current.mouse.isDown = true;
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        gameStateRef.current.mouse.isDown = false;
      }
    };

    // Use passive false to override normal scroll if dragging
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  // Joystick handlers for Touch Devices (Responsive adaptation)
  const handleTouchStart = (e: React.TouchEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const tx = touch.clientX - rect.left;
      const ty = touch.clientY - rect.top;

      // Left half of screen sets physical movement joystick
      if (tx < rect.width / 2) {
        gameStateRef.current.joystick = {
          isActive: true,
          startX: tx,
          startY: ty,
          curX: tx,
          curY: ty,
          vx: 0,
          vy: 0
        };
      } else {
        // Right half of screen sets shooting/aim joystick
        gameStateRef.current.shootJoystick = {
          isActive: true,
          startX: tx,
          startY: ty,
          curX: tx,
          curY: ty,
          angle: 0
        };
        gameStateRef.current.mouse.isDown = true;
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const tx = touch.clientX - rect.left;
      const ty = touch.clientY - rect.top;

      const j = gameStateRef.current.joystick;
      const sj = gameStateRef.current.shootJoystick;

      if (j.isActive && tx < rect.width / 2) {
        const dx = tx - j.startX;
        const dy = ty - j.startY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 60;

        let curX = tx;
        let curY = ty;
        if (dist > maxDist) {
          curX = j.startX + (dx / dist) * maxDist;
          curY = j.startY + (dy / dist) * maxDist;
        }

        gameStateRef.current.joystick = {
          ...j,
          curX,
          curY,
          vx: (curX - j.startX) / maxDist,
          vy: (curY - j.startY) / maxDist
        };
      } else if (sj.isActive) {
        const dx = tx - sj.startX;
        const dy = ty - sj.startY;
        const angle = Math.atan2(dy, dx);

        gameStateRef.current.shootJoystick = {
          ...sj,
          curX: tx,
          curY: ty,
          angle
        };
        // Update hero face angle
        gameStateRef.current.player.angle = angle;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const tx = touch.clientX - rect.left;

      if (tx < rect.width / 2) {
        gameStateRef.current.joystick.isActive = false;
        gameStateRef.current.joystick.vx = 0;
        gameStateRef.current.joystick.vy = 0;
      } else {
        gameStateRef.current.shootJoystick.isActive = false;
        gameStateRef.current.mouse.isDown = false;
      }
    }
  };

  // Sound cue duration manager and frame updates
  useEffect(() => {
    const cueTimer = setInterval(() => {
      visualSoundCuesRef.current = visualSoundCuesRef.current
        .map(cue => ({ ...cue, duration: cue.duration - 1 }))
        .filter(cue => cue.duration > 0);
      setVisualSoundCues([...visualSoundCuesRef.current]);
    }, 100);
    return () => clearInterval(cueTimer);
  }, []);

  // Use passive timing generator for safe zone countdown updates
  useEffect(() => {
    const timer = setInterval(() => {
      if (gameStateRef.current.gameEnded) return;

      setGameTime(prev => prev + 1);

      // Decrement Shrink countdown or trigger shrink
      const sz = gameStateRef.current.safeZone;
      if (sz.shrinkTimer > 1) {
        gameStateRef.current.safeZone.shrinkTimer -= 1;
        setSafeZone({ ...gameStateRef.current.safeZone });
      } else {
        // Trigger shrinking!
        const nextRadiuses = [1600, 1100, 700, 400, 150, 50];
        let nextIndex = nextRadiuses.findIndex(r => r < sz.currentRadius);
        if (nextIndex === -1) nextIndex = nextRadiuses.length - 1;

        const targetRadius = nextRadiuses[nextIndex];
        
        // Randomize next center slightly to force players to travel!
        const maxOffset = (sz.currentRadius - targetRadius) * 0.4;
        const angle = Math.random() * Math.PI * 2;
        const nextX = Math.min(Math.max(sz.x + Math.cos(angle) * maxOffset, 400), MAP_SIZE - 400);
        const nextY = Math.min(Math.max(sz.y + Math.sin(angle) * maxOffset, 400), MAP_SIZE - 400);

        gameStateRef.current.safeZone = {
          x: nextX,
          y: nextY,
          currentRadius: sz.currentRadius,
          targetRadius: targetRadius,
          shrinkTimer: 45 // Next phase delay
        };

        setSafeZone({ ...gameStateRef.current.safeZone });
        addSoundCue(gameStateRef.current.player.x, gameStateRef.current.player.y - 65, 'A GÁS ESTÁ FECHANDO!', '#ef4444');
      }

      // Mr. Waggor Pet logic: Gives free Gloo Wall every 30s if player has fewer than 2
      if (selectedPetId === 'mr_waggor' && gameTime % 30 === 0) {
        if (gameStateRef.current.player.glooWalls < 2) {
          gameStateRef.current.player.glooWalls += 1;
          setPlayer({ ...gameStateRef.current.player });
          addSoundCue(gameStateRef.current.player.x, gameStateRef.current.player.y - 30, '+1 GEL (MR. WAGGOR)', '#00e5ff');
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [gameTime, selectedPetId]);

  // Main high speed Canvas Loop for Physics, AI & Drawing
  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Game loop tick
    const loop = () => {
      const now = Date.now();
      const dt = now - gameStateRef.current.lastFrameTime;
      gameStateRef.current.lastFrameTime = now;

      // 1. UPDATE GAME PHYSICS
      if (!gameStateRef.current.gameEnded) {
        updateGamePhysics(dt);
      }

      // 2. DRAW GAME FOR VIEWPORT
      drawGame(ctx);

      animationFrameId = requestAnimationFrame(loop);
    };

    loop();
    return () => cancelAnimationFrame(animationFrameId);
  }, [player]);

  // Action methods
  const toggleCrouch = () => {
    const hero = gameStateRef.current.player;
    if (!hero) return;
    const isNowCrouching = !hero.isCrouching;
    hero.isCrouching = isNowCrouching;
    addSoundCue(hero.x, hero.y - 40, isNowCrouching ? 'AGACHAR' : 'EM PÉ', isNowCrouching ? '#fbbf24' : '#ffffff');
    gameStateRef.current.player = { ...hero };
    setPlayer({ ...hero });
  };

  const healPlayer = () => {
    const hero = gameStateRef.current.player;
    if (hero.health >= hero.maxHealth) {
      addSoundCue(hero.x, hero.y - 40, 'VIDA MÁXIMA!', '#3b82f6');
      return;
    }
    if (hero.medkits > 0) {
      hero.medkits -= 1;
      hero.health = Math.min(hero.health + 80, hero.maxHealth); // Heals 80 HP
      addSoundCue(hero.x, hero.y - 40, '+80 HP (Soro de Cura)', '#4caf50');
      
      gameStateRef.current.player = { ...hero };
      setPlayer({ ...hero });
    } else {
      addSoundCue(hero.x, hero.y - 40, 'SEM KITS DE CURA!', '#ef4444');
    }
  };

  const deployPlayerGlooWall = () => {
    const hero = gameStateRef.current.player;
    if (hero.glooWalls > 0) {
      hero.glooWalls -= 1;
      
      const distance = 55;
      const wallX = hero.x + Math.cos(hero.angle) * distance;
      const wallY = hero.y + Math.sin(hero.angle) * distance;

      gameStateRef.current.glooWalls.push({
        id: `gloo-${Math.random()}`,
        x: wallX,
        y: wallY,
        angle: hero.angle,
        health: 400,
        maxHealth: 400,
        radius: 35,
        timeToLive: 20000 // Lasts 20 seconds
      });
      
      addSoundCue(hero.x, hero.y - 45, 'PAREDE DE GELO!', '#00e5ff');
      gameStateRef.current.player = { ...hero };
      setPlayer({ ...hero });
    } else {
      addSoundCue(hero.x, hero.y - 40, 'SEM PAREDES DE GELO!', '#ef4444');
    }
  };

  const triggerActiveSkill = () => {
    const hero = gameStateRef.current.player;
    if (hero.skillCooldownLeft > 0) {
      addSoundCue(hero.x, hero.y - 40, 'RECARREGANDO HABILIDADE', '#ffea00');
      return;
    }

    const char = CHARACTERS.find(c => c.id === selectedCharId);
    if (!char || char.skillType === 'PASSIVE') return;

    if (char.id === CharacterId.ALOK) {
      hero.skillActiveDuration = 300; // 5 seconds (60fps * 5)
      hero.skillCooldownLeft = char.skillCooldown * 60; // cooldown in frames
      addSoundCue(hero.x, hero.y - 45, 'DJ ALOK: SOM ATIVO!', '#00e5ff');
    } else if (char.id === CharacterId.CHRONO) {
      hero.skillActiveDuration = 240; // 4 seconds
      hero.skillCooldownLeft = char.skillCooldown * 60;
      hero.shield = 400; // Gives 400 Shield absorption points!
      hero.shieldActive = true;
      addSoundCue(hero.x, hero.y - 45, 'BARREIRA ELETROMAGNÉTICA!', '#ea00ff');
    }

    gameStateRef.current.player = { ...hero };
    setPlayer({ ...hero });
  };

  const switchWeapon = (weaponIndex: number) => {
    const hero = gameStateRef.current.player;
    if (hero.weapons.length > weaponIndex) {
      hero.activeWeaponId = hero.weapons[weaponIndex].id;
      setActiveWeapon(hero.weapons[weaponIndex]);
      setPlayer({ ...hero });
      addSoundCue(hero.x, hero.y - 35, `EQUIPOU ${hero.weapons[weaponIndex].name}`, '#ffc107');
    }
  };

  // Interactive core game cycle (Game tick)
  function updateGamePhysics(dt: number) {
    const state = gameStateRef.current;
    if (!state.player) return;

    const hero = state.player;

    // Keep timers running (skill durations / cooldowns)
    if (hero.skillCooldownLeft > 0) hero.skillCooldownLeft--;
    if (hero.skillActiveDuration > 0) {
      hero.skillActiveDuration--;
      if (hero.skillActiveDuration <= 0) {
        hero.shieldActive = false;
        hero.shield = 0;
      }
      // Alok Aura healing: heals HP continuously while active
      if (selectedCharId === CharacterId.ALOK && hero.skillActiveDuration % 12 === 0) { // heals roughly 5 HP every 12 frames
        hero.health = Math.min(hero.health + 1, hero.maxHealth);
      }
    }

    // EP Mushroom Conversion to HP (passive auto restoration)
    if (hero.health < hero.maxHealth && hero.ep > 0) {
      const healAmount = 0.5; // heals some HP
      hero.health = Math.min(hero.health + healAmount, hero.maxHealth);
      hero.ep = Math.max(hero.ep - healAmount, 0);
    }

    // 1. EXERCISE USER / PLAYER INPUT FOR MOVING
    let mx = 0;
    let my = 0;

    if (state.keys['w'] || state.keys['arrowup']) my -= 1;
    if (state.keys['s'] || state.keys['arrowdown']) my += 1;
    if (state.keys['a'] || state.keys['arrowleft']) mx -= 1;
    if (state.keys['d'] || state.keys['arrowright']) mx += 1;

    // Normalize diagonal movement speed
    let inputMagnitude = Math.sqrt(mx * mx + my * my);
    let vx = 0;
    let vy = 0;

    const charSpec = CHARACTERS.find(c => c.id === selectedCharId);
    let currentSpeed = 3.8;
    // Add character-level movement bonuses
    if (charSpec?.id === CharacterId.KELLY) {
      currentSpeed += 3 * (charSpec.bonusSpeed || 0);
    }
    if (selectedCharId === CharacterId.ALOK && hero.skillActiveDuration > 0) {
      currentSpeed += 1.2; // Alok speed boost
    }

    if (hero.isCrouching) {
      currentSpeed *= 0.5; // moves 50% slower when crouching
    }

    if (inputMagnitude > 0) {
      vx = (mx / inputMagnitude) * currentSpeed;
      vy = (my / inputMagnitude) * currentSpeed;
    } else if (state.joystick.isActive) {
      // Joystick movement fallback
      vx = state.joystick.vx * currentSpeed;
      vy = state.joystick.vy * currentSpeed;
    }

    // Attempt moving player with collision verification against Map Obstacles and Walls
    const nextPlayerX = Math.min(Math.max(hero.x + vx, 20), MAP_SIZE - 20);
    const nextPlayerY = Math.min(Math.max(hero.y + vy, 20), MAP_SIZE - 20);

    let collides = false;
    // Checking collision against obstacles (Buildings, rocks, etc.)
    for (const obs of state.mapObstacles) {
      if (
        nextPlayerX + 15 > obs.x &&
        nextPlayerX - 15 < obs.x + obs.width &&
        nextPlayerY + 15 > obs.y &&
        nextPlayerY - 15 < obs.y + obs.height
      ) {
        collides = true;
        break;
      }
    }

    // Checking collision against active Gloo Walls
    for (const wall of state.glooWalls) {
      const dx = nextPlayerX - wall.x;
      const dy = nextPlayerY - wall.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < wall.radius + 15) {
        collides = true;
        break;
      }
    }

    if (!collides) {
      hero.x = nextPlayerX;
      hero.y = nextPlayerY;
    }

    // Facing Angle update (relative to cursor crosshair position)
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect && !state.shootJoystick.isActive) {
      // Direct mouse aiming
      const mouseWorldX = hero.x + (state.mouse.clientX - rect.width / 2);
      const mouseWorldY = hero.y + (state.mouse.clientY - rect.height / 2);
      hero.angle = Math.atan2(mouseWorldY - hero.y, mouseWorldX - hero.x);
    }

    // Player Shooting Logic
    const activeWeaponObj = hero.weapons.find(w => w.id === hero.activeWeaponId);
    if (state.mouse.isDown && activeWeaponObj) {
      const nowTime = Date.now();
      if (nowTime - hero.lastShotTime >= activeWeaponObj.fireRate) {
        // Fire bullet!
        const ammoType = activeWeaponObj.type;
        const currentAmmo = hero.ammo[ammoType] || 0;

        if (currentAmmo > 0) {
          hero.ammo[ammoType] = currentAmmo - 1;
          hero.lastShotTime = nowTime;

          // Spread accuracy factor
          const spreadFactor = activeWeaponObj.accuracy;
          const spreadAng = (Math.random() - 0.5) * spreadFactor;
          const finalAngle = hero.angle + spreadAng;

          const bulletSpeed = 12;
          const bulletDamage = activeWeaponObj.damage * (1 + (selectedCharId === CharacterId.HAYATO ? (1 - (hero.health / hero.maxHealth)) * 0.35 : 0));

          state.bullets.push({
            id: `bullet-${Math.random()}`,
            x: hero.x + Math.cos(hero.angle) * 20,
            y: hero.y + Math.sin(hero.angle) * 20,
            vx: Math.cos(finalAngle) * bulletSpeed,
            vy: Math.sin(finalAngle) * bulletSpeed,
            damage: Math.round(bulletDamage),
            rangeLeft: activeWeaponObj.range,
            isPlayerBullet: true,
            ownerId: hero.id
          });

          addSoundCue(hero.x, hero.y, `TIRO ${activeWeaponObj.name}`, '#ffc107');
        } else {
          // Empty clip trigger warning
          addSoundCue(hero.x, hero.y - 35, 'SEM MUNIÇÃO!', '#ef4444');
          hero.lastShotTime = nowTime + 1000; // Penality delay to alert player
        }
      }
    }

    // 2. LOOT COLLISION MECHANISMS & PICKUPS
    state.items = state.items.filter(item => {
      const dx = hero.x - item.x;
      const dy = hero.y - item.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < item.radius + 15) {
        // Player picked up item! Apply rewards
        applyLootToPlayer(item, hero);
        return false;
      }
      return true;
    });

    // 3. SECURE BULLETS PROPAGATION & IMPACT DETECTION
    state.bullets = state.bullets.filter(bullet => {
      bullet.x += bullet.vx;
      bullet.y += bullet.vy;
      bullet.rangeLeft -= Math.sqrt(bullet.vx * bullet.vx + bullet.vy * bullet.vy);

      if (bullet.rangeLeft <= 0) return false;

      // Bullet impact collision against Gloo Walls
      for (const wall of state.glooWalls) {
        const dx = bullet.x - wall.x;
        const dy = bullet.y - wall.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < wall.radius) {
          wall.health -= bullet.damage;
          return false; // Bullets absorbed by wall!
        }
      }

      // Bullets hitting physical buildings
      for (const obs of state.mapObstacles) {
        if (
          bullet.x > obs.x &&
          bullet.x < obs.x + obs.width &&
          bullet.y > obs.y &&
          bullet.y < obs.y + obs.height
        ) {
          return false; // Blocked by house/rock
        }
      }

      // Check if player bullet hits bots
      if (bullet.isPlayerBullet) {
        for (const bot of state.bots) {
          if (bot.status === 'DEAD') continue;
          const dx = bullet.x - bot.x;
          const dy = bullet.y - bot.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 18) { // Hit bot!
            let damage = bullet.damage;
            // Armor damage reduction standard: Coletes reduction levels
            if (bot.vestLevel === 1) damage = Math.round(damage * 0.85);
            if (bot.vestLevel === 2) damage = Math.round(damage * 0.70);
            if (bot.vestLevel === 3) damage = Math.round(damage * 0.55);

            bot.health -= damage;
            state.damageDealt += damage;
            addSoundCue(bot.x, bot.y - 20, `-${damage}`, '#ffd600'); // Show damage numbers!

            if (bot.health <= 0) {
              bot.status = 'DEAD';
              hero.kills += 1;
              setKills(hero.kills);

              // Detective Panda Pet Perk: gives HP on kill
              if (selectedPetId === 'detective_panda') {
                hero.health = Math.min(hero.health + 20, hero.maxHealth);
                addSoundCue(hero.x, hero.y - 40, '+20 HP (PET DETETIVE PANDA)', '#10b981');
              }

              // Create death loot box where bot dies
              state.items.push({
                id: `lootbox-${Math.random()}`,
                x: bot.x,
                y: bot.y,
                type: ItemType.MEDKIT,
                name: `Lootbox de ${bot.name}`,
                value: 2,
                radius: 16
              });

              // Add to killfeed
              triggerKillFeed(hero.name, hero.color, bot.name, bot.color, activeWeaponObj?.name || 'Soco');
            }
            return false;
          }
        }
      } else {
        // Bot bullet hits player
        const dx = bullet.x - hero.x;
        const dy = bullet.y - hero.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 18) {
          // If Chrono Shield active, blocks!
          if (hero.shieldActive && hero.shield > 0) {
            hero.shield = Math.max(hero.shield - bullet.damage, 0);
            addSoundCue(hero.x, hero.y - 20, `BLOQUEADO!`, '#ea00ff');
            return false;
          }

          let damage = bullet.damage;
          // Apply Vest & Helmet reduction
          if (hero.vestLevel === 1) damage = Math.round(damage * 0.85);
          if (hero.vestLevel === 2) damage = Math.round(damage * 0.70);
          if (hero.vestLevel === 3) damage = Math.round(damage * 0.55);

          hero.health -= damage;
          addSoundCue(hero.x, hero.y - 20, `-${damage}`, '#ef4444');

          if (hero.health <= 0) {
            hero.status = 'DEAD';
            triggerKillFeed(bullet.ownerId, '#e91e63', hero.name, hero.color, 'Fuzilamento');
            handleEndMatch(false);
          }
          return false;
        }
      }

      return true;
    });

    // 4. BOTS COMBAT AI & SIMULATION
    state.bots.forEach(bot => {
      if (bot.status === 'DEAD') return;

      // EP Regeneration or cooldown tick for active bots
      if (bot.health < bot.maxHealth && bot.medkits > 0 && Math.random() < 0.005) {
        bot.medkits -= 1;
        bot.health = Math.min(bot.health + 85, bot.maxHealth);
        addSoundCue(bot.x, bot.y - 30, `Medkit (Bot)`, '#4caf50');
      }

      // Check distance to Safe Zone center
      const toZoneX = state.safeZone.x - bot.x;
      const toZoneY = state.safeZone.y - bot.y;
      const distToZone = Math.sqrt(toZoneX * toZoneX + toZoneY * toZoneY);

      if (distToZone > state.safeZone.currentRadius && Math.random() < 0.1) {
        bot.aiState = 'RUNNING_TO_ZONE';
        bot.targetX = state.safeZone.x + (Math.random() - 0.5) * (state.safeZone.currentRadius * 0.6);
        bot.targetY = state.safeZone.y + (Math.random() - 0.5) * (state.safeZone.currentRadius * 0.6);
      }

      // Decider logic for Wandering status
      if (!bot.targetX || Math.abs(bot.x - bot.targetX) < 40) {
        bot.aiState = 'WANDERING';
        bot.targetX = bot.x + (Math.random() - 0.5) * 500;
        bot.targetY = bot.y + (Math.random() - 0.5) * 500;
        
        // Boundaries checks
        bot.targetX = Math.min(Math.max(bot.targetX, 100), MAP_SIZE - 100);
        bot.targetY = Math.min(Math.max(bot.targetY, 100), MAP_SIZE - 100);
      }

      // Move bot towards AI target coordinate vector
      const dxCmd = bot.targetX - bot.x;
      const dyCmd = bot.targetY - bot.y;
      const distCmd = Math.sqrt(dxCmd * dxCmd + dyCmd * dyCmd);
      if (distCmd > 5) {
        const botSpeed = 3.1;
        bot.angle = Math.atan2(dyCmd, dxCmd);
        bot.x = Math.min(Math.max(bot.x + Math.cos(bot.angle) * botSpeed, 50), MAP_SIZE - 50);
        bot.y = Math.min(Math.max(bot.y + Math.sin(bot.angle) * botSpeed, 50), MAP_SIZE - 50);
      }

      // Shooting AI: Search for nearest combatants (Player or other Bots) in range
      let enemyTarget: Player | null = null;
      let minDist = 300; // Attack range threshold

      // Check distance to Human Player
      const distToHero = Math.sqrt((bot.x - hero.x) * (bot.x - hero.x) + (bot.y - hero.y) * (bot.y - hero.y));
      const canDetectHero = distToHero < (hero.isCrouching ? 140 : minDist);
      if (canDetectHero) {
        enemyTarget = hero;
        minDist = distToHero;
      }

      // Check distance to other bots to simulate bot-vs-bot BR warfare
      state.bots.forEach(otherBot => {
        if (otherBot.id === bot.id || otherBot.status === 'DEAD') return;
        const bdx = bot.x - otherBot.x;
        const bdy = bot.y - otherBot.y;
        const bdist = Math.sqrt(bdx * bdx + bdy * bdy);

        if (bdist < minDist) {
          enemyTarget = otherBot;
          minDist = bdist;
        }
      });

      if (enemyTarget && enemyTarget.status === 'ALIVE') {
        bot.aiState = 'ATTACKING';
        bot.angle = Math.atan2(enemyTarget.y - bot.y, enemyTarget.x - bot.x);

        // Bots firing speed rate
        const nowTime = Date.now();
        if (nowTime - bot.lastShotTime > 750 + Math.random() * 800) {
          bot.lastShotTime = nowTime;

          const botW = AVAILABLE_WEAPONS[Math.floor(Math.random() * 3)];
          state.bullets.push({
            id: `bullet-${Math.random()}`,
            x: bot.x + Math.cos(bot.angle) * 20,
            y: bot.y + Math.sin(bot.angle) * 20,
            vx: Math.cos(bot.angle) * 10.5,
            vy: Math.sin(bot.angle) * 10.5,
            damage: Math.round(botW.damage * 0.75), // slightly watered down bot damage for fun play
            rangeLeft: botW.range,
            isPlayerBullet: false,
            ownerId: bot.name
          });

          addSoundCue(bot.x, bot.y, `🔥 ${bot.name} DISPAROU!`, '#ef4444');
        }
      }
    });

    // 5. BLUE ZONE FECHANDO (SHRINKING SAFE ZONE DAMAGE TRIGGER)
    const sz = state.safeZone;
    if (sz.currentRadius > sz.targetRadius) {
      // Shrinking progression
      state.safeZone.currentRadius -= 0.5;
    }

    // Apply circle decay damage to player
    const heroToZoneX = hero.x - sz.x;
    const heroToZoneY = hero.y - sz.y;
    const heroDist = Math.sqrt(heroToZoneX * heroToZoneX + heroToZoneY * heroToZoneY);

    if (heroDist > sz.currentRadius) {
      // Player is in gas! Damage over time
      hero.health -= 0.35; // continuous tick damage
      if (hero.health <= 0 && hero.status === 'ALIVE') {
        hero.status = 'DEAD';
        triggerKillFeed('A TEMPESTADE DE GÁS', '#ef4444', hero.name, hero.color, 'Gás');
        handleEndMatch(false);
      }
    }

    // Apply circle decay damage to bots
    state.bots.forEach(bot => {
      if (bot.status === 'DEAD') return;
      const bToZoneX = bot.x - sz.x;
      const bToZoneY = bot.y - sz.y;
      const bDist = Math.sqrt(bToZoneX * bToZoneX + bToZoneY * bToZoneY);

      if (bDist > sz.currentRadius) {
        bot.health -= 0.45;
        if (bot.health <= 0) {
          bot.status = 'DEAD';
          triggerKillFeed('A TEMPESTADE DE GÁS', '#ef4444', bot.name, bot.color, 'Gás');
        }
      }
    });

    // 6. DECAY GLOO WALL TIMERS
    state.glooWalls = state.glooWalls.filter(wall => {
      wall.timeToLive -= dt;
      return wall.timeToLive > 0 && wall.health > 0;
    });

    // 7. COUNTER UPDATE OF ALIVE PARTICIPANTS
    const currentAliveCount = state.bots.filter(b => b.status === 'ALIVE').length + (hero.status === 'ALIVE' ? 1 : 0);
    if (currentAliveCount !== alivePlayersCount) {
      setAlivePlayersCount(currentAliveCount);

      // VICTORY BOOYAH CHECK!
      if (currentAliveCount === 1 && hero.status === 'ALIVE') {
        handleEndMatch(true);
      }
    }

    // Finally apply references updates back to the UI state
    gameStateRef.current.player = { ...hero };
    setPlayer({ ...hero });
  }

  // Pick up handles and inventory update
  function applyLootToPlayer(item: GameItem, hero: Player) {
    if (item.type === ItemType.WEAPON && item.weaponData) {
      // Standard Free Fire double slot: Up to 2 distinct weapons active
      const weaponExists = hero.weapons.some(w => w.id === item.weaponData?.id);
      if (!weaponExists) {
        if (hero.weapons.length >= 2) {
          hero.weapons.shift(); // Swap Slot 1
        }
        hero.weapons.push(item.weaponData);
        hero.activeWeaponId = item.weaponData.id;
        setActiveWeapon(item.weaponData);
        addSoundCue(hero.x, hero.y - 30, `PEGOU ${item.weaponData.name}!`, '#ffeb3b');
      } else {
        // Just reload standard ammo
        const amType = item.weaponData.type;
        hero.ammo[amType] = (hero.ammo[amType] || 0) + item.value!;
        addSoundCue(hero.x, hero.y - 30, `+${item.value!} Munição de ${item.weaponData.name}`, '#10b981');
      }
    } else if (item.type === ItemType.AMMO) {
      // Find what weapon is active and provide that ammo
      const activeW = hero.weapons.find(w => w.id === hero.activeWeaponId);
      const amType = activeW ? activeW.type : WeaponType.AR;
      hero.ammo[amType] = (hero.ammo[amType] || 0) + (item.value || 30);
      addSoundCue(hero.x, hero.y - 30, `+${item.value || 30} Munições Coletadas`, '#10b981');
    } else if (item.type === ItemType.GLOO_WALL) {
      hero.glooWalls += 1;
      addSoundCue(hero.x, hero.y - 35, `+1 Granada de Gel!`, '#00e5ff');
    } else if (item.type === ItemType.MEDKIT) {
      hero.medkits += (item.value || 1);
      addSoundCue(hero.x, hero.y - 35, `+${item.value || 1} Kit Médico Coletado`, '#4caf50');
    } else if (item.type === ItemType.VEST) {
      if (item.value! > hero.vestLevel) {
        hero.vestLevel = item.value!;
        addSoundCue(hero.x, hero.y - 35, `Colete Resistência Nv. ${item.value!}`, '#3b82f6');
      } else {
        addSoundCue(hero.x, hero.y - 35, `Colete Nv. ${item.value!} já equipado`, '#6b7280');
      }
    } else if (item.type === ItemType.HELMET) {
      if (item.value! > hero.helmetLevel) {
        hero.helmetLevel = item.value!;
        addSoundCue(hero.x, hero.y - 35, `Capacete Proteção Nv. ${item.value!}`, '#3b82f6');
      } else {
        addSoundCue(hero.x, hero.y - 35, `Capacete já equipado`, '#6b7280');
      }
    } else if (item.type === ItemType.MUSHROOM) {
      hero.ep = Math.min(hero.ep + (item.value || 50), hero.maxEp);
      addSoundCue(hero.x, hero.y - 35, `Comeu Cogumelo (+${item.value || 50} EP)`, '#ffb300');
    }

    setPlayer({ ...hero });
  }

  // Trigger Feed list of abates
  function triggerKillFeed(killer: string, kCol: string, victim: string, vCol: string, weapon: string) {
    const nextFeed: KillFeedEntry = {
      id: Math.random().toString(),
      killer,
      killerColor: kCol,
      victim,
      victimColor: vCol,
      weapon,
      timestamp: Date.now()
    };
    gameStateRef.current.killFeed.unshift(nextFeed);
    // Safe slice down to prevent performance bloating
    gameStateRef.current.killFeed = gameStateRef.current.killFeed.slice(0, 15);
    setKillFeed([...gameStateRef.current.killFeed]);
  }

  // Finish match logic
  function handleEndMatch(isBooyah: boolean) {
    if (gameStateRef.current.gameEnded) return;
    gameStateRef.current.gameEnded = true;

    const survSecs = Math.floor((Date.now() - gameStateRef.current.matchStartTime) / 1000);
    const goldBonus = (gameStateRef.current.player.kills * 150) + (isBooyah ? 500 : Math.round(survSecs * 0.5));

    setTimeout(() => {
      onGameOver({
        rank: isBooyah ? 1 : Math.max(gameStateRef.current.bots.filter(b => b.status === 'ALIVE').length + 1, 2),
        kills: gameStateRef.current.player.kills,
        damageDealt: gameStateRef.current.damageDealt,
        survivalTime: survSecs,
        booyah: isBooyah,
        goldEarned: goldBonus
      });
    }, 1500);
  }

  // CANVAS DRAWING SUB-ENGINE FOR VIEWPORT CO-ORDINATES
  function drawGame(ctx: CanvasRenderingContext2D) {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const hero = gameStateRef.current.player;
    if (!hero) return;

    // Responsive adaptation width and height values
    const w = canvas.width;
    const h = canvas.height;

    // Viewport offsets so camera follows player
    const viewX = hero.x - w / 2;
    const viewY = hero.y - h / 2;

    // Clear with dark grass color
    ctx.fillStyle = '#1e3514'; // Dark jungle military field color
    ctx.fillRect(0, 0, w, h);

    // Apply grid grass terrain patterns for texture
    ctx.strokeStyle = '#253f19';
    ctx.lineWidth = 1;
    const gridSpacing = 80;
    
    const startXGrid = Math.floor(viewX / gridSpacing) * gridSpacing;
    const startYGrid = Math.floor(viewY / gridSpacing) * gridSpacing;

    for (let gx = startXGrid; gx < startXGrid + w + gridSpacing; gx += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(gx - viewX, 0);
      ctx.lineTo(gx - viewX, h);
      ctx.stroke();
    }
    for (let gy = startYGrid; gy < startYGrid + h + gridSpacing; gy += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, gy - viewY);
      ctx.lineTo(w, gy - viewY);
      ctx.stroke();
    }

    // Drawing world boundaries
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 6;
    ctx.strokeRect(-viewX, -viewY, MAP_SIZE, MAP_SIZE);

    // DRAW GROUND STRUCTURES & BERMUDA LOCATIONS NAMES
    BERMUDA_AREAS.forEach(area => {
      // Draw a subtle radar ring around area names
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(area.x - viewX, area.y - viewY, area.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Location Labels text styling
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.font = 'bold 15px Orbitron';
      ctx.textAlign = 'center';
      ctx.fillText(area.name.toUpperCase(), area.x - viewX, area.y - viewY);
    });

    // DRAW MAP ITEMS/LOOT
    gameStateRef.current.items.forEach(item => {
      const rx = item.x - viewX;
      const ry = item.y - viewY;

      if (rx < -30 || rx > w + 30 || ry < -30 || ry > h + 30) return; // Frustum culling

      // Drawing glowing outline for high value weapons or crates
      ctx.save();
      ctx.shadowBlur = 10;
      if (item.type === ItemType.WEAPON) {
        ctx.fillStyle = item.weaponData?.color || '#ffc107';
        ctx.shadowColor = item.weaponData?.color || '#ffc107';
      } else if (item.type === ItemType.MEDKIT) {
        ctx.fillStyle = '#4caf50';
        ctx.shadowColor = '#4caf50';
      } else if (item.type === ItemType.GLOO_WALL) {
        ctx.fillStyle = '#00e5ff';
        ctx.shadowColor = '#00e5ff';
      } else if (item.type === ItemType.MUSHROOM) {
        ctx.fillStyle = '#ff9800';
        ctx.shadowColor = '#ffc107';
      } else {
        ctx.fillStyle = '#5c6bc0';
        ctx.shadowColor = '#3f51b5';
      }

      // Drawing item circle / Loot sphere
      ctx.beginPath();
      ctx.arc(rx, ry, item.radius, 0, Math.PI * 2);
      ctx.fill();

      // Inner details
      ctx.fillStyle = '#ffffff';
      ctx.font = '9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(item.name.charAt(0), rx, ry + 3);
      ctx.restore();
    });

    // DRAW MAP OBSTACLES (BUILDINGS, TREES, ROCKS)
    gameStateRef.current.mapObstacles.forEach(obs => {
      const ox = obs.x - viewX;
      const oy = obs.y - viewY;

      if (ox < -200 || ox > w + 200 || oy < -200 || oy > h + 200) return;

      if (obs.type === 'building') {
        // Red Brick/Concrete military barracks style
        ctx.fillStyle = '#5c3a21'; // shadow/side
        ctx.fillRect(ox, oy, obs.width, obs.height);
        ctx.fillStyle = '#8f4f21'; // front roof
        ctx.fillRect(ox + 5, oy + 5, obs.width - 10, obs.height - 10);
        
        ctx.strokeStyle = '#211812';
        ctx.lineWidth = 3;
        ctx.strokeRect(ox, oy, obs.width, obs.height);
      } else if (obs.type === 'rock') {
        ctx.fillStyle = '#78909c';
        ctx.beginPath();
        ctx.arc(ox + obs.width / 2, oy + obs.height / 2, obs.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cfd8dc';
        ctx.beginPath();
        ctx.arc(ox + obs.width / 2 - 4, oy + obs.height / 2 - 4, obs.width / 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.type === 'tree') {
        // Draw leaves
        ctx.fillStyle = '#1b5e20';
        ctx.beginPath();
        ctx.arc(ox + obs.width / 2, oy + obs.height / 2, obs.width * 1.2, 0, Math.PI * 2);
        ctx.fill();

        // Trunk
        ctx.fillStyle = '#3e2723';
        ctx.beginPath();
        ctx.arc(ox + obs.width / 2, oy + obs.height / 2, obs.width / 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // DRAW GLOO WALLS
    gameStateRef.current.glooWalls.forEach(wall => {
      const wx = wall.x - viewX;
      const wy = wall.y - viewY;

      ctx.save();
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 10;
      // Glowing transparency effect
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00e5ff';
      
      // Draw gloo barrier semi arc facing direction
      ctx.beginPath();
      ctx.arc(wx, wy, wall.radius, wall.angle - Math.PI / 3, wall.angle + Math.PI / 3);
      ctx.stroke();

      // HP bar for Gloo Wall
      const pct = wall.health / wall.maxHealth;
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(wx, wy, wall.radius + 12, wall.angle - Math.PI / 4, wall.angle + Math.PI / 4);
      ctx.stroke();

      ctx.restore();
    });

    // DRAW IN-GAME BULLET TRACERS
    gameStateRef.current.bullets.forEach(bullet => {
      const bx = bullet.x - viewX;
      const by = bullet.y - viewY;

      ctx.save();
      ctx.strokeStyle = bullet.isPlayerBullet ? '#ffb300' : '#ef4444';
      ctx.lineWidth = 3.5;
      // Tracing line
      ctx.beginPath();
      ctx.moveTo(bx, by);
      // Look behind a bit
      const speed = Math.sqrt(bullet.vx * bullet.vx + bullet.vy * bullet.vy);
      ctx.lineTo(bx - (bullet.vx / speed) * 15, by - (bullet.vy / speed) * 15);
      ctx.stroke();
      ctx.restore();
    });

    // DRAW OTHER SURVIVING BOTS
    gameStateRef.current.bots.forEach(bot => {
      if (bot.status === 'DEAD') return;
      const bx = bot.x - viewX;
      const by = bot.y - viewY;

      if (bx < -30 || bx > w + 30 || by < -30 || by > h + 30) return;

      // Draw Bot body
      ctx.fillStyle = bot.color;
      ctx.beginPath();
      ctx.arc(bx, by, 16, 0, Math.PI * 2);
      ctx.fill();

      // Direction vector facing line
      ctx.strokeStyle = '#212121';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(bot.angle) * 20, by + Math.sin(bot.angle) * 20);
      ctx.stroke();

      // Bot Health Bar
      const pct = bot.health / bot.maxHealth;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(bx - 20, by - 26, 40, 5);
      ctx.fillStyle = pct > 0.4 ? '#ff5722' : '#f44336';
      ctx.fillRect(bx - 20, by - 26, 40 * pct, 5);

      // Bot Name text above health
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(bot.name.substring(0, 10), bx, by - 31);
    });

    // DRAW HERO / HUMAN PLAYER
    const hx = hero.x - viewX;
    const hy = hero.y - viewY;

    // Alok Active Healing Circle soundwave aura rings
    if (selectedCharId === CharacterId.ALOK && hero.skillActiveDuration > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
      ctx.lineWidth = 3.5;
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00e5ff';
      ctx.beginPath();
      const waveRadius = 45 + (hero.skillActiveDuration % 20) * 0.8;
      ctx.arc(hx, hy, waveRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw Chrono electromagnetic field bubble
    if (selectedCharId === CharacterId.CHRONO && hero.skillActiveDuration > 0 && hero.shieldActive) {
      ctx.save();
      ctx.strokeStyle = 'rgba(234, 0, 255, 0.45)';
      ctx.fillStyle = 'rgba(234, 0, 255, 0.08)';
      ctx.lineWidth = 4;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ea00ff';
      ctx.beginPath();
      ctx.arc(hx, hy, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Draw main hero body circle
    const pRadius = hero.isCrouching ? 12 : 17;
    ctx.save();
    ctx.shadowBlur = hero.isCrouching ? 4 : 8;
    ctx.shadowColor = hero.color;
    ctx.fillStyle = hero.color;
    ctx.beginPath();
    ctx.arc(hx, hy, pRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Draw tactical crouch support dashed ring
    if (hero.isCrouching) {
      ctx.save();
      ctx.strokeStyle = '#fbbf24'; // amber color
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(hx, hy, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Direction weapon/shoot facing pointer and weapon casing
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + Math.cos(hero.angle) * 23, hy + Math.sin(hero.angle) * 23);
    ctx.stroke();

    // Draw active Vest indicators around core
    if (hero.vestLevel > 0) {
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(hx, hy, 21, 0, Math.PI * 2);
      ctx.stroke();
    }

    // DRAW THE SHRINKING SAFE ZONE / BLUE DANGER CIRCLE LINES
    const szX = gameStateRef.current.safeZone.x - viewX;
    const szY = gameStateRef.current.safeZone.y - viewY;
    const szRad = gameStateRef.current.safeZone.currentRadius;

    // Draw safe zone blue indicator circle
    ctx.save();
    ctx.strokeStyle = '#0033ff';
    ctx.lineWidth = 4;
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#00e5ff';
    ctx.beginPath();
    ctx.arc(szX, szY, szRad, 0, Math.PI * 2);
    ctx.stroke();

    // Fill danger outside color using negative canvas clipping
    ctx.restore();

    // DRAW VISUAL SOUND CUES/FLOATING LOGS (TIROS, ABATES)
    visualSoundCuesRef.current.forEach(cue => {
      const cx = cue.x - viewX;
      const cy = cue.y - viewY;
      
      ctx.save();
      ctx.fillStyle = cue.color;
      ctx.font = 'bold 12px Orbitron';
      ctx.shadowBlur = 4;
      ctx.shadowColor = '#000000';
      ctx.textAlign = 'center';
      ctx.fillText(cue.text, cx, cy - (60 - cue.duration) * 0.4); // Floats upward nicely!
      ctx.restore();
    });

    // DRAW MOBILE JOYSTICKS ON CANVAS IN DEV ENVIRONMENT
    const j = gameStateRef.current.joystick;
    if (j.isActive) {
      // Movement Joystick outer casing
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(j.startX, j.startY, 60, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Controller inner knob
      ctx.fillStyle = 'rgba(255, 87, 34, 0.4)';
      ctx.beginPath();
      ctx.arc(j.curX, j.curY, 25, 0, Math.PI * 2);
      ctx.fill();
    }

    const sj = gameStateRef.current.shootJoystick;
    if (sj.isActive) {
      // Fight / Shoot Joystick
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sj.startX, sj.startY, 60, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(0, 229, 255, 0.45)';
      ctx.beginPath();
      ctx.arc(sj.curX, sj.curY, 25, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Handle resizing viewport dynamically
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      canvas.width = container.clientWidth;
      canvas.height = 420; // Bound safely in preview structure
    };

    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, []);

  const character = CHARACTERS.find(c => c.id === selectedCharId) || CHARACTERS[0];
  const activeW = player?.weapons.find(w => w.id === player.activeWeaponId);

  return (
    <div id="gameplay-viewport" className="relative w-full h-full bg-[#0c0d12] geo-radial-atmosphere font-sans text-white overflow-hidden select-none">
      
      {/* Top Banner stats overlay */}
      <div id="gameplay-overlay-hud" className="absolute top-0 left-0 right-0 p-3 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent z-20 pointer-events-none">
        
        {/* Safe Zone state, shrinking meters */}
        <div className="flex items-center space-x-3 bg-black/50 p-2 rounded-none border border-white/5 pointer-events-auto">
          <div className="bg-blue-600 p-1.5 rounded-none text-white animate-pulse">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-zinc-400 font-mono uppercase block">Próxima Safe Zone</span>
            <div className="flex items-center space-x-2">
              <span className="font-display font-black text-sm text-blue-400">
                {safeZone.shrinkTimer > 0 ? `${safeZone.shrinkTimer}s` : 'Encolhendo!'}
              </span>
              <span className="text-[9px] px-1.5 bg-blue-950/40 text-blue-400 rounded-none font-mono border border-blue-900/50">
                Raio: {Math.round(safeZone.currentRadius)}m
              </span>
            </div>
          </div>
        </div>

        {/* Real-time Match status card */}
        <div className="bg-black/60 border border-white/10 px-4 py-2 rounded-none text-center flex items-center space-x-4 pointer-events-auto">
          <div>
            <p className="text-[9px] text-zinc-500 uppercase font-mono tracking-wider font-extrabold text-blue-400">VIVOS</p>
            <p className="font-display font-black text-lg text-amber-500">{alivePlayersCount}</p>
          </div>
          <div className="w-px h-6 bg-white/10" />
          <div>
            <p className="text-[9px] text-zinc-500 uppercase font-mono tracking-wider font-extrabold text-amber-500">ABATES</p>
            <p className="font-display font-black text-lg text-yellow-500 flex items-center justify-center gap-1">
              <Flame className="w-4 h-4" />
              <span>{kills}</span>
            </p>
          </div>
        </div>

        {/* Live feed sidebar of kills inside map */}
        <div className="hidden md:flex flex-col space-y-1 max-w-xs text-right opacity-90 pointer-events-auto max-h-[140px] overflow-y-auto no-scrollbar bg-black/30 p-2 rounded-none border border-white/5">
          {killFeed.slice(0, 3).map((feed) => (
            <div key={feed.id} className="text-[10px] flex items-center justify-end space-x-1 font-mono tracking-tight bg-[#12131a] px-2 py-0.5 rounded-none border border-white/5">
              <span style={{ color: feed.killerColor }} className="font-black">{feed.killer}</span>
              <CornerDownRight className="w-2.5 h-2.5 text-zinc-500" />
              <span className="text-zinc-400 font-bold px-1 py-0.1 bg-black/50 rounded-none">{feed.weapon}</span>
              <CornerDownRight className="w-2.5 h-2.5 text-zinc-500" />
              <span style={{ color: feed.victimColor }} className="font-black">{feed.victim}</span>
            </div>
          ))}
        </div>
      </div>

      {/* RENDER CANVAS CONTAINER */}
      <div 
        ref={containerRef} 
        className="relative w-full h-[360px] md:h-[420px] bg-[#12131a] overflow-hidden cursor-crosshair z-10Touch"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <canvas ref={canvasRef} className="block w-full h-full" />

        {/* Touch Warning or Quick hints overlay */}
        <div className="absolute bottom-2 left-2 pointer-events-none md:hidden bg-black/60 px-3 py-1.5 rounded-none border border-white/5 text-[10px] text-zinc-400 max-w-xs leading-snug font-mono">
          Mover: Lados Esquerdos • Mirar/Gitar: Direitos fáceis.
        </div>
      </div>

      {/* Main HUD Controls & Actions Bar */}
      <div id="gameplay-dashboard" className="bg-[#0c0d12] border-t border-white/10 p-4 relative z-20 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left Side: HP Progress bar, Shield & Active levels */}
        <div className="w-full md:w-1/3 flex flex-col justify-center space-y-2">
          {/* Active stats */}
          <div className="flex items-center justify-between text-xs font-semibold px-1">
            <span className="flex items-center space-x-1.5 text-zinc-300">
              <Activity className="w-3.5 h-3.5 text-amber-500" />
              <span>{player?.name} ({character.name})</span>
            </span>
            <div className="flex items-center space-x-3 text-xs">
              {player && player.vestLevel > 0 && (
                <span className="bg-black/50 px-2 py-0.5 rounded-none text-[10px] text-blue-400 border border-white/5 uppercase font-mono font-bold">Vest Nv.{player.vestLevel}</span>
              )}
              {player && player.helmetLevel > 0 && (
                <span className="bg-black/50 px-2 py-0.5 rounded-none text-[10px] text-blue-400 border border-white/5 uppercase font-mono font-bold">helm Nv.{player.helmetLevel}</span>
              )}
            </div>
          </div>

          {/* Yellow EP Bar */}
          <div className="w-full bg-black/40 rounded-none h-2.5 overflow-hidden border border-white/10 relative">
            <div 
              className="bg-yellow-500 h-full transition-all duration-100"
              style={{ width: `${((player?.ep || 0) / 200) * 100}%`, backgroundColor: '#eab308', height: '100%' }}
            />
            <span className="absolute right-2 top-0 text-[8px] text-black font-black leading-none font-mono">EP {Math.round(player?.ep || 0)}/200</span>
          </div>

          {/* Red/White HP Health Bar */}
          <div className="w-full bg-black/40 rounded-none h-5 overflow-hidden border border-white/10 relative flex items-center">
            <div 
              className="bg-gradient-to-r from-red-600 to-amber-500 h-full transition-all duration-100"
              style={{ width: `${((player?.health || 0) / 200) * 100}%`, height: '100%' }}
            />
            {player && player.shield > 0 && (
              <div 
                className="absolute left-0 bottom-0 top-0 bg-cyan-400 opacity-60"
                style={{ width: `${(player.shield / 400) * 100}%` }}
              />
            )}
            <span className="absolute inset-0 flex items-center justify-center text-[11px] text-white font-black drop-shadow tracking-widest font-display">
              HP {Math.round(player?.health || 0)} / 200
            </span>
          </div>
        </div>

        {/* Center: Inventory Slots & Weapon select triggers */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-center">
          
          {/* Slot 1 Loadout */}
          <button
            id="slot-weapon-1"
            onClick={() => switchWeapon(0)}
            className={`flex-1 md:w-36 h-16 p-2 rounded-none border flex flex-col justify-between text-left relative transition ${
              player && player.weapons.length > 0 && player.activeWeaponId === player.weapons[0].id
                ? 'bg-amber-500/10 border-amber-500 glow-yellow scale-[1.01]'
                : 'bg-black/40 border-white/5 hover:bg-white/5'
            }`}
          >
            <span className="text-[9px] uppercase font-mono tracking-widest text-[#64748b] block font-bold">Arma Primária [1]</span>
            {player && player.weapons.length > 0 ? (
              <div className="flex items-baseline justify-between w-full mt-1">
                <span className="font-display font-black text-xs tracking-wide text-white uppercase">{player.weapons[0].name}</span>
                <span className="font-mono text-xs text-amber-500 font-bold">({player.ammo[player.weapons[0].type]})</span>
              </div>
            ) : (
              <span className="text-[10px] text-zinc-650 font-mono italic font-bold">PROCURAR LOOT...</span>
            )}
          </button>

          {/* Slot 2 Loadout */}
          <button
            id="slot-weapon-2"
            onClick={() => switchWeapon(1)}
            className={`flex-1 md:w-36 h-16 p-2 rounded-none border flex flex-col justify-between text-left relative transition ${
              player && player.weapons.length > 1 && player.activeWeaponId === player.weapons[1].id
                ? 'bg-amber-500/10 border-amber-500 glow-yellow scale-[1.01]'
                : 'bg-black/40 border-white/5 hover:bg-white/5'
            }`}
          >
            <span className="text-[9px] uppercase font-mono tracking-widest text-[#64748b] block font-bold">Arma Secundária [2]</span>
            {player && player.weapons.length > 1 ? (
              <div className="flex items-baseline justify-between w-full mt-1">
                <span className="font-display font-black text-xs tracking-wide text-white uppercase">{player.weapons[1].name}</span>
                <span className="font-mono text-xs text-amber-500 font-bold">({player.ammo[player.weapons[1].type]})</span>
              </div>
            ) : (
              <span className="text-[10px] text-zinc-650 font-mono italic font-bold">PROCURAR LOOT...</span>
            )}
          </button>
        </div>

        {/* Right Side: Actives buttons shortcuts (Kit Med, Gloo wall, Active unique skill) */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          
          {/* Gloo Wall deployer button [G] */}
          <button
            id="btn-deploy-gel"
            onClick={deployPlayerGlooWall}
            className="flex-1 md:flex-initial h-14 px-4 bg-black/40 border border-white/10 hover:border-blue-500 rounded-none flex items-center justify-center space-x-2 relative transition group"
          >
            <div className="bg-blue-500/15 p-2 rounded-none border border-blue-500/20 text-blue-400">
              <Shield className="w-5 h-5" />
            </div>
            <div className="text-left leading-tight">
              <span className="text-[9px] uppercase font-mono tracking-wider text-zinc-500 block font-bold">GELO [G]</span>
              <span className="font-display font-extrabold text-sm text-white">Qtd: {player?.glooWalls || 0}</span>
            </div>
            <div className="absolute top-0 right-0 bg-[#12131a] text-[8px] px-1.5 py-0.5 font-mono border-l border-b border-white/5 text-zinc-400">G</div>
          </button>

          {/* Medkit heals shortcut [H] */}
          <button
            id="btn-heal-medkit"
            onClick={healPlayer}
            className="flex-1 md:flex-initial h-14 px-4 bg-black/40 border border-white/10 hover:border-emerald-500 rounded-none flex items-center justify-center space-x-2 relative transition"
          >
            <div className="bg-emerald-500/15 p-2 rounded-none border border-emerald-500/20 text-emerald-400">
              <Plus className="w-5 h-5 animate-pulse" />
            </div>
            <div className="text-left leading-tight">
              <span className="text-[9px] uppercase font-mono tracking-wider text-zinc-500 block font-bold font-mono">KIT MÉD. [H]</span>
              <span className="font-display font-extrabold text-sm text-white font-mono">Qtd: {player?.medkits || 0}</span>
            </div>
            <div className="absolute top-0 right-0 bg-[#12131a] text-[8px] px-1.5 py-0.5 font-mono border-l border-b border-white/5 text-zinc-400">H</div>
          </button>

          {/* Crouch/Abaixar Toggle Button [C] */}
          <button
            id="btn-toggle-crouch"
            onClick={toggleCrouch}
            className={`flex-1 md:flex-initial h-14 px-4 border rounded-none flex items-center justify-center space-x-2 relative transition ${
              player?.isCrouching 
                ? 'bg-amber-500/20 border-amber-500 text-amber-500 glow-yellow' 
                : 'bg-black/40 border-white/10 hover:border-amber-500/30 text-white'
            }`}
          >
            <div className={`p-2 rounded-none border ${player?.isCrouching ? 'bg-amber-500/15 border-amber-500/30 text-amber-500' : 'bg-white/5 border-white/5 text-zinc-400'}`}>
              <ChevronDown className={`w-5 h-5 ${player?.isCrouching ? 'animate-bounce' : ''}`} />
            </div>
            <div className="text-left leading-tight">
              <span className="text-[9px] uppercase font-mono tracking-wider text-zinc-500 block font-bold">AGACHAR [C]</span>
              <span className="font-display font-black text-[11px] block mt-0.5">
                {player?.isCrouching ? 'AGACHADO (FURTIVO)' : 'EM PÉ (CORRENDO)'}
              </span>
            </div>
            <div className="absolute top-0 right-0 bg-[#12131a] text-[8px] px-1.5 py-0.5 font-mono border-l border-b border-white/5 text-zinc-400">C</div>
          </button>

          {/* Active Character skill badge shortcut [Q] */}
          <button
            id="btn-trigger-skill"
            onClick={triggerActiveSkill}
            disabled={character.skillType === 'PASSIVE' || (player && player.skillCooldownLeft > 0)}
            className={`flex-1 md:flex-initial h-14 px-4 rounded-none flex items-center justify-center space-x-2 relative transition ${
              character.skillType === 'PASSIVE' 
                ? 'bg-zinc-950 border border-zinc-900 cursor-not-allowed opacity-40'
                : player && player.skillCooldownLeft > 0
                  ? 'bg-zinc-900 opacity-60 cursor-not-allowed border-zinc-800'
                  : 'bg-gradient-to-r from-[#8e2de2] to-[#4a00e0] border border-fuchsia-600 cursor-pointer shadow-lg hover:shadow-fuchsia-500/20'
            }`}
          >
            <div className="p-1.5 rounded-none text-white text-base">
              {character.avatar}
            </div>
            <div className="text-left leading-tight">
              <span className="text-[9px] uppercase font-mono tracking-wider text-fuchsia-300 block font-bold">{character.skillName} [Q]</span>
              <span className="font-display font-black text-xs text-white">
                {character.skillType === 'PASSIVE' 
                  ? 'PASSIVA' 
                  : player && player.skillCooldownLeft > 0
                    ? `${Math.round(player.skillCooldownLeft / 60)}s`
                    : 'HABILIDADE'
                }
              </span>
            </div>
            <div className="absolute top-0 right-0 bg-[#12131a] text-[8px] px-1.5 py-0.5 font-mono border-l border-b border-white/5 text-fuchsia-400">Q</div>
          </button>

        </div>
      </div>

    </div>
  );
}
