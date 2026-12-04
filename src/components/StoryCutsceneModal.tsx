import React from 'react';
import { Award, ChevronRight, Home, Swords } from 'lucide-react';
import { FighterProfile, StageConfig } from '../types/game';
import { FighterPreview3D } from './FighterPreview3D';
import { soundEngine } from '../audio/soundEngine';

interface StoryIntroProps {
  chapter: number;
  totalChapters: number;
  hero: FighterProfile;
  rival: FighterProfile;
  stage: StageConfig;
  onStartBattle: () => void;
  onBack: () => void;
}

export const StoryIntroScreen: React.FC<StoryIntroProps> = ({
  chapter,
  totalChapters,
  hero,
  rival,
  stage,
  onStartBattle,
  onBack,
}) => {
  return (
    <div className="w-full h-full arcade-grid-bg flex flex-col justify-between p-4 sm:p-8 overflow-y-auto">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div>
          <div className="text-xs font-display font-bold tracking-widest text-amber-400">
            STORY MODE • CHAPTER {chapter} OF {totalChapters}
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-4xl text-white">
            {stage.name} — {chapter === totalChapters ? 'GRAND FINAL BOSS' : 'TOURNAMENT DUEL'}
          </h2>
        </div>
        <button
          onClick={() => {
            soundEngine.playMenuBack();
            onBack();
          }}
          className="px-3 py-1.5 rounded bg-zinc-900 border border-white/15 text-xs font-display font-bold text-zinc-300 cursor-pointer"
        >
          EXIT STORY
        </button>
      </div>

      {/* 3D Face-Off */}
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
        <div className="rounded-xl border border-cyan-500/40 bg-zinc-950/85 p-4 flex flex-col">
          <div className="flex items-center justify-between">
            <span className="text-xs font-display font-bold text-cyan-400">CHALLENGER (YOU)</span>
            <span className="text-xs text-zinc-400">{hero.style}</span>
          </div>
          <div className="h-48 sm:h-60">
            <FighterPreview3D profile={hero} facing={1} turntable={false} />
          </div>
          <div className="bg-black/60 p-3 rounded-lg border border-white/10">
            <div className="font-display font-bold text-lg text-white">{hero.name}</div>
            <p className="text-sm text-cyan-200 italic mt-1">"{hero.storyQuotes.intro}"</p>
          </div>
        </div>

        <div className="rounded-xl border border-rose-500/40 bg-zinc-950/85 p-4 flex flex-col">
          <div className="flex items-center justify-between">
            <span className="text-xs font-display font-bold text-rose-400">
              {chapter === totalChapters ? 'CHAMPION BOSS' : 'STAGE RIVAL'}
            </span>
            <span className="text-xs text-zinc-400">{rival.style}</span>
          </div>
          <div className="h-48 sm:h-60">
            <FighterPreview3D
              profile={rival}
              useAltColors={hero.id === rival.id}
              facing={-1}
              turntable={false}
            />
          </div>
          <div className="bg-black/60 p-3 rounded-lg border border-white/10">
            <div className="font-display font-bold text-lg text-white">{rival.name}</div>
            <p className="text-sm text-rose-200 italic mt-1">"{rival.storyQuotes.intro}"</p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl w-full mx-auto flex justify-end">
        <button
          onClick={() => {
            soundEngine.playCharLock();
            onStartBattle();
          }}
          className="w-full sm:w-auto px-10 py-3.5 rounded-xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 text-white font-display font-bold text-xl tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-red-600/35 cursor-pointer hover:brightness-110"
        >
          <Swords className="w-6 h-6" /> BEGIN CHAPTER {chapter} <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

interface StoryEndingProps {
  hero: FighterProfile;
  score: number;
  onMainMenu: () => void;
}

export const StoryEndingScreen: React.FC<StoryEndingProps> = ({ hero, score, onMainMenu }) => {
  return (
    <div className="w-full h-full arcade-grid-bg flex flex-col items-center justify-center p-6 overflow-y-auto">
      <div className="max-w-3xl w-full rounded-2xl border border-amber-400/50 bg-zinc-950/90 p-6 sm:p-8 shadow-2xl text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 font-display font-bold text-xs tracking-widest mb-3">
          <Award className="w-4 h-4" /> ULTIMATE FIGHTER TOURNAMENT CHAMPION
        </div>

        <h1 className="font-display font-bold text-3xl sm:text-5xl text-white">
          {hero.storyQuotes.endingTitle}
        </h1>
        <div className="text-sm text-amber-400 font-display font-semibold mt-1">
          {hero.name} — {hero.style}
        </div>

        <div className="h-64 my-4">
          <FighterPreview3D profile={hero} pose="victory" turntable />
        </div>

        <p className="text-zinc-200 text-base leading-relaxed max-w-xl mx-auto">
          {hero.storyQuotes.endingText}
        </p>

        <div className="mt-5 inline-block px-5 py-2 rounded-lg bg-black/60 border border-white/10 text-sm font-display">
          FINAL TOURNAMENT SCORE: <strong className="text-amber-400">{score.toLocaleString()}</strong>
        </div>

        <div className="mt-6">
          <button
            onClick={() => {
              soundEngine.playMenuConfirm();
              onMainMenu();
            }}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-red-600 text-white font-display font-bold text-lg tracking-wider inline-flex items-center gap-2 cursor-pointer hover:brightness-110"
          >
            <Home className="w-5 h-5" /> RETURN TO MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
};
