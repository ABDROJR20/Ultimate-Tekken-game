import React, { useRef, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Coins,
  Gamepad2,
  Home,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FighterProfile,
  GameMode,
  MatchHudSnapshot,
  PracticeDummyMode,
  PracticeSettings,
  StageConfig,
} from '../types/game';
import { FighterAvatarBadge } from './FighterAvatarBadge';
import { MobileInputRef } from './ArenaCanvas';
import { soundEngine } from '../audio/soundEngine';

interface FightHUDProps {
  p1: FighterProfile;
  p2: FighterProfile;
  stage: StageConfig;
  mode: GameMode;
  hud: MatchHudSnapshot;
  paused: boolean;
  muted: boolean;
  sevenD: boolean;
  onToggle7D: () => void;
  coins: number;
  lastCoinReward: number | null;
  showTouchControls: boolean;
  practiceSettings: PracticeSettings;
  mobileInputRef: React.MutableRefObject<MobileInputRef>;
  storyChapter?: number;
  storyTotalChapters?: number;
  arcadeStage?: number;
  arcadeTotalStages?: number;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleTouch: () => void;
  onUpdatePractice: (next: PracticeSettings) => void;
  onRematch: () => void;
  onNextStage: () => void;
  onCharSelect: () => void;
  onMainMenu: () => void;
}

