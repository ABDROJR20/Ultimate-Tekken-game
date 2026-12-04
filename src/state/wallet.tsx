import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const COINS_KEY = 'taken7-coins';
const SKINS_KEY = 'taken7-unlocked-skins';
const STARTING_COINS = 750;

interface WalletState {
  coins: number;
  unlockedSkins: string[];
}

interface WalletContextValue extends WalletState {
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  buySkin: (fighterId: string, price: number) => boolean;
  isSkinUnlocked: (fighterId: string) => boolean;
}

const WalletContext = createContext<WalletContextValue | null>(null);

function readNumber(key: string, fallback: number): number {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : fallback;
  } catch {
    return fallback;
  }
}

function readSkins(): string[] {
  try {
    const raw = localStorage.getItem(SKINS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<WalletState>(() => ({
    coins: readNumber(COINS_KEY, STARTING_COINS),
    unlockedSkins: readSkins(),
  }));
  const stateRef = useRef(state);

  const commit = useCallback((next: WalletState) => {
    stateRef.current = next;
    setState(next);
    try {
      localStorage.setItem(COINS_KEY, String(next.coins));
      localStorage.setItem(SKINS_KEY, JSON.stringify(next.unlockedSkins));
    } catch {
      // Storage may be blocked; wallet still works for this session.
    }
  }, []);

  const addCoins = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      commit({ ...stateRef.current, coins: stateRef.current.coins + Math.floor(amount) });
    },
    [commit]
  );

  const spendCoins = useCallback(
    (amount: number) => {
      const current = stateRef.current;
      if (amount <= 0 || current.coins < amount) return false;
      commit({ ...current, coins: current.coins - Math.floor(amount) });
      return true;
    },
    [commit]
  );

  const buySkin = useCallback(
    (fighterId: string, price: number) => {
      const current = stateRef.current;
      if (current.unlockedSkins.includes(fighterId) || current.coins < price) return false;
      commit({
        coins: current.coins - price,
        unlockedSkins: [...current.unlockedSkins, fighterId],
      });
      return true;
    },
    [commit]
  );

  const isSkinUnlocked = useCallback(
    (fighterId: string) => stateRef.current.unlockedSkins.includes(fighterId),
    []
  );

  const value = useMemo<WalletContextValue>(
    () => ({
      ...state,
      addCoins,
      spendCoins,
      buySkin,
      isSkinUnlocked,
    }),
    [state, addCoins, spendCoins, buySkin, isSkinUnlocked]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within a WalletProvider');
  return ctx;
}
