import React from 'react';
import { LEVELS, Level, DIFFICULTY_LABELS } from '@/lib/levels';
import { GameProgress } from '@/hooks/useGameState';
import { cn } from '@/lib/utils';
import { Lock, Star, X, Check } from 'lucide-react';

interface LevelSelectorProps {
  progress: GameProgress;
  onSelectLevel: (levelId: number) => void;
  onClose: () => void;
}

const DIFFICULTIES: Level['difficulty'][] = ['easy', 'medium', 'hard', 'expert'];

export const LevelSelector: React.FC<LevelSelectorProps> = ({ progress, onSelectLevel, onClose }) => {
  const isLevelUnlocked = (levelId: number) =>
    levelId === 1 || progress.completedLevels.includes(levelId - 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgb(20_24_31/0.4)] px-3 pb-3 pt-[88px]"
      role="dialog"
      aria-modal="true"
      aria-label="Välj bana"
      onClick={onClose}
    >
      <div
        className="skol-card flex max-h-[calc(100dvh-100px)] w-full max-w-4xl flex-col overflow-hidden bg-paper"
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center gap-3 border-b border-line bg-white px-5 py-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Välj bana</h2>
            <p className="text-sm text-ink-muted tabular-nums">
              {progress.completedLevels.length} av {LEVELS.length} banor klara
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Stäng"
            className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-btn text-ink-muted hover:bg-paper-sunken touch-manipulation"
          >
            <X className="h-6 w-6" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          <div className="space-y-6">
            {DIFFICULTIES.map(difficulty => {
              const levels = LEVELS.filter(l => l.difficulty === difficulty);
              return (
                <section key={difficulty}>
                  <div className="mb-3 flex items-center gap-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      {DIFFICULTY_LABELS[difficulty]}
                    </h3>
                    <div className="h-px flex-1 bg-line" />
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {levels.map(level => {
                      const unlocked = isLevelUnlocked(level.id);
                      const stars = progress.starRatings[level.id] || 0;
                      const done = progress.completedLevels.includes(level.id);

                      return (
                        <button
                          key={level.id}
                          type="button"
                          onClick={() => unlocked && onSelectLevel(level.id)}
                          disabled={!unlocked}
                          aria-label={unlocked ? `Bana ${level.id}: ${level.name}` : `Bana ${level.id} är låst – klara bana ${level.id - 1} först`}
                          className={cn(
                            'relative flex min-h-[112px] flex-col items-center justify-center gap-1.5 rounded-btn p-3 text-center touch-manipulation',
                            unlocked
                              ? 'border border-line bg-white shadow-skol1 hover:border-teknik/50'
                              : 'cursor-not-allowed bg-paper-sunken text-ink-muted'
                          )}
                        >
                          <span
                            className={cn(
                              'grid h-11 w-11 place-items-center rounded-full text-lg font-bold tabular-nums',
                              unlocked ? (done ? 'bg-teknik text-white' : 'bg-teknik-wash text-teknik-deep') : 'bg-white/70'
                            )}
                          >
                            {unlocked ? level.id : <Lock className="h-5 w-5" />}
                          </span>
                          <span className="text-[15px] font-medium leading-tight">{level.name}</span>
                          {done && (
                            <span className="flex gap-0.5" aria-label={`${stars} av 3 stjärnor`}>
                              {[1, 2, 3].map(s => (
                                <Star
                                  key={s}
                                  className={cn('h-4 w-4', s <= stars ? 'fill-[#f0a500] text-[#f0a500]' : 'text-line')}
                                />
                              ))}
                            </span>
                          )}
                          {done && (
                            <span className="absolute right-2 top-2 text-teknik" aria-hidden="true">
                              <Check className="h-5 w-5" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
