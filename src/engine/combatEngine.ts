import {
  CombatCallout,
  CombatEffectEvent,
  FighterActionState,
  FighterProfile,
  FighterRuntime,
  GameMode,
  InputState,
  MatchHudSnapshot,
  MoveDefinition,
  PracticeSettings,
  RoundPhase,
} from '../types/game';
import { soundEngine } from '../audio/soundEngine';

export const ARENA_BOUND_X = 8.4;
export const GRAVITY = -26;
export const JUMP_VELOCITY = 10.6;

export const MOVES: Partial<Record<FighterActionState, MoveDefinition>> = {
  punch_1: {
    state: 'punch_1',
    name: 'Lead Jab',
    totalDuration: 0.34,
    startup: 0.08,
    activeEnd: 0.19,
    damage: 6,
    chipDamage: 1,
    hitHeight: 'high',
    range: 1.45,
    knockbackX: 1.4,
    knockUpY: 0,
    hitStun: 0.28,
    blockStun: 0.18,
    meterGain: 7,
    lungeSpeed: 1.5,
    cancelWindowStart: 0.14,
  },
  punch_2: {
    state: 'punch_2',
    name: 'Power Cross',
    totalDuration: 0.42,
    startup: 0.1,
    activeEnd: 0.24,
    damage: 9,
    chipDamage: 2,
    hitHeight: 'mid',
    range: 1.6,
    knockbackX: 2.2,
    knockUpY: 0,
    hitStun: 0.34,
    blockStun: 0.22,
    meterGain: 9,
    lungeSpeed: 2.4,
    cancelWindowStart: 0.18,
  },
  punch_3: {
    state: 'punch_3',
    name: 'Dragon Hook',
    totalDuration: 0.54,
    startup: 0.15,
    activeEnd: 0.32,
    damage: 14,
    chipDamage: 3,
    hitHeight: 'mid',
    range: 1.75,
    knockbackX: 5.8,
    knockUpY: 2.2,
    hitStun: 0.48,
    blockStun: 0.28,
    meterGain: 12,
    lungeSpeed: 3.8,
  },
  crouch_uppercut: {
    state: 'crouch_uppercut',
    name: 'Rising Uppercut',
    totalDuration: 0.56,
    startup: 0.13,
    activeEnd: 0.31,
    damage: 13,
    chipDamage: 2,
    hitHeight: 'mid',
    range: 1.48,
    knockbackX: 2.0,
    knockUpY: 8.6,
    hitStun: 0.65,
    blockStun: 0.26,
    meterGain: 12,
    lungeSpeed: 2.0,
    isLauncher: true,
  },
  kick_1: {
    state: 'kick_1',
    name: 'Snap Kick',
    totalDuration: 0.4,
    startup: 0.1,
    activeEnd: 0.23,
    damage: 8,
    chipDamage: 1,
    hitHeight: 'mid',
    range: 1.7,
    knockbackX: 2.0,
    knockUpY: 0,
    hitStun: 0.32,
    blockStun: 0.2,
    meterGain: 8,
    lungeSpeed: 1.8,
    cancelWindowStart: 0.16,
  },
  kick_2: {
    state: 'kick_2',
    name: 'Piercing Side Kick',
    totalDuration: 0.48,
    startup: 0.13,
    activeEnd: 0.29,
    damage: 11,
    chipDamage: 2,
    hitHeight: 'mid',
    range: 1.9,
    knockbackX: 3.4,
    knockUpY: 0,
    hitStun: 0.38,
    blockStun: 0.24,
    meterGain: 10,
    lungeSpeed: 2.8,
    cancelWindowStart: 0.2,
  },
  kick_3: {
    state: 'kick_3',
    name: 'Tornado Roundhouse',
    totalDuration: 0.62,
    startup: 0.18,
    activeEnd: 0.38,
    damage: 16,
    chipDamage: 3,
    hitHeight: 'high',
    range: 2.05,
    knockbackX: 6.5,
    knockUpY: 3.0,
    hitStun: 0.52,
    blockStun: 0.3,
    meterGain: 14,
    lungeSpeed: 4.2,
  },
  combo_spin_kick: {
    state: 'combo_spin_kick',
    name: 'Spinning Heel Mixup',
    totalDuration: 0.58,
    startup: 0.15,
    activeEnd: 0.35,
    damage: 15,
    chipDamage: 3,
    hitHeight: 'mid',
    range: 1.95,
    knockbackX: 6.0,
    knockUpY: 3.4,
    hitStun: 0.52,
    blockStun: 0.28,
    meterGain: 14,
    lungeSpeed: 4.0,
  },
  low_sweep: {
    state: 'low_sweep',
    name: 'Dragon Low Sweep',
    totalDuration: 0.54,
    startup: 0.14,
    activeEnd: 0.32,
    damage: 11,
    chipDamage: 2,
    hitHeight: 'low',
    range: 1.85,
    knockbackX: 2.5,
    knockUpY: 0,
    hitStun: 0.62,
    blockStun: 0.24,
    meterGain: 10,
    lungeSpeed: 2.2,
    isSweep: true,
  },
  air_punch: {
    state: 'air_punch',
    name: 'Aerial Diving Fist',
    totalDuration: 0.42,
    startup: 0.08,
    activeEnd: 0.32,
    damage: 10,
    chipDamage: 2,
    hitHeight: 'overhead',
    range: 1.6,
    knockbackX: 2.4,
    knockUpY: 0,
    hitStun: 0.38,
    blockStun: 0.24,
    meterGain: 9,
    lungeSpeed: 0,
  },
  air_kick: {
    state: 'air_kick',
    name: 'Flying Jump Kick',
    totalDuration: 0.48,
    startup: 0.1,
    activeEnd: 0.38,
    damage: 13,
    chipDamage: 3,
    hitHeight: 'overhead',
    range: 1.95,
    knockbackX: 4.2,
    knockUpY: 0,
    hitStun: 0.44,
    blockStun: 0.26,
    meterGain: 11,
    lungeSpeed: 0,
  },
  special: {
    state: 'special',
    name: 'Signature Special',
    totalDuration: 0.72,
    startup: 0.2,
    activeEnd: 0.46,
    damage: 24,
    chipDamage: 6,
    hitHeight: 'mid',
    range: 2.5,
    knockbackX: 7.4,
    knockUpY: 4.5,
    hitStun: 0.68,
    blockStun: 0.34,
    meterGain: 0,
    lungeSpeed: 7.8,
    isSpecial: true,
  },
  rage_art: {
    state: 'rage_art',
    name: 'RAGE ART FINISHER',
    totalDuration: 1.45,
    startup: 0.32,
    activeEnd: 1.12,
    damage: 38,
    chipDamage: 9,
    hitHeight: 'mid',
    range: 2.9,
    knockbackX: 9.2,
    knockUpY: 6.8,
    hitStun: 0.95,
    blockStun: 0.42,
    meterGain: 0,
    lungeSpeed: 6.4,
    isSpecial: true,
    isRageArt: true,
  },
};

