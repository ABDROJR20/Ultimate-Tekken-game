export type GameMode = 'story' | 'arcade' | 'pvp' | 'practice';

export type ScreenState =
  | 'menu'
  | 'shop'
  | 'charSelect'
  | 'stageSelect'
  | 'storyIntro'
  | 'fight'
  | 'storyEnding';

export type StageId =
  | 'tokyo'
  | 'temple'
  | 'desert'
  | 'ice'
  | 'volcano';

export type HairStyle =
  | 'spiky'
  | 'cowl'
  | 'swept'
  | 'fade'
  | 'buns'
  | 'visor'
  | 'turban'
  | 'braids'
  | 'dreads'
  | 'topknot'
  | 'bob'
  | 'horns'
  | 'headband'
  | 'laurel'
  | 'hood';

export type CostumeStyle =
  | 'karate_gi'
  | 'shinobi'
  | 'frost_suit'
  | 'brawler_vest'
  | 'qipao'
  | 'cyber_armor'
  | 'desert_nomad'
  | 'valkyrie'
  | 'capoeira_shorts'
  | 'monk_robe'
  | 'trench_coat'
  | 'magma_armor'
  | 'muay_thai'
  | 'spartan_cape'
  | 'void_cloak';

export type FacialFeature =
  | 'scar'
  | 'mask'
  | 'lipstick_fierce'
  | 'goatee'
  | 'makeup_gold'
  | 'cyber_optic'
  | 'full_beard'
  | 'war_paint'
  | 'bandana'
  | 'white_beard'
  | 'visor_shades'
  | 'molten_marks'
  | 'brow_tape'
  | 'chiseled'
  | 'glowing_eyes';

export type BodyBuild = 'athletic' | 'heavy' | 'lean' | 'muscular' | 'nimble';

export type ElementType =
  | 'lightning'
  | 'shadow'
  | 'ice'
  | 'earth'
  | 'fire'
  | 'plasma'
  | 'sand'
  | 'wind'
  | 'chi'
  | 'crimson'
  | 'magma'
  | 'solar'
  | 'void';

export interface FighterProfile {
  id: string;
  name: string;
  subtitle: string;
  country: string;
  style: string;
  bio: string;
  stats: {
    power: number; // 1-10
    speed: number;
    technique: number;
    range: number;
  };
  specialName: string;
  specialDesc: string;
  rageArtName: string;
  rageArtDesc: string;
  element: ElementType;
  homeStage: StageId;
  appearance: {
    build: BodyBuild;
    heightScale: number;
    shoulderScale: number;
    chestScale: number;
    waistScale: number;
    limbScale: number;
    gender: 'male' | 'female';
    skinTone: string;
    hairColor: string;
    eyeColor: string;
    hairStyle: HairStyle;
    costumeStyle: CostumeStyle;
    facialFeature: FacialFeature;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    altPrimaryColor: string;
    altAccentColor: string;
    hasBelt?: boolean;
    hasCapeOrScarf?: boolean;
    hasGauntlets?: boolean;
  };
  storyQuotes: {
    intro: string;
    victory: string;
    endingTitle: string;
    endingText: string;
  };
}

export interface StageConfig {
  id: StageId;
  name: string;
  subtitle: string;
  location: string;
  description: string;
  musicStyle: string;
  badgeColor: string;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  fogDensity: number;
  ambientColor: string;
  ambientIntensity: number;
  keyLightColor: string;
  keyLightIntensity: number;
  rimLightColor: string;
  floorPrimary: string;
  floorSecondary: string;
  accentGlow: string;
}

export type FighterActionState =
  | 'idle'
  | 'walk_fwd'
  | 'walk_back'
  | 'crouch'
  | 'jump'
  | 'sidestep_in'
  | 'sidestep_out'
  | 'dash_fwd'
  | 'dash_back'
  | 'block_high'
  | 'block_low'
  | 'punch_1'
  | 'punch_2'
  | 'punch_3'
  | 'kick_1'
  | 'kick_2'
  | 'kick_3'
  | 'combo_spin_kick'
  | 'crouch_uppercut'
  | 'low_sweep'
  | 'air_punch'
  | 'air_kick'
  | 'special'
  | 'rage_art'
  | 'hit_high'
  | 'hit_low'
  | 'launched'
  | 'knockdown'
  | 'wakeup'
  | 'victory'
  | 'defeat';

