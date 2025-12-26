import React, { useState } from 'react';
import { Level } from '@/lib/levels';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Lightbulb, Eye, EyeOff, Star } from 'lucide-react';

interface HintsDialogProps {
  level: Level;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const HintsDialog: React.FC<HintsDialogProps> = ({
  level,
  open,
  onOpenChange
}) => {
  const [revealedHints, setRevealedHints] = useState<number[]>([]);

  const toggleHint = (index: number) => {
    setRevealedHints(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-500" />
            Hints for Level {level.id}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Objectives */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              🎯 Objectives
            </h3>
            <ul className="space-y-1">
              {level.objectives.map((obj, idx) => (
                <li key={idx} className="text-sm flex items-start gap-2">
                  <span className="text-primary">•</span>
                  {obj.description}
                </li>
              ))}
            </ul>
          </div>

          {/* Star Requirements */}
          <div className="p-4 bg-amber-900/30 rounded-lg border border-amber-600/50">
            <h3 className="font-semibold mb-2 flex items-center gap-2 text-amber-200">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              Star Ratings
            </h3>
            <ul className="space-y-1 text-sm text-amber-100">
              <li className="flex items-center gap-2">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                {level.stars.one}
              </li>
              <li className="flex items-center gap-2">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                {level.stars.two}
              </li>
              <li className="flex items-center gap-2">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                {level.stars.three}
              </li>
            </ul>
          </div>

          {/* Hints */}
          <div className="space-y-2">
            <h3 className="font-semibold flex items-center gap-2">
              💡 Hints
            </h3>
            {level.hints.map((hint, idx) => (
              <button
                key={idx}
                onClick={() => toggleHint(idx)}
                className={cn(
                  "w-full p-3 rounded-lg border text-left transition-all",
                  "flex items-center gap-3",
                  revealedHints.includes(idx)
                    ? "bg-sky-900/40 border-sky-500/50"
                    : "bg-muted/30 border-border hover:bg-muted/50"
                )}
              >
                <span className="text-lg">
                  {revealedHints.includes(idx) ? '💡' : '🔒'}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground/70 mb-1">
                    Hint {idx + 1}
                  </p>
                  {revealedHints.includes(idx) ? (
                    <p className="text-sm text-sky-100">{hint}</p>
                  ) : (
                    <p className="text-sm italic text-foreground/50">
                      Click to reveal...
                    </p>
                  )}
                </div>
                {revealedHints.includes(idx) ? (
                  <EyeOff className="w-4 h-4 text-foreground/60" />
                ) : (
                  <Eye className="w-4 h-4 text-foreground/60" />
                )}
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