export function createEmptyInput(): InputState {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    block: false,
    punch: false,
    kick: false,
    special: false,
    punchPressed: false,
    kickPressed: false,
    specialPressed: false,
    jumpPressed: false,
    upPressed: false,
    leftTap: false,
    rightTap: false,
  };
}

function createFighterRuntime(
  playerIndex: 0 | 1,
  profile: FighterProfile,
  useAltColors: boolean
): FighterRuntime {
  return {
    playerIndex,
    profile,
    useAltColors,
    x: playerIndex === 0 ? -2.3 : 2.3,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    facing: playerIndex === 0 ? 1 : -1,
    hp: 100,
    maxHp: 100,
    trailingHp: 100,
    meter: 0,
    roundsWon: 0,
    action: 'idle',
    actionTimer: 0,
    actionDuration: 0,
    hitConfirmedThisMove: false,
    hitStunTimer: 0,
    invulnTimer: 0,
    comboCount: 0,
    comboTimer: 0,
    queuedAction: null,
    lastHitBy: null,
    isGrounded: true,
    isCrouching: false,
    isBlocking: false,
    flashColor: null,
    flashTimer: 0,
    afterimageTimer: 0,
  };
}

export class CombatEngine {
  public fighters: [FighterRuntime, FighterRuntime];
  public mode: GameMode;
  public difficulty: number; // 1 to 5
  public practiceSettings: PracticeSettings;

  public roundNumber = 1;
  public timer = 99;
  public phase: RoundPhase = 'intro';
  public phaseTimer = 0;
  public hitStopTimer = 0;
  public rageCinematicTimer = 0;
  public rageAttackerIndex: 0 | 1 | null = null;

  public bannerText: string | null = 'ROUND 1';
  public subBannerText: string | null = 'GET READY';
  public winnerIndex: 0 | 1 | 'draw' | null = null;
  public score = 0;

  public effectsQueue: CombatEffectEvent[] = [];
  public callouts: CombatCallout[] = [];
  private nextId = 1;
  private aiThinkTimers: [number, number] = [0, 0];
  private aiCurrentPlan: [string, string] = ['approach', 'approach'];

  constructor(
    p1: FighterProfile,
    p2: FighterProfile,
    mode: GameMode,
    difficulty = 3,
    practiceSettings?: PracticeSettings,
    p1Alt = false,
    p2Alt?: boolean
  ) {
    this.mode = mode;
    this.difficulty = difficulty;
    const isMirror = p1.id === p2.id;
    this.fighters = [
      createFighterRuntime(0, p1, p1Alt),
      createFighterRuntime(1, p2, p2Alt ?? isMirror),
    ];
    this.practiceSettings = practiceSettings || {
      dummyMode: 'stand',
      autoRegenHp: true,
      infiniteMeter: true,
      showFrameData: true,
    };
    this.startRound(1);
  }

  public startRound(roundNum: number) {
    this.roundNumber = roundNum;
    this.timer = 99;
    this.phase = this.mode === 'practice' ? 'fight' : 'intro';
    this.phaseTimer = 0;
    this.hitStopTimer = 0;
    this.rageCinematicTimer = 0;
    this.rageAttackerIndex = null;
    this.winnerIndex = null;

    this.fighters.forEach((f, idx) => {
      f.x = idx === 0 ? -2.3 : 2.3;
      f.y = 0;
      f.z = 0;
      f.vx = 0;
      f.vy = 0;
      f.vz = 0;
      f.facing = idx === 0 ? 1 : -1;
      f.hp = f.maxHp;
      f.trailingHp = f.maxHp;
      if (this.mode === 'practice' && this.practiceSettings.infiniteMeter) {
        f.meter = 100;
      } else if (roundNum === 1) {
        f.meter = 20;
      }
      f.action = 'idle';
      f.actionTimer = 0;
      f.actionDuration = 0;
      f.hitConfirmedThisMove = false;
      f.hitStunTimer = 0;
      f.invulnTimer = 0;
      f.comboCount = 0;
      f.comboTimer = 0;
      f.queuedAction = null;
      f.isGrounded = true;
      f.isCrouching = false;
      f.isBlocking = false;
      f.flashColor = null;
      f.flashTimer = 0;
    });

    if (this.mode === 'practice') {
      this.bannerText = 'PRACTICE';
      this.subBannerText = 'FREE TRAINING';
    } else {
      this.bannerText = `ROUND ${roundNum}`;
      this.subBannerText = 'READY YOUR STANCE';
      soundEngine.playAnnouncerCue('round');
    }
  }