export type HitHeight = 'high' | 'mid' | 'low' | 'overhead';

export interface MoveDefinition {
  state: FighterActionState;
  name: string;
  totalDuration: number; // seconds
  startup: number;
  activeEnd: number;
  damage: number;
  chipDamage: number;
  hitHeight: HitHeight;
  range: number;
  knockbackX: number;
  knockUpY: number;
  hitStun: number;
  blockStun: number;
  meterGain: number;
  lungeSpeed: number;
  isLauncher?: boolean;
  isSweep?: boolean;
  isSpecial?: boolean;
  isRageArt?: boolean;
  cancelWindowStart?: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean; // W: sidestep up / dodge
  down: boolean; // S: crouch
  jump: boolean; // Space
  block: boolean; // Shift
  punch: boolean; // J
  kick: boolean; // K
  special: boolean; // L
  // Edge triggers (just pressed this frame)
  punchPressed: boolean;
  kickPressed: boolean;
  specialPressed: boolean;
  jumpPressed: boolean;
  upPressed: boolean;
  leftTap: boolean;
  rightTap: boolean;
}

export interface FighterRuntime {
  playerIndex: 0 | 1;
  profile: FighterProfile;
  useAltColors: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  facing: 1 | -1; // 1 = facing right (+X), -1 = facing left (-X)
  hp: number;
  maxHp: number;
  trailingHp: number; // for white/red delayed damage bar
  meter: number; // 0 to 100
  roundsWon: number;
  action: FighterActionState;
  actionTimer: number;
  actionDuration: number;
  hitConfirmedThisMove: boolean;
  hitStunTimer: number;
  invulnTimer: number;
  comboCount: number;
  comboTimer: number;
  queuedAction: FighterActionState | null;
  lastHitBy: string | null;
  isGrounded: boolean;
  isCrouching: boolean;
  isBlocking: boolean;
  flashColor: string | null;
  flashTimer: number;
  afterimageTimer: number;
}

export type RoundPhase =
  | 'intro'
  | 'fight'
  | 'ko_slowmo'
  | 'round_end'
  | 'match_end';

export interface CombatCallout {
  id: number;
  playerIndex: 0 | 1;
  text: string;
  color: string;
  createdAt: number;
}

export interface CombatEffectEvent {
  id: number;
  type: 'hit' | 'block' | 'special' | 'rage' | 'ground_dust' | 'dodge' | 'sweep';
  x: number;
  y: number;
  z: number;
  color: string;
  element?: ElementType;
  intensity: number;
}

export interface MatchHudSnapshot {
  p1: {
    hp: number;
    maxHp: number;
    trailingHp: number;
    meter: number;
    roundsWon: number;
    comboCount: number;
    isRageReady: boolean;
    action: FighterActionState;
  };
  p2: {
    hp: number;
    maxHp: number;
    trailingHp: number;
    meter: number;
    roundsWon: number;
    comboCount: number;
    isRageReady: boolean;
    action: FighterActionState;
  };
  roundNumber: number;
  timer: number;
  phase: RoundPhase;
  bannerText: string | null;
  subBannerText: string | null;
  winnerIndex: 0 | 1 | 'draw' | null;
  callouts: CombatCallout[];
  rageCinematicActive: boolean;
  rageAttackerIndex: 0 | 1 | null;
  score: number;
}

export type PracticeDummyMode = 'stand' | 'block_all' | 'cpu_spar';

export interface PracticeSettings {
  dummyMode: PracticeDummyMode;
  autoRegenHp: boolean;
  infiniteMeter: boolean;
  showFrameData: boolean;
}
