// Define core interfaces and configurations for Free Fire 2D Game
export type GameState = 'LOBBY' | 'PARACHUTE' | 'GAMEPLAY' | 'GAMEOVER';

export enum CharacterId {
  ALOK = 'ALOK',
  KELLY = 'KELLY',
  HAYATO = 'HAYATO',
  CHRONO = 'CHRONO'
}

export interface Character {
  id: CharacterId;
  name: string;
  avatar: string;
  bio: string;
  skillName: string;
  skillType: 'ACTIVE' | 'PASSIVE';
  skillDescription: string;
  skillCooldown: number; // in seconds
  color: string;
  bonusSpeed?: number;
  bonusArmorPenetration?: number;
  hasHealAura?: boolean;
  hasShield?: boolean;
}

export enum WeaponType {
  AR = 'AR',
  SMG = 'SMG',
  SHOTGUN = 'SHOTGUN',
  SNIPER = 'SNIPER'
}

export interface Weapon {
  id: string;
  name: string;
  type: WeaponType;
  damage: number;
  fireRate: number;      // milliseconds between shots
  range: number;         // visual pixel range
  accuracy: number;      // bullet spread spread factor 0-1 (0 = perfect)
  clipSize: number;
  color: string;
}

export enum ItemType {
  WEAPON = 'WEAPON',
  AMMO = 'AMMO',
  VEST = 'VEST',
  HELMET = 'HELMET',
  MEDKIT = 'MEDKIT',
  GLOO_WALL = 'GLOO_WALL',
  MUSHROOM = 'MUSHROOM'
}

export interface GameItem {
  id: string;
  x: number;
  y: number;
  type: ItemType;
  name: string;
  value?: number; // Level of vest, ammo amount, health, or weapon stats
  weaponData?: Weapon;
  radius: number;
}

export interface Bullet {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  rangeLeft: number;
  isPlayerBullet: boolean;
  ownerId: string;
}

export interface GlooWall {
  id: string;
  x: number;
  y: number;
  angle: number; // facing angle
  health: number;
  maxHealth: number;
  radius: number;
  timeToLive: number; // disappears after some time
}

export interface Player {
  id: string;
  name: string;
  isBot: boolean;
  x: number;
  y: number;
  angle: number;
  health: number;
  maxHealth: number;
  ep: number; // Energy Points (heals HP over time)
  maxEp: number;
  shield: number; // Shield value (Chrono active skill / Armor level)
  vestLevel: number; // 0 to 3
  helmetLevel: number; // 0 to 3
  medkits: number;
  glooWalls: number;
  activeWeaponId: string | null;
  ammo: { [key in WeaponType]?: number };
  weapons: Weapon[];
  characterId: CharacterId;
  skillCooldownLeft: number; // in frames or milliseconds
  skillActiveDuration: number; // remaining active duration
  kills: number;
  color: string;
  status: 'ALIVE' | 'DEAD';
  targetX?: number; // for bots AI
  targetY?: number;
  aiState?: 'WANDERING' | 'LOOTING' | 'ATTACKING' | 'HEALING' | 'RUNNING_TO_ZONE';
  aiTargetItemId?: string | null;
  aiTargetEnemyId?: string | null;
  lastShotTime: number;
  shieldActive?: boolean; // Chrono shield state
  isCrouching?: boolean; // Crouch/Abaixar state
}

export interface KillFeedEntry {
  id: string;
  killer: string;
  killerColor: string;
  victim: string;
  victimColor: string;
  weapon: string;
  timestamp: number;
}

export interface MatchStats {
  rank: number;
  kills: number;
  damageDealt: number;
  survivalTime: number; // in seconds
  booyah: boolean;
  goldEarned: number;
}

export interface LocationArea {
  name: string;
  x: number;
  y: number;
  radius: number;
}

// Map Dimensions
export const MAP_SIZE = 3000;
export const SCREEN_PLAYABLE_WIDTH = 800;
export const SCREEN_PLAYABLE_HEIGHT = 500;

