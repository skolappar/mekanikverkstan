import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useGameState, PlacedPart } from '@/hooks/useGameState';
import { useGameSounds } from '@/hooks/useGameSounds';
import { useBackgroundMusic } from '@/hooks/useBackgroundMusic';
import { useTouchDrag } from '@/hooks/useTouchDrag';
import { MainMenu } from '@/components/game/MainMenu';
import { GameCanvas } from '@/components/game/GameCanvas';
import { PartsSidebar } from '@/components/game/PartsSidebar';
import { TutorialOverlay } from '@/components/game/TutorialOverlay';
import { HintsDialog } from '@/components/game/HintsDialog';
import { WinDialog } from '@/components/game/WinDialog';
import { PartDefinition, getPartById } from '@/lib/parts';
import { PartThumbnail } from '@/components/game/PartThumbnail';
import { getLevelById } from '@/lib/levels';
import { toast } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, RotateCcw, Trash2, Lightbulb, Volume2, VolumeX, Music, Music2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const Index = () => {
  const gameState = useGameState();
  const { playSound } = useGameSounds(gameState.soundEnabled);
  const isGameRunning = gameState.status === 'running';
  useBackgroundMusic(gameState.musicEnabled, isGameRunning);
  const { dragState, startDrag, endDrag, cancelDrag } = useTouchDrag();
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [showHints, setShowHints] = useState(false);
  const [showWin, setShowWin] = useState(false);
  const [earnedStars, setEarnedStars] = useState(1);
  const [caughtParts, setCaughtParts] = useState<Set<string>>(new Set());

  // Get canvas dimensions - fills available space
  const getCanvasDimensions = () => {
    const sidebarWidth = 224; // w-56 = 14rem = 224px
    const padding = 32;
    const toolbarHeight = 48;
    
    const availableWidth = window.innerWidth - sidebarWidth - padding * 2;
    const availableHeight = window.innerHeight - toolbarHeight - padding * 2;
    
    const aspectRatio = 4 / 3;
    let width = Math.min(availableWidth, 1100);
    let height = width / aspectRatio;
    
    if (height > availableHeight) {
      height = availableHeight;
      width = height * aspectRatio;
    }
    
    return { width: Math.max(600, Math.floor(width)), height: Math.max(400, Math.floor(height)) };
  };

  const [canvasSize, setCanvasSize] = useState(getCanvasDimensions());

  useEffect(() => {
    const handleResize = () => setCanvasSize(getCanvasDimensions());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Check URL for shared contraption
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('c');
    if (shared) {
      const success = gameState.loadFromShare(shared);
      if (success) {
        toast.success('Loaded shared contraption!');
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
  }, []);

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
  }, [gameState, playSound]);

  // Handle touch drag from sidebar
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
    
    // Check if drop position is within canvas bounds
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
  }, [gameState, playSound]);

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

  // Game view with sidebar layout
  return (
    <TooltipProvider>
      <div className="h-screen bg-background flex">
        {/* Left Sidebar with Parts */}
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

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Compact Toolbar */}
          <div className="h-12 bg-card/95 backdrop-blur-sm border-b border-border flex items-center px-4 gap-3">
            {/* Game Controls */}
            {status === 'idle' && (
              <Button
                onClick={() => { setCaughtParts(new Set()); gameState.startSimulation(); }}
                size="sm"
                className="bg-game-success hover:bg-game-success/90 text-primary-foreground gap-1.5"
              >
                <Play className="h-4 w-4" />
                Start
              </Button>
            )}
            
            {status === 'playing' && (
              <Button
                onClick={gameState.pauseSimulation}
                size="sm"
                variant="secondary"
                className="gap-1.5"
              >
                <Pause className="h-4 w-4" />
                Pause
              </Button>
            )}
            
            {status === 'paused' && (
              <Button
                onClick={gameState.resumeSimulation}
                size="sm"
                className="bg-game-success hover:bg-game-success/90 text-primary-foreground gap-1.5"
              >
                <Play className="h-4 w-4" />
                Resume
              </Button>
            )}

            {(status === 'playing' || status === 'paused' || status === 'won' || status === 'lost') && (
              <Button
                onClick={() => { setCaughtParts(new Set()); gameState.stopSimulation(); }}
                size="sm"
                variant="outline"
                className="gap-1.5 border-border"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            )}

            {isEditing && canClear && (
              <Button
                onClick={gameState.clearParts}
                size="sm"
                variant="outline"
                className="gap-1.5 border-destructive/50 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
                Clear
              </Button>
            )}

            {/* Speed Slider */}
            <div className="flex items-center gap-2 ml-2">
              <span className="text-xs text-muted-foreground">Speed</span>
              <Slider
                value={[gameState.simulationSpeed]}
                onValueChange={([value]) => gameState.setSimulationSpeed(value)}
                min={0.25}
                max={3}
                step={0.25}
                className="w-20"
              />
              <span className="text-xs text-muted-foreground w-6">
                {gameState.simulationSpeed}x
              </span>
            </div>

            <div className="flex-1" />

            {/* Hints button */}
            {gameState.mode === 'puzzle' && gameState.currentLevel?.hints && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowHints(true)}
                className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
              >
                <Lightbulb className="h-4 w-4" />
              </Button>
            )}

            {/* Sound controls */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => gameState.setSoundEnabled(!gameState.soundEnabled)}
              className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary"
            >
              {gameState.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => gameState.setMusicEnabled(!gameState.musicEnabled)}
              className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary"
            >
              {gameState.musicEnabled ? <Music className="h-4 w-4" /> : <Music2 className="h-4 w-4" />}
            </Button>
          </div>

          {/* Game Canvas */}
          <div className="flex-1 p-4 overflow-hidden">
            <div className="relative group inline-block">
              {/* Outer metal frame */}
              <div className="absolute -inset-3 metal-frame rounded-lg" />
              
              {/* Screws in corners with rotation on hover */}
              <div className="absolute -top-1.5 -left-1.5 w-3 h-3 rounded-full bg-gradient-to-br from-game-metal-light to-game-metal-dark shadow-inner z-10 transition-transform duration-500 group-hover:rotate-90" />
              <div className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-gradient-to-br from-game-metal-light to-game-metal-dark shadow-inner z-10 transition-transform duration-500 group-hover:rotate-90 delay-75" />
              <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 rounded-full bg-gradient-to-br from-game-metal-light to-game-metal-dark shadow-inner z-10 transition-transform duration-500 group-hover:rotate-90 delay-100" />
              <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 rounded-full bg-gradient-to-br from-game-metal-light to-game-metal-dark shadow-inner z-10 transition-transform duration-500 group-hover:rotate-90 delay-150" />
              
              {/* Inner game area with blueprint grid */}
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

          {/* Touch drag ghost indicator */}
          {dragState.isDragging && dragState.part && (
            <div 
              className="fixed pointer-events-none z-50 opacity-75 transform -translate-x-1/2 -translate-y-1/2"
              style={{
                left: dragState.position.x,
                top: dragState.position.y,
              }}
            >
              <div className="p-2 bg-primary/20 rounded-lg border-2 border-primary">
                <PartThumbnail part={dragState.part} size={48} />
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
