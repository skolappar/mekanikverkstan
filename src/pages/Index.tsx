import React, { useState, useCallback, useEffect } from 'react';
import { useGameState, PlacedPart } from '@/hooks/useGameState';
import { useGameSounds } from '@/hooks/useGameSounds';
import { MainMenu } from '@/components/game/MainMenu';
import { GameCanvas } from '@/components/game/GameCanvas';
import { PartsLibrary } from '@/components/game/PartsLibrary';
import { GameToolbar } from '@/components/game/GameToolbar';
import { TutorialOverlay } from '@/components/game/TutorialOverlay';
import { HintsDialog } from '@/components/game/HintsDialog';
import { WinDialog } from '@/components/game/WinDialog';
import { PartDefinition, getPartById } from '@/lib/parts';
import { getLevelById } from '@/lib/levels';
import { toast } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

const Index = () => {
  const gameState = useGameState();
  const { playSound } = useGameSounds(gameState.soundEnabled);
  const [showHints, setShowHints] = useState(false);
  const [showWin, setShowWin] = useState(false);
  const [earnedStars, setEarnedStars] = useState(1);
  const [partsCollapsed, setPartsCollapsed] = useState(false);
  const [caughtParts, setCaughtParts] = useState<Set<string>>(new Set());

  // Get canvas dimensions - now centered
  const getCanvasDimensions = () => {
    const toolbarHeight = 56;
    const partsHeight = partsCollapsed ? 48 : 140;
    const padding = 32;
    
    const availableWidth = window.innerWidth - padding * 2;
    const availableHeight = window.innerHeight - toolbarHeight - partsHeight - padding;
    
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
  }, [partsCollapsed]);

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
    if (velocity > 2) {
      playSound('collision');
    } else if (velocity > 0.5) {
      playSound('bounce');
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

  // Game view with industrial styling
  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background flex flex-col">
        {/* Compact Toolbar */}
        <GameToolbar
          mode={gameState.mode === 'puzzle' ? 'puzzle' : 'sandbox'}
          levelNumber={gameState.currentLevel?.id}
          levelName={gameState.currentLevel?.name}
          stars={gameState.progress.starRatings[gameState.currentLevel?.id || 0] || 0}
          maxStars={3}
          status={gameState.status === 'editing' ? 'idle' : gameState.status === 'running' ? 'playing' : gameState.status}
          simulationSpeed={gameState.simulationSpeed}
          isEditing={gameState.status === 'editing'}
          canClear={gameState.placedParts.some(p => !p.isLocked)}
          isSoundEnabled={gameState.soundEnabled}
          isMusicEnabled={gameState.musicEnabled}
          onBack={gameState.goToMenu}
          onPlay={() => { setCaughtParts(new Set()); gameState.startSimulation(); }}
          onPause={gameState.pauseSimulation}
          onResume={gameState.resumeSimulation}
          onReset={() => { setCaughtParts(new Set()); gameState.stopSimulation(); }}
          onClear={gameState.clearParts}
          onSpeedChange={gameState.setSimulationSpeed}
          onToggleSound={() => gameState.setSoundEnabled(!gameState.soundEnabled)}
          onToggleMusic={() => gameState.setMusicEnabled(!gameState.musicEnabled)}
          onShowHints={gameState.currentLevel?.hints ? () => setShowHints(true) : undefined}
        />

        {/* Centered Game Canvas with metal frame */}
        <main className="flex-1 flex items-center justify-center p-4 pb-36">
          <div className="relative group">
            {/* Outer metal frame */}
            <div className="absolute -inset-3 metal-frame rounded-lg" />
            
            {/* Screws in corners with rotation on hover */}
            <div className="absolute -top-1.5 -left-1.5 w-3 h-3 rounded-full bg-gradient-to-br from-game-metal-light to-game-metal-dark shadow-inner z-10 transition-transform duration-500 group-hover:rotate-90" />
            <div className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-gradient-to-br from-game-metal-light to-game-metal-dark shadow-inner z-10 transition-transform duration-500 group-hover:rotate-90 delay-75" />
            <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 rounded-full bg-gradient-to-br from-game-metal-light to-game-metal-dark shadow-inner z-10 transition-transform duration-500 group-hover:rotate-90 delay-100" />
            <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 rounded-full bg-gradient-to-br from-game-metal-light to-game-metal-dark shadow-inner z-10 transition-transform duration-500 group-hover:rotate-90 delay-150" />
            
            {/* Inner game area with blueprint grid */}
            <div 
              className="canvas-container relative blueprint-grid rounded overflow-hidden"
              style={{ 
                width: canvasSize.width, 
                height: canvasSize.height,
                backgroundColor: 'hsl(var(--game-surface))',
              }}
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
        </main>

        {/* Bottom Parts Library */}
        <PartsLibrary
          availableParts={gameState.currentLevel?.availableParts}
          partLimits={gameState.currentLevel?.partLimits}
          usedParts={usedParts}
          onSelectPart={(part) => handleDropPart(part, canvasSize.width / 2, canvasSize.height / 2)}
          isCollapsed={partsCollapsed}
          onToggleCollapse={() => setPartsCollapsed(!partsCollapsed)}
        />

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
