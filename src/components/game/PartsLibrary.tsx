import React, { useState } from 'react';
import { PARTS, CATEGORIES, PartCategory, PartDefinition } from '@/lib/parts';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { PartThumbnail } from './PartThumbnail';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface PartsLibraryProps {
  availableParts?: string[];
  partLimits?: Record<string, number>;
  usedParts?: Record<string, number>;
  onSelectPart: (part: PartDefinition) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const PartsLibrary: React.FC<PartsLibraryProps> = ({
  availableParts,
  partLimits,
  usedParts = {},
  onSelectPart,
  isCollapsed = false,
  onToggleCollapse
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PartCategory>('balls');

  const filteredParts = PARTS.filter(part => {
    if (availableParts && !availableParts.includes(part.id)) return false;
    return part.category === selectedCategory;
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

  if (isCollapsed) {
    return (
      <button
        onClick={onToggleCollapse}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-card/95 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg border border-border flex items-center gap-2 hover:bg-secondary transition-colors"
      >
        <ChevronUp className="h-4 w-4" />
        <span className="text-sm font-medium">Delar</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-sm border-t border-border">
      {/* Header with categories */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/50">
        <div className="flex items-center gap-1">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "px-3 py-1.5 rounded text-sm font-medium transition-all",
                selectedCategory === cat.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
        
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="p-1.5 hover:bg-secondary rounded transition-colors text-muted-foreground hover:text-foreground"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Parts grid - horizontal scroll */}
      <ScrollArea className="w-full">
        <div className="flex gap-2 p-3">
          {filteredParts.map(part => {
            const { used, limit, remaining } = getPartCount(part.id);
            const isDisabled = remaining <= 0;

            return (
              <Tooltip key={part.id}>
                <TooltipTrigger asChild>
                  <div
                    draggable={!isDisabled}
                    onDragStart={(e) => handleDragStart(e, part)}
                    onClick={() => !isDisabled && onSelectPart(part)}
                    className={cn(
                      "part-card flex-shrink-0 w-20 p-2 rounded-lg border-2 cursor-grab active:cursor-grabbing",
                      "flex flex-col items-center gap-1",
                      isDisabled
                        ? "opacity-40 cursor-not-allowed bg-muted/50 border-border"
                        : "bg-secondary/50 border-border hover:border-primary hover:bg-secondary"
                    )}
                  >
                    <div className="part-thumbnail">
                      <PartThumbnail part={part} size={36} />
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
                <TooltipContent side="top" className="max-w-xs">
                  <p className="font-semibold">{part.name}</p>
                  <p className="text-sm text-muted-foreground">{part.description}</p>
                </TooltipContent>
              </Tooltip>
            );
          })}

          {filteredParts.length === 0 && (
            <div className="text-center py-4 text-muted-foreground w-full">
              <p className="text-sm">Det finns inga delar i den här gruppen</p>
            </div>
          )}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
};
