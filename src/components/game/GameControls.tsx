import React from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { GameStatus } from '@/hooks/useGameState';
import { cn } from '@/lib/utils';
import {
  Play,
  Pause,
  RotateCcw,
  Trash2,
  ZoomIn,
  ZoomOut,
  Volume2,
  VolumeX,
  Music,
  Music2
} from 'lucide-react';

interface GameControlsProps {
  status: GameStatus;
  simulationSpeed: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
  canClear: boolean;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onClear: () => void;
  onSpeedChange: (speed: number) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export const GameControls: React.FC<GameControlsProps> = ({
  status,
  simulationSpeed,
  soundEnabled,
  musicEnabled,
  canClear,
  onPlay,
  onPause,
  onResume,
  onReset,
  onClear,
  onSpeedChange,
  onToggleSound,
  onToggleMusic
}) => {
  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const isEditing = status === 'editing';

  return (
    <div className="flex items-center gap-3 p-3 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-border">
      {/* Play/Pause/Reset */}
      <div className="flex items-center gap-1">
        {isEditing && (
          <Button
            onClick={onPlay}
            size="lg"
            className="gap-2 bg-green-500 hover:bg-green-600 text-white"
          >
            <Play className="w-5 h-5" />
            Kör
          </Button>
        )}

        {isRunning && (
          <Button
            onClick={onPause}
            size="lg"
            variant="secondary"
            className="gap-2"
          >
            <Pause className="w-5 h-5" />
            Paus
          </Button>
        )}

        {isPaused && (
          <Button
            onClick={onResume}
            size="lg"
            className="gap-2 bg-green-500 hover:bg-green-600 text-white"
          >
            <Play className="w-5 h-5" />
            Fortsätt
          </Button>
        )}

        {(isRunning || isPaused) && (
          <Button
            onClick={onReset}
            size="lg"
            variant="destructive"
            className="gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Börja om
          </Button>
        )}
      </div>

      {/* Speed Control */}
      <div className="flex items-center gap-2 px-3 border-l border-border">
        <span className="text-sm font-medium text-muted-foreground">Fart:</span>
        <div className="w-24">
          <Slider
            value={[simulationSpeed]}
            onValueChange={([val]) => onSpeedChange(val)}
            min={0.25}
            max={2}
            step={0.25}
            className="cursor-pointer"
          />
        </div>
        <span className="text-sm font-bold w-12">{simulationSpeed}x</span>
      </div>

      {/* Clear */}
      {isEditing && canClear && (
        <Button
          onClick={onClear}
          variant="outline"
          size="sm"
          className="gap-1 text-destructive border-destructive/30 hover:bg-destructive/10"
        >
          <Trash2 className="w-4 h-4" />
          Rensa
        </Button>
      )}

      {/* Audio Controls */}
      <div className="flex items-center gap-1 ml-auto">
        <Button
          onClick={onToggleSound}
          variant="ghost"
          size="icon"
          className={cn(!soundEnabled && "text-muted-foreground")}
        >
          {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </Button>
        <Button
          onClick={onToggleMusic}
          variant="ghost"
          size="icon"
          className={cn(!musicEnabled && "text-muted-foreground")}
        >
          {musicEnabled ? <Music className="w-5 h-5" /> : <Music2 className="w-5 h-5" />}
        </Button>
      </div>
    </div>
  );
};
