import React, { useRef } from 'react';
import { PARTS, PartDefinition } from '@/lib/parts';
import { cn } from '@/lib/utils';
import { PartThumbnail } from './PartThumbnail';

interface MobilePartsTrayProps {
  availableParts?: string[];
  partLimits?: Record<string, number>;
  usedParts?: Record<string, number>;
  /** Tap a part to pick it up; the next tap on the field puts it there. */
  armedPartId?: string | null;
  onArmPart: (part: PartDefinition) => void;
  onTouchDragStart?: (part: PartDefinition, x: number, y: number) => void;
}

/** Height of the tray without the bottom safe area – Index reserves this much under the field. */
export const MOBILE_TRAY_HEIGHT = 112;

export const MobilePartsTray: React.FC<MobilePartsTrayProps> = ({
  availableParts,
  partLimits,
  usedParts = {},
  armedPartId,
  onArmPart,
  onTouchDragStart,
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

  // The tray scrolls sideways; pulling a part upwards starts a drag onto the field.
  const handleTouchMove = (e: React.TouchEvent, part: PartDefinition) => {
    if (!touchStartRef.current || touchStartRef.current.partId !== part.id) return;
    const touch = e.touches[0];
    const dy = touch.clientY - touchStartRef.current.y;
    if (dy < -10) {
      onTouchDragStart?.(part, touch.clientX, touch.clientY);
      touchStartRef.current = null;
    }
  };

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur-sm"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="overflow-x-auto overflow-y-hidden overscroll-contain" style={{ height: MOBILE_TRAY_HEIGHT }}>
        <div className="flex h-full w-max items-center gap-3 px-3">
          {filteredParts.map(part => {
            const { remaining, limit } = getPartCount(part.id);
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
                  'part-card touch-pan-x flex h-[92px] w-[84px] shrink-0 flex-col items-center justify-center gap-1 rounded-btn border p-1.5',
                  isDisabled
                    ? 'cursor-not-allowed border-line bg-paper-sunken opacity-50'
                    : isArmed
                      ? 'border-teknik bg-teknik-wash shadow-[inset_0_0_0_2px_#16a34a]'
                      : 'border-line bg-white shadow-skol1'
                )}
              >
                <PartThumbnail part={part} size={32} />
                <span className="w-full truncate text-center text-xs font-medium leading-tight text-ink">{part.name}</span>
                {limit && (
                  <span
                    className={cn(
                      'rounded-full px-1.5 text-xs font-semibold tabular-nums',
                      remaining > 0 ? 'bg-teknik-wash text-teknik-deep' : 'bg-[#fdeceb] text-[#b91c1c]'
                    )}
                  >
                    {remaining} kvar
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
