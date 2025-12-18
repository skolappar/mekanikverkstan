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
          <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              Star Ratings
            </h3>
            <ul className="space-y-1 text-sm">
              <li className="flex items-center gap-2">
                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                {level.stars.one}
              </li>
              <li className="flex items-center gap-2">
                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                {level.stars.two}
              </li>
              <li className="flex items-center gap-2">
                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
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
                    ? "bg-blue-50 border-blue-200"
                    : "bg-muted/30 border-border hover:bg-muted/50"
                )}
              >
                <span className="text-lg">
                  {revealedHints.includes(idx) ? '💡' : '🔒'}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Hint {idx + 1}
                  </p>
                  {revealedHints.includes(idx) ? (
                    <p className="text-sm">{hint}</p>
                  ) : (
                    <p className="text-sm italic text-muted-foreground">
                      Click to reveal...
                    </p>
                  )}
                </div>
                {revealedHints.includes(idx) ? (
                  <EyeOff className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <Eye className="w-4 h-4 text-muted-foreground" />
                )}
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
