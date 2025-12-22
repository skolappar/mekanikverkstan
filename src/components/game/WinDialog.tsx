import React from 'react';
import { Level } from '@/lib/levels';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Star, Home, RotateCcw, ChevronRight } from 'lucide-react';
import { CelebrationEffects } from './CelebrationEffects';
interface WinDialogProps {
  level: Level;
  stars: number;
  open: boolean;
  onReplay: () => void;
  onNextLevel: () => void;
  onGoToMenu: () => void;
}

export const WinDialog: React.FC<WinDialogProps> = ({
  level,
  stars,
  open,
  onReplay,
  onNextLevel,
  onGoToMenu
}) => {
  return (
    <>
      <CelebrationEffects active={open} stars={stars} />
      <Dialog open={open}>
        <DialogContent className="max-w-md text-center [&>button]:hidden">
        {/* Celebration Header */}
        <div className="py-6">
          <div className="text-6xl mb-4 animate-bounce">🎉</div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 bg-clip-text text-transparent">
            Level Complete!
          </h2>
          <p className="text-muted-foreground mt-2">
            You completed "{level.name}"
          </p>
        </div>

        {/* Stars */}
        <div className="flex justify-center gap-3 py-6">
          {[1, 2, 3].map(s => (
            <Star
              key={s}
              className={cn(
                "w-16 h-16 transition-all duration-500",
                s <= stars
                  ? "text-yellow-400 fill-yellow-400 animate-pulse"
                  : "text-gray-200"
              )}
              style={{
                animationDelay: `${s * 0.2}s`
              }}
            />
          ))}
        </div>

        {/* Star Descriptions */}
        <div className="space-y-2 py-4 text-sm">
          <div className={cn(
            "flex items-center gap-2 p-2 rounded-lg",
            stars >= 1 ? "bg-green-50 text-green-700" : "text-muted-foreground"
          )}>
            <Star className={cn("w-4 h-4", stars >= 1 ? "fill-current" : "")} />
            {level.stars.one}
            {stars >= 1 && <span className="ml-auto">✓</span>}
          </div>
          <div className={cn(
            "flex items-center gap-2 p-2 rounded-lg",
            stars >= 2 ? "bg-green-50 text-green-700" : "text-muted-foreground"
          )}>
            <Star className={cn("w-4 h-4", stars >= 2 ? "fill-current" : "")} />
            {level.stars.two}
            {stars >= 2 && <span className="ml-auto">✓</span>}
          </div>
          <div className={cn(
            "flex items-center gap-2 p-2 rounded-lg",
            stars >= 3 ? "bg-green-50 text-green-700" : "text-muted-foreground"
          )}>
            <Star className={cn("w-4 h-4", stars >= 3 ? "fill-current" : "")} />
            {level.stars.three}
            {stars >= 3 && <span className="ml-auto">✓</span>}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-4">
          <Button
            onClick={onNextLevel}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            size="lg"
          >
            Next Level
            <ChevronRight className="w-5 h-5 ml-2" />
          </Button>
          <div className="flex gap-2">
            <Button
              onClick={onReplay}
              variant="outline"
              className="flex-1"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Replay
            </Button>
            <Button
              onClick={onGoToMenu}
              variant="outline"
              className="flex-1"
            >
              <Home className="w-4 h-4 mr-2" />
              Menu
            </Button>
          </div>
        </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