export const FightHUD: React.FC<FightHUDProps> = ({
  p1,
  p2,
  stage,
  mode,
  hud,
  paused,
  muted,
  sevenD,
  onToggle7D,
  coins,
  lastCoinReward,
  showTouchControls,
  practiceSettings,
  mobileInputRef,
  storyChapter = 1,
  storyTotalChapters = 5,
  arcadeStage = 1,
  arcadeTotalStages = 5,
  onTogglePause,
  onToggleMute,
  onToggleTouch,
  onUpdatePractice,
  onRematch,
  onNextStage,
  onCharSelect,
  onMainMenu,
}) => {
  const [showMoveList, setShowMoveList] = useState(false);

  // Virtual Joystick state
  const joyRef = useRef<HTMLDivElement>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const joyActiveId = useRef<number | null>(null);
  const prevUpActive = useRef(false);

  const handleJoystickMove = (clientX: number, clientY: number) => {
    const el = joyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnobPos({ x: dx, y: dy });

    const nx = dx / maxR;
    const ny = dy / maxR;
    const m = mobileInputRef.current;
    m.left = nx < -0.32;
    m.right = nx > 0.32;
    m.down = ny > 0.42;
    const upNow = ny < -0.52;
    if (upNow && !prevUpActive.current) {
      m.upQueued = true;
    }
    prevUpActive.current = upNow;
    m.up = upNow;
  };

  const resetJoystick = () => {
    joyActiveId.current = null;
    prevUpActive.current = false;
    setKnobPos({ x: 0, y: 0 });
    const m = mobileInputRef.current;
    m.left = false;
    m.right = false;
    m.up = false;
    m.down = false;
  };

  const p1HpPct = Math.max(0, Math.min(100, (hud.p1.hp / hud.p1.maxHp) * 100));
  const p1TrailPct = Math.max(0, Math.min(100, (hud.p1.trailingHp / hud.p1.maxHp) * 100));
  const p2HpPct = Math.max(0, Math.min(100, (hud.p2.hp / hud.p2.maxHp) * 100));
  const p2TrailPct = Math.max(0, Math.min(100, (hud.p2.trailingHp / hud.p2.maxHp) * 100));

  const isPlayerWinner = hud.winnerIndex === 0;
  const canAdvanceLadder =
    (mode === 'story' && isPlayerWinner) ||
    (mode === 'arcade' && isPlayerWinner && arcadeStage < arcadeTotalStages);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* Rage Art Dramatic Overlay */}
      {hud.rageCinematicActive && hud.rageAttackerIndex !== null && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-red-900/40 via-transparent to-amber-900/40 flex items-center justify-center z-30">
          <div className="px-8 py-3 bg-black/85 border-y-2 border-amber-400 animate-slam text-center shadow-2xl">
            <div className="text-xs font-display font-bold tracking-[0.35em] text-amber-400">
              RAGE ART UNLEASHED
            </div>
            <div className="font-display font-bold text-2xl sm:text-4xl text-white">
              {hud.rageAttackerIndex === 0 ? p1.rageArtName : p2.rageArtName}
            </div>
          </div>
        </div>
      )}

      {/* TOP BROADCAST HUD */}
      <div className="pointer-events-auto w-full max-w-6xl mx-auto px-2 sm:px-6 pt-2 sm:pt-3">
        {/* Utility Row */}
        <div className="flex items-center justify-between text-[11px] text-zinc-300 mb-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-black/65 border border-white/10 font-display font-bold text-amber-400">
              {mode === 'story'
                ? `STORY CH ${storyChapter}/${storyTotalChapters}`
                : mode === 'arcade'
                ? `ARCADE STAGE ${arcadeStage}/${arcadeTotalStages}`
                : mode.toUpperCase()}
            </span>
            <span className="hidden sm:inline px-2 py-0.5 rounded bg-black/55 border border-white/10 font-display">
              {stage.name}
            </span>
            {mode !== 'practice' && (
              <span className="hidden md:inline px-2 py-0.5 rounded bg-black/55 border border-white/10 font-display text-cyan-300">
                SCORE: {hud.score.toLocaleString()}
              </span>
            )}
            <span className="px-2 py-0.5 rounded bg-black/65 border border-amber-400/40 font-display font-bold text-amber-300 flex items-center gap-1">
              <Coins className="w-3 h-3" /> {coins.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onToggle7D}
              className={`flex items-center gap-1 px-2.5 py-1 rounded border text-[11px] font-display font-bold cursor-pointer ${
                sevenD
                  ? 'bg-fuchsia-500/25 border-fuchsia-400 text-fuchsia-200 shadow-[0_0_14px_rgba(232,121,249,0.35)]'
                  : 'bg-black/70 border-white/15 text-zinc-300 hover:border-fuchsia-400/70'
              }`}
              title="Toggle 7D Hyper-Dimensional Graphics"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">7D</span>
            </button>
            <button
              onClick={() => setShowMoveList((s) => !s)}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-black/70 border border-white/15 hover:border-amber-400 text-[11px] font-display font-bold cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">MOVES</span>
            </button>
            <button
              onClick={onToggleTouch}
              className={`flex items-center gap-1 px-2.5 py-1 rounded border text-[11px] font-display font-bold cursor-pointer ${
                showTouchControls
                  ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                  : 'bg-black/70 border-white/15 text-zinc-300'
              }`}
              title="Toggle Touch Controls"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onToggleMute}
              className="p-1.5 rounded bg-black/70 border border-white/15 hover:border-white/40 cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 text-red-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              )}
            </button>
            <button
              onClick={onTogglePause}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-black/70 border border-white/15 hover:border-white/40 text-[11px] font-display font-bold cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PAUSE</span>
            </button>
          </div>
        </div>

        {/* Main Health Bars + Center Timer */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* P1 Side */}
          <div className="flex-1 flex items-center gap-2">
            <FighterAvatarBadge fighter={p1} size="sm" className="hidden sm:block border-cyan-400/60" />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-0.5 px-1">
                <span className="font-display font-bold text-xs sm:text-sm text-white tracking-wider drop-shadow">
                  {p1.name}
                </span>
                <div className="flex items-center gap-1">
                  {[0, 1].map((orb) => (
                    <span
                      key={orb}
                      className={`w-2.5 h-2.5 rounded-full border ${
                        hud.p1.roundsWon > orb
                          ? 'bg-amber-400 border-amber-200 shadow-[0_0_8px_#facc15]'
                          : 'bg-zinc-900/80 border-white/30'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Health Bar */}
              <div className="h-5 sm:h-6 bg-zinc-950/90 border border-white/25 skew-left overflow-hidden relative shadow-lg">
                {/* Delayed trailing white/red damage */}
                <div
                  className="absolute right-0 top-0 bottom-0 bg-red-600/80 transition-all duration-150"
                  style={{ width: `${p1TrailPct}%` }}
                />
                {/* Current HP */}
                <div
                  className={`absolute right-0 top-0 bottom-0 transition-all duration-75 ${
                    hud.p1.hp <= 25
                      ? 'bg-gradient-to-l from-red-500 via-orange-500 to-amber-400'
                      : 'bg-gradient-to-l from-emerald-400 via-lime-400 to-yellow-300'
                  }`}
                  style={{ width: `${p1HpPct}%` }}
                />
              </div>

              {/* Rage / Special Meter */}
              <div className="flex items-center gap-2 mt-1">
                <div
                  className={`flex-1 h-2 bg-zinc-900/90 border border-white/15 skew-left overflow-hidden ${
                    hud.p1.isRageReady ? 'animate-rage border-amber-300' : ''
                  }`}
                >
                  <div
                    className={`h-full transition-all duration-100 ${
                      hud.p1.isRageReady
                        ? 'bg-gradient-to-r from-red-500 via-amber-400 to-yellow-200'
                        : hud.p1.meter >= 40
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-400'
                        : 'bg-zinc-500'
                    }`}
                    style={{ width: `${hud.p1.meter}%` }}
                  />
                </div>
                <span className="text-[9px] font-display font-bold text-amber-300">
                  {hud.p1.isRageReady ? 'RAGE READY!' : hud.p1.meter >= 40 ? 'SPECIAL' : `${Math.floor(hud.p1.meter)}%`}
                </span>
              </div>
            </div>
          </div>

          {/* Center Timer */}
          <div className="shrink-0 flex flex-col items-center justify-center w-14 sm:w-20 h-14 sm:h-16 rounded-lg bg-black/80 border-2 border-amber-400/70 shadow-xl">
            <span className="text-[9px] font-display font-bold text-amber-400 tracking-widest leading-none">
              RD {hud.roundNumber}
            </span>
            <span className="font-arcade text-3xl sm:text-4xl text-white leading-none mt-0.5">
              {mode === 'practice' ? '∞' : hud.timer}
            </span>
          </div>

          {/* P2 Side */}
          <div className="flex-1 flex items-center gap-2">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-0.5 px-1">
                <div className="flex items-center gap-1">
                  {[0, 1].map((orb) => (
                    <span
                      key={orb}
                      className={`w-2.5 h-2.5 rounded-full border ${
                        hud.p2.roundsWon > orb
                          ? 'bg-amber-400 border-amber-200 shadow-[0_0_8px_#facc15]'
                          : 'bg-zinc-900/80 border-white/30'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-display font-bold text-xs sm:text-sm text-white tracking-wider drop-shadow text-right">
                  {p2.name}
                </span>
              </div>

              {/* Health Bar */}
              <div className="h-5 sm:h-6 bg-zinc-950/90 border border-white/25 skew-right overflow-hidden relative shadow-lg">
                <div
                  className="absolute left-0 top-0 bottom-0 bg-red-600/80 transition-all duration-150"
                  style={{ width: `${p2TrailPct}%` }}
                />
                <div
                  className={`absolute left-0 top-0 bottom-0 transition-all duration-75 ${
                    hud.p2.hp <= 25
                      ? 'bg-gradient-to-r from-red-500 via-orange-500 to-amber-400'
                      : 'bg-gradient-to-r from-emerald-400 via-lime-400 to-yellow-300'
                  }`}
                  style={{ width: `${p2HpPct}%` }}
                />
              </div>

              {/* Rage / Special Meter */}
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[9px] font-display font-bold text-amber-300">
                  {hud.p2.isRageReady ? 'RAGE READY!' : hud.p2.meter >= 40 ? 'SPECIAL' : `${Math.floor(hud.p2.meter)}%`}
                </span>
                <div
                  className={`flex-1 h-2 bg-zinc-900/90 border border-white/15 skew-right overflow-hidden ${
                    hud.p2.isRageReady ? 'animate-rage border-amber-300' : ''
                  }`}
                >
                  <div
                    className={`h-full ml-auto transition-all duration-100 ${
                      hud.p2.isRageReady
                        ? 'bg-gradient-to-l from-red-500 via-amber-400 to-yellow-200'
                        : hud.p2.meter >= 40
                        ? 'bg-gradient-to-l from-rose-500 to-amber-400'
                        : 'bg-zinc-500'
                    }`}
                    style={{ width: `${hud.p2.meter}%` }}
                  />
                </div>
              </div>
            </div>
            <FighterAvatarBadge fighter={p2} size="sm" className="hidden sm:block border-rose-400/60" />
          </div>
        </div>

        {/* Practice Mode Inline Training Bar */}
        {mode === 'practice' && (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 bg-black/70 border border-emerald-500/30 rounded-lg px-3 py-1.5 text-[11px]">
            <span className="font-display font-bold text-emerald-400">TRAINING:</span>
            {(['stand', 'block_all', 'cpu_spar'] as PracticeDummyMode[]).map((dm) => (
              <button
                key={dm}
                onClick={() =>
                  onUpdatePractice({ ...practiceSettings, dummyMode: dm })
                }
                className={`px-2 py-0.5 rounded font-display font-bold cursor-pointer ${
                  practiceSettings.dummyMode === dm
                    ? 'bg-emerald-500 text-black'
                    : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                {dm === 'stand' ? 'STAND' : dm === 'block_all' ? 'GUARD ALL' : 'CPU SPAR'}
              </button>
            ))}
            <button
              onClick={() =>
                onUpdatePractice({ ...practiceSettings, infiniteMeter: !practiceSettings.infiniteMeter })
              }
              className={`px-2 py-0.5 rounded font-display font-bold cursor-pointer ${
                practiceSettings.infiniteMeter ? 'bg-amber-400 text-black' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              MAX RAGE: {practiceSettings.infiniteMeter ? 'ON' : 'OFF'}
            </button>
            <button
              onClick={() =>
                onUpdatePractice({ ...practiceSettings, autoRegenHp: !practiceSettings.autoRegenHp })
              }
              className={`px-2 py-0.5 rounded font-display font-bold cursor-pointer ${
                practiceSettings.autoRegenHp ? 'bg-cyan-400 text-black' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              AUTO HEAL: {practiceSettings.autoRegenHp ? 'ON' : 'OFF'}
            </button>
          </div>
        )}
      </div>

      {/* MIDDLE: Combo Counters, Callouts, & Center Round/KO Banners */}
      <div className="relative flex-1 flex items-center justify-center">
        {/* P1 Combo Counter */}
        {hud.p1.comboCount >= 2 && (
          <div className="absolute left-4 sm:left-10 top-10 animate-slam">
            <div className="font-arcade text-5xl sm:text-7xl text-amber-400 leading-none drop-shadow-[0_4px_12px_rgba(251,191,36,0.65)]">
              {hud.p1.comboCount} <span className="text-2xl sm:text-3xl text-white">HITS!</span>
            </div>
            <div className="font-display font-bold text-xs tracking-widest text-cyan-300">
              COMBO DAMAGE CHAIN
            </div>
          </div>
        )}

        {/* P2 Combo Counter */}
        {hud.p2.comboCount >= 2 && (
          <div className="absolute right-4 sm:right-10 top-10 text-right animate-slam">
            <div className="font-arcade text-5xl sm:text-7xl text-rose-400 leading-none drop-shadow-[0_4px_12px_rgba(244,63,94,0.65)]">
              {hud.p2.comboCount} <span className="text-2xl sm:text-3xl text-white">HITS!</span>
            </div>
            <div className="font-display font-bold text-xs tracking-widest text-amber-300">
              COMBO CHAIN
            </div>
          </div>
        )}

        {/* Floating Combat Callouts */}
        <div className="absolute top-6 inset-x-0 flex justify-between px-6 sm:px-14 pointer-events-none">
          <div className="space-y-1">
            {hud.callouts
              .filter((c) => c.playerIndex === 0)
              .slice(-2)
              .map((c) => (
                <div
                  key={c.id}
                  className="font-display font-bold text-xs sm:text-sm tracking-wider animate-callout drop-shadow"
                  style={{ color: c.color }}
                >
                  {c.text}
                </div>
              ))}
          </div>
          <div className="space-y-1 text-right">
            {hud.callouts
              .filter((c) => c.playerIndex === 1)
              .slice(-2)
              .map((c) => (
                <div
                  key={c.id}
                  className="font-display font-bold text-xs sm:text-sm tracking-wider animate-callout drop-shadow"
                  style={{ color: c.color }}
                >
                  {c.text}
                </div>
              ))}
          </div>
        </div>

        {/* Center Banner (ROUND 1 / FIGHT! / K.O.! / PERFECT!) */}
        {hud.bannerText && hud.phase !== 'match_end' && (
          <div className="text-center animate-slam px-6 py-4 bg-black/55 backdrop-blur-sm border-y border-amber-400/60 w-full">
            <div className="font-display font-bold italic text-5xl sm:text-7xl tracking-wider bg-gradient-to-b from-white via-amber-200 to-amber-500 bg-clip-text text-transparent drop-shadow-[0_6px_28px_rgba(245,158,11,0.7)]">
              {hud.bannerText}
            </div>
            {hud.subBannerText && (
              <div className="font-display font-bold text-xs sm:text-base tracking-[0.28em] text-zinc-200 mt-1">
                {hud.subBannerText}
              </div>
            )}
          </div>
        )}
      </div>

      {/* BOTTOM: Mobile Touch Controls OR Desktop Controls Hint */}
      {showTouchControls ? (
        <div className="pointer-events-auto flex items-end justify-between px-4 pb-4 pt-2 select-none">
          {/* Virtual Joystick (WASD) */}
          <div
            ref={joyRef}
            onPointerDown={(e) => {
              soundEngine.unlock();
              joyActiveId.current = e.pointerId;
              (e.target as HTMLElement).setPointerCapture(e.pointerId);
              handleJoystickMove(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (joyActiveId.current === e.pointerId) {
                handleJoystickMove(e.clientX, e.clientY);
              }
            }}
            onPointerUp={resetJoystick}
            onPointerCancel={resetJoystick}
            className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-black/45 border-2 border-white/25 backdrop-blur-sm touch-none flex items-center justify-center"
          >
            <div className="absolute text-[9px] top-1.5 font-display font-bold text-cyan-300/75">
              DODGE
            </div>
            <div className="absolute text-[9px] bottom-1.5 font-display font-bold text-zinc-400">
              CROUCH
            </div>
            <div
              className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 border-2 border-white/80 shadow-lg pointer-events-none"
              style={{
                transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
              }}
            />
          </div>

          {/* Mobile Action Arcade Cluster */}
          <div className="grid grid-cols-3 gap-2.5 items-center touch-none">
            <button
              onPointerDown={() => {
                soundEngine.unlock();
                mobileInputRef.current.jumpQueued = true;
                mobileInputRef.current.jump = true;
              }}
              onPointerUp={() => {
                mobileInputRef.current.jump = false;
              }}
              onPointerCancel={() => {
                mobileInputRef.current.jump = false;
              }}
              className="w-14 h-14 rounded-full bg-sky-500/35 active:bg-sky-400/70 border-2 border-sky-300/70 font-display font-bold text-xs text-white shadow-lg"
            >
              JUMP
            </button>
            <button
              onPointerDown={() => {
                soundEngine.unlock();
                mobileInputRef.current.punchQueued = true;
              }}
              className="w-16 h-16 rounded-full bg-red-600/50 active:bg-red-500/85 border-2 border-red-300 font-display font-bold text-xs text-white shadow-lg"
            >
              PUNCH
            </button>
            <button
              onPointerDown={() => {
                soundEngine.unlock();
                mobileInputRef.current.specialQueued = true;
              }}
              className={`w-16 h-16 rounded-full border-2 font-display font-bold text-xs text-white shadow-lg ${
                hud.p1.isRageReady
                  ? 'bg-amber-500/80 border-yellow-200 animate-rage'
                  : 'bg-amber-600/45 active:bg-amber-500/80 border-amber-300'
              }`}
            >
              SPECIAL
            </button>
            <button
              onPointerDown={() => {
                soundEngine.unlock();
                mobileInputRef.current.block = true;
              }}
              onPointerUp={() => {
                mobileInputRef.current.block = false;
              }}
              onPointerLeave={() => {
                mobileInputRef.current.block = false;
              }}
              onPointerCancel={() => {
                mobileInputRef.current.block = false;
              }}
              className="w-14 h-14 rounded-full bg-indigo-500/40 active:bg-indigo-400/80 border-2 border-indigo-300/70 font-display font-bold text-xs text-white shadow-lg col-start-1"
            >
              BLOCK
            </button>
            <button
              onPointerDown={() => {
                soundEngine.unlock();
                mobileInputRef.current.kickQueued = true;
              }}
              className="w-16 h-16 rounded-full bg-orange-600/50 active:bg-orange-500/85 border-2 border-orange-300 font-display font-bold text-xs text-white shadow-lg col-start-2"
            >
              KICK
            </button>
          </div>
        </div>
      ) : (
        <div className="px-4 py-1.5 flex items-center justify-center gap-4 text-[11px] text-zinc-300/85 bg-gradient-to-t from-black/75 to-transparent">
          <span><strong>WASD</strong> Move / Crouch(S) / 3D Sidestep(W)</span>
          <span><strong>J</strong> Punch</span>
          <span><strong>K</strong> Kick</span>
          <span><strong>L</strong> Special / Rage Art</span>
          <span><strong>Space</strong> Jump</span>
          <span><strong>Shift</strong> Block</span>
          {mode === 'pvp' && (
            <span className="text-rose-300">
              | <strong>P2:</strong> Arrows + U/I/O + Enter + RShift
            </span>
          )}
        </div>
      )}

      {/* Move List Floating Overlay */}
      {showMoveList && (
        <div className="pointer-events-auto fixed bottom-14 right-4 z-40 w-80 bg-zinc-950/95 border border-amber-400/50 rounded-xl p-4 shadow-2xl text-xs">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
            <span className="font-display font-bold text-amber-400">
              {p1.name} — COMMAND LIST
            </span>
            <button
              onClick={() => setShowMoveList(false)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              CLOSE
            </button>
          </div>
          <ul className="space-y-1.5 text-zinc-200">
            <li><strong className="text-cyan-300">J → J → J:</strong> 3-Hit Dragon Punch Combo</li>
            <li><strong className="text-cyan-300">K → K → K:</strong> Triple Kick Roundhouse Chain</li>
            <li><strong className="text-cyan-300">J → J → K:</strong> Spinning Heel Mixup Combo</li>
            <li><strong className="text-cyan-300">S + J:</strong> Rising Uppercut Launcher (Juggle!)</li>
            <li><strong className="text-cyan-300">S + K:</strong> Low Sweep (Beats Standing Block)</li>
            <li><strong className="text-cyan-300">Space + J/K:</strong> Overhead Air Strike</li>
            <li><strong className="text-cyan-300">W:</strong> 3D Sidestep Evade (Invulnerable)</li>
            <li><strong className="text-cyan-300">Double-Tap A/D:</strong> Forward Dash / Backdash</li>
            <li className="pt-1 border-t border-white/10">
              <strong className="text-amber-400">L (40%+ Meter):</strong> {p1.specialName}
            </li>
            <li>
              <strong className="text-red-400">L (100% or Low HP):</strong> {p1.rageArtName}
            </li>
          </ul>
        </div>
      )}

      {/* Pause Modal */}
      {paused && hud.phase !== 'match_end' && (
        <div className="pointer-events-auto fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/15 rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl space-y-3">
            <h2 className="font-display font-bold text-3xl text-amber-400">MATCH PAUSED</h2>
            <p className="text-xs text-zinc-400">
              {p1.name} vs {p2.name} • {stage.name}
            </p>

            <div className="pt-2 space-y-2.5">
              <button
                onClick={onTogglePause}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-display font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" /> RESUME FIGHT
              </button>
              <button
                onClick={onRematch}
                className="w-full py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-white font-display font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> RESTART MATCH
              </button>
              <button
                onClick={onCharSelect}
                className="w-full py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-white font-display font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4" /> CHARACTER SELECT
              </button>
              <button
                onClick={onMainMenu}
                className="w-full py-2.5 rounded-lg bg-red-950/60 hover:bg-red-900/70 border border-red-500/30 text-red-200 font-display font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" /> MAIN MENU
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Match End Victory / Post-Match Screen */}
      {hud.phase === 'match_end' && (
        <div className="pointer-events-auto fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-zinc-950/95 border-2 border-amber-400/60 rounded-2xl max-w-md w-full p-6 text-center shadow-2xl animate-slam">
            <div className="text-xs font-display font-bold tracking-[0.28em] text-amber-400 mb-1">
              MATCH COMPLETE
            </div>
            <h2 className="font-display font-bold text-4xl text-white">
              {hud.winnerIndex === 0
                ? `${p1.name} WINS!`
                : hud.winnerIndex === 1
                ? `${p2.name} WINS!`
                : 'DRAW GAME'}
            </h2>
            <p className="text-sm italic text-zinc-300 mt-2">
              "
              {hud.winnerIndex === 0
                ? p1.storyQuotes.victory
                : p2.storyQuotes.victory}
              "
            </p>

            <div className="my-4 px-4 py-2 rounded-lg bg-zinc-900 border border-white/10 flex justify-between text-xs font-display">
              <span className="text-zinc-400">FINAL SCORE</span>
              <span className="text-amber-400 font-bold">{hud.score.toLocaleString()}</span>
            </div>

            {lastCoinReward !== null && (
              <div className="mb-4 px-4 py-2 rounded-lg bg-amber-500/15 border border-amber-400/50 flex justify-between text-xs font-display text-amber-200">
                <span className="flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5" /> MATCH REWARD
                </span>
                <span className="font-bold">+{lastCoinReward} COINS</span>
              </div>
            )}

            <div className="space-y-2.5">
              {canAdvanceLadder && (
                <button
                  onClick={() => {
                    soundEngine.playMenuConfirm();
                    onNextStage();
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 text-white font-display font-bold text-lg tracking-wider flex items-center justify-center gap-2 cursor-pointer hover:brightness-110"
                >
                  {mode === 'story' && storyChapter === storyTotalChapters
                    ? 'VIEW CHAMPIONSHIP ENDING'
                    : 'NEXT OPPONENT'}
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}

              <button
                onClick={() => {
                  soundEngine.playMenuConfirm();
                  onRematch();
                }}
                className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/15 text-white font-display font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> REMATCH
              </button>

              <button
                onClick={() => {
                  soundEngine.playMenuBack();
                  onCharSelect();
                }}
                className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-200 font-display font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4" /> CHARACTER SELECT
              </button>

              <button
                onClick={() => {
                  soundEngine.playMenuBack();
                  onMainMenu();
                }}
                className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-400 font-display font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" /> MAIN MENU
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
