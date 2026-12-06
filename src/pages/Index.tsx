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
import { MobilePartsTray, MOBILE_TRAY_HEIGHT } from '@/components/game/MobilePartsTray';
import { ResponsiveToolbar, TOOLBAR_HEIGHT } from '@/components/game/ResponsiveToolbar';
import { TutorialOverlay } from '@/components/game/TutorialOverlay';
import { HintsDialog } from '@/components/game/HintsDialog';
import { WinPanel } from '@/components/game/WinPanel';
import { skolapparEvent } from '@/lib/skolappar';
import { PartDefinition, getPartById } from '@/lib/parts';
import { PartThumbnail } from '@/components/game/PartThumbnail';
import { getLevelById } from '@/lib/levels';
import { toast } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { RotateCcw, RotateCw, Trash2, X, Hand, Lightbulb } from 'lucide-react';

// The field has one logical size (the levels are laid out in it) and is scaled to fit the screen.
const FIELD_W = 800;
const FIELD_H = 600;
const ACTION_ROW = 68; // room under the field for the rotate/remove row and the "tap the field" help
const ROTATE_STEP = 15;
const FAIL_AFTER_MS = 7000; // a machine that has run this long without reaching the goal gets a friendly tip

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

  const [armedPart, setArmedPart] = useState<PartDefinition | null>(null);
  const [showFailTip, setShowFailTip] = useState(false);
  const wonRef = useRef(false);
  const caughtRef = useRef<Set<string>>(new Set());
  const runMsRef = useRef(0);

  // Open a level (from the menu, "Nästa bana" or "Spela igen")
  const openLevel = useCallback((levelId: number) => {
    setShowWin(false);
    caughtRef.current = new Set(); setCaughtParts(new Set());
    setShowFailTip(false);
    wonRef.current = false;
    gameState.startPuzzleMode(levelId);
    skolapparEvent('level', levelId);
  }, [gameState]);

  const startMachine = () => {
    caughtRef.current = new Set(); setCaughtParts(new Set());
    setShowFailTip(false);
    wonRef.current = false;
    runMsRef.current = 0;
    gameState.startSimulation();
    skolapparEvent('round_start');
  };

  const toggleSound = () => {
    if (gameState.soundEnabled) skolapparEvent('sound_off');
    gameState.setSoundEnabled(!gameState.soundEnabled);
  };

  const openHints = () => {
    setShowHints(true);
    skolapparEvent('hint');
  };

  // A machine that runs for a while without reaching the goal: say so kindly, as help.
  useEffect(() => {
    if (gameState.status !== 'running' || gameState.mode !== 'puzzle') return;
    const tick = 250;
    const id = window.setInterval(() => {
      runMsRef.current += tick;
      if (runMsRef.current >= FAIL_AFTER_MS && !wonRef.current) setShowFailTip(true);
    }, tick);
    return () => window.clearInterval(id);
  }, [gameState.status, gameState.mode]);

  // How large the field can be drawn on this screen
  const getFieldScale = () => {
    const isCompact = window.innerWidth < 1024;
    const sidebarWidth = isCompact ? 0 : 240;
    const trayHeight = isCompact ? MOBILE_TRAY_HEIGHT + 8 : 0;
    const padding = isCompact ? 8 : 16;
    const availableWidth = window.innerWidth - sidebarWidth - padding * 2;
    const availableHeight = window.innerHeight - TOOLBAR_HEIGHT - trayHeight - ACTION_ROW - padding * 2;
    return Math.max(0.3, Math.min(availableWidth / FIELD_W, availableHeight / FIELD_H, 1.4));
  };

  const [fieldScale, setFieldScale] = useState(getFieldScale);

  useEffect(() => {
    const handleResize = () => setFieldScale(getFieldScale());
    window.addEventListener('resize', handleResize);
    handleResize();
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

      if (e.key === 'Escape') setArmedPart(null);
      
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

  // Tap alternative to drag-and-drop: tap a part, then tap the field where it should go.
  const handleArmPart = useCallback((part: PartDefinition) => {
    if (gameState.status !== 'editing') return;
    setArmedPart(prev => (prev?.id === part.id ? null : part));
    gameState.setSelectedPartId(null);
    vibrateOnSelect();
  }, [gameState, vibrateOnSelect]);

  const handlePlaceArmed = useCallback((x: number, y: number) => {
    if (!armedPart) return;
    handleDropPart(armedPart, x, y);
    setArmedPart(null);
  }, [armedPart, handleDropPart]);

  useEffect(() => {
    if (gameState.status !== 'editing' || gameState.mode === 'menu') setArmedPart(null);
  }, [gameState.status, gameState.mode]);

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
    const x = (state.position.x - rect.left) * (FIELD_W / rect.width);
    const y = (state.position.y - rect.top) * (FIELD_H / rect.height);
    
    if (x >= 0 && x <= FIELD_W && y >= 0 && y <= FIELD_H) {
      handleDropPart(state.part, x, y);
      setArmedPart(null);
    }
  }, [dragState.isDragging, dragState.part, endDrag, handleDropPart]);

  const handleBucketCatch = useCallback((partId: string) => {
    playSound('pop');
    if (wonRef.current || !gameState.currentLevel) return;
    caughtRef.current.add(partId);
    setCaughtParts(new Set(caughtRef.current));
    const catchObjectives = gameState.currentLevel.objectives.filter(o => o.type === 'catch');
    if (catchObjectives.length === 0) return;
    const requiredCatches = catchObjectives[0].count || 1;
    if (caughtRef.current.size < requiredCatches) return;

    // Goal met: stop at once, so the machine stays exactly where it reached the goal.
    wonRef.current = true;
    const stars = 1;
    playSound('victory');
    vibrateOnSuccess();
    setEarnedStars(stars);
    setShowFailTip(false);
    setShowWin(true);
    gameState.completeLevel(stars);
    skolapparEvent('round_done', Math.round((stars / 3) * 100));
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
    if (!gameState.currentLevel) return;
    const nextLevel = getLevelById(gameState.currentLevel.id + 1);
    if (nextLevel) {
      openLevel(nextLevel.id);
    } else {
      setShowWin(false);
      gameState.goToMenu();
    }
  };

  const handleReplay = () => {
    if (gameState.currentLevel) openLevel(gameState.currentLevel.id);
  };

  const handleBack = () => {
    setShowWin(false);
    setShowFailTip(false);
    gameState.goToMenu();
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
          onStartPuzzle={openLevel}
          onStartSandbox={gameState.startSandboxMode}
        />
        {gameState.showTutorial && (
          <TutorialOverlay onComplete={() => gameState.setShowTutorial(false)} />
        )}
      </>
    );
  }

  const selectedPart = isEditing
    ? gameState.placedParts.find(p => p.id === gameState.selectedPartId && !p.isLocked)
    : undefined;
  const fieldW = Math.round(FIELD_W * fieldScale);
  const fieldH = Math.round(FIELD_H * fieldScale);

  const rotateSelected = (delta: number) => {
    if (!selectedPart) return;
    gameState.updatePart(selectedPart.id, { angle: selectedPart.angle + delta });
  };

  const winPanel = (variant: 'side' | 'bar') =>
    showWin && gameState.currentLevel ? (
      <WinPanel
        variant={variant}
        level={gameState.currentLevel}
        stars={earnedStars}
        hasNext={!!getLevelById(gameState.currentLevel.id + 1)}
        onNextLevel={handleNextLevel}
        onReplay={handleReplay}
        onBack={handleBack}
      />
    ) : null;

  // Game view with responsive layout
  return (
    <TooltipProvider>
      <div className="flex h-[100dvh] overflow-hidden bg-paper text-ink">
        {/* Parts box beside the field (iPad landscape and wider) */}
        {!showCompactLayout && (
          <PartsSidebar
            availableParts={gameState.currentLevel?.availableParts}
            partLimits={gameState.currentLevel?.partLimits}
            usedParts={usedParts}
            armedPartId={armedPart?.id ?? null}
            onArmPart={handleArmPart}
            levelName={gameState.currentLevel?.name}
            levelNumber={gameState.currentLevel?.id}
            mode={gameState.mode === 'puzzle' ? 'puzzle' : 'sandbox'}
            onBack={handleBack}
            onTouchDragStart={handleTouchDragStart}
            panel={winPanel('side')}
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <ResponsiveToolbar
            levelName={gameState.currentLevel?.name}
            levelNumber={gameState.currentLevel?.id}
            mode={gameState.mode === 'puzzle' ? 'puzzle' : 'sandbox'}
            onBack={handleBack}
            status={status}
            simulationSpeed={gameState.simulationSpeed}
            canClear={canClear}
            canUndo={gameState.canUndo}
            canRedo={gameState.canRedo}
            onUndo={gameState.undo}
            onRedo={gameState.redo}
            soundEnabled={gameState.soundEnabled}
            musicEnabled={gameState.musicEnabled}
            onPlay={startMachine}
            onPause={gameState.pauseSimulation}
            onResume={gameState.resumeSimulation}
            onReset={() => { caughtRef.current = new Set(); setCaughtParts(new Set()); setShowWin(false); wonRef.current = false; gameState.stopSimulation(); }}
            onClear={gameState.clearParts}
            onSpeedChange={gameState.setSimulationSpeed}
            onToggleSound={toggleSound}
            onToggleMusic={() => gameState.setMusicEnabled(!gameState.musicEnabled)}
            onShowHints={gameState.mode === 'puzzle' && gameState.currentLevel?.hints ? openHints : undefined}
            isCompact={showCompactLayout}
          />

          {/* Field */}
          <div
            className={cn(
              "flex flex-1 flex-col items-center justify-center overflow-hidden",
              showCompactLayout ? "px-2 pt-2" : "p-4"
            )}
            style={showCompactLayout ? { paddingBottom: `calc(${MOBILE_TRAY_HEIGHT + 8}px + env(safe-area-inset-bottom))` } : undefined}
          >
            <div
              className="relative shrink-0 overflow-hidden rounded-card border border-line bg-white shadow-skol2"
              style={{ width: fieldW + 2, height: fieldH + 2 }}
            >
              <div
                ref={canvasContainerRef}
                className="absolute left-0 top-0 origin-top-left"
                style={{ width: FIELD_W, height: FIELD_H, transform: `scale(${fieldScale})` }}
                onTouchEnd={handleCanvasTouchEnd}
              >
                <GameCanvas
                  width={FIELD_W}
                  height={FIELD_H}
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
                  armedPart={armedPart}
                  onPlaceArmed={handlePlaceArmed}
                />
              </div>
            </div>

            {/* Under the field: what to do next, or buttons for the chosen part */}
            <div className="flex w-full items-center justify-center px-1" style={{ minHeight: ACTION_ROW }}>
              {showFailTip && !showWin && !armedPart && !selectedPart ? (
                <div className="flex max-w-full items-center gap-3 rounded-btn border border-[#f3d9b8] bg-[#fdf1e3] py-1 pl-4 pr-1 text-[#8a4a0b]" role="status">
                  <Lightbulb className="h-5 w-5 shrink-0" />
                  <span className="min-w-0 text-[15px] font-semibold leading-tight">
                    Nästan! Flytta eller vrid en del lite och prova igen.
                  </span>
                  {gameState.status === 'running' || gameState.status === 'paused' ? (
                    <button
                      type="button"
                      onClick={() => { caughtRef.current = new Set(); setCaughtParts(new Set()); gameState.stopSimulation(); }}
                      className="flex min-h-[52px] shrink-0 items-center gap-2 rounded-btn bg-white px-4 font-semibold text-ink touch-manipulation"
                    >
                      <RotateCcw className="h-5 w-5" /> Börja om
                    </button>
                  ) : (
                    <span className="w-3" />
                  )}
                </div>
              ) : armedPart ? (
                <div className="flex max-w-full items-center gap-3 rounded-pill border border-teknik/40 bg-teknik-wash py-1 pl-4 pr-1 text-teknik-deep" role="status">
                  <Hand className="h-5 w-5 shrink-0" />
                  <span className="min-w-0 text-[15px] font-semibold leading-tight">
                    Tryck på spelplanen där {armedPart.name.toLowerCase()} ska stå.
                  </span>
                  <button
                    type="button"
                    onClick={() => setArmedPart(null)}
                    aria-label="Lägg tillbaka delen"
                    className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-white text-ink touch-manipulation"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              ) : selectedPart ? (
                <div className="flex items-center gap-3" role="group" aria-label={`Vald del: ${selectedPart.partDef.name}`}>
                  <button
                    type="button"
                    onClick={() => rotateSelected(-ROTATE_STEP)}
                    aria-label="Vrid åt vänster"
                    className="flex min-h-[52px] min-w-[52px] items-center justify-center gap-2 rounded-btn border border-line bg-white px-3 font-semibold text-ink shadow-skol1 touch-manipulation sm:px-4"
                  >
                    <RotateCcw className="h-5 w-5" /><span className="hidden sm:inline">Vrid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => rotateSelected(ROTATE_STEP)}
                    aria-label="Vrid åt höger"
                    className="flex min-h-[52px] min-w-[52px] items-center justify-center gap-2 rounded-btn border border-line bg-white px-3 font-semibold text-ink shadow-skol1 touch-manipulation sm:px-4"
                  >
                    <RotateCw className="h-5 w-5" /><span className="hidden sm:inline">Vrid</span>
                  </button>
                  <span className="min-w-[44px] text-center text-sm font-semibold text-ink-muted tabular-nums">
                    {Math.round(((selectedPart.angle % 360) + 360) % 360)}°
                  </span>
                  <button
                    type="button"
                    onClick={() => gameState.removePart(selectedPart.id)}
                    aria-label="Ta bort delen"
                    className="flex min-h-[52px] min-w-[52px] items-center justify-center gap-2 rounded-btn border border-line bg-white px-3 font-semibold text-[#b91c1c] shadow-skol1 touch-manipulation sm:px-4"
                  >
                    <Trash2 className="h-5 w-5" /><span className="hidden sm:inline">Ta bort</span>
                  </button>
                </div>
              ) : isEditing ? (
                <p className="px-2 text-center text-[15px] text-ink-muted">
                  {gameState.mode === 'puzzle' && gameState.currentLevel
                    ? gameState.currentLevel.objectives[0]?.description + '. Tryck på en del och sedan på planen.'
                    : 'Tryck på en del och sedan på planen.'}
                </p>
              ) : null}
            </div>
          </div>

          {/* Parts box under the field (phones and iPad portrait) */}
          {showCompactLayout && showWin && winPanel('bar')}
          {showCompactLayout && !showWin && (
            <MobilePartsTray
              availableParts={gameState.currentLevel?.availableParts}
              partLimits={gameState.currentLevel?.partLimits}
              usedParts={usedParts}
              armedPartId={armedPart?.id ?? null}
              onArmPart={handleArmPart}
              onTouchDragStart={handleTouchDragStart}
            />
          )}

          {/* Touch drag ghost */}
          {dragState.isDragging && dragState.part && (
            <div
              className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2"
              style={{ left: dragState.position.x, top: dragState.position.y }}
            >
              <div className="rounded-btn border-2 border-teknik bg-white/90 p-2 shadow-skol2">
                <PartThumbnail part={dragState.part} size={44} />
              </div>
            </div>
          )}
        </div>

        {gameState.currentLevel && (
          <HintsDialog
            level={gameState.currentLevel}
            open={showHints}
            onOpenChange={setShowHints}
          />
        )}

      </div>
    </TooltipProvider>
  );
};

export default Index;
