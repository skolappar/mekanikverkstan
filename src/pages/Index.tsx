import React, { useState, useCallback, useEffect } from 'react';
import { useGameState, PlacedPart } from '@/hooks/useGameState';
import { useGameSounds } from '@/hooks/useGameSounds';
import { MainMenu } from '@/components/game/MainMenu';
import { GameCanvas } from '@/components/game/GameCanvas';
import { PartsLibrary } from '@/components/game/PartsLibrary';
import { GameControls } from '@/components/game/GameControls';
import { GameHeader } from '@/components/game/GameHeader';
import { TutorialOverlay } from '@/components/game/TutorialOverlay';
import { HintsDialog } from '@/components/game/HintsDialog';
import { WinDialog } from '@/components/game/WinDialog';
import { PartDefinition, getPartById } from '@/lib/parts';
import { getLevelById } from '@/lib/levels';
import { toast } from 'sonner';

const Index = () => {
  const gameState = useGameState();
  const { playSound } = useGameSounds(gameState.soundEnabled);
  const [showHints, setShowHints] = useState(false);
  const [showWin, setShowWin] = useState(false);
  const [earnedStars, setEarnedStars] = useState(1);
  const [partsCollapsed, setPartsCollapsed] = useState(false);
  const [caughtParts, setCaughtParts] = useState<Set<string>>(new Set());

  // Get canvas dimensions based on screen size
  const getCanvasDimensions = () => {
    const maxWidth = Math.min(window.innerWidth - (partsCollapsed ? 80 : 320), 900);
    const maxHeight = Math.min(window.innerHeight - 200, 600);
    return { width: Math.max(600, maxWidth), height: Math.max(400, maxHeight) };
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
      
      // Check win condition with updated count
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

  // Game view
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <GameHeader
          mode={gameState.mode}
          currentLevel={gameState.currentLevel}
          savedContraptions={gameState.savedContraptions}
          onGoToMenu={gameState.goToMenu}
          onSaveContraption={gameState.saveContraption}
          onLoadContraption={gameState.loadContraption}
          onDeleteContraption={gameState.deleteContraption}
          onShare={gameState.shareContraption}
          onShowHints={() => setShowHints(true)}
        />

        {/* Main Game Area */}
        <div className="flex gap-4">
          {/* Parts Library */}
          <PartsLibrary
            availableParts={gameState.currentLevel?.availableParts}
            partLimits={gameState.currentLevel?.partLimits}
            usedParts={usedParts}
            onSelectPart={(part) => handleDropPart(part, canvasSize.width / 2, canvasSize.height / 2)}
            isCollapsed={partsCollapsed}
            onToggleCollapse={() => setPartsCollapsed(!partsCollapsed)}
          />

          {/* Canvas and Controls */}
          <div className="flex-1 space-y-4">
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

            <GameControls
              status={gameState.status}
              simulationSpeed={gameState.simulationSpeed}
              soundEnabled={gameState.soundEnabled}
              musicEnabled={gameState.musicEnabled}
              canClear={gameState.placedParts.some(p => !p.isLocked)}
              onPlay={() => { setCaughtParts(new Set()); gameState.startSimulation(); }}
              onPause={gameState.pauseSimulation}
              onResume={gameState.resumeSimulation}
              onReset={() => { setCaughtParts(new Set()); gameState.stopSimulation(); }}
              onClear={gameState.clearParts}
              onSpeedChange={gameState.setSimulationSpeed}
              onToggleSound={() => gameState.setSoundEnabled(!gameState.soundEnabled)}
              onToggleMusic={() => gameState.setMusicEnabled(!gameState.musicEnabled)}
            />
          </div>
        </div>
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
  );
};

export default Index;