  private addCallout(playerIndex: 0 | 1, text: string, color: string) {
    this.callouts.push({
      id: this.nextId++,
      playerIndex,
      text,
      color,
      createdAt: performance.now(),
    });
    if (this.callouts.length > 8) this.callouts.shift();
  }

  private spawnEffect(
    type: CombatEffectEvent['type'],
    x: number,
    y: number,
    z: number,
    color: string,
    intensity = 1,
    element?: CombatEffectEvent['element']
  ) {
    this.effectsQueue.push({
      id: this.nextId++,
      type,
      x,
      y,
      z,
      color,
      intensity,
      element,
    });
  }

  private getElementColor(f: FighterRuntime): string {
    const map: Record<string, string> = {
      lightning: '#38bdf8',
      shadow: '#a855f7',
      ice: '#67e8f9',
      earth: '#f59e0b',
      fire: '#fb923c',
      plasma: '#22d3ee',
      sand: '#fcd34d',
      wind: '#5eead4',
      chi: '#fde047',
      crimson: '#f43f5e',
      magma: '#ea580c',
      solar: '#fef08a',
      void: '#c084fc',
    };
    return map[f.profile.element] || '#facc15';
  }

  private isAttacking(state: FighterActionState): boolean {
    return Boolean(MOVES[state]);
  }

  private isBusy(f: FighterRuntime): boolean {
    return (
      this.isAttacking(f.action) ||
      f.action === 'hit_high' ||
      f.action === 'hit_low' ||
      f.action === 'launched' ||
      f.action === 'knockdown' ||
      f.action === 'wakeup' ||
      f.action === 'dash_fwd' ||
      f.action === 'dash_back' ||
      f.action === 'sidestep_in' ||
      f.action === 'sidestep_out' ||
      f.action === 'victory' ||
      f.action === 'defeat'
    );
  }

  private startAction(f: FighterRuntime, state: FighterActionState, duration?: number) {
    f.action = state;
    f.actionTimer = 0;
    const move = MOVES[state];
    f.actionDuration = duration ?? move?.totalDuration ?? 0.35;
    f.hitConfirmedThisMove = false;
    f.queuedAction = null;

    if (move) {
      if (move.isRageArt) {
        soundEngine.playRageActivate();
        this.rageCinematicTimer = 0.85;
        this.rageAttackerIndex = f.playerIndex;
        f.invulnTimer = 0.45;
        if (!(this.mode === 'practice' && this.practiceSettings.infiniteMeter)) {
          f.meter = 0;
        }
        this.addCallout(f.playerIndex, f.profile.rageArtName, '#facc15');
      } else if (move.isSpecial) {
        soundEngine.playSpecial(f.profile.element);
        if (!(this.mode === 'practice' && this.practiceSettings.infiniteMeter)) {
          f.meter = Math.max(0, f.meter - 40);
        }
        this.addCallout(f.playerIndex, f.profile.specialName.toUpperCase(), this.getElementColor(f));
      } else {
        soundEngine.playWhoosh(
          state === 'punch_3' || state === 'kick_3' || state === 'combo_spin_kick' || state === 'low_sweep'
        );
      }

      if (move.lungeSpeed > 0) {
        const speedStatMul = 0.9 + f.profile.stats.speed * 0.025;
        f.vx = f.facing * move.lungeSpeed * speedStatMul;
      }
    }
  }

