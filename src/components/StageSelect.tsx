import React, { useState } from 'react';
import { ArrowLeft, MapPin, Music, Shuffle, Swords } from 'lucide-react';
import { STAGES } from '../data/stages';
import { FighterProfile, GameMode, StageConfig } from '../types/game';
import { FighterAvatarBadge } from './FighterAvatarBadge';
import { soundEngine } from '../audio/soundEngine';

interface StageSelectProps {
  mode: GameMode;
  p1: FighterProfile;
  p2: FighterProfile;
  initialStage: StageConfig;
  initialDifficulty: number;
  onConfirm: (stage: StageConfig, difficulty: number) => void;
  onBack: () => void;
}

export const StageSelect: React.FC<StageSelectProps> = ({
  mode,
  p1,
  p2,
  initialStage,
  initialDifficulty,
  onConfirm,
  onBack,
}) => {
  const [selected, setSelected] = useState<StageConfig>(initialStage);
  const [difficulty, setDifficulty] = useState<number>(initialDifficulty);

  const stageThemeGradients: Record<StageConfig['id'], string> = {
    tokyo: 'from-indigo-950 via-fuchsia-950/70 to-cyan-900/60',
    temple: 'from-rose-950 via-amber-950/80 to-stone-950',
    desert: 'from-amber-700/80 via-orange-900/75 to-yellow-950',
    ice: 'from-sky-950 via-teal-900/70 to-cyan-950',
    volcano: 'from-red-950 via-orange-950/85 to-zinc-950',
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
            SELECT FIGHTING ARENA
          </div>
          <div className="text-[11px] text-zinc-400">5 Dynamic 3D Environments with Custom Music</div>
        </div>

        <button
          onClick={() => {
            soundEngine.playMenuConfirm();
            setSelected(STAGES[Math.floor(Math.random() * STAGES.length)]);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-zinc-900 border border-white/15 text-xs font-display font-bold text-cyan-300 hover:border-cyan-400 cursor-pointer"
        >
          <Shuffle className="w-4 h-4" /> RANDOM STAGE
        </button>
      </header>

      <div className="flex-1 max-w-6xl w-full mx-auto p-4 flex flex-col justify-between gap-4 overflow-y-auto">
        {/* Matchup Header Strip */}
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-zinc-900/80 border border-white/10">
          <div className="flex items-center gap-3">
            <FighterAvatarBadge fighter={p1} size="sm" />
            <div>
              <div className="text-[10px] font-display font-bold text-cyan-400">PLAYER 1</div>
              <div className="font-display font-bold text-sm sm:text-base text-white">{p1.name}</div>
            </div>
          </div>

          <div className="font-arcade text-2xl sm:text-3xl text-amber-400 tracking-widest">VS</div>

          <div className="flex items-center gap-3 text-right">
            <div>
              <div className="text-[10px] font-display font-bold text-rose-400">
                {mode === 'pvp' ? 'PLAYER 2' : 'CPU OPPONENT'}
              </div>
              <div className="font-display font-bold text-sm sm:text-base text-white">{p2.name}</div>
            </div>
            <FighterAvatarBadge fighter={p2} size="sm" />
          </div>
        </div>

        {/* Selected Stage Hero Showcase */}
        <div
          className={`relative rounded-2xl border border-white/15 p-5 sm:p-7 bg-gradient-to-br ${
            stageThemeGradients[selected.id]
          } shadow-2xl overflow-hidden min-h-[190px] flex flex-col justify-end`}
        >
          <div
            className="absolute right-6 top-6 w-28 h-28 rounded-full blur-2xl opacity-50 pointer-events-none"
            style={{ backgroundColor: selected.badgeColor }}
          />
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-display font-bold tracking-widest text-amber-300 mb-1">
                <MapPin className="w-3.5 h-3.5" /> {selected.location.toUpperCase()}
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-5xl text-white tracking-wide">
                {selected.name}
              </h2>
              <p className="text-sm text-zinc-200 mt-1 max-w-xl">{selected.description}</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-zinc-200 shrink-0">
              <Music className="w-4 h-4 text-amber-400" />
              <span>{selected.musicStyle}</span>
            </div>
          </div>
        </div>

        {/* 5 Stages Selection Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {STAGES.map((st) => {
            const active = st.id === selected.id;
            return (
              <button
                key={st.id}
                onMouseEnter={() => soundEngine.playMenuMove()}
                onClick={() => {
                  soundEngine.playMenuConfirm();
                  setSelected(st);
                }}
                className={`group text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between min-h-[116px] bg-gradient-to-br ${
                  stageThemeGradients[st.id]
                } ${
                  active
                    ? 'border-amber-400 ring-2 ring-amber-400/50 scale-[1.02] shadow-xl'
                    : 'border-white/15 opacity-75 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: st.badgeColor, boxShadow: `0 0 10px ${st.badgeColor}` }}
                  />
                  {active && (
                    <span className="text-[10px] font-display font-bold px-1.5 py-0.5 rounded bg-amber-400 text-black">
                      SELECTED
                    </span>
                  )}
                </div>
                <div className="mt-3">
                  <div className="font-display font-bold text-base text-white">{st.name}</div>
                  <div className="text-[11px] text-zinc-300 leading-tight mt-0.5">{st.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Difficulty (for Arcade) + Fight CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          {mode === 'arcade' ? (
            <div className="flex items-center gap-2 bg-zinc-900/90 px-3 py-2 rounded-xl border border-white/10">
              <span className="text-xs font-display font-bold text-zinc-400">CPU DIFFICULTY:</span>
              {[
                { val: 1, label: 'EASY' },
                { val: 3, label: 'NORMAL' },
                { val: 4, label: 'HARD' },
                { val: 5, label: 'ULTRA' },
              ].map((d) => (
                <button
                  key={d.val}
                  onClick={() => {
                    soundEngine.playMenuMove();
                    setDifficulty(d.val);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-display font-bold cursor-pointer transition ${
                    difficulty === d.val
                      ? 'bg-amber-400 text-black'
                      : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-xs text-zinc-400">
              Best of 3 Rounds • 99 Seconds • Ready for 3D Combat
            </div>
          )}

          <button
            onClick={() => {
              soundEngine.playCharLock();
              onConfirm(selected, difficulty);
            }}
            className="w-full sm:w-auto px-10 py-3.5 rounded-xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 hover:brightness-110 text-white font-display font-bold text-xl tracking-widest shadow-xl shadow-red-600/35 flex items-center justify-center gap-2.5 cursor-pointer transition"
          >
            <Swords className="w-6 h-6" /> ENTER ARENA
          </button>
        </div>
      </div>
    </div>
  );
};
