import React, { useState } from 'react';
import { GameProgress } from '@/hooks/useGameState';
import { LEVELS } from '@/lib/levels';
import { LevelSelector } from './LevelSelector';
import { Play, Wrench, Star, Flag } from 'lucide-react';

interface MainMenuProps {
  progress: GameProgress;
  onStartPuzzle: (levelId: number) => void;
  onStartSandbox: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ progress, onStartPuzzle, onStartSandbox }) => {
  const [showLevelSelector, setShowLevelSelector] = useState(false);

  const totalStars = Object.values(progress.starRatings).reduce((a, b) => a + b, 0);
  const maxStars = LEVELS.length * 3;

  return (
    <div
      className="flex min-h-[100dvh] flex-col items-center bg-paper px-5 text-ink"
      style={{ paddingTop: 'max(20px, env(safe-area-inset-top))', paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
    >
      <main className="flex w-full max-w-md flex-1 flex-col items-center justify-center py-6 text-center">
        <img
          src="/icon-192.png"
          alt=""
          width={72}
          height={72}
          className="h-[72px] w-[72px] rounded-[26%] shadow-skol2"
        />
        <h1 className="mt-4 text-[clamp(32px,6vw,44px)] font-bold leading-[1.05] tracking-[-0.025em]">
          Mekanikverkstan
        </h1>
        <p className="mt-2 text-[17px] text-ink-muted">Bygg maskiner som startar varandra.</p>

        <div className="mt-6 grid w-full grid-cols-2 gap-3">
          <div className="skol-card px-4 py-3">
            <div className="flex items-center justify-center gap-2 text-xl font-semibold tabular-nums">
              <Flag className="h-5 w-5 text-teknik" />
              {progress.completedLevels.length}
              <span className="text-base font-medium text-ink-muted">/ {LEVELS.length}</span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Banor klara</p>
          </div>
          <div className="skol-card px-4 py-3">
            <div className="flex items-center justify-center gap-2 text-xl font-semibold tabular-nums">
              <Star className="h-5 w-5 fill-[#f0a500] text-[#f0a500]" />
              {totalStars}
              <span className="text-base font-medium text-ink-muted">/ {maxStars}</span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Stjärnor</p>
          </div>
        </div>

        <div className="mt-6 flex w-full flex-col gap-3">
          <button
            type="button"
            onClick={() => setShowLevelSelector(true)}
            className="flex min-h-[64px] w-full items-center gap-4 rounded-btn bg-teknik px-5 text-left text-white shadow-skol2 touch-manipulation hover:bg-[#15913f]"
          >
            <Play className="h-7 w-7 shrink-0 fill-current" />
            <span className="flex-1">
              <span className="block text-lg font-semibold leading-tight">Spela banor</span>
              <span className="block text-sm font-medium text-white/85">20 uppdrag, från lätt till svårt</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onStartSandbox}
            className="flex min-h-[64px] w-full items-center gap-4 rounded-btn border border-line bg-white px-5 text-left text-ink shadow-skol1 touch-manipulation hover:bg-paper-sunken"
          >
            <Wrench className="h-7 w-7 shrink-0 text-teknik" />
            <span className="flex-1">
              <span className="block text-lg font-semibold leading-tight">Fritt bygge</span>
              <span className="block text-sm font-medium text-ink-muted">Bygg vad du vill med alla delar</span>
            </span>
          </button>
        </div>

        <p className="mt-6 text-[15px] text-ink-muted">Sätt ut delar · Starta maskinen · Klara uppdraget</p>
      </main>

      <footer className="text-center text-[13px] text-ink-muted">
        Gratis · ingen inloggning · fungerar på iPad ·{' '}
        <a
          href="https://www.skolappar.com"
          className="inline-flex min-h-[52px] items-center border-b border-transparent px-1 font-semibold text-ink-soft hover:border-ink-muted touch-manipulation"
        >
          skolappar.com
        </a>
      </footer>

      {showLevelSelector && (
        <LevelSelector
          progress={progress}
          onSelectLevel={id => {
            onStartPuzzle(id);
            setShowLevelSelector(false);
          }}
          onClose={() => setShowLevelSelector(false)}
        />
      )}
    </div>
  );
};