  private generateAiInput(aiIndex: 0 | 1, dt: number): InputState {
    const inp = createEmptyInput();
    const me = this.fighters[aiIndex];
    const opp = this.fighters[aiIndex === 0 ? 1 : 0];

    if (this.mode === 'practice') {
      if (this.practiceSettings.dummyMode === 'stand') return inp;
      if (this.practiceSettings.dummyMode === 'block_all') {
        inp.block = true;
        if (opp.action === 'low_sweep') inp.down = true;
        return inp;
      }
    }

    const dx = opp.x - me.x;
    const dist = Math.abs(dx);
    const towardLeft = dx < 0;

    this.aiThinkTimers[aiIndex] -= dt;
    if (this.aiThinkTimers[aiIndex] <= 0) {
      // Reactivity scales with difficulty
      const baseThink = Math.max(0.08, 0.36 - this.difficulty * 0.055);
      this.aiThinkTimers[aiIndex] = baseThink + Math.random() * 0.14;

      const roll = Math.random();
      const oppAttacking = this.isAttacking(opp.action);

      if (oppAttacking && dist < 2.6 && roll < 0.25 + this.difficulty * 0.12) {
        this.aiCurrentPlan[aiIndex] = Math.random() < 0.28 ? 'sidestep' : 'block';
      } else if (dist > 2.3) {
        this.aiCurrentPlan[aiIndex] = roll < 0.28 ? 'dash_in' : 'approach';
      } else if (dist < 1.2 && roll < 0.18) {
        this.aiCurrentPlan[aiIndex] = 'retreat';
      } else {
        // Pick offensive pattern
        if ((me.meter >= 100 || me.hp <= 25) && roll < 0.35 && dist < 2.8) {
          this.aiCurrentPlan[aiIndex] = 'rage_or_special';
        } else if (me.meter >= 45 && roll < 0.22 && dist < 2.6) {
          this.aiCurrentPlan[aiIndex] = 'rage_or_special';
        } else if (roll < 0.45) {
          this.aiCurrentPlan[aiIndex] = 'punch_combo';
        } else if (roll < 0.72) {
          this.aiCurrentPlan[aiIndex] = 'kick_combo';
        } else if (roll < 0.86) {
          this.aiCurrentPlan[aiIndex] = 'low_sweep';
        } else {
          this.aiCurrentPlan[aiIndex] = 'uppercut';
        }
      }
    }

    const plan = this.aiCurrentPlan[aiIndex];

    if (plan === 'approach') {
      if (towardLeft) inp.left = true;
      else inp.right = true;
    } else if (plan === 'dash_in') {
      if (towardLeft) inp.leftTap = true;
      else inp.rightTap = true;
      this.aiCurrentPlan[aiIndex] = 'approach';
    } else if (plan === 'retreat') {
      if (towardLeft) inp.right = true;
      else inp.left = true;
    } else if (plan === 'block') {
      inp.block = true;
      if (opp.action === 'low_sweep') inp.down = true;
    } else if (plan === 'sidestep') {
      inp.upPressed = true;
      this.aiCurrentPlan[aiIndex] = 'punch_combo';
    } else if (plan === 'punch_combo') {
      if (dist > 1.8) {
        if (towardLeft) inp.left = true;
        else inp.right = true;
      } else {
        inp.punchPressed = Math.random() < 0.45;
        if (me.action === 'punch_2' && Math.random() < 0.45) {
          inp.kickPressed = true; // Mixup!
        }
      }
    } else if (plan === 'kick_combo') {
      if (dist > 2.0) {
        if (towardLeft) inp.left = true;
        else inp.right = true;
      } else {
        inp.kickPressed = Math.random() < 0.45;
      }
    } else if (plan === 'low_sweep') {
      inp.down = true;
      inp.kickPressed = Math.random() < 0.55;
      this.aiCurrentPlan[aiIndex] = 'block';
    } else if (plan === 'uppercut') {
      inp.down = true;
      inp.punchPressed = Math.random() < 0.55;
      this.aiCurrentPlan[aiIndex] = 'punch_combo';
    } else if (plan === 'rage_or_special') {
      inp.specialPressed = true;
      this.aiCurrentPlan[aiIndex] = 'approach';
    }

    return inp;
  }

  public step(dt: number, p1Input: InputState, p2Input?: InputState) {
    // Prune expired callouts
    const now = performance.now();
    this.callouts = this.callouts.filter((c) => now - c.createdAt < 950);

    // Trailing HP bar smooth decay
    this.fighters.forEach((f) => {
      if (f.trailingHp > f.hp) {
        f.trailingHp = Math.max(f.hp, f.trailingHp - dt * 28);
      } else {
        f.trailingHp = f.hp;
      }
      if (f.flashTimer > 0) {
        f.flashTimer -= dt;
        if (f.flashTimer <= 0) f.flashColor = null;
      }
      if (f.comboTimer > 0) {
        f.comboTimer -= dt;
        if (f.comboTimer <= 0) f.comboCount = 0;
      }
    });

    // Intro phase
    if (this.phase === 'intro') {
      this.phaseTimer += dt;
      if (this.phaseTimer < 0.95) {
        this.bannerText = `ROUND ${this.roundNumber}`;
        this.subBannerText = 'READY YOUR STANCE';
      } else if (this.phaseTimer < 1.6) {
        if (this.bannerText !== 'FIGHT!') {
          this.bannerText = 'FIGHT!';
          this.subBannerText = null;
          soundEngine.playAnnouncerCue('fight');
        }
      } else {
        this.phase = 'fight';
        this.bannerText = null;
        this.subBannerText = null;
      }
      return;
    }

    // K.O. Slow-Motion dramatic phase
    if (this.phase === 'ko_slowmo') {
      this.phaseTimer += dt;
      const slowDt = dt * 0.28;
      this.updatePhysicsOnly(slowDt);
      if (this.phaseTimer >= 1.55) {
        this.concludeRound();
      }
      return;
    }

    if (this.phase === 'round_end') {
      this.phaseTimer += dt;
      this.updatePhysicsOnly(dt);
      if (this.phaseTimer >= 2.6) {
        if (this.fighters[0].roundsWon >= 2 || this.fighters[1].roundsWon >= 2) {
          this.phase = 'match_end';
          this.winnerIndex = this.fighters[0].roundsWon >= 2 ? 0 : 1;
          soundEngine.playAnnouncerCue('victory');
        } else {
          this.startRound(this.roundNumber + 1);
        }
      }
      return;
    }

    if (this.phase === 'match_end') {
      this.updatePhysicsOnly(dt);
      return;
    }

    // Rage Art Cinematic Slowdown
    let simDt = dt;
    if (this.rageCinematicTimer > 0) {
      this.rageCinematicTimer -= dt;
      simDt = dt * 0.72;
      if (this.rageCinematicTimer <= 0) {
        this.rageAttackerIndex = null;
      }
    }

    // Hitstop freeze frames on heavy strikes
    if (this.hitStopTimer > 0) {
      this.hitStopTimer -= dt;
      return;
    }

    // Round Clock
    if (this.mode !== 'practice') {
      this.timer = Math.max(0, this.timer - simDt);
      if (this.timer <= 0) {
        this.triggerRoundEndByTime();
        return;
      }
    } else {
      if (this.bannerText === 'PRACTICE') {
        this.phaseTimer += dt;
        if (this.phaseTimer >= 1.1) {
          this.bannerText = null;
          this.subBannerText = null;
        }
      }
      // Practice regen
      if (this.practiceSettings.autoRegenHp) {
        this.fighters.forEach((f) => {
          if (f.hitStunTimer <= 0 && !this.isAttacking(f.action)) {
            f.hp = Math.min(f.maxHp, f.hp + dt * 24);
          }
        });
      }
      if (this.practiceSettings.infiniteMeter) {
        this.fighters.forEach((f) => {
          f.meter = 100;
        });
      }
    }

    // Inputs (P1 human, P2 human or AI)
    const inputs: [InputState, InputState] = [
      p1Input,
      this.mode === 'pvp' && p2Input ? p2Input : this.generateAiInput(1, simDt),
    ];

    // Step each fighter
    for (let i = 0; i < 2; i++) {
      const f = this.fighters[i];
      const opp = this.fighters[i === 0 ? 1 : 0];
      this.processFighterInputAndState(f, opp, inputs[i], simDt);
    }

    // Resolve pushbox collision (prevent overlapping through opponent)
    this.resolvePushCollision();

    // Check active attack hitboxes
    this.resolveAttackHit(0, 1);
    this.resolveAttackHit(1, 0);

    // Check K.O.
    if (this.mode !== 'practice') {
      const p1Dead = this.fighters[0].hp <= 0;
      const p2Dead = this.fighters[1].hp <= 0;
      if (p1Dead || p2Dead) {
        this.triggerKO(p1Dead, p2Dead);
      }
    } else {
      // In practice, clamp min HP to 1 unless regenerated
      this.fighters.forEach((f) => {
        if (f.hp < 1) f.hp = 1;
      });
    }
  }

