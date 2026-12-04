import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Coins, Lock, Palette, Plus, ShoppingBag, Sparkles } from 'lucide-react';
import { FIGHTERS } from '../data/fighters';
import { FighterProfile } from '../types/game';
import { useWallet } from '../state/wallet';
import { FighterAvatarBadge } from './FighterAvatarBadge';
import { soundEngine } from '../audio/soundEngine';

interface ShopScreenProps {
  onBack: () => void;
}

type ShopTab = 'skins' | 'coins';

const coinPacks = [
  { id: 'starter', name: 'STARTER STACK', amount: 300, tag: 'QUICK TOP-UP', color: 'from-amber-500 to-orange-600' },
  { id: 'fighter', name: 'FIGHTER BUNDLE', amount: 800, tag: 'BEST VALUE', color: 'from-red-500 to-rose-700' },
  { id: 'champion', name: 'CHAMPION VAULT', amount: 2000, tag: 'MEGA STASH', color: 'from-fuchsia-500 to-violet-700' },
];

function skinPrice(fighter: FighterProfile): number {
  return 250 + (fighter.stats.power + fighter.stats.technique) * 12;
}

export const ShopScreen: React.FC<ShopScreenProps> = ({ onBack }) => {
  const { coins, unlockedSkins, buySkin, addCoins } = useWallet();
  const [tab, setTab] = useState<ShopTab>('skins');
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(null), 2200);
    return () => window.clearTimeout(timer);
  }, [status]);

  const handleBuySkin = (fighter: FighterProfile) => {
    const price = skinPrice(fighter);
    if (unlockedSkins.includes(fighter.id)) return;
    if (buySkin(fighter.id, price)) {
      soundEngine.playMenuConfirm();
      setStatus(`${fighter.name.toUpperCase()} ALT COSTUME UNLOCKED`);
    } else {
      soundEngine.playMenuBack();
      setStatus('NOT ENOUGH COINS');
    }
  };

  const handleBuyPack = (amount: number, name: string) => {
    soundEngine.playMenuConfirm();
    addCoins(amount);
    setStatus(`+${amount} COINS FROM ${name}`);
  };

  return (
    <div className="w-full h-full arcade-grid-bg flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 bg-black/65 backdrop-blur-md shrink-0">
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
          <div className="font-display font-bold text-sm sm:text-xl tracking-widest text-amber-400 flex items-center justify-center gap-2">
            <ShoppingBag className="w-5 h-5" /> COMBAT OUTLET
          </div>
          <div className="text-[11px] text-zinc-400 hidden sm:block">
            UNLOCK ALT COSTUMES • EARN COINS FROM EVERY MATCH
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-amber-400/40 shadow-[0_0_18px_rgba(251,191,36,0.15)]">
          <Coins className="w-4 h-4 text-amber-400" />
          <span className="font-display font-bold text-sm text-amber-300 tabular-nums">
            {coins.toLocaleString()}
          </span>
          <span className="text-[10px] text-zinc-500 font-display hidden sm:inline">COINS</span>
        </div>
      </header>

      {/* Tab Bar */}
      <div className="flex items-center justify-center gap-2 py-3 shrink-0">
        <button
          onClick={() => {
            soundEngine.playMenuMove();
            setTab('skins');
          }}
          className={`flex items-center gap-2 px-5 py-2 rounded-lg border text-xs font-display font-bold tracking-wider transition cursor-pointer ${
            tab === 'skins'
              ? 'bg-amber-500 text-black border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.3)]'
              : 'bg-zinc-900/80 text-zinc-300 border-white/15 hover:border-amber-400/60'
          }`}
        >
          <Palette className="w-4 h-4" /> ALT COSTUMES
        </button>
        <button
          onClick={() => {
            soundEngine.playMenuMove();
            setTab('coins');
          }}
          className={`flex items-center gap-2 px-5 py-2 rounded-lg border text-xs font-display font-bold tracking-wider transition cursor-pointer ${
            tab === 'coins'
              ? 'bg-amber-500 text-black border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.3)]'
              : 'bg-zinc-900/80 text-zinc-300 border-white/15 hover:border-amber-400/60'
          }`}
        >
          <Coins className="w-4 h-4" /> BUY COINS
        </button>
      </div>

      {status && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-lg bg-black/90 border border-amber-400/60 text-amber-300 font-display font-bold text-xs tracking-wider shadow-xl animate-slam">
          {status}
        </div>
      )}

      {/* Content */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 pb-6 max-w-7xl w-full mx-auto">
        {tab === 'skins' ? (
          <>
            <p className="text-xs text-zinc-400 mb-3 font-display">
              EQUIP PURCHASED COSTUMES IN CHARACTER SELECT — SAME FIGHTER, NEW COLORS.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {FIGHTERS.map((fighter) => {
                const owned = unlockedSkins.includes(fighter.id);
                const price = skinPrice(fighter);
                const affordable = coins >= price;
                return (
                  <div
                    key={fighter.id}
                    className="relative flex flex-col items-center p-3 rounded-xl bg-zinc-900/85 border border-white/10 hover:border-amber-400/50 transition overflow-hidden"
                  >
                    <FighterAvatarBadge fighter={fighter} size="lg" className="mb-2" />
                    <div className="font-display font-bold text-sm text-white text-center leading-tight">
                      {fighter.name}
                    </div>
                    <div className="text-[10px] text-zinc-400 truncate w-full text-center">
                      {fighter.style}
                    </div>

                    {/* Color swatches */}
                    <div className="flex items-center gap-1 mt-2">
                      <span
                        className="w-4 h-4 rounded-sm border border-white/30"
                        style={{ background: fighter.appearance.primaryColor }}
                        title="Default"
                      />
                      <span className="text-[9px] text-zinc-500">→</span>
                      <span
                        className="w-4 h-4 rounded-sm border border-white/30"
                        style={{ background: fighter.appearance.altPrimaryColor }}
                        title="Alt costume"
                      />
                      <span
                        className="w-4 h-4 rounded-sm border border-white/30"
                        style={{ background: fighter.appearance.altAccentColor }}
                        title="Alt accent"
                      />
                    </div>

                    <button
                      onClick={() => handleBuySkin(fighter)}
                      disabled={owned}
                      className={`mt-3 w-full py-2 rounded-lg border text-[11px] font-display font-bold tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        owned
                          ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300 cursor-default'
                          : affordable
                          ? 'bg-amber-500 hover:bg-amber-400 border-amber-300 text-black'
                          : 'bg-zinc-800 border-white/10 text-zinc-500 hover:border-red-400/60'
                      }`}
                    >
                      {owned ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> OWNED
                        </>
                      ) : (
                        <>
                          <Coins className="w-3.5 h-3.5" /> BUY · {price}
                        </>
                      )}
                    </button>
                    {!owned && !affordable && (
                      <div className="text-[9px] text-red-400 mt-1 flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5" /> NEED {price - coins} MORE
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <p className="text-xs text-zinc-400 mb-3 font-display">
              DEMO TOP-UPS — INSTANT COINS, NO REAL PAYMENT. EARN MORE BY WINNING MATCHES.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {coinPacks.map((pack) => (
                <div
                  key={pack.id}
                  className="relative rounded-2xl border border-white/10 bg-zinc-900/85 p-5 overflow-hidden shadow-xl"
                >
                  <div className={`absolute inset-0 opacity-15 bg-gradient-to-br ${pack.color}`} />
                  <div className="relative">
                    <span className="text-[10px] font-display font-bold tracking-widest px-2 py-0.5 rounded bg-amber-400/20 border border-amber-400/40 text-amber-300">
                      {pack.tag}
                    </span>
                    <div className="font-display font-bold text-xl text-white mt-3">{pack.name}</div>
                    <div className="flex items-center gap-2 mt-2 text-amber-300">
                      <Coins className="w-6 h-6" />
                      <span className="font-display font-bold text-3xl">+{pack.amount}</span>
                    </div>
                    <button
                      onClick={() => handleBuyPack(pack.amount, pack.name)}
                      className={`mt-5 w-full py-3 rounded-xl bg-gradient-to-r ${pack.color} text-white font-display font-bold tracking-widest flex items-center justify-center gap-2 cursor-pointer hover:brightness-110 shadow-lg`}
                    >
                      <Plus className="w-4 h-4" /> BUY COINS
                    </button>
                    <div className="text-[10px] text-zinc-500 mt-2 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Instant demo credit
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
};
