import React from 'react';
import { LEVELS, Level } from '@/lib/levels';
import { GameProgress } from '@/hooks/useGameState';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Lock, Star, ChevronRight } from 'lucide-react';

interface LevelSelectorProps {
  progress: GameProgress;
  onSelectLevel: (levelId: number) => void;
  onClose: () => void;
}

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  progress,
  onSelectLevel,
  onClose
}) => {
  const difficulties: Level['difficulty'][] = ['easy', 'medium', 'hard', 'expert'];

  const getLevelsByDifficulty = (difficulty: Level['difficulty']) => {
    return LEVELS.filter(l => l.difficulty === difficulty);
  };

  const isLevelUnlocked = (levelId: number) => {
    if (levelId === 1) return true;
    return progress.completedLevels.includes(levelId - 1);
  };

  const getDifficultyStyle = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return { bg: 'from-green-400 to-green-600', text: 'text-green-700', icon: '🌱' };
      case 'medium':
        return { bg: 'from-yellow-400 to-orange-500', text: 'text-yellow-700', icon: '⚡' };
      case 'hard':
        return { bg: 'from-orange-500 to-red-500', text: 'text-orange-700', icon: '🔥' };
      case 'expert':
        return { bg: 'from-purple-500 to-pink-600', text: 'text-purple-700', icon: '💎' };
      default:
        return { bg: 'from-gray-400 to-gray-600', text: 'text-gray-700', icon: '❓' };
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold">🎮 Select Level</h2>
              <p className="text-white/80 mt-1">
                {progress.completedLevels.length} of {LEVELS.length} levels completed
              </p>
            </div>
            <Button
              onClick={onClose}
              variant="ghost"
              size="lg"
              className="text-white hover:bg-white/20"
            >
              ✕
            </Button>
          </div>
        </div>

        {/* Level Grid */}
        <ScrollArea className="p-6 max-h-[calc(90vh-120px)]">
          <div className="space-y-8">
            {difficulties.map(difficulty => {
              const levels = getLevelsByDifficulty(difficulty);
              const style = getDifficultyStyle(difficulty);

              return (
                <div key={difficulty}>
                  {/* Difficulty Header */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className={cn(
                      "px-4 py-2 rounded-full bg-gradient-to-r text-white font-bold",
                      style.bg
                    )}>
                      {style.icon} {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                    </div>
                    <div className="flex-1 h-px bg-border" />
                  </div>

                  {/* Levels Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {levels.map(level => {
                      const isUnlocked = isLevelUnlocked(level.id);
                      const stars = progress.starRatings[level.id] || 0;
                      const isCompleted = progress.completedLevels.includes(level.id);

                      return (
                        <button
                          key={level.id}
                          onClick={() => isUnlocked && onSelectLevel(level.id)}
                          disabled={!isUnlocked}
                          className={cn(
                            "relative p-4 rounded-xl border-2 transition-all",
                            "flex flex-col items-center gap-2",
                            isUnlocked
                              ? "bg-white hover:scale-105 hover:shadow-lg cursor-pointer border-border hover:border-primary"
                              : "bg-muted/50 cursor-not-allowed border-transparent"
                          )}
                        >
                          {/* Level Number */}
                          <div className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold",
                            isUnlocked
                              ? `bg-gradient-to-br ${style.bg} text-white`
                              : "bg-muted text-muted-foreground"
                          )}>
                            {isUnlocked ? level.id : <Lock className="w-5 h-5" />}
                          </div>

                          {/* Level Name */}
                          <span className={cn(
                            "text-sm font-medium text-center leading-tight",
                            !isUnlocked && "text-muted-foreground"
                          )}>
                            {level.name}
                          </span>

                          {/* Stars */}
                          {isCompleted && (
                            <div className="flex gap-0.5">
                              {[1, 2, 3].map(s => (
                                <Star
                                  key={s}
                                  className={cn(
                                    "w-4 h-4",
                                    s <= stars
                                      ? "text-yellow-400 fill-yellow-400"
                                      : "text-gray-300"
                                  )}
                                />
                              ))}
                            </div>
                          )}

                          {/* Completed Badge */}
                          {isCompleted && (
                            <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs">✓</span>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