  private processFighterInputAndState(
    f: FighterRuntime,
    opp: FighterRuntime,
    inp: InputState,
    dt: number
  ) {
    if (f.invulnTimer > 0) f.invulnTimer -= dt;
    if (f.afterimageTimer > 0) f.afterimageTimer -= dt;

    // Auto-face opponent when idle/moving/blocking on ground
    if (f.isGrounded && !this.isBusy(f)) {
      f.facing = opp.x >= f.x ? 1 : -1;
    }

    // Action timers
    if (f.actionDuration > 0 && (this.isBusy(f) || f.action === 'hit_high' || f.action === 'hit_low')) {
      f.actionTimer += dt;

      // Allow seamless sidestep whiff-punish cancel into attacks after evade window
      if ((f.action === 'sidestep_in' || f.action === 'sidestep_out') && f.actionTimer >= 0.15) {
        if (inp.punchPressed) {
          this.startAction(f, 'punch_1');
        } else if (inp.kickPressed) {
          this.startAction(f, 'kick_1');
        } else if (inp.specialPressed && (f.meter >= 40 || f.hp <= f.maxHp * 0.25)) {
          this.startAction(f, f.meter >= 100 || f.hp <= f.maxHp * 0.25 ? 'rage_art' : 'special');
        }
      }

      // Buffer combo inputs cleanly during attack animation
      const move = MOVES[f.action];
      if (move && move.cancelWindowStart && f.actionTimer >= 0.04) {
        if (inp.punchPressed && !f.queuedAction) {
          if (f.action === 'punch_1') f.queuedAction = 'punch_2';
          else if (f.action === 'punch_2') f.queuedAction = 'punch_3';
        } else if (inp.kickPressed && !f.queuedAction) {
          if (f.action === 'kick_1') f.queuedAction = 'kick_2';
          else if (f.action === 'kick_2') f.queuedAction = 'kick_3';
          else if (f.action === 'punch_1' || f.action === 'punch_2') f.queuedAction = 'combo_spin_kick';
        } else if (inp.specialPressed && (f.meter >= 40 || f.hp <= f.maxHp * 0.25)) {
          f.queuedAction = f.meter >= 100 || f.hp <= f.maxHp * 0.25 ? 'rage_art' : 'special';
        }
      }

      // Trigger buffered combo cancel seamlessly when cancel window opens and hit/extension occurred
      const canEarlyCancel =
        move &&
        move.cancelWindowStart &&
        f.queuedAction &&
        f.actionTimer >= move.cancelWindowStart + 0.09;

      if (canEarlyCancel && f.queuedAction) {
        const next = f.queuedAction;
        f.queuedAction = null;
        this.startAction(f, next);
      } else if (f.actionTimer >= f.actionDuration) {
        if (f.queuedAction) {
          const next = f.queuedAction;
          f.queuedAction = null;
          this.startAction(f, next);
        } else if (f.action === 'knockdown') {
          this.startAction(f, 'wakeup', 0.35);
          f.invulnTimer = 0.45;
        } else if (f.action === 'launched' && !f.isGrounded) {
          // Wait until landing
        } else if (f.action !== 'victory' && f.action !== 'defeat') {
          f.action = 'idle';
          f.actionTimer = 0;
          f.actionDuration = 0;
          f.vz = 0;
        }
      }
    }

    // If not in busy state, read live player controls
    if (!this.isBusy(f)) {
      const moveSpeed = 3.6 + f.profile.stats.speed * 0.16;
      const movingAway = (f.facing === 1 && inp.left) || (f.facing === -1 && inp.right);

      f.isCrouching = inp.down && f.isGrounded;
      f.isBlocking = (inp.block || (movingAway && !inp.punchPressed && !inp.kickPressed)) && f.isGrounded;

      if (!f.isGrounded) {
        // Aerial attack!
        if (inp.punchPressed) {
          this.startAction(f, 'air_punch');
        } else if (inp.kickPressed) {
          this.startAction(f, 'air_kick');
        }
      } else {
        // Special / Rage Art
        if (inp.specialPressed) {
          if (f.meter >= 100 || (f.hp > 0 && f.hp <= f.maxHp * 0.25)) {
            this.startAction(f, 'rage_art');
          } else if (f.meter >= 40) {
            this.startAction(f, 'special');
          } else {
            // Quick palm burst fallback or feedback
            this.addCallout(f.playerIndex, 'NEED 40% RAGE', '#94a3b8');
          }
        }
        // Attacks
        else if (inp.punchPressed) {
          if (inp.down) {
            this.startAction(f, 'crouch_uppercut');
          } else {
            this.startAction(f, 'punch_1');
          }
        } else if (inp.kickPressed) {
          if (inp.down) {
            this.startAction(f, 'low_sweep');
          } else {
            this.startAction(f, 'kick_1');
          }
        }
        // Jump
        else if (inp.jumpPressed) {
          f.vy = JUMP_VELOCITY;
          f.isGrounded = false;
          f.isCrouching = false;
          f.isBlocking = false;
          f.vx = (inp.right ? 1 : inp.left ? -1 : 0) * moveSpeed * 0.85;
          f.action = 'jump';
          f.actionTimer = 0;
          f.actionDuration = 0;
          soundEngine.playWhoosh(false);
          this.spawnEffect('ground_dust', f.x, 0.05, f.z, '#cbd5e1', 0.8);
        }
        // 3D Sidestep Dodge (W)
        else if (inp.upPressed) {
          const stepDir = f.z > 0.4 ? -1 : 1;
          f.vz = stepDir * 6.5;
          f.invulnTimer = 0.24;
          f.afterimageTimer = 0.25;
          this.startAction(f, stepDir > 0 ? 'sidestep_out' : 'sidestep_in', 0.3);
          soundEngine.playDodge();
          this.spawnEffect('dodge', f.x, 0.9, f.z, '#38bdf8', 0.9);
          this.addCallout(f.playerIndex, 'SIDESTEP', '#38bdf8');
        }
        // Dash / Backdash Double Tap
        else if (inp.leftTap || inp.rightTap) {
          const dir = inp.rightTap ? 1 : -1;
          const isBackdash = dir !== f.facing;
          f.vx = dir * (isBackdash ? 8.2 : 9.0);
          f.invulnTimer = isBackdash ? 0.22 : 0.08;
          f.afterimageTimer = 0.25;
          this.startAction(f, isBackdash ? 'dash_back' : 'dash_fwd', 0.26);
          soundEngine.playDodge();
          if (isBackdash) this.addCallout(f.playerIndex, 'BACKDASH', '#67e8f9');
        }
        // Block / Crouch / Walk
        else if (inp.block) {
          f.vx = 0;
          f.action = f.isCrouching ? 'block_low' : 'block_high';
        } else if (f.isCrouching) {
          f.vx = 0;
          f.action = 'crouch';
        } else if (inp.left || inp.right) {
          const moveDir = inp.right ? 1 : -1;
          f.vx = moveDir * moveSpeed;
          f.action = moveDir === f.facing ? 'walk_fwd' : 'walk_back';
        } else {
          f.vx = 0;
          f.action = 'idle';
        }
      }
    } else {
      // Friction during dashes / attacks
      if (f.isGrounded) {
        f.vx *= Math.pow(0.002, dt);
      }
      f.vz *= Math.pow(0.01, dt);
    }

    // Integrate physics
    this.integrateFighterPhysics(f, dt);
  }

