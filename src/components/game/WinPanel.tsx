import React from 'react';
import { Level } from '@/lib/levels';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Star, ArrowLeft, RotateCcw, ChevronRight, Check } from 'lucide-react';

interface WinPanelProps {
  level: Level;
  stars: number;
  hasNext: boolean;
  /** 'side' sits in the parts column beside the field; 'bar' replaces the parts tray under it. */
  variant: 'side' | 'bar';
  onNextLevel: () => void;
  onReplay: () => void;
  onBack: () => void;
}

/** The result of a won level. It never covers the field: the machine stays where it ended. */
export const WinPanel: React.FC<WinPanelProps> = ({ level, stars, hasNext, variant, onNextLevel, onReplay, onBack }) => {
  const goal = level.objectives[0]?.description ?? 'Uppdraget';
  const explanation = `${goal} – klart! Rörelsen gick från del till del ända fram till målet.`;

  const starsRow = (
    <span className="flex shrink-0 gap-1" role="img" aria-label={`${stars} av 3 stjärnor`}>
      {[1, 2, 3].map(s => (
        <Star
          key={s}
          className={cn(variant === 'side' ? 'h-9 w-9' : 'h-6 w-6', s <= stars ? 'fill-[#f0a500] text-[#f0a500]' : 'text-line')}
        />
      ))}
    </span>
  );

  if (variant === 'side') {
    return (
      <section className="flex flex-1 flex-col gap-4 overflow-y-auto p-4" role="status" aria-live="polite">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-teknik-wash text-teknik-deep">
            <Check className="h-7 w-7" strokeWidth={2.5} />
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-ink">Rätt!</h2>
        </div>
        <p className="text-[16px] leading-snug text-ink-soft">{explanation}</p>
        {starsRow}
        <p className="text-[14px] text-ink-muted">
          {stars} av 3 stjärnor.
        </p>
        <div className="mt-auto flex flex-col gap-3">
          <Button onClick={onNextLevel} size="lg" className="w-full">
            {hasNext ? 'Nästa bana' : 'Till menyn'}
            <ChevronRight />
          </Button>
          <Button onClick={onReplay} variant="outline" className="w-full">
            <RotateCcw /> Spela igen
          </Button>
          <Button onClick={onBack} variant="outline" className="w-full">
            <ArrowLeft /> Tillbaka
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white px-3 pt-2"
      style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto flex max-w-2xl items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teknik-wash text-teknik-deep">
          <Check className="h-6 w-6" strokeWidth={2.5} />
        </span>
        <p className="min-w-0 flex-1 text-[15px] leading-snug text-ink-soft">
          <strong className="mr-1 text-lg text-ink">Rätt!</strong>
          {explanation}
        </p>
        {starsRow}
      </div>
      <div className="mx-auto mt-2 grid max-w-2xl grid-cols-[1.3fr_1fr_1fr] gap-3">
        <Button onClick={onNextLevel} className="px-2">
          {hasNext ? 'Nästa bana' : 'Till menyn'}
        </Button>
        <Button onClick={onReplay} variant="outline" className="px-2">
          Spela igen
        </Button>
        <Button onClick={onBack} variant="outline" className="px-2">
          Tillbaka
        </Button>
      </div>
    </section>
  );
};
