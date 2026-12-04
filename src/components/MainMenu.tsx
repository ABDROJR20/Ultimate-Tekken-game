import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Coins,
  Cpu,
  Dumbbell,
  Gamepad2,
  HelpCircle,
  ShoppingBag,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FIGHTERS } from '../data/fighters';
import { STAGES } from '../data/stages';
import { GameMode } from '../types/game';
import { useWallet } from '../state/wallet';
import { FighterPreview3D } from './FighterPreview3D';
import { soundEngine } from '../audio/soundEngine';

interface MainMenuProps {
  onSelectMode: (mode: GameMode) => void;
  muted: boolean;
  onToggleMute: () => void;
  forceTouchControls: boolean;
  onToggleTouchControls: () => void;
  sevenD: boolean;
  onToggle7D: () => void;
  onOpenShop: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onSelectMode,
  muted,
  onToggleMute,
  forceTouchControls,
  onToggleTouchControls,
  sevenD,
  onToggle7D,
  onOpenShop,
}) => {
  const { coins } = useWallet();
  const [heroIdx, setHeroIdx] = useState(0);
  const [showControlsModal, setShowControlsModal] = useState(false);

  useEffect(() => {
    soundEngine.startMusic('menu');
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % FIGHTERS.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const featured = FIGHTERS[heroIdx];

  const modes: Array<{
    id: GameMode;
    title: string;
    desc: string;
    tag: string;
    icon: React.ReactNode;
    accent: string;
  }> = [
    {
      id: 'story',
      title: 'STORY MODE',
      desc: '5-Stage Tournament Saga with Rival Showdowns & Endings',
      tag: 'CAMPAIGN',
      icon: <BookOpen className="w-5 h-5" />,
      accent: 'from-rose-600 to-red-700',
    },
    {
      id: 'arcade',
      title: 'ARCADE MODE',
      desc: 'Best-of-3 Survival Ladder Across 5 Worlds — Chase S-Rank',
      tag: '1P VS CPU',
      icon: <Trophy className="w-5 h-5" />,
      accent: 'from-amber-500 to-orange-600',
    },
    {
      id: 'pvp',
      title: 'PLAYER VS PLAYER',
      desc: 'Local 1v1 Head-to-Head Combat on Shared Keyboard',
      tag: '2P VERSUS',
      icon: <Users className="w-5 h-5" />,
      accent: 'from-cyan-500 to-blue-600',
    },
    {
      id: 'practice',
      title: 'PRACTICE MODE',
      desc: 'Unlimited Time, Combos, Rage Arts & Sparring Dummy AI',
      tag: 'TRAINING',
      icon: <Dumbbell className="w-5 h-5" />,
      accent: 'from-emerald-500 to-teal-600',
    },
  ];

  return (
    <div
      className="relative w-full h-full arcade-grid-bg overflow-y-auto md:overflow-hidden flex flex-col justify-between"
      onClick={() => soundEngine.unlock()}
    >
      {/* Dramatic Ambient Glow */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full bg-red-600/20 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-32 right-0 w-[560px] h-[560px] rounded-full bg-cyan-500/15 blur-[130px]" />

      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 pt-4 pb-2 border-b border-white/10 bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-gradient-to-br from-red-600 to-amber-500 flex items-center justify-center shadow-lg shadow-red-600/30">
            <Swords className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-display font-bold tracking-wider text-xs sm:text-sm text-amber-400">
              KING OF IRON COMBAT • 15 FIGHTERS • 5 ARENAS
            </div>
            <div className="text-[11px] text-zinc-400 hidden sm:block">
              Tekken-Inspired 3D Fighting Engine • PC & Mobile Ready
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-amber-400/40 bg-amber-500/10 text-amber-300 font-display font-bold text-xs">
            <Coins className="w-4 h-4" />
            <span className="tabular-nums">{coins.toLocaleString()}</span>
          </div>

          <button
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playMenuConfirm();
              onOpenShop();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-zinc-900/80 border border-white/15 text-xs font-display font-semibold text-zinc-200 hover:border-amber-400/70 transition cursor-pointer"
            title="Open the Combat Outlet shop"
          >
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">SHOP</span>
          </button>

          <button
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playMenuConfirm();
              onToggle7D();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-display font-semibold transition cursor-pointer ${
              sevenD
                ? 'bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-200 shadow-[0_0_18px_rgba(232,121,249,0.35)]'
                : 'bg-zinc-900/80 border-white/15 text-zinc-300 hover:border-white/40'
            }`}
            title="Toggle 7D Hyper-Dimensional Graphics"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">7D GRAPHICS</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playMenuConfirm();
              onToggleTouchControls();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-display font-semibold transition cursor-pointer ${
              forceTouchControls
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                : 'bg-zinc-900/80 border-white/15 text-zinc-300 hover:border-white/40'
            }`}
            title="Toggle On-Screen Mobile Joystick & Buttons"
          >
            <Gamepad2 className="w-4 h-4" />
            <span className="hidden sm:inline">TOUCH PAD</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playMenuConfirm();
              setShowControlsModal(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-zinc-900/80 border border-white/15 text-xs font-display font-semibold text-zinc-200 hover:border-amber-400/60 transition cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">CONTROLS</span>
          </button>

          <button
            onClick={() => {
              soundEngine.unlock();
              onToggleMute();
            }}
            className="p-2 rounded bg-zinc-900/80 border border-white/15 text-zinc-200 hover:border-white/40 transition cursor-pointer"
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </header>

      {/* Main Content Split */}
      <main className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 px-4 sm:px-8 py-4 items-center max-w-7xl w-full mx-auto">
        {/* Left: Game Logo & Mode Selection */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-sm bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-display font-bold tracking-widest mb-2">
              <Cpu className="w-3.5 h-3.5" /> {sevenD ? 'WEBGL 7D HYPERSPACE EDITION' : 'WEBGL 3D TOURNAMENT EDITION'}
            </div>
            <h1 className="font-display font-bold italic text-4xl sm:text-6xl lg:text-7xl tracking-tight leading-none">
              <span className="text-white drop-shadow-[0_4px_20px_rgba(255,255,255,0.2)]">
                ULTIMATE
              </span>{' '}
              <span className="bg-gradient-to-r from-red-500 via-amber-400 to-red-500 bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(239,68,68,0.45)]">
                FIGHTER 3D
              </span>
            </h1>
            <p className="text-zinc-300 text-sm sm:text-base mt-2 max-w-xl">
              Master 15 distinct martial artists across 5 dynamic 3D battlegrounds. Chain 3-hit combos, sidestep in 3D depth, parry sweeps, and unleash devastating Rage Art finishers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
            {modes.map((m) => (
              <button
                key={m.id}
                onMouseEnter={() => soundEngine.playMenuMove()}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playMenuConfirm();
                  onSelectMode(m.id);
                }}
                className="group relative text-left p-4 rounded-lg bg-zinc-900/85 border border-white/10 hover:border-amber-400/70 transition-all duration-200 overflow-hidden cursor-pointer shadow-lg hover:-translate-y-0.5"
              >
                <div
                  className={`absolute inset-0 opacity-0 group-hover:opacity-15 bg-gradient-to-br ${m.accent} transition-opacity`}
                />
                <div className="relative flex items-start justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded-md bg-gradient-to-br ${m.accent} flex items-center justify-center text-white shadow-md`}
                  >
                    {m.icon}
                  </div>
                  <span className="text-[10px] font-display font-bold tracking-widest px-2 py-0.5 rounded bg-white/10 text-zinc-300">
                    {m.tag}
                  </span>
                </div>
                <h2 className="relative font-display font-bold text-xl tracking-wide text-white mt-3 group-hover:text-amber-300 transition-colors">
                  {m.title}
                </h2>
                <p className="relative text-xs text-zinc-400 mt-1 leading-relaxed">{m.desc}</p>
              </button>
            ))}
          </div>

          {/* 5 Stages Preview Strip */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-display font-bold tracking-widest text-zinc-400 mr-1">
              5 ARENAS:
            </span>
            {STAGES.map((st) => (
              <span
                key={st.id}
                className="text-[11px] font-display font-semibold px-2.5 py-0.5 rounded border border-white/10 bg-zinc-900/70 text-zinc-200"
                style={{ borderLeftColor: st.badgeColor, borderLeftWidth: '3px' }}
              >
                {st.name}
              </span>
            ))}
          </div>
        </div>

        {/* Right: Live 3D Character Turntable Showcase */}
        <div className="lg:col-span-5 relative h-[300px] sm:h-[380px] lg:h-[480px] rounded-2xl border border-white/10 bg-gradient-to-b from-zinc-900/60 via-zinc-950/80 to-black/90 overflow-hidden shadow-2xl">
          <div
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${featured.appearance.accentColor}66, transparent 70%)`,
            }}
          />
          <FighterPreview3D profile={featured} turntable sevenD={sevenD} className="w-full h-full" />

          {/* Fighter Spotlight Overlay */}
          <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black via-black/80 to-transparent flex items-end justify-between gap-2">
            <div>
              <div className="text-[11px] font-display font-bold tracking-widest text-amber-400">
                ROSTER SPOTLIGHT • {heroIdx + 1} / {FIGHTERS.length}
              </div>
              <div className="font-display font-bold text-2xl text-white leading-tight">
                {featured.name}
              </div>
              <div className="text-xs text-zinc-300">
                {featured.style} • {featured.country}
              </div>
            </div>
            <button
              onClick={() => {
                soundEngine.playMenuMove();
                setHeroIdx((prev) => (prev + 1) % FIGHTERS.length);
              }}
              className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-display font-bold tracking-wider cursor-pointer transition"
            >
              NEXT FIGHTER →
            </button>
          </div>
        </div>
      </main>

      {/* Footer Quick Key Legend */}
      <footer className="relative z-10 px-4 sm:px-8 py-2.5 border-t border-white/10 bg-black/60 text-xs text-zinc-400 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            <strong className="text-white">WASD</strong> Move / Crouch(S) / 3D Sidestep(W)
          </span>
          <span>
            <strong className="text-amber-400">J</strong> Punch
          </span>
          <span>
            <strong className="text-amber-400">K</strong> Kick
          </span>
          <span>
            <strong className="text-red-400">L</strong> Special / Rage Art
          </span>
          <span>
            <strong className="text-cyan-400">SPACE</strong> Jump
          </span>
          <span>
            <strong className="text-cyan-400">SHIFT</strong> Block
          </span>
        </div>
        <div className="text-zinc-500 font-display">
          {sevenD ? 'ULTIMATE FIGHTER 7D • HYPER-RENDER ON' : 'ULTIMATE FIGHTER 3D v1.0'}
        </div>
      </footer>

      {/* Controls Modal */}
      {showControlsModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/15 rounded-xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <h3 className="font-display font-bold text-2xl text-amber-400">
                COMBAT CONTROLS & COMBO SYSTEM
              </h3>
              <button
                onClick={() => setShowControlsModal(false)}
                className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="bg-black/40 p-4 rounded-lg border border-white/10">
                <h4 className="font-display font-bold text-cyan-400 mb-2">PLAYER 1 (PC KEYBOARD)</h4>
                <ul className="space-y-1.5 text-zinc-300">
                  <li><strong className="text-white">A / D:</strong> Walk Left / Right (Double-tap to Dash/Backdash)</li>
                  <li><strong className="text-white">W:</strong> 3D Sidestep Dodge (evades linear strikes!)</li>
                  <li><strong className="text-white">S:</strong> Crouch (ducks high punches)</li>
                  <li><strong className="text-white">Space:</strong> Jump</li>
                  <li><strong className="text-white">Shift:</strong> Block (Hold S + Shift for Low Block)</li>
                  <li><strong className="text-white">J:</strong> Punch (Chain J → J → J)</li>
                  <li><strong className="text-white">K:</strong> Kick (Chain K → K → K)</li>
                  <li><strong className="text-white">L:</strong> Special (40%+) / RAGE ART (100% or Low HP)</li>
                </ul>
              </div>

              <div className="bg-black/40 p-4 rounded-lg border border-white/10">
                <h4 className="font-display font-bold text-rose-400 mb-2">PLAYER 2 (LOCAL PvP) & COMBOS</h4>
                <ul className="space-y-1.5 text-zinc-300">
                  <li><strong className="text-white">Arrow Keys:</strong> Move / Sidestep (Up) / Crouch (Down)</li>
                  <li><strong className="text-white">Enter / Num 0:</strong> Jump</li>
                  <li><strong className="text-white">Right Shift / P:</strong> Block</li>
                  <li><strong className="text-white">U / I / O (or Num 1/2/3):</strong> Punch / Kick / Special</li>
                  <li className="pt-2 border-t border-white/10 text-amber-300 font-semibold">
                    Signature Combos (Both Players):
                  </li>
                  <li>• <strong>J → J → K:</strong> Mixup Spinning Heel Kick</li>
                  <li>• <strong>S + J:</strong> Rising Uppercut Launcher</li>
                  <li>• <strong>S + K:</strong> Low Trip Sweep (beats High Block!)</li>
                  <li>• <strong>Space + J/K:</strong> Overhead Aerial Attack</li>
                </ul>
              </div>
            </div>

            <div className="mt-4 bg-cyan-950/40 border border-cyan-500/30 rounded-lg p-3 text-xs text-cyan-200">
              <strong>MOBILE & TOUCH DEVICES:</strong> An ergonomic virtual joystick + Punch, Kick, Block, Jump & Special arcade button pad automatically activates on touchscreens (or toggle anytime via <strong>TOUCH PAD</strong> in the top bar).
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