  private integrateFighterPhysics(f: FighterRuntime, dt: number) {
    f.x += f.vx * dt;
    f.z += f.vz * dt;

    // Gentle Z realignment back toward center lane when idle/walking
    if (!this.isBusy(f) && Math.abs(f.z) > 0.02) {
      f.z *= Math.pow(0.08, dt);
    }
    f.z = Math.max(-2.1, Math.min(2.1, f.z));

    if (!f.isGrounded || f.vy > 0) {
      f.vy += GRAVITY * dt;
      f.y += f.vy * dt;
      if (f.y <= 0) {
        f.y = 0;
        f.vy = 0;
        f.isGrounded = true;
        if (f.action === 'launched') {
          this.startAction(f, 'knockdown', 0.55);
          soundEngine.playHit('medium');
          this.spawnEffect('ground_dust', f.x, 0.08, f.z, '#94a3b8', 1.2);
        } else if (f.action === 'jump' || f.action === 'air_punch' || f.action === 'air_kick') {
          f.action = 'idle';
          f.actionTimer = 0;
          f.actionDuration = 0;
          this.spawnEffect('ground_dust', f.x, 0.05, f.z, '#cbd5e1', 0.7);
        }
      }
    }

    f.x = Math.max(-ARENA_BOUND_X, Math.min(ARENA_BOUND_X, f.x));
  }

