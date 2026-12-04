import { useCallback, useEffect, useRef, useState } from 'react';
import { FIGHTERS } from './data/fighters';
import { STAGES } from './data/stages';
import {
  FighterProfile,
  GameMode,
  MatchHudSnapshot,
  PracticeSettings,
  ScreenState,
  StageConfig,
} from './types/game';
import { MainMenu } from './components/MainMenu';
import { CharacterSelect } from './components/CharacterSelect';
import { StageSelect } from './components/StageSelect';
import { StoryEndingScreen, StoryIntroScreen } from './components/StoryCutsceneModal';
import { ArenaCanvas, MobileInputRef } from './components/ArenaCanvas';
import { FightHUD } from './components/FightHUD';
import { ShopScreen } from './components/ShopScreen';
import { CombatEngine } from './engine/combatEngine';
import { soundEngine } from './audio/soundEngine';
import { useWallet } from './state/wallet';

const INITIAL_HUD: MatchHudSnapshot = {
  p1: { hp: 100, maxHp: 100, trailingHp: 100, meter: 20, roundsWon: 0, comboCount: 0, isRageReady: false, action: 'idle' },
  p2: { hp: 100, maxHp: 100, trailingHp: 100, meter: 20, roundsWon: 0, comboCount: 0, isRageReady: false, action: 'idle' },
  roundNumber: 1,
  timer: 99,
  phase: 'intro',
  bannerText: 'ROUND 1',
  subBannerText: 'GET READY',
  winnerIndex: null,
  callouts: [],
  rageCinematicActive: false,
  rageAttackerIndex: null,
  score: 0,
};

function buildStoryLadder(hero: FighterProfile): Array<{ rival: FighterProfile; stage: StageConfig; difficulty: number }> {
  const pool = FIGHTERS.filter((f) => f.id !== hero.id);
  const bossCandidate =
    pool.find((f) => f.id === 'kronos') ||
    pool.find((f) => f.id === 'nyx') ||
    pool[pool.length - 1];
  const nonBoss = pool.filter((f) => f.id !== bossCandidate.id);

  // Pick 4 distinct rivals + Grand Final Boss across all 5 iconic stages
  const shuffled = [...nonBoss].sort((a, b) => (a.name.charCodeAt(0) % 7) - (b.name.charCodeAt(0) % 7));
  const rivals = [shuffled[0], shuffled[1], shuffled[2], shuffled[3], bossCandidate];

  return STAGES.map((stage, idx) => ({
    rival: rivals[idx],
    stage,
    difficulty: Math.min(5, idx + 1),
  }));
}

