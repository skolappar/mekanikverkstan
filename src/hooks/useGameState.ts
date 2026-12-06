import { useState, useCallback, useEffect, useRef } from 'react';
import { PartDefinition, getPartById } from '@/lib/parts';
import { Level, getLevelById } from '@/lib/levels';

export interface PlacedPart {
  id: string;
  partDef: PartDefinition;
  x: number;
  y: number;
  angle: number;
  isLocked: boolean;
}

export interface GameProgress {
  completedLevels: number[];
  starRatings: Record<number, number>;
  unlockedParts: string[];
}

export interface Contraption {
  id: string;
  name: string;
  parts: PlacedPart[];
  createdAt: number;
}

export type GameMode = 'menu' | 'puzzle' | 'sandbox';
export type GameStatus = 'editing' | 'running' | 'paused' | 'won' | 'lost';

const STORAGE_KEY = 'stem-contraption-lab';
const MAX_UNDO_HISTORY = 50;

const defaultProgress: GameProgress = {
  completedLevels: [],
  starRatings: {},
  unlockedParts: [
    'bowling-ball', 'basketball', 'tennis-ball', 'baseball',
    'wooden-ramp', 'metal-platform', 'trampoline',
    'domino', 'bucket'
  ]
};

interface HistoryEntry {
  parts: PlacedPart[];
  timestamp: number;
}

