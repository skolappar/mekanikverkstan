import React, { useState } from 'react';
import { Level } from '@/lib/levels';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Lightbulb, Star, Target, Eye } from 'lucide-react';

interface HintsDialogProps {
  level: Level;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const HintsDialog: React.FC<HintsDialogProps> = ({ level, open, onOpenChange }) => {
  const [revealedHints, setRevealedHints] = useState<number[]>([]);

  const reveal = (index: number) => {
    setRevealedHints(prev => (prev.includes(index) ? prev : [...prev, index]));
  };

  const goals = [level.stars.one, level.stars.two, level.stars.three];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="pr-14 text-left">
          <DialogTitle className="flex items-center gap-2 text-2xl font-bold text-ink">
            <Lightbulb className="h-6 w-6 text-teknik" />
            Tips för bana {level.id}
          </DialogTitle>
          <DialogDescription className="text-base text-ink-muted">{level.description}</DialogDescription>
        </DialogHeader>

        <section className="rounded-btn bg-paper-sunken p-4">
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-ink">
            <Target className="h-5 w-5 text-teknik" />
            Uppdrag
          </h3>
          <ul className="space-y-1 text-[15px]">
            {level.objectives.map((obj, idx) => (
              <li key={idx}>{obj.description}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-btn border border-line p-4">
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-ink">
            <Star className="h-5 w-5 fill-[#f0a500] text-[#f0a500]" />
            Stjärnor
          </h3>
          <ul className="space-y-1.5 text-[15px] text-ink-soft">
            {goals.map((goal, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="flex w-14 shrink-0 gap-0.5" aria-label={`${i + 1} stjärnor`}>
                  {Array.from({ length: i + 1 }).map((_, k) => (
                    <Star key={k} className="h-4 w-4 fill-[#f0a500] text-[#f0a500]" />
                  ))}
                </span>
                {goal}
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <h3 className="font-semibold text-ink">Tips</h3>
          {level.hints.map((hint, idx) => {
            const shown = revealedHints.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => reveal(idx)}
                className={cn(
                  'flex min-h-[52px] w-full items-center gap-3 rounded-btn border px-4 py-3 text-left touch-manipulation',
                  shown ? 'border-teknik/40 bg-teknik-wash text-ink' : 'border-line bg-white text-ink-muted hover:bg-paper-sunken'
                )}
              >
                {shown ? (
                  <Lightbulb className="h-5 w-5 shrink-0 text-teknik-deep" />
                ) : (
                  <Eye className="h-5 w-5 shrink-0" />
                )}
                <span className="flex-1 text-[15px]">
                  <span className="block text-xs font-semibold uppercase tracking-wide opacity-70">Tips {idx + 1}</span>
                  {shown ? hint : 'Tryck för att visa'}
                </span>
              </button>
            );
          })}
        </section>
      </DialogContent>
    </Dialog>
  );
};