export function App() {
  const [screen, setScreen] = useState<ScreenState>('menu');
  const [mode, setMode] = useState<GameMode>('arcade');
  const [p1, setP1] = useState<FighterProfile>(FIGHTERS[0]);
  const [p2, setP2] = useState<FighterProfile>(FIGHTERS[2]);
  const [p1Alt, setP1Alt] = useState(false);
  const [p2Alt, setP2Alt] = useState(false);
  const [stage, setStage] = useState<StageConfig>(STAGES[0]);
  const [difficulty, setDifficulty] = useState<number>(3);

  // Story / Arcade Ladder progression
  const [storyChapter, setStoryChapter] = useState(1);
  const [storyLadder, setStoryLadder] = useState<Array<{ rival: FighterProfile; stage: StageConfig; difficulty: number }>>([]);
  const [arcadeStageNum, setArcadeStageNum] = useState(1);
  const [totalScore, setTotalScore] = useState(0);

  // Fight HUD & Pause
  const [hud, setHud] = useState<MatchHudSnapshot>(INITIAL_HUD);
  const [paused, setPaused] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [muted, setMuted] = useState(false);
  const [sevenD, setSevenD] = useState<boolean>(() => {
    try {
      return localStorage.getItem('taken7-seven-d') === 'on';
    } catch {
      return false;
    }
  });
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [forceTouchControls, setForceTouchControls] = useState(false);
  const [practiceSettings, setPracticeSettings] = useState<PracticeSettings>({
    dummyMode: 'stand',
    autoRegenHp: true,
    infiniteMeter: true,
    showFrameData: true,
  });

  const { coins, addCoins } = useWallet();
  const [lastCoinReward, setLastCoinReward] = useState<number | null>(null);
  const rewardedMatchRef = useRef<number | null>(null);

  const engineRef = useRef<CombatEngine | null>(null);
  const mobileInputRef = useRef<MobileInputRef>({
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    block: false,
    punchQueued: false,
    kickQueued: false,
    specialQueued: false,
    jumpQueued: false,
    upQueued: false,
  });

  useEffect(() => {
    const coarse =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window);
    setIsTouchDevice(coarse);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && screen === 'fight') {
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen]);

  // Award coins once per completed match (keyed by resetSignal).
  useEffect(() => {
    if (screen !== 'fight' || hud.phase !== 'match_end') return;
    if (rewardedMatchRef.current === resetSignal) return;
    rewardedMatchRef.current = resetSignal;

    const winBonus = hud.winnerIndex === 0 ? 140 : hud.winnerIndex === 1 ? 70 : 50;
    const scoreBonus = Math.round(hud.score / 120);
    const reward = mode === 'practice' ? Math.max(20, Math.round(scoreBonus / 2)) : winBonus + scoreBonus;
    addCoins(reward);
    setLastCoinReward(reward);
  }, [screen, hud.phase, hud.score, hud.winnerIndex, resetSignal, mode, addCoins]);

  useEffect(() => {
    if (screen === 'fight' && hud.phase !== 'match_end') setLastCoinReward(null);
  }, [screen, hud.phase]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleToggle7D = useCallback(() => {
    setSevenD((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('taken7-seven-d', next ? 'on' : 'off');
      } catch {
        // Storage may be unavailable (private mode); the visual toggle still works.
      }
      return next;
    });
  }, []);

  const handleSelectMode = (selectedMode: GameMode) => {
    setMode(selectedMode);
    setTotalScore(0);
    setArcadeStageNum(1);
    setScreen('charSelect');
  };

  const handleCharConfirm = (
    chosenP1: FighterProfile,
    chosenP2: FighterProfile,
    chosenP1Alt: boolean,
    chosenP2Alt: boolean
  ) => {
    setP1(chosenP1);
    setP2(chosenP2);
    setP1Alt(chosenP1Alt);
    setP2Alt(chosenP2Alt);

    if (mode === 'story') {
      const ladder = buildStoryLadder(chosenP1);
      setStoryLadder(ladder);
      setStoryChapter(1);
      setP2(ladder[0].rival);
      setStage(ladder[0].stage);
      setDifficulty(ladder[0].difficulty);
      setScreen('storyIntro');
    } else {
      setScreen('stageSelect');
    }
  };

  const handleStageConfirm = (chosenStage: StageConfig, chosenDiff: number) => {
    setStage(chosenStage);
    setDifficulty(chosenDiff);
    setPaused(false);
    setHud(INITIAL_HUD);
    setResetSignal((s) => s + 1);
    setScreen('fight');
  };

  const handleNextLadderStage = () => {
    const earned = hud.score;
    setTotalScore((prev) => prev + earned);

    if (mode === 'story') {
      if (storyChapter >= storyLadder.length) {
        soundEngine.startMusic('menu');
        setScreen('storyEnding');
      } else {
        const nextChap = storyChapter + 1;
        const entry = storyLadder[nextChap - 1];
        setStoryChapter(nextChap);
        setP2(entry.rival);
        setP2Alt(false);
        setStage(entry.stage);
        setDifficulty(entry.difficulty);
        setScreen('storyIntro');
      }
    } else if (mode === 'arcade') {
      const nextNum = arcadeStageNum + 1;
      setArcadeStageNum(nextNum);
      const pool = FIGHTERS.filter((f) => f.id !== p1.id && f.id !== p2.id);
      const nextRival = pool[Math.floor(Math.random() * pool.length)] || FIGHTERS[0];
      const nextStage = STAGES[(STAGES.findIndex((s) => s.id === stage.id) + 1) % STAGES.length];
      setP2(nextRival);
      setP2Alt(false);
      setStage(nextStage);
      setDifficulty((d) => Math.min(5, d + 1));
      setPaused(false);
      setHud(INITIAL_HUD);
      setResetSignal((s) => s + 1);
    }
  };

  const handleRematch = () => {
    setPaused(false);
    setHud(INITIAL_HUD);
    setResetSignal((s) => s + 1);
  };

  const handleBackToMenu = () => {
    setPaused(false);
    soundEngine.startMusic('menu');
    setScreen('menu');
  };

  const showTouch = isTouchDevice || forceTouchControls;

  return (
    <div className="w-screen h-screen overflow-hidden bg-zinc-950 text-white relative">
      {sevenD && <div className="seven-d-screen-overlay" aria-hidden="true" />}

      {screen === 'menu' && (
        <MainMenu
          onSelectMode={handleSelectMode}
          muted={muted}
          onToggleMute={handleToggleMute}
          forceTouchControls={forceTouchControls}
          onToggleTouchControls={() => setForceTouchControls((v) => !v)}
          sevenD={sevenD}
          onToggle7D={handleToggle7D}
          onOpenShop={() => {
            soundEngine.playMenuConfirm();
            setScreen('shop');
          }}
        />
      )}

      {screen === 'shop' && <ShopScreen onBack={handleBackToMenu} />}

      {screen === 'charSelect' && (
        <CharacterSelect
          mode={mode}
          initialP1={p1}
          initialP2={p2}
          initialP1Alt={p1Alt}
          initialP2Alt={p2Alt}
          onConfirm={handleCharConfirm}
          onBack={handleBackToMenu}
        />
      )}

      {screen === 'stageSelect' && (
        <StageSelect
          mode={mode}
          p1={p1}
          p2={p2}
          initialStage={stage}
          initialDifficulty={difficulty}
          onConfirm={handleStageConfirm}
          onBack={() => setScreen('charSelect')}
        />
      )}

      {screen === 'storyIntro' && (
        <StoryIntroScreen
          chapter={storyChapter}
          totalChapters={storyLadder.length || 5}
          hero={p1}
          rival={p2}
          stage={stage}
          onStartBattle={() => {
            setPaused(false);
            setHud(INITIAL_HUD);
            setResetSignal((s) => s + 1);
            setScreen('fight');
          }}
          onBack={handleBackToMenu}
        />
      )}

      {screen === 'storyEnding' && (
        <StoryEndingScreen
          hero={p1}
          score={totalScore}
          onMainMenu={handleBackToMenu}
        />
      )}

      {screen === 'fight' && (
        <div className="relative w-full h-full">
          <ArenaCanvas
            p1Profile={p1}
            p2Profile={p2}
            stage={stage}
            mode={mode}
            difficulty={difficulty}
            paused={paused}
            sevenD={sevenD}
            p1Alt={p1Alt}
            p2Alt={p2Alt}
            practiceSettings={practiceSettings}
            mobileInputRef={mobileInputRef}
            engineRef={engineRef}
            onHudUpdate={setHud}
            resetSignal={resetSignal}
          />
          <FightHUD
            p1={p1}
            p2={p2}
            stage={stage}
            mode={mode}
            hud={hud}
            paused={paused}
            muted={muted}
            sevenD={sevenD}
            onToggle7D={handleToggle7D}
            coins={coins}
            lastCoinReward={lastCoinReward}
            showTouchControls={showTouch}
            practiceSettings={practiceSettings}
            mobileInputRef={mobileInputRef}
            storyChapter={storyChapter}
            storyTotalChapters={storyLadder.length || 5}
            arcadeStage={arcadeStageNum}
            arcadeTotalStages={5}
            onTogglePause={() => setPaused((p) => !p)}
            onToggleMute={handleToggleMute}
            onToggleTouch={() => setForceTouchControls((v) => !v)}
            onUpdatePractice={setPracticeSettings}
            onRematch={handleRematch}
            onNextStage={handleNextLadderStage}
            onCharSelect={() => {
              setPaused(false);
              soundEngine.startMusic('menu');
              setScreen('charSelect');
            }}
            onMainMenu={handleBackToMenu}
          />
        </div>
      )}
    </div>
  );
}

export default App;
