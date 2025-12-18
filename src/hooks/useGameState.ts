import { useState, useCallback, useEffect } from 'react';
import { PartDefinition } from '@/lib/parts';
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

const defaultProgress: GameProgress = {
  completedLevels: [],
  starRatings: {},
  unlockedParts: [
    'bowling-ball', 'basketball', 'tennis-ball', 'baseball',
    'wooden-ramp', 'metal-platform', 'trampoline',
    'domino', 'bucket'
  ]
};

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
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);

  // Load saved data on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.progress) setProgress(data.progress);
        if (data.contraptions) setSavedContraptions(data.contraptions);
        if (data.showTutorial !== undefined) setShowTutorial(data.showTutorial);
        if (data.soundEnabled !== undefined) setSoundEnabled(data.soundEnabled);
        if (data.musicEnabled !== undefined) setMusicEnabled(data.musicEnabled);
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
      musicEnabled
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [progress, savedContraptions, showTutorial, soundEnabled, musicEnabled]);

  const startPuzzleMode = useCallback((levelId: number) => {
    const level = getLevelById(levelId);
    if (!level) return;
    
    setMode('puzzle');
    setCurrentLevel(level);
    setStatus('editing');
    
    // Load pre-placed parts
    const parts: PlacedPart[] = level.preplacedParts.map((pp, idx) => {
      const partDef = require('@/lib/parts').getPartById(pp.partId);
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
  }, []);

  const startSandboxMode = useCallback(() => {
    setMode('sandbox');
    setCurrentLevel(null);
    setStatus('editing');
    setPlacedParts([]);
    setSelectedPartId(null);
  }, []);

  const goToMenu = useCallback(() => {
    setMode('menu');
    setStatus('editing');
    setCurrentLevel(null);
    setPlacedParts([]);
    setSelectedPartId(null);
  }, []);

  const addPart = useCallback((partDef: PartDefinition, x: number, y: number) => {
    const newPart: PlacedPart = {
      id: `part-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      partDef,
      x,
      y,
      angle: 0,
      isLocked: false
    };
    setPlacedParts(prev => [...prev, newPart]);
    return newPart.id;
  }, []);

  const updatePart = useCallback((id: string, updates: Partial<PlacedPart>) => {
    setPlacedParts(prev => prev.map(p => 
      p.id === id ? { ...p, ...updates } : p
    ));
  }, []);

  const removePart = useCallback((id: string) => {
    setPlacedParts(prev => prev.filter(p => p.id !== id || p.isLocked));
    if (selectedPartId === id) setSelectedPartId(null);
  }, [selectedPartId]);

  const clearParts = useCallback(() => {
    setPlacedParts(prev => prev.filter(p => p.isLocked));
    setSelectedPartId(null);
  }, []);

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
  }, [savedContraptions]);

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
        const partDef = require('@/lib/parts').getPartById(p.partId);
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
      return true;
    } catch (e) {
      console.error('Failed to load shared contraption:', e);
      return false;
    }
  }, []);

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