export function useGameState() {
  const [mode, setMode] = useState<GameMode>('menu');
  const [status, setStatus] = useState<GameStatus>('editing');
  const [currentLevel, setCurrentLevel] = useState<Level | null>(null);
  const [placedParts, setPlacedParts] = useState<PlacedPart[]>([]);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [progress, setProgress] = useState<GameProgress>(defaultProgress);
  const [savedContraptions, setSavedContraptions] = useState<Contraption[]>([]);
  const [simulationSpeed, setSimulationSpeed] = useState(1);
  const [showTutorial, setShowTutorial] = useState(true);
  // Sound is opt-in (Skolappar): off until the child turns it on.
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);

  // Undo/Redo state
  const [undoStack, setUndoStack] = useState<HistoryEntry[]>([]);
  const [redoStack, setRedoStack] = useState<HistoryEntry[]>([]);
  const isUndoingRef = useRef(false);
  const lastActionTimeRef = useRef(0);

  const canUndo = undoStack.length > 0;
  const canRedo = redoStack.length > 0;

  // Save current state to undo stack (debounced for rapid changes like rotation)
  const saveToHistory = useCallback((currentParts: PlacedPart[]) => {
    if (isUndoingRef.current) return;
    
    const now = Date.now();
    // Debounce rapid changes (like continuous rotation) - only save if 100ms passed
    if (now - lastActionTimeRef.current < 100) return;
    lastActionTimeRef.current = now;
    
    setUndoStack(prev => {
      const newStack = [...prev, { parts: currentParts, timestamp: now }];
      // Limit stack size
      if (newStack.length > MAX_UNDO_HISTORY) {
        return newStack.slice(-MAX_UNDO_HISTORY);
      }
      return newStack;
    });
    // Clear redo stack when new action is taken
    setRedoStack([]);
  }, []);

  // Load saved data on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.progress) setProgress(data.progress);
        if (data.contraptions) setSavedContraptions(data.contraptions);
        if (data.showTutorial !== undefined) setShowTutorial(data.showTutorial);
        // Only a choice the child made counts; older saves held the old "on" default.
        if (data.audioOptIn === 1) {
          if (data.soundEnabled !== undefined) setSoundEnabled(data.soundEnabled);
          if (data.musicEnabled !== undefined) setMusicEnabled(data.musicEnabled);
        }
      } catch (e) {
        console.error('Failed to load saved data:', e);
      }
    }
  }, []);

  // Save data when it changes
  useEffect(() => {
    const data = {
      progress,
      contraptions: savedContraptions,
      showTutorial,
      soundEnabled,
      musicEnabled,
      audioOptIn: 1
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [progress, savedContraptions, showTutorial, soundEnabled, musicEnabled]);

  const undo = useCallback(() => {
    if (undoStack.length === 0) return;
    
    isUndoingRef.current = true;
    
    const lastState = undoStack[undoStack.length - 1];
    setRedoStack(prev => [...prev, { parts: placedParts, timestamp: Date.now() }]);
    setUndoStack(prev => prev.slice(0, -1));
    setPlacedParts(lastState.parts);
    
    // Reset flag after state update
    setTimeout(() => {
      isUndoingRef.current = false;
    }, 0);
  }, [undoStack, placedParts]);

  const redo = useCallback(() => {
    if (redoStack.length === 0) return;
    
    isUndoingRef.current = true;
    
    const nextState = redoStack[redoStack.length - 1];
    setUndoStack(prev => [...prev, { parts: placedParts, timestamp: Date.now() }]);
    setRedoStack(prev => prev.slice(0, -1));
    setPlacedParts(nextState.parts);
    
    setTimeout(() => {
      isUndoingRef.current = false;
    }, 0);
  }, [redoStack, placedParts]);

  const clearHistory = useCallback(() => {
    setUndoStack([]);
    setRedoStack([]);
  }, []);

  const startPuzzleMode = useCallback((levelId: number) => {
    const level = getLevelById(levelId);
    if (!level) return;
    
    setMode('puzzle');
    setCurrentLevel(level);
    setStatus('editing');
    
    // Load pre-placed parts
    const parts: PlacedPart[] = level.preplacedParts.map((pp, idx) => {
      const partDef = getPartById(pp.partId);
      return {
        id: `level-part-${idx}`,
        partDef,
        x: pp.x,
        y: pp.y,
        angle: pp.angle,
        isLocked: pp.isLocked || false
      };
    }).filter(p => p.partDef);
    
    setPlacedParts(parts);
    setSelectedPartId(null);
    clearHistory();
  }, [clearHistory]);

  const startSandboxMode = useCallback(() => {
    setMode('sandbox');
    setCurrentLevel(null);
    setStatus('editing');
    setPlacedParts([]);
    setSelectedPartId(null);
    clearHistory();
  }, [clearHistory]);

  const goToMenu = useCallback(() => {
    setMode('menu');
    setStatus('editing');
    setCurrentLevel(null);
    setPlacedParts([]);
    setSelectedPartId(null);
    clearHistory();
  }, [clearHistory]);

  const addPart = useCallback((partDef: PartDefinition, x: number, y: number) => {
    setPlacedParts(prev => {
      saveToHistory(prev);
      const newPart: PlacedPart = {
        id: `part-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        partDef,
        x,
        y,
        angle: 0,
        isLocked: false
      };
      return [...prev, newPart];
    });
  }, [saveToHistory]);

  const updatePart = useCallback((id: string, updates: Partial<PlacedPart>) => {
    setPlacedParts(prev => {
      // Only save to history for significant changes (not during continuous drag/rotate)
      const isSignificantChange = 'x' in updates || 'y' in updates || 'angle' in updates;
      if (isSignificantChange && !isUndoingRef.current) {
        saveToHistory(prev);
      }
      return prev.map(p => p.id === id ? { ...p, ...updates } : p);
    });
  }, [saveToHistory]);

  const removePart = useCallback((id: string) => {
    setPlacedParts(prev => {
      const partToRemove = prev.find(p => p.id === id);
      if (!partToRemove || partToRemove.isLocked) return prev;
      saveToHistory(prev);
      return prev.filter(p => p.id !== id);
    });
    if (selectedPartId === id) setSelectedPartId(null);
  }, [selectedPartId, saveToHistory]);

  const clearParts = useCallback(() => {
    setPlacedParts(prev => {
      const hasUnlockedParts = prev.some(p => !p.isLocked);
      if (hasUnlockedParts) {
        saveToHistory(prev);
      }
      return prev.filter(p => p.isLocked);
    });
    setSelectedPartId(null);
  }, [saveToHistory]);

  const startSimulation = useCallback(() => {
    setStatus('running');
  }, []);

  const pauseSimulation = useCallback(() => {
    setStatus('paused');
  }, []);

  const resumeSimulation = useCallback(() => {
    setStatus('running');
  }, []);

  const stopSimulation = useCallback(() => {
    setStatus('editing');
  }, []);

  const completeLevel = useCallback((stars: number) => {
    if (!currentLevel) return;
    
    setProgress(prev => {
      const newCompleted = prev.completedLevels.includes(currentLevel.id)
        ? prev.completedLevels
        : [...prev.completedLevels, currentLevel.id];
      
      const currentStars = prev.starRatings[currentLevel.id] || 0;
      const newStars = Math.max(currentStars, stars);
      
      return {
        ...prev,
        completedLevels: newCompleted,
        starRatings: { ...prev.starRatings, [currentLevel.id]: newStars }
      };
    });
    
    setStatus('won');
  }, [currentLevel]);

  const saveContraption = useCallback((name: string) => {
    const contraption: Contraption = {
      id: `contraption-${Date.now()}`,
      name,
      parts: placedParts.filter(p => !p.isLocked),
      createdAt: Date.now()
    };
    setSavedContraptions(prev => [...prev, contraption]);
    return contraption.id;
  }, [placedParts]);

  const loadContraption = useCallback((id: string) => {
    const contraption = savedContraptions.find(c => c.id === id);
    if (!contraption) return;
    
    setPlacedParts(contraption.parts);
    setStatus('editing');
    clearHistory();
  }, [savedContraptions, clearHistory]);

  const deleteContraption = useCallback((id: string) => {
    setSavedContraptions(prev => prev.filter(c => c.id !== id));
  }, []);

  const shareContraption = useCallback(() => {
    const data = {
      parts: placedParts.filter(p => !p.isLocked).map(p => ({
        partId: p.partDef.id,
        x: p.x,
        y: p.y,
        angle: p.angle
      }))
    };
    const encoded = btoa(JSON.stringify(data));
    return `${window.location.origin}?c=${encoded}`;
  }, [placedParts]);

  const loadFromShare = useCallback((encoded: string) => {
    try {
      const data = JSON.parse(atob(encoded));
      const parts: PlacedPart[] = data.parts.map((p: any, idx: number) => {
        const partDef = getPartById(p.partId);
        return {
          id: `shared-part-${idx}`,
          partDef,
          x: p.x,
          y: p.y,
          angle: p.angle,
          isLocked: false
        };
      }).filter((p: any) => p.partDef);
      
      setMode('sandbox');
      setPlacedParts(parts);
      setStatus('editing');
      clearHistory();
      return true;
    } catch (e) {
      console.error('Failed to load shared contraption:', e);
      return false;
    }
  }, [clearHistory]);

  return {
    // State
    mode,
    status,
    currentLevel,
    placedParts,
    selectedPartId,
    progress,
    savedContraptions,
    simulationSpeed,
    showTutorial,
    soundEnabled,
    musicEnabled,
    
    // Undo/Redo
    canUndo,
    canRedo,
    undo,
    redo,
    
    // Setters
    setSelectedPartId,
    setSimulationSpeed,
    setShowTutorial,
    setSoundEnabled,
    setMusicEnabled,
    
    // Actions
    startPuzzleMode,
    startSandboxMode,
    goToMenu,
    addPart,
    updatePart,
    removePart,
    clearParts,
    startSimulation,
    pauseSimulation,
    resumeSimulation,
    stopSimulation,
    completeLevel,
    saveContraption,
    loadContraption,
    deleteContraption,
    shareContraption,
    loadFromShare
  };
}
