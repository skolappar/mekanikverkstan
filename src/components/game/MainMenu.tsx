import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { GameProgress } from '@/hooks/useGameState';
import { LEVELS } from '@/lib/levels';
import { LevelSelector } from './LevelSelector';
import { cn } from '@/lib/utils';
import { Play, Wrench, Star, Trophy, Settings } from 'lucide-react';

interface MainMenuProps {
  progress: GameProgress;
  onStartPuzzle: (levelId: number) => void;
  onStartSandbox: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  progress,
  onStartPuzzle,
  onStartSandbox
}) => {
  const [showLevelSelector, setShowLevelSelector] = useState(false);

  const totalStars = Object.values(progress.starRatings).reduce((a, b) => a + b, 0);
  const maxStars = LEVELS.length * 3;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 5}s`
            }}
          >
            <span className="text-4xl opacity-20">
              {['⚙️', '🔧', '🎈', '🏀', '⚡', '🚀'][i % 6]}
            </span>
          </div>
        ))}
      </div>

      <div className="relative z-10 text-center">
        {/* Logo */}
        <div className="mb-8">
          <h1 className="text-6xl md:text-8xl font-black text-white drop-shadow-2xl mb-4">
            <span className="inline-block animate-bounce" style={{ animationDelay: '0s' }}>🔧</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.1s' }}>U</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.15s' }}>p</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.2s' }}>p</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.25s' }}>f</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.3s' }}>i</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.35s' }}>n</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.4s' }}>n</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.45s' }}>a</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.5s' }}>r</span>
          </h1>
          <h2 className="text-3xl md:text-4xl font-bold text-white/90 drop-shadow-lg">
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.7s' }}>l</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.75s' }}>a</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.8s' }}>b</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.85s' }}>b</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.9s' }}>e</span>
            <span className="inline-block animate-bounce" style={{ animationDelay: '0.95s' }}>t</span>
            <span className="mx-2">🧪</span>
          </h2>
          <p className="text-xl text-white/70 mt-4">
            Bygg galna maskiner med riktig fysik!
          </p>
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-6 mb-8">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3 text-white">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-300" />
              <span className="font-bold">{progress.completedLevels.length}</span>
              <span className="text-white/70">/ {LEVELS.length}</span>
            </div>
            <p className="text-xs text-white/60">Banor</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3 text-white">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-300 fill-yellow-300" />
              <span className="font-bold">{totalStars}</span>
              <span className="text-white/70">/ {maxStars}</span>
            </div>
            <p className="text-xs text-white/60">Stjärnor</p>
          </div>
        </div>

        {/* Menu Buttons */}
        <div className="flex flex-col gap-4 max-w-sm mx-auto">
          <Button
            onClick={() => setShowLevelSelector(true)}
            size="lg"
            className="w-full h-16 text-xl bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 shadow-xl hover:shadow-2xl transition-all hover:scale-105"
          >
            <Play className="w-6 h-6 mr-3" />
            Spela banor
          </Button>

          <Button
            onClick={onStartSandbox}
            size="lg"
            className="w-full h-16 text-xl bg-gradient-to-r from-orange-400 to-red-500 hover:from-orange-500 hover:to-red-600 shadow-xl hover:shadow-2xl transition-all hover:scale-105"
          >
            <Wrench className="w-6 h-6 mr-3" />
            Fritt bygge
          </Button>
        </div>

        {/* Instructions */}
        <p className="text-white/60 text-sm mt-8">
          Dra delar • Bygg maskiner • Lös uppdrag!
        </p>

        {/* Credits & Links */}
        <div className="mt-8 space-y-2">
          <p className="text-white/50 text-xs">
            Finns på{' '}
            <a 
              href="https://www.skolappar.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="underline hover:text-white/70 transition-colors"
            >
              Skolappar.com
            </a>
          </p>
          <p className="text-white/40 text-xs">
            Skapad av{' '}
            <a 
              href="https://twitter.com/magnusfroste" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:text-white/60 transition-colors"
            >
              @magnusfroste
            </a>
            {' '}•{' '}
            <a 
              href="https://github.com/magnusfroste/contraption-lab" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:text-white/60 transition-colors"
            >
              MIT-licens
            </a>
          </p>
        </div>
      </div>

      {/* Level Selector Modal */}
      {showLevelSelector && (
        <LevelSelector
          progress={progress}
          onSelectLevel={(id) => {
            onStartPuzzle(id);
            setShowLevelSelector(false);
          }}
          onClose={() => setShowLevelSelector(false)}
        />
      )}

      {/* Floating animation keyframes */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(10deg); }
        }
        .animate-float {
          animation: float 5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};
