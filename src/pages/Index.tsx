import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useGameState, PlacedPart } from '@/hooks/useGameState';
import { useGameSounds } from '@/hooks/useGameSounds';
import { useBackgroundMusic } from '@/hooks/useBackgroundMusic';
import { useTouchDrag } from '@/hooks/useTouchDrag';
import { useResponsive } from '@/hooks/useResponsive';
import { useHapticFeedback } from '@/hooks/useHapticFeedback';
import { MainMenu } from '@/components/game/MainMenu';
import { GameCanvas } from '@/components/game/GameCanvas';
import { PartsSidebar } from '@/components/game/PartsSidebar';
import { MobilePartsTray } from '@/components/game/MobilePartsTray';
import { ResponsiveToolbar } from '@/components/game/ResponsiveToolbar';
import { TutorialOverlay } from '@/components/game/TutorialOverlay';
import { HintsDialog } from '@/components/game/HintsDialog';
import { WinDialog } from '@/components/game/WinDialog';
import { PartDefinition, getPartById } from '@/lib/parts';
import { PartThumbnail } from '@/components/game/PartThumbnail';
import { getLevelById } from '@/lib/levels';
import { toast } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

const Index = () => {
  const gameState = useGameState();
  const { playSound } = useGameSounds(gameState.soundEnabled);
  const isGameRunning = gameState.status === 'running';
  useBackgroundMusic(gameState.musicEnabled, isGameRunning);
  const { dragState, startDrag, endDrag, cancelDrag } = useTouchDrag();
  const { isTablet, isMobile, isDesktop, isTouchDevice } = useResponsive();
  const { vibrateOnDrop, vibrateOnSelect, vibrateOnSuccess } = useHapticFeedback();
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [showHints, setShowHints] = useState(false);
  const [showWin, setShowWin] = useState(false);
  const [earnedStars, setEarnedStars] = useState(1);
  const [caughtParts, setCaughtParts] = useState<Set<string>>(new Set());

  // Responsive canvas dimensions
  const getCanvasDimensions = () => {
    const isCompact = isTablet || isMobile;
    const sidebarWidth = isCompact ? 0 : 224;
    const bottomTrayHeight = isCompact ? 96 : 0;
    const toolbarHeight = isCompact ? 56 : 48;
    const padding = isCompact ? 8 : 32;
    
    const availableWidth = window.innerWidth - sidebarWidth - padding * 2;
    const availableHeight = window.innerHeight - toolbarHeight - bottomTrayHeight - padding * 2;
    
    const aspectRatio = 4 / 3;
    let width = Math.min(availableWidth, isCompact ? 900 : 1100);
    let height = width / aspectRatio;
    
    if (height > availableHeight) {
      height = availableHeight;
      width = height * aspectRatio;
    }
    
    const minWidth = isMobile ? 300 : isTablet ? 500 : 600;
    const minHeight = isMobile ? 200 : isTablet ? 350 : 400;
    
    return { 
      width: Math.max(minWidth, Math.floor(width)), 
      height: Math.max(minHeight, Math.floor(height)) 
    };
  };

  const [canvasSize, setCanvasSize] = useState(getCanvasDimensions());

  useEffect(() => {
    const handleResize = () => setCanvasSize(getCanvasDimensions());
    window.addEventListener('resize', handleResize);
    handleResize(); // Recalculate on responsive changes
    return () => window.removeEventListener('resize', handleResize);
  }, [isTablet, isMobile]);

  // Check URL for shared contraption
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('c');
    if (shared) {
      const success = gameState.loadFromShare(shared);
      if (success) {
        toast.success('Den delade maskinen är öppnad!');
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
  }, []);

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle when in editing mode
      if (gameState.status !== 'editing') return;
      
      // Undo: Ctrl+Z or Cmd+Z
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (gameState.canUndo) {
          gameState.undo();
        }
      }
      
      // Redo: Ctrl+Y or Cmd+Shift+Z or Ctrl+Shift+Z
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        if (gameState.canRedo) {
          gameState.redo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.status, gameState.canUndo, gameState.canRedo, gameState.undo, gameState.redo]);

  // Count used parts
  const usedParts = gameState.placedParts.reduce((acc, part) => {
    if (!part.isLocked) {
      acc[part.partDef.id] = (acc[part.partDef.id] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const handleDropPart = useCallback((partDef: PartDefinition, x: number, y: number) => {
    gameState.addPart(partDef, x, y);
    playSound('drop');
    vibrateOnDrop();
  }, [gameState, playSound, vibrateOnDrop]);

  // Handle touch drag from sidebar/tray
  const handleTouchDragStart = useCallback((part: PartDefinition, x: number, y: number) => {
    startDrag(part, x, y);
  }, [startDrag]);

  // Handle touch end on canvas for drop
  const handleCanvasTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!dragState.isDragging || !dragState.part) return;
    
    const state = endDrag();
    if (!state.part || !canvasContainerRef.current) return;
    
    const rect = canvasContainerRef.current.getBoundingClientRect();
    const x = state.position.x - rect.left;
    const y = state.position.y - rect.top;
    
    if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
      handleDropPart(state.part, x, y);
    }
  }, [dragState.isDragging, dragState.part, endDrag, handleDropPart]);

  const handleBucketCatch = useCallback((partId: string) => {
    setCaughtParts(prev => {
      const newCaughtParts = new Set(prev).add(partId);
      
      if (gameState.currentLevel) {
        const catchObjectives = gameState.currentLevel.objectives.filter(o => o.type === 'catch');
        if (catchObjectives.length > 0) {
          const requiredCatches = catchObjectives[0].count || 1;
          if (newCaughtParts.size >= requiredCatches) {
            setTimeout(() => {
              playSound('victory');
              vibrateOnSuccess();
              setEarnedStars(1);
              setShowWin(true);
              gameState.completeLevel(1);
            }, 500);
          }
        }
      }
      
      return newCaughtParts;
    });
    playSound('pop');
  }, [gameState, playSound, vibrateOnSuccess]);

  const handleCollision = useCallback((velocity: number) => {
    if (velocity > 6) {
      playSound('collisionHard');
    } else if (velocity > 3) {
      playSound('collision');
    } else if (velocity > 1.5) {
      playSound('bounce');
    } else if (velocity > 0.5) {
      playSound('collisionSoft');
    }
  }, [playSound]);

  const handleNextLevel = () => {
    setShowWin(false);
    setCaughtParts(new Set());
    if (gameState.currentLevel) {
      const nextLevel = getLevelById(gameState.currentLevel.id + 1);
      if (nextLevel) {
        gameState.startPuzzleMode(nextLevel.id);
      } else {
        gameState.goToMenu();
      }
    }
  };

  const handleReplay = () => {
    setShowWin(false);
    setCaughtParts(new Set());
    if (gameState.currentLevel) {
      gameState.startPuzzleMode(gameState.currentLevel.id);
    }
  };

  const status = gameState.status === 'editing' ? 'idle' : gameState.status === 'running' ? 'playing' : gameState.status;
  const isEditing = gameState.status === 'editing';
  const canClear = gameState.placedParts.some(p => !p.isLocked);
  const showCompactLayout = isTablet || isMobile;

  // Show menu
  if (gameState.mode === 'menu') {
    return (
      <>
        <MainMenu
          progress={gameState.progress}
          onStartPuzzle={gameState.startPuzzleMode}
          onStartSandbox={gameState.startSandboxMode}
        />
        {gameState.showTutorial && (
          <TutorialOverlay onComplete={() => gameState.setShowTutorial(false)} />
        )}
      </>
    );
  }

  // Game view with responsive layout
  return (
    <TooltipProvider>
      <div className="h-screen bg-background flex overflow-hidden">
        {/* Desktop Sidebar */}
        {!showCompactLayout && (
          <PartsSidebar
            availableParts={gameState.currentLevel?.availableParts}
            partLimits={gameState.currentLevel?.partLimits}
            usedParts={usedParts}
            onSelectPart={(part) => handleDropPart(part, canvasSize.width / 2, canvasSize.height / 2)}
            levelName={gameState.currentLevel?.name}
            levelNumber={gameState.currentLevel?.id}
            mode={gameState.mode === 'puzzle' ? 'puzzle' : 'sandbox'}
            onBack={gameState.goToMenu}
            onTouchDragStart={handleTouchDragStart}
          />
        )}

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Responsive Toolbar */}
          <ResponsiveToolbar
            levelName={gameState.currentLevel?.name}
            levelNumber={gameState.currentLevel?.id}
            mode={gameState.mode === 'puzzle' ? 'puzzle' : 'sandbox'}
            onBack={gameState.goToMenu}
            status={status}
            simulationSpeed={gameState.simulationSpeed}
            canClear={canClear}
            canUndo={gameState.canUndo}
            canRedo={gameState.canRedo}
            onUndo={gameState.undo}
            onRedo={gameState.redo}
            soundEnabled={gameState.soundEnabled}
            musicEnabled={gameState.musicEnabled}
            onPlay={() => { setCaughtParts(new Set()); gameState.startSimulation(); }}
            onPause={gameState.pauseSimulation}
            onResume={gameState.resumeSimulation}
            onReset={() => { setCaughtParts(new Set()); gameState.stopSimulation(); }}
            onClear={gameState.clearParts}
            onSpeedChange={gameState.setSimulationSpeed}
            onToggleSound={() => gameState.setSoundEnabled(!gameState.soundEnabled)}
            onToggleMusic={() => gameState.setMusicEnabled(!gameState.musicEnabled)}
            onShowHints={gameState.mode === 'puzzle' && gameState.currentLevel?.hints ? () => setShowHints(true) : undefined}
            isCompact={showCompactLayout}
          />

          {/* Game Canvas */}
          <div className={cn(
            "flex-1 overflow-hidden flex items-center justify-center",
            showCompactLayout ? "p-2 pb-28" : "p-4"
          )}>
            <div className="relative group inline-block">
              {/* Outer metal frame */}
              <div className={cn(
                "absolute metal-frame rounded-lg",
                showCompactLayout ? "-inset-2" : "-inset-3"
              )} />
              
              {/* Screws in corners */}
              <div className={cn(
                "absolute rounded-full bg-gradient-to-br from-game-metal-light to-game-metal-dark shadow-inner z-10 transition-transform duration-500 group-hover:rotate-90",
                showCompactLayout 
                  ? "-top-1 -left-1 w-2 h-2" 
                  : "-top-1.5 -left-1.5 w-3 h-3"
              )} />
              <div className={cn(
                "absolute rounded-full bg-gradient-to-br from-game-metal-light to-game-metal-dark shadow-inner z-10 transition-transform duration-500 group-hover:rotate-90 delay-75",
                showCompactLayout 
                  ? "-top-1 -right-1 w-2 h-2" 
                  : "-top-1.5 -right-1.5 w-3 h-3"
              )} />
              <div className={cn(
                "absolute rounded-full bg-gradient-to-br from-game-metal-light to-game-metal-dark shadow-inner z-10 transition-transform duration-500 group-hover:rotate-90 delay-100",
                showCompactLayout 
                  ? "-bottom-1 -left-1 w-2 h-2" 
                  : "-bottom-1.5 -left-1.5 w-3 h-3"
              )} />
              <div className={cn(
                "absolute rounded-full bg-gradient-to-br from-game-metal-light to-game-metal-dark shadow-inner z-10 transition-transform duration-500 group-hover:rotate-90 delay-150",
                showCompactLayout 
                  ? "-bottom-1 -right-1 w-2 h-2" 
                  : "-bottom-1.5 -right-1.5 w-3 h-3"
              )} />
              
              {/* Inner game area */}
              <div 
                ref={canvasContainerRef}
                className="canvas-container relative blueprint-grid rounded overflow-hidden"
                style={{ 
                  width: canvasSize.width, 
                  height: canvasSize.height,
                  backgroundColor: 'hsl(var(--game-surface))',
                }}
                onTouchEnd={handleCanvasTouchEnd}
              >
                <GameCanvas
                  width={canvasSize.width}
                  height={canvasSize.height}
                  placedParts={gameState.placedParts}
                  selectedPartId={gameState.selectedPartId}
                  status={gameState.status}
                  simulationSpeed={gameState.simulationSpeed}
                  onSelectPart={gameState.setSelectedPartId}
                  onUpdatePart={gameState.updatePart}
                  onRemovePart={gameState.removePart}
                  onDropPart={handleDropPart}
                  onBucketCatch={handleBucketCatch}
                  onCollision={handleCollision}
                />
              </div>
            </div>
          </div>

          {/* Mobile/Tablet Parts Tray */}
          {showCompactLayout && (
            <MobilePartsTray
              availableParts={gameState.currentLevel?.availableParts}
              partLimits={gameState.currentLevel?.partLimits}
              usedParts={usedParts}
              onSelectPart={(part) => handleDropPart(part, canvasSize.width / 2, canvasSize.height / 2)}
              onTouchDragStart={handleTouchDragStart}
            />
          )}

          {/* Touch drag ghost indicator */}
          {dragState.isDragging && dragState.part && (
            <div 
              className="fixed pointer-events-none z-50 opacity-75 transform -translate-x-1/2 -translate-y-1/2"
              style={{
                left: dragState.position.x,
                top: dragState.position.y,
              }}
            >
              <div className={cn(
                "p-2 bg-primary/20 rounded-lg border-2 border-primary",
                showCompactLayout && "p-1.5"
              )}>
                <PartThumbnail part={dragState.part} size={showCompactLayout ? 40 : 48} />
              </div>
            </div>
          )}
        </div>

        {/* Hints Dialog */}
        {gameState.currentLevel && (
          <HintsDialog
            level={gameState.currentLevel}
            open={showHints}
            onOpenChange={setShowHints}
          />
        )}

        {/* Win Dialog */}
        {gameState.currentLevel && (
          <WinDialog
            level={gameState.currentLevel}
            stars={earnedStars}
            open={showWin}
            onReplay={handleReplay}
            onNextLevel={handleNextLevel}
            onGoToMenu={() => { setShowWin(false); gameState.goToMenu(); }}
          />
        )}
      </div>
    </TooltipProvider>
  );
};

export default Index;
