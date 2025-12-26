import { useState, useCallback, useRef, useEffect } from 'react';
import { PartDefinition } from '@/lib/parts';

interface TouchDragState {
  isDragging: boolean;
  part: PartDefinition | null;
  position: { x: number; y: number };
}

export function useTouchDrag() {
  const [dragState, setDragState] = useState<TouchDragState>({
    isDragging: false,
    part: null,
    position: { x: 0, y: 0 },
  });
  
  const dragRef = useRef<TouchDragState>(dragState);
  dragRef.current = dragState;

  const startDrag = useCallback((part: PartDefinition, startX: number, startY: number) => {
    setDragState({
      isDragging: true,
      part,
      position: { x: startX, y: startY },
    });
  }, []);

  const updatePosition = useCallback((x: number, y: number) => {
    if (dragRef.current.isDragging) {
      setDragState(prev => ({
        ...prev,
        position: { x, y },
      }));
    }
  }, []);

  const endDrag = useCallback(() => {
    const state = dragRef.current;
    setDragState({
      isDragging: false,
      part: null,
      position: { x: 0, y: 0 },
    });
    return state;
  }, []);

  const cancelDrag = useCallback(() => {
    setDragState({
      isDragging: false,
      part: null,
      position: { x: 0, y: 0 },
    });
  }, []);

  // Global touch move/end handlers
  useEffect(() => {
    if (!dragState.isDragging) return;

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        e.preventDefault();
        updatePosition(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleTouchEnd = () => {
      // Don't end here - let the drop target handle it
    };

    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleTouchEnd);
    document.addEventListener('touchcancel', cancelDrag);

    return () => {
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
      document.removeEventListener('touchcancel', cancelDrag);
    };
  }, [dragState.isDragging, updatePosition, cancelDrag]);

  return {
    dragState,
    startDrag,
    updatePosition,
    endDrag,
    cancelDrag,
  };
}
