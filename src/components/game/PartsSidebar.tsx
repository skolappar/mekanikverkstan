import React, { useRef } from 'react';
import { PARTS, PartDefinition } from '@/lib/parts';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PartThumbnail } from './PartThumbnail';
import { Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PartsSidebarProps {
  availableParts?: string[];
  partLimits?: Record<string, number>;
  usedParts?: Record<string, number>;
  onSelectPart: (part: PartDefinition) => void;
  levelName?: string;
  levelNumber?: number;
  mode: 'puzzle' | 'sandbox';
  onBack: () => void;
  onTouchDragStart?: (part: PartDefinition, x: number, y: number) => void;
}

export const PartsSidebar: React.FC<PartsSidebarProps> = ({
  availableParts,
  partLimits,
  usedParts = {},
  onSelectPart,
  levelName,
  levelNumber,
  mode,
  onBack,
  onTouchDragStart,
}) => {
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
    
    // Start drag after moving 10px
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
    <div className="w-56 bg-card/95 backdrop-blur-sm border-r border-border flex flex-col h-full">
      {/* Header section */}
      <div className="p-3 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Button
            onClick={onBack}
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
          >
            <Home className="w-4 h-4" />
          </Button>
          <div className="flex-1 min-w-0">
            {mode === 'puzzle' && levelNumber ? (
              <div className="text-sm font-semibold truncate">
                Level {levelNumber}: {levelName}
              </div>
            ) : (
              <div className="text-sm font-semibold">Sandbox Mode</div>
            )}
          </div>
        </div>
      </div>

      {/* Parts label */}
      <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        Available Parts
      </div>

      {/* Parts grid */}
      <ScrollArea className="flex-1">
        <div className="grid grid-cols-2 gap-2 p-3 pt-0">
          {filteredParts.map(part => {
            const { used, limit, remaining } = getPartCount(part.id);
            const isDisabled = remaining <= 0;

            return (
              <Tooltip key={part.id}>
                <TooltipTrigger asChild>
                  <div
                    draggable={!isDisabled}
                    onDragStart={(e) => handleDragStart(e, part)}
                    onTouchStart={(e) => handleTouchStart(e, part)}
                    onTouchMove={(e) => handleTouchMove(e, part)}
                    onTouchEnd={handleTouchEnd}
                    onClick={() => !isDisabled && onSelectPart(part)}
                    className={cn(
                      "part-card p-2 rounded-lg border-2 cursor-grab active:cursor-grabbing touch-none",
                      "flex flex-col items-center gap-1",
                      isDisabled
                        ? "opacity-40 cursor-not-allowed bg-muted/50 border-border"
                        : "bg-secondary/50 border-border hover:border-primary hover:bg-secondary"
                    )}
                  >
                    <div className="part-thumbnail">
                      <PartThumbnail part={part} size={32} />
                    </div>
                    <span className="text-[10px] font-medium text-center leading-tight text-foreground/80 truncate w-full">
                      {part.name}
                    </span>
                    {limit && (
                      <span className={cn(
                        "text-[9px] px-1.5 py-0.5 rounded-full font-medium",
                        remaining > 0 
                          ? "bg-game-success/20 text-game-success" 
                          : "bg-destructive/20 text-destructive"
                      )}>
                        {remaining}/{limit}
                      </span>
                    )}
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <p className="font-semibold">{part.name}</p>
                  <p className="text-sm text-muted-foreground">{part.description}</p>
                </TooltipContent>
              </Tooltip>
            );
          })}

          {filteredParts.length === 0 && (
            <div className="col-span-2 text-center py-4 text-muted-foreground">
              <p className="text-sm">No parts available</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