  private updatePhysicsOnly(dt: number) {
    this.fighters.forEach((f) => {
      if (f.actionDuration > 0) f.actionTimer += dt;
      if (f.isGrounded) f.vx *= Math.pow(0.005, dt);
      this.integrateFighterPhysics(f, dt);
    });
  }

  private resolvePushCollision() {
    const a = this.fighters[0];
    const b = this.fighters[1];
    // Allow passing over if jumping high or sidestepping in Z
    if (Math.abs(a.y - b.y) > 1.25 || Math.abs(a.z - b.z) > 0.75) return;

    const minDist = 0.88;
    const dx = b.x - a.x;
    const absDx = Math.abs(dx);
    if (absDx < minDist) {
      const overlap = (minDist - absDx) * 0.5;
      const sign = dx >= 0 ? 1 : -1;
      a.x -= sign * overlap;
      b.x += sign * overlap;
      a.x = Math.max(-ARENA_BOUND_X, Math.min(ARENA_BOUND_X, a.x));
      b.x = Math.max(-ARENA_BOUND_X, Math.min(ARENA_BOUND_X, b.x));
    }
  }

  private resolveAttackHit(attackerIdx: 0 | 1, defenderIdx: 0 | 1) {
    const atk = this.fighters[attackerIdx];
    const def = this.fighters[defenderIdx];
    const move = MOVES[atk.action];

    if (!move || atk.hitConfirmedThisMove) return;
    if (atk.actionTimer < move.startup || atk.actionTimer > move.activeEnd) return;
    if (def.invulnTimer > 0 || def.action === 'knockdown') return;

    // Check Z depth (sidestepping avoids linear attacks!)
    const dz = Math.abs(atk.z - def.z);
    if (dz > (move.isSpecial ? 1.1 : 0.72)) {
      return;
    }

    // Check X distance in front of attacker
    const dx = (def.x - atk.x) * atk.facing;
    const rangeBoost = atk.profile.stats.range * 0.035;
    if (dx < -0.35 || dx > move.range + rangeBoost) return;

    // High attack whiffs against crouching opponent!
    if (move.hitHeight === 'high' && def.isCrouching) {
      return;
    }

    // Air height check
    const dy = Math.abs(atk.y - def.y);
    if (dy > 1.55) return;

    atk.hitConfirmedThisMove = true;

    // Determine whether blocked
    const defenderCanBlock =
      def.isBlocking &&
      !this.isBusy(def) &&
      def.facing !== atk.facing; // facing toward attacker

    let isBlocked = false;
    if (defenderCanBlock) {
      if (move.hitHeight === 'low') {
        isBlocked = def.isCrouching;
      } else if (move.hitHeight === 'overhead') {
        isBlocked = !def.isCrouching;
      } else {
        isBlocked = true;
      }
    }

    const hitX = (atk.x + def.x) * 0.5;
    const hitY = Math.max(0.4, def.y + (move.hitHeight === 'low' ? 0.35 : 1.1));
    const hitZ = def.z;

    if (isBlocked) {
      def.hp = Math.max(1, def.hp - move.chipDamage);
      def.vx = atk.facing * move.knockbackX * 0.55;
      def.hitStunTimer = move.blockStun;
      def.meter = Math.min(100, def.meter + 5);
      atk.meter = Math.min(100, atk.meter + 4);
      def.flashColor = '#38bdf8';
      def.flashTimer = 0.08;
      this.hitStopTimer = 0.04;
      soundEngine.playBlock();
      this.spawnEffect('block', hitX, hitY, hitZ, '#38bdf8', 1.1);
      this.addCallout(defenderIdx, 'GUARDED', '#38bdf8');
      return;
    }

    // ---- CLEAN HIT! ----
    const isCounter = this.isAttacking(def.action);
    const powerScale = 0.85 + atk.profile.stats.power * 0.03;
    const finalDamage = Math.round(move.damage * powerScale * (isCounter ? 1.2 : 1.0));

    def.hp = Math.max(0, def.hp - finalDamage);
    def.vx = atk.facing * move.knockbackX;
    def.comboCount = 0;

    atk.comboCount += 1;
    atk.comboTimer = 1.65;
    atk.meter = Math.min(100, atk.meter + move.meterGain);
    def.meter = Math.min(100, def.meter + Math.round(move.damage * 0.65));

    if (attackerIdx === 0) {
      this.score += finalDamage * 15 * atk.comboCount;
    }

    // Hitstop & Flash
    this.hitStopTimer = move.isRageArt ? 0.14 : move.isSpecial ? 0.1 : move.damage >= 13 ? 0.07 : 0.04;
    def.flashColor = '#ef4444';
    def.flashTimer = 0.1;

    // Sound & VFX
    const hitIntensity = move.isRageArt || move.isSpecial
      ? 'heavy'
      : move.isLauncher
      ? 'launcher'
      : move.damage >= 12
      ? 'heavy'
      : move.damage >= 9
      ? 'medium'
      : 'light';
    soundEngine.playHit(hitIntensity);

    const elemColor = move.isSpecial || move.isRageArt ? this.getElementColor(atk) : '#facc15';
    this.spawnEffect(
      move.isRageArt ? 'rage' : move.isSpecial ? 'special' : move.isSweep ? 'sweep' : 'hit',
      hitX,
      hitY,
      hitZ,
      elemColor,
      move.isRageArt ? 2.4 : move.isSpecial ? 1.6 : 1.0,
      atk.profile.element
    );

    if (isCounter) {
      this.addCallout(attackerIdx, 'COUNTER HIT!', '#f97316');
    } else if (move.isLauncher) {
      this.addCallout(attackerIdx, 'LAUNCHER!', '#facc15');
    }

    // Knockup / Sweep / Hitstun reaction
    if (move.knockUpY > 0 || !def.isGrounded) {
      def.vy = Math.max(4.5, move.knockUpY);
      def.isGrounded = false;
      this.startAction(def, 'launched', 0.85);
    } else if (move.isSweep) {
      this.startAction(def, 'knockdown', 0.68);
    } else {
      this.startAction(def, move.hitHeight === 'low' ? 'hit_low' : 'hit_high', move.hitStun);
    }
  }

