import React, { useRef } from 'react';
import { PARTS, PartDefinition } from '@/lib/parts';
import { cn } from '@/lib/utils';
import { PartThumbnail } from './PartThumbnail';
import { Home } from 'lucide-react';

interface PartsSidebarProps {
  availableParts?: string[];
  partLimits?: Record<string, number>;
  usedParts?: Record<string, number>;
  /** Tap a part to pick it up; the next tap on the field puts it there. */
  armedPartId?: string | null;
  onArmPart: (part: PartDefinition) => void;
  levelName?: string;
  levelNumber?: number;
  mode: 'puzzle' | 'sandbox';
  onBack: () => void;
  onTouchDragStart?: (part: PartDefinition, x: number, y: number) => void;
  /** Shown instead of the parts (the result of a won level). */
  panel?: React.ReactNode;
}

export const PartsSidebar: React.FC<PartsSidebarProps> = ({
  availableParts,
  partLimits,
  usedParts = {},
  armedPartId,
  onArmPart,
  levelName,
  levelNumber,
  mode,
  onBack,
  onTouchDragStart,
  panel,
}) => {
  const touchStartRef = useRef<{ x: number; y: number; partId: string } | null>(null);

  const filteredParts = PARTS.filter(part => !availableParts || availableParts.includes(part.id));

  const getPartCount = (partId: string) => {
    const used = usedParts[partId] || 0;
    const limit = partLimits?.[partId];
    return { used, limit, remaining: limit ? limit - used : Infinity };
  };

  const handleDragStart = (e: React.DragEvent, part: PartDefinition) => {
    if (getPartCount(part.id).remaining <= 0) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('application/json', JSON.stringify(part));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleTouchStart = (e: React.TouchEvent, part: PartDefinition) => {
    if (getPartCount(part.id).remaining <= 0) return;
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, partId: part.id };
  };

  const handleTouchMove = (e: React.TouchEvent, part: PartDefinition) => {
    if (!touchStartRef.current || touchStartRef.current.partId !== part.id) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
      onTouchDragStart?.(part, touch.clientX, touch.clientY);
      touchStartRef.current = null;
    }
  };

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-line bg-white">
      {/* The top-left 80 x 80 px stays empty: skolappar.org puts its home button there. */}
      <div
        className="flex h-[72px] shrink-0 items-center gap-3 border-b border-line pr-3"
        style={{ paddingLeft: 'calc(88px + env(safe-area-inset-left))' }}
      >
        <span className="min-w-0 flex-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {mode === 'puzzle' && levelNumber ? `Bana ${levelNumber}` : 'Fritt bygge'}
        </span>
        <button
          type="button"
          onClick={onBack}
          aria-label="Till menyn"
          className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-btn text-ink hover:bg-paper-sunken touch-manipulation"
        >
          <Home className="h-6 w-6" />
        </button>
      </div>
      {mode === 'puzzle' && levelName && (
        <h1 className="mx-4 mt-3 text-[18px] font-semibold leading-tight text-ink">{levelName}</h1>
      )}

      {panel ? panel : (<>
      <div className="mt-3 px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">Dina delar</div>

      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="grid grid-cols-2 gap-3 p-3 pt-0">
          {filteredParts.map(part => {
            const { limit, remaining } = getPartCount(part.id);
            const isDisabled = remaining <= 0;
            const isArmed = armedPartId === part.id;

            return (
              <button
                key={part.id}
                type="button"
                draggable={!isDisabled}
                disabled={isDisabled}
                aria-pressed={isArmed}
                aria-label={`${part.name}${limit ? `, ${remaining} kvar` : ''}`}
                onDragStart={e => handleDragStart(e, part)}
                onTouchStart={e => handleTouchStart(e, part)}
                onTouchMove={e => handleTouchMove(e, part)}
                onTouchEnd={() => (touchStartRef.current = null)}
                onClick={() => !isDisabled && onArmPart(part)}
                className={cn(
                  'part-card touch-pan-y flex min-h-[96px] flex-col items-center justify-center gap-1.5 rounded-btn border p-2',
                  isDisabled
                    ? 'cursor-not-allowed border-line bg-paper-sunken opacity-50'
                    : isArmed
                      ? 'border-teknik bg-teknik-wash shadow-[inset_0_0_0_2px_#16a34a]'
                      : 'cursor-grab border-line bg-white shadow-skol1 hover:bg-paper-sunken'
                )}
              >
                <PartThumbnail part={part} size={36} />
                <span className="w-full truncate text-center text-[13px] font-medium leading-tight text-ink">
                  {part.name}
                </span>
                {limit && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
                      remaining > 0 ? 'bg-teknik-wash text-teknik-deep' : 'bg-[#fdeceb] text-[#b91c1c]'
                    )}
                  >
                    {remaining} kvar
                  </span>
                )}
              </button>
            );
          })}

          {filteredParts.length === 0 && (
            <p className="col-span-2 py-4 text-center text-sm text-ink-muted">Inga delar här</p>
          )}
        </div>
      </div>
      </>)}
    </aside>
  );
};
