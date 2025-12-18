import React, { useState } from 'react';
import { PARTS, CATEGORIES, PartCategory, PartDefinition } from '@/lib/parts';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';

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
        className="fixed left-0 top-1/2 -translate-y-1/2 z-40 bg-white/90 backdrop-blur-sm rounded-r-xl p-3 shadow-lg border-r border-y border-border"
      >
        <span className="text-2xl">🧰</span>
      </button>
    );
  }

  return (
    <div className="w-72 bg-white/95 backdrop-blur-sm rounded-xl shadow-2xl border border-border overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white flex items-center justify-between">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <span>🧰</span> Parts Toolbox
        </h2>
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="p-1 hover:bg-white/20 rounded transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1 p-2 bg-muted/50 border-b">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={cn(
              "px-2 py-1 rounded-lg text-sm font-medium transition-all",
              selectedCategory === cat.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-background hover:bg-muted"
            )}
          >
            <span className="mr-1">{cat.icon}</span>
            {cat.name}
          </button>
        ))}
      </div>

      {/* Parts Grid */}
      <ScrollArea className="flex-1 p-2">
        <div className="grid grid-cols-2 gap-2">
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
                      "p-3 rounded-xl border-2 cursor-grab active:cursor-grabbing",
                      "flex flex-col items-center gap-1 transition-all",
                      "hover:scale-105 hover:shadow-lg",
                      isDisabled
                        ? "opacity-40 cursor-not-allowed bg-muted"
                        : "bg-gradient-to-br from-white to-muted/30 border-border hover:border-primary"
                    )}
                    style={{
                      borderColor: isDisabled ? undefined : part.color + '40'
                    }}
                  >
                    <span className="text-3xl">{part.icon}</span>
                    <span className="text-xs font-medium text-center leading-tight">
                      {part.name}
                    </span>
                    {limit && (
                      <span className={cn(
                        "text-xs px-2 py-0.5 rounded-full",
                        remaining > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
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
        </div>

        {filteredParts.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-2xl mb-2">📦</p>
            <p className="text-sm">No parts available in this category</p>
          </div>
        )}
      </ScrollArea>

      {/* Instructions */}
      <div className="p-3 bg-muted/30 border-t text-xs text-muted-foreground text-center">
        Drag parts to the canvas or tap to add
      </div>
    </div>
  );
};