  private triggerKO(p1Dead: boolean, p2Dead: boolean) {
    this.phase = 'ko_slowmo';
    this.phaseTimer = 0;
    soundEngine.playAnnouncerCue('ko');

    if (p1Dead && p2Dead) {
      this.bannerText = 'DOUBLE K.O.!';
      this.subBannerText = null;
      this.startAction(this.fighters[0], 'defeat', 1.8);
      this.startAction(this.fighters[1], 'defeat', 1.8);
    } else if (p2Dead) {
      this.fighters[0].roundsWon += 1;
      const isPerfect = this.fighters[0].hp >= this.fighters[0].maxHp;
      this.bannerText = isPerfect ? 'PERFECT!' : 'K.O.!';
      this.subBannerText = `${this.fighters[0].profile.name} TAKES THE ROUND`;
      if (this.fighters[0].hp <= 15) this.subBannerText = 'GREAT COMEBACK!';
      this.startAction(this.fighters[1], 'defeat', 1.8);
      this.score += isPerfect ? 2500 : 1000;
    } else {
      this.fighters[1].roundsWon += 1;
      const isPerfect = this.fighters[1].hp >= this.fighters[1].maxHp;
      this.bannerText = isPerfect ? 'PERFECT!' : 'K.O.!';
      this.subBannerText = `${this.fighters[1].profile.name} TAKES THE ROUND`;
      this.startAction(this.fighters[0], 'defeat', 1.8);
    }
  }

  private triggerRoundEndByTime() {
    this.phase = 'round_end';
    this.phaseTimer = 0;
    this.bannerText = 'TIME OVER!';

    const p1Pct = this.fighters[0].hp / this.fighters[0].maxHp;
    const p2Pct = this.fighters[1].hp / this.fighters[1].maxHp;
    if (Math.abs(p1Pct - p2Pct) < 0.001) {
      this.subBannerText = 'DRAW GAME';
    } else if (p1Pct > p2Pct) {
      this.fighters[0].roundsWon += 1;
      this.subBannerText = `${this.fighters[0].profile.name} WINS`;
      this.startAction(this.fighters[0], 'victory', 2.2);
      this.startAction(this.fighters[1], 'defeat', 2.2);
    } else {
      this.fighters[1].roundsWon += 1;
      this.subBannerText = `${this.fighters[1].profile.name} WINS`;
      this.startAction(this.fighters[1], 'victory', 2.2);
      this.startAction(this.fighters[0], 'defeat', 2.2);
    }
    soundEngine.playAnnouncerCue('victory');
  }

  private concludeRound() {
    this.phase = 'round_end';
    this.phaseTimer = 0;

    if (this.fighters[0].hp > this.fighters[1].hp) {
      this.startAction(this.fighters[0], 'victory', 2.3);
    } else if (this.fighters[1].hp > this.fighters[0].hp) {
      this.startAction(this.fighters[1], 'victory', 2.3);
    }
  }

  public getHudSnapshot(): MatchHudSnapshot {
    const f1 = this.fighters[0];
    const f2 = this.fighters[1];
    return {
      p1: {
        hp: f1.hp,
        maxHp: f1.maxHp,
        trailingHp: f1.trailingHp,
        meter: f1.meter,
        roundsWon: f1.roundsWon,
        comboCount: f1.comboCount,
        isRageReady: f1.meter >= 100 || (f1.hp > 0 && f1.hp <= f1.maxHp * 0.25),
        action: f1.action,
      },
      p2: {
        hp: f2.hp,
        maxHp: f2.maxHp,
        trailingHp: f2.trailingHp,
        meter: f2.meter,
        roundsWon: f2.roundsWon,
        comboCount: f2.comboCount,
        isRageReady: f2.meter >= 100 || (f2.hp > 0 && f2.hp <= f2.maxHp * 0.25),
        action: f2.action,
      },
      roundNumber: this.roundNumber,
      timer: Math.ceil(this.timer),
      phase: this.phase,
      bannerText: this.bannerText,
      subBannerText: this.subBannerText,
      winnerIndex: this.winnerIndex,
      callouts: [...this.callouts],
      rageCinematicActive: this.rageCinematicTimer > 0,
      rageAttackerIndex: this.rageAttackerIndex,
      score: this.score,
    };
  }
}
