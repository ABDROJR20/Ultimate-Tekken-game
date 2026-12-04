import React, { useState } from 'react';
import { ArrowLeft, Check, Lock, Palette, Shuffle, Sparkles, Swords } from 'lucide-react';
import { FIGHTERS } from '../data/fighters';
import { FighterProfile, GameMode } from '../types/game';
import { useWallet } from '../state/wallet';
import { FighterPreview3D } from './FighterPreview3D';
import { FighterAvatarBadge } from './FighterAvatarBadge';
import { soundEngine } from '../audio/soundEngine';

interface CharacterSelectProps {
  mode: GameMode;
  initialP1: FighterProfile;
  initialP2: FighterProfile;
  initialP1Alt: boolean;
  initialP2Alt: boolean;
  onConfirm: (p1: FighterProfile, p2: FighterProfile, p1Alt: boolean, p2Alt: boolean) => void;
  onBack: () => void;
}

export const CharacterSelect: React.FC<CharacterSelectProps> = ({
  mode,
  initialP1,
  initialP2,
  initialP1Alt,
  initialP2Alt,
  onConfirm,
  onBack,
}) => {
  const { unlockedSkins } = useWallet();
  const [p1, setP1] = useState<FighterProfile>(initialP1);
  const [p2, setP2] = useState<FighterProfile>(initialP2);
  const [p1Alt, setP1Alt] = useState(initialP1Alt);
  const [p2Alt, setP2Alt] = useState(initialP2Alt);
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);

  const canChooseP2 = mode === 'pvp' || mode === 'practice' || mode === 'arcade';

  const handleSelectFighter = (fighter: FighterProfile) => {
    soundEngine.playCharLock();
    if (activeSlot === 0) {
      setP1(fighter);
      setP1Alt((prev) => prev && unlockedSkins.includes(fighter.id));
      if (mode === 'pvp' || mode === 'practice') {
        // Auto-advance slot for quick P2 pick
        setActiveSlot(1);
      }
    } else {
      setP2(fighter);
      setP2Alt((prev) => prev && unlockedSkins.includes(fighter.id));
    }
  };

  const handleRandom = () => {
    soundEngine.playCharLock();
    const pick = FIGHTERS[Math.floor(Math.random() * FIGHTERS.length)];
    if (activeSlot === 0) {
      setP1(pick);
      setP1Alt(unlockedSkins.includes(pick.id));
    } else {
      setP2(pick);
      setP2Alt(unlockedSkins.includes(pick.id));
    }
  };

  const renderStatBar = (label: string, val: number, color: string) => (
    <div className="flex items-center gap-2 text-[11px]">
      <span className="w-16 font-display font-bold text-zinc-400">{label}</span>
      <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${val * 10}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-4 text-right font-display font-bold text-white">{val}</span>
    </div>
  );

  const renderAltToggle = (
    fighter: FighterProfile,
    active: boolean,
    onToggle: () => void,
    tone: 'cyan' | 'rose'
  ) => {
    const unlocked = unlockedSkins.includes(fighter.id);
    const activeStyle =
      tone === 'cyan'
        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
        : 'bg-rose-500/20 border-rose-400 text-rose-200';
    return (
      <button
        onClick={onToggle}
        disabled={!unlocked}
        className={`w-full py-1.5 rounded border text-[10px] font-display font-bold tracking-wider flex items-center justify-center gap-1.5 transition ${
          !unlocked
            ? 'bg-zinc-900/70 border-white/10 text-zinc-500 cursor-not-allowed'
            : active
            ? activeStyle
            : 'bg-zinc-900/70 border-white/15 text-zinc-300 hover:border-amber-400/60 cursor-pointer'
        }`}
      >
        {unlocked ? <Palette className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
        {unlocked ? `ALT COSTUME: ${active ? 'ON' : 'OFF'}` : 'ALT LOCKED · BUY IN SHOP'}
      </button>
    );
  };

  const modeLabel: Record<GameMode, string> = {
    story: 'STORY MODE — CHOOSE YOUR CHAMPION',
    arcade: 'ARCADE MODE — SELECT FIGHTER',
    pvp: 'PLAYER VS PLAYER — PICK BOTH FIGHTERS',
    practice: 'PRACTICE MODE — SELECT FIGHTER & DUMMY',
  };

  return (
    <div className="w-full h-full arcade-grid-bg flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 bg-black/60 backdrop-blur-md shrink-0">
        <button
          onClick={() => {
            soundEngine.playMenuBack();
            onBack();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-zinc-900 border border-white/15 text-xs font-display font-bold text-zinc-200 hover:border-white/40 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> BACK
        </button>

        <div className="text-center">
          <div className="font-display font-bold text-sm sm:text-xl tracking-wider text-amber-400">
            {modeLabel[mode]}
          </div>
          <div className="text-[11px] text-zinc-400 hidden sm:block">
            15 Unique Martial Artists • Click a Fighter to Inspect Live 3D Model
          </div>
        </div>

        <button
          onClick={handleRandom}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-zinc-900 border border-white/15 text-xs font-display font-bold text-cyan-300 hover:border-cyan-400 cursor-pointer"
        >
          <Shuffle className="w-4 h-4" /> RANDOM
        </button>
      </header>

      {/* Main Split Body */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 sm:p-4 overflow-y-auto lg:overflow-hidden max-w-7xl w-full mx-auto">
        {/* P1 Live 3D Preview Panel */}
        <div
          onClick={() => setActiveSlot(0)}
          className={`lg:col-span-3 rounded-xl border p-3 flex flex-col justify-between bg-zinc-950/85 relative overflow-hidden cursor-pointer transition ${
            activeSlot === 0
              ? 'border-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.2)]'
              : 'border-white/10 opacity-85 hover:opacity-100'
          }`}
        >
          <div className="flex items-center justify-between z-10">
            <span className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-display font-bold text-xs">
              PLAYER 1 {activeSlot === 0 ? '• SELECTING' : ''}
            </span>
            <span className="text-[11px] text-zinc-400 font-display">{p1.country}</span>
          </div>

          <div className="h-48 sm:h-56 lg:h-60 my-1 relative">
            <FighterPreview3D
              profile={p1}
              useAltColors={p1Alt}
              facing={1}
              turntable
              className="w-full h-full"
            />
          </div>

          <div className="z-10 mb-2">
            {renderAltToggle(p1, p1Alt, () => {
              soundEngine.playMenuMove();
              setP1Alt((v) => !v);
            }, 'cyan')}
          </div>

          <div className="z-10 space-y-2 bg-black/55 p-2.5 rounded-lg border border-white/10">
            <div>
              <h3 className="font-display font-bold text-xl text-white leading-none">{p1.name}</h3>
              <div className="text-xs text-cyan-300 font-semibold mt-0.5">{p1.style}</div>
            </div>
            <div className="space-y-1">
              {renderStatBar('POWER', p1.stats.power, '#ef4444')}
              {renderStatBar('SPEED', p1.stats.speed, '#22d3ee')}
              {renderStatBar('TECH', p1.stats.technique, '#facc15')}
              {renderStatBar('RANGE', p1.stats.range, '#a855f7')}
            </div>
            <div className="pt-1 border-t border-white/10 text-[11px]">
              <div className="text-amber-400 font-display font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {p1.specialName}
              </div>
              <div className="text-zinc-400 line-clamp-2">{p1.rageArtName}</div>
            </div>
          </div>
        </div>

        {/* Center: 15-Fighter Selection Roster Grid */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-3">
          {canChooseP2 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => {
                  soundEngine.playMenuMove();
                  setActiveSlot(0);
                }}
                className={`px-4 py-1.5 rounded text-xs font-display font-bold border transition cursor-pointer ${
                  activeSlot === 0
                    ? 'bg-cyan-500 text-black border-cyan-300'
                    : 'bg-zinc-900 text-zinc-300 border-white/15'
                }`}
              >
                EDIT P1 ({p1.name})
              </button>
              <button
                onClick={() => {
                  soundEngine.playMenuMove();
                  setActiveSlot(1);
                }}
                className={`px-4 py-1.5 rounded text-xs font-display font-bold border transition cursor-pointer ${
                  activeSlot === 1
                    ? 'bg-rose-500 text-white border-rose-300'
                    : 'bg-zinc-900 text-zinc-300 border-white/15'
                }`}
              >
                EDIT {mode === 'pvp' ? 'P2' : 'OPPONENT'} ({p2.name})
              </button>
            </div>
          )}

          {/* 15 Fighters Grid (5x3 on desktop, 3x5 on mobile) */}
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 flex-1 content-center">
            {FIGHTERS.map((f) => {
              const isP1 = p1.id === f.id;
              const isP2 = p2.id === f.id && mode !== 'story';
              return (
                <button
                  key={f.id}
                  onMouseEnter={() => soundEngine.playMenuMove()}
                  onClick={() => handleSelectFighter(f)}
                  className={`relative group p-2 rounded-lg border transition-all flex flex-col items-center text-center cursor-pointer ${
                    isP1 && isP2
                      ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                      : isP1
                      ? 'border-cyan-400 bg-cyan-500/15 shadow-[0_0_16px_rgba(34,211,238,0.3)]'
                      : isP2
                      ? 'border-rose-500 bg-rose-500/15 shadow-[0_0_16px_rgba(244,63,94,0.3)]'
                      : 'border-white/10 bg-zinc-900/75 hover:border-white/40 hover:bg-zinc-800/80'
                  }`}
                >
                  {isP1 && (
                    <span className="absolute top-1 left-1 px-1 rounded bg-cyan-400 text-black font-display font-bold text-[9px] leading-tight z-10">
                      P1
                    </span>
                  )}
                  {isP2 && (
                    <span className="absolute top-1 right-1 px-1 rounded bg-rose-500 text-white font-display font-bold text-[9px] leading-tight z-10">
                      {mode === 'pvp' ? 'P2' : 'CPU'}
                    </span>
                  )}

                  <FighterAvatarBadge fighter={f} size="md" className="mb-1.5" />
                  <div className="font-display font-bold text-[11px] leading-tight text-white truncate w-full">
                    {f.name}
                  </div>
                  <div className="text-[9px] text-zinc-400 truncate w-full">{f.country}</div>
                </button>
              );
            })}
          </div>

          {/* Confirm Action Button */}
          <button
            onClick={() => {
              soundEngine.playMenuConfirm();
              onConfirm(p1, p2, p1Alt, p2Alt);
            }}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 hover:brightness-110 text-white font-display font-bold text-lg tracking-widest shadow-xl shadow-red-600/30 flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Swords className="w-5 h-5" />
            {mode === 'story'
              ? `BEGIN ${p1.name}'S STORY`
              : mode === 'pvp'
              ? 'NEXT: SELECT BATTLE ARENA'
              : 'SELECT ARENA & FIGHT'}
            <Check className="w-5 h-5" />
          </button>
        </div>

        {/* P2 / Opponent Preview Panel */}
        <div
          onClick={() => canChooseP2 && setActiveSlot(1)}
          className={`lg:col-span-3 rounded-xl border p-3 flex flex-col justify-between bg-zinc-950/85 relative overflow-hidden transition ${
            canChooseP2 ? 'cursor-pointer' : ''
          } ${
            activeSlot === 1
              ? 'border-rose-500 shadow-[0_0_25px_rgba(244,63,94,0.22)]'
              : 'border-white/10 opacity-85 hover:opacity-100'
          }`}
        >
          {mode === 'story' ? (
            <div className="flex flex-col justify-between h-full">
              <div>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 font-display font-bold text-xs">
                  STORY LADDER PREVIEW
                </span>
                <h3 className="font-display font-bold text-xl text-white mt-3">
                  5-STAGE CHAMPIONSHIP
                </h3>
                <p className="text-xs text-zinc-300 mt-2 leading-relaxed">{p1.bio}</p>
              </div>

              <div className="space-y-2 my-3">
                <div className="text-[11px] font-display font-bold text-zinc-400">
                  YOUR STORY PATH:
                </div>
                {[
                  'Stage 1: Tokyo City (Qualifier)',
                  'Stage 2: Dragon Temple (Guardian)',
                  'Stage 3: Desert Arena (Rival Duel)',
                  'Stage 4: Ice Mountain (Semi-Final)',
                  'Stage 5: Volcano Island (Grand Boss)',
                ].map((ch, idx) => (
                  <div
                    key={ch}
                    className="px-2.5 py-1.5 rounded bg-zinc-900/90 border border-white/10 text-xs text-zinc-200 flex items-center justify-between"
                  >
                    <span>{ch}</span>
                    <span className="text-[10px] font-display font-bold text-amber-400">
                      CH {idx + 1}
                    </span>
                  </div>
                ))}
              </div>

              <div className="text-[11px] italic text-amber-200/80 bg-black/50 p-2.5 rounded border border-white/10">
                "{p1.storyQuotes.intro}"
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between z-10">
                <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/50 text-rose-300 font-display font-bold text-xs">
                  {mode === 'pvp' ? 'PLAYER 2' : 'CPU OPPONENT'} {activeSlot === 1 ? '• SELECTING' : ''}
                </span>
                <span className="text-[11px] text-zinc-400 font-display">{p2.country}</span>
              </div>

              <div className="h-48 sm:h-56 lg:h-60 my-1 relative">
                <FighterPreview3D
                  profile={p2}
                  useAltColors={p2Alt || p1.id === p2.id}
                  facing={-1}
                  turntable
                  className="w-full h-full"
                />
              </div>

              <div className="z-10 mb-2">
                {renderAltToggle(p2, p2Alt, () => {
                  soundEngine.playMenuMove();
                  setP2Alt((v) => !v);
                }, 'rose')}
              </div>

              <div className="z-10 space-y-2 bg-black/55 p-2.5 rounded-lg border border-white/10">
                <div>
                  <h3 className="font-display font-bold text-xl text-white leading-none">{p2.name}</h3>
                  <div className="text-xs text-rose-300 font-semibold mt-0.5">{p2.style}</div>
                </div>
                <div className="space-y-1">
                  {renderStatBar('POWER', p2.stats.power, '#ef4444')}
                  {renderStatBar('SPEED', p2.stats.speed, '#22d3ee')}
                  {renderStatBar('TECH', p2.stats.technique, '#facc15')}
                  {renderStatBar('RANGE', p2.stats.range, '#a855f7')}
                </div>
                <div className="pt-1 border-t border-white/10 text-[11px]">
                  <div className="text-amber-400 font-display font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> {p2.specialName}
                  </div>
                  <div className="text-zinc-400 line-clamp-2">{p2.rageArtName}</div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