// Bermuda famous Hotdrops coordinates on our 3000x3000px map
export const BERMUDA_AREAS: LocationArea[] = [
  { name: 'Peak', x: 1500, y: 1500, radius: 250 },
  { name: 'Clock Tower', x: 800, y: 1800, radius: 200 },
  { name: 'Mill', x: 2300, y: 900, radius: 180 },
  { name: 'Pochinok', x: 1400, y: 2200, radius: 220 },
  { name: 'Bimasakti Strip', x: 1600, y: 1200, radius: 180 },
  { name: 'Shipyard', x: 1900, y: 600, radius: 210 },
  { name: 'Factory', x: 1100, y: 2100, radius: 200 },
  { name: 'Katulistiwa', x: 1000, y: 1300, radius: 170 },
  { name: 'Hangar', x: 600, y: 2300, radius: 190 },
  { name: 'Graveyard', x: 600, y: 800, radius: 180 },
  { name: 'Cape Town', x: 2600, y: 1700, radius: 180 },
  { name: 'Mars Electric', x: 2100, y: 2600, radius: 220 },
];

export const AVAILABLE_WEAPONS: Weapon[] = [
  {
    id: 'scar',
    name: 'SCAR',
    type: WeaponType.AR,
    damage: 28,
    fireRate: 160,
    range: 400,
    accuracy: 0.1,
    clipSize: 30,
    color: '#ffc107',
  },
  {
    id: 'mp40',
    name: 'MP40',
    type: WeaponType.SMG,
    damage: 18,
    fireRate: 90,
    range: 220,
    accuracy: 0.15,
    clipSize: 40,
    color: '#e91e63',
  },
  {
    id: 'm1014',
    name: 'M1014',
    type: WeaponType.SHOTGUN,
    damage: 65,     // burst damage!
    fireRate: 700,
    range: 120,
    accuracy: 0.35, // very wide spread
    clipSize: 6,
    color: '#4caf50',
  },
  {
    id: 'awm',
    name: 'AWM',
    type: WeaponType.SNIPER,
    damage: 150,    // One-shot potential!
    fireRate: 1500,
    range: 800,
    accuracy: 0.01, // perfect accuracy
    clipSize: 5,
    color: '#9c27b0',
  },
];

export const CHARACTERS: Character[] = [
  {
    id: CharacterId.ALOK,
    name: 'DJ Alok',
    avatar: '🎵',
    bio: 'Famoso produtor musical capaz de animar as tropas. Solta som de cura e velocidade!',
    skillName: 'Som na Caixa',
    skillType: 'ACTIVE',
    skillDescription: 'Cria uma aura de 15m que aumenta a velocidade de movimento em 15% e recupera 5 HP por segundo por 5 segundos.',
    skillCooldown: 40,
    color: '#00e5ff',
    hasHealAura: true,
    bonusSpeed: 0.15,
  },
  {
    id: CharacterId.KELLY,
    name: 'Kelly "Ventania"',
    avatar: '🏃‍♀️',
    bio: 'Uma velocista do ensino médio. Nunca para de correr rumo aos seus objetivos!',
    skillName: 'Corrida Veloz',
    skillType: 'PASSIVE',
    skillDescription: 'Velocidade de corrida padrão aumentada permanentemente em 20%.',
    skillCooldown: 0,
    color: '#ff5722',
    bonusSpeed: 0.20,
  },
  {
    id: CharacterId.HAYATO,
    name: 'Hayato Yagami',
    avatar: '⚔️',
    bio: 'Um samurai moderno que herda o espírito da espada. Quanto menos vida, mais forte!',
    skillName: 'Bushido',
    skillType: 'PASSIVE',
    skillDescription: 'Aumenta a penetração de armadura em até 30% conforme sua vida diminui.',
    skillCooldown: 0,
    color: '#e91e63',
    bonusArmorPenetration: 0.30,
  },
  {
    id: CharacterId.CHRONO,
    name: 'Chrono',
    avatar: '🛡️',
    bio: 'Guerreiro de outra dimensão com tecnologia de barreira eletromagnética.',
    skillName: 'Escudo Tunado',
    skillType: 'ACTIVE',
    skillDescription: 'Cria uma barreira de força impenetrável que bloqueia todos os tiros inimigos por 4 segundos.',
    skillCooldown: 50,
    color: '#ea00ff',
    hasShield: true,
  }
];

export const PETS = [
  { id: 'beaston', name: 'Beaston', avatar: '🦍', description: 'Arremessa paredes de gel 20% mais longe.' },
  { id: 'detective_panda', name: 'Detetive Panda', avatar: '🐼', description: 'Restaura 10 HP a cada abate efetuado.' },
  { id: 'mr_waggor', name: 'Sr. Waggor', avatar: '🐧', description: 'Gera 1 Parede de Gel grátis a cada 30 segundos.' },
];
