import React from 'react';
import { Level } from '@/lib/levels';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Star, Home, RotateCcw, ChevronRight, Check } from 'lucide-react';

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
  const goals = [level.stars.one, level.stars.two, level.stars.three];

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-md text-center [&>button]:hidden">
        <div className="pt-2">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-teknik-wash text-teknik-deep">
            <Check className="h-9 w-9" strokeWidth={2.5} />
          </div>
          <DialogTitle className="mt-4 text-3xl font-bold tracking-tight text-ink">
            Banan är klar!
          </DialogTitle>
          <DialogDescription className="mt-1 text-base text-ink-muted">
            Din maskin klarade ”{level.name}”.
          </DialogDescription>
        </div>

        <div className="flex justify-center gap-3" aria-label={`${stars} av 3 stjärnor`}>
          {[1, 2, 3].map(s => (
            <Star
              key={s}
              className={cn('h-12 w-12', s <= stars ? 'fill-[#f0a500] text-[#f0a500]' : 'text-line')}
            />
          ))}
        </div>

        <ul className="space-y-2 text-left text-[15px]">
          {goals.map((goal, i) => {
            const got = stars >= i + 1;
            return (
              <li
                key={i}
                className={cn(
                  'flex items-center gap-3 rounded-btn px-3 py-2',
                  got ? 'bg-[#e8f7ee] text-[#15803d]' : 'bg-paper-sunken text-ink-muted'
                )}
              >
                <span className="flex shrink-0 gap-0.5" aria-hidden="true">
                  {Array.from({ length: i + 1 }).map((_, k) => (
                    <Star key={k} className={cn('h-4 w-4', got && 'fill-current')} />
                  ))}
                </span>
                <span className="flex-1">{goal}</span>
                {got && <Check className="h-5 w-5 shrink-0" />}
              </li>
            );
          })}
        </ul>

        <div className="flex flex-col gap-3 pt-2">
          <Button onClick={onNextLevel} size="lg" className="w-full">
            Nästa bana
            <ChevronRight />
          </Button>
          <div className="flex gap-3">
            <Button onClick={onReplay} variant="outline" className="flex-1">
              <RotateCcw />
              Spela igen
            </Button>
            <Button onClick={onGoToMenu} variant="outline" className="flex-1">
              <Home />
              Meny
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
