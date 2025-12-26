import React, { useRef, useState } from 'react';
import { PARTS, PartDefinition } from '@/lib/parts';
import { cn } from '@/lib/utils';
import { PartThumbnail } from './PartThumbnail';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MobilePartsTrayProps {
  availableParts?: string[];
  partLimits?: Record<string, number>;
  usedParts?: Record<string, number>;
  onSelectPart: (part: PartDefinition) => void;
  onTouchDragStart?: (part: PartDefinition, x: number, y: number) => void;
}

export const MobilePartsTray: React.FC<MobilePartsTrayProps> = ({
  availableParts,
  partLimits,
  usedParts = {},
  onSelectPart,
  onTouchDragStart,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number; partId: string } | null>(null);

  const filteredParts = PARTS.filter(part => {
    if (availableParts && !availableParts.includes(part.id)) return false;
    return true;
  });

  const getPartCount = (partId: string) => {
    const used = usedParts[partId] || 0;
    const limit = partLimits?.[partId];
    return { used, limit, remaining: limit ? limit - used : Infinity };
  };

  const handleDragStart = (e: React.DragEvent, part: PartDefinition) => {
    const { remaining } = getPartCount(part.id);
    if (remaining <= 0) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('application/json', JSON.stringify(part));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleTouchStart = (e: React.TouchEvent, part: PartDefinition) => {
    const { remaining } = getPartCount(part.id);
    if (remaining <= 0) return;
    
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, partId: part.id };
  };

  const handleTouchMove = (e: React.TouchEvent, part: PartDefinition) => {
    if (!touchStartRef.current || touchStartRef.current.partId !== part.id) return;
    
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
      if (onTouchDragStart) {
        onTouchDragStart(part, touch.clientX, touch.clientY);
      }
      touchStartRef.current = null;
    }
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  return (
    <div className={cn(
      "fixed bottom-0 left-0 right-0 bg-card/98 backdrop-blur-md border-t border-border z-40 transition-all duration-300",
      isExpanded ? "h-48" : "h-24"
    )}>
      {/* Toggle button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsExpanded(!isExpanded)}
        className="absolute -top-8 left-1/2 -translate-x-1/2 h-8 px-4 bg-card border border-border border-b-0 rounded-t-lg"
      >
        {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        <span className="ml-1 text-xs">Parts</span>
      </Button>

      {/* Parts row */}
      <div className="h-full overflow-x-auto overflow-y-hidden">
        <div className={cn(
          "flex gap-2 p-3 h-full",
          isExpanded ? "flex-wrap content-start" : "flex-nowrap items-center"
        )}>
          {filteredParts.map(part => {
            const { remaining, limit } = getPartCount(part.id);
            const isDisabled = remaining <= 0;

            return (
              <div
                key={part.id}
                draggable={!isDisabled}
                onDragStart={(e) => handleDragStart(e, part)}
                onTouchStart={(e) => handleTouchStart(e, part)}
                onTouchMove={(e) => handleTouchMove(e, part)}
                onTouchEnd={handleTouchEnd}
                onClick={() => !isDisabled && onSelectPart(part)}
                className={cn(
                  "flex-shrink-0 p-2 rounded-lg border-2 cursor-grab active:cursor-grabbing touch-none",
                  "flex flex-col items-center gap-1",
                  isExpanded ? "w-16" : "w-14",
                  isDisabled
                    ? "opacity-40 cursor-not-allowed bg-muted/50 border-border"
                    : "bg-secondary/50 border-border hover:border-primary hover:bg-secondary active:border-primary active:scale-95 transition-transform"
                )}
              >
                <div className="part-thumbnail">
                  <PartThumbnail part={part} size={isExpanded ? 36 : 28} />
                </div>
                <span className="text-[9px] font-medium text-center leading-tight text-foreground/80 truncate w-full">
                  {part.name}
                </span>
                {limit && (
                  <span className={cn(
                    "text-[8px] px-1 py-0.5 rounded-full font-medium",
                    remaining > 0 
                      ? "bg-game-success/20 text-game-success" 
                      : "bg-destructive/20 text-destructive"
                  )}>
                    {remaining}/{limit}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
