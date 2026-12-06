import React from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Play,
  Pause,
  RotateCcw,
  Trash2,
  Lightbulb,
  Volume2,
  VolumeX,
  Music,
  Music2,
  Home,
  Settings,
  Undo2,
  Redo2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

interface ResponsiveToolbarProps {
  // Navigation
  levelName?: string;
  levelNumber?: number;
  mode: 'puzzle' | 'sandbox';
  onBack: () => void;
  
  // Game state
  status: 'idle' | 'playing' | 'paused' | 'won' | 'lost';
  simulationSpeed: number;
  canClear: boolean;
  
  // Undo/Redo
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  
  // Audio
  soundEnabled: boolean;
  musicEnabled: boolean;
  
  // Callbacks
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onClear: () => void;
  onSpeedChange: (speed: number) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onShowHints?: () => void;
  
  // Responsive
  isCompact?: boolean;
}

export const ResponsiveToolbar: React.FC<ResponsiveToolbarProps> = ({
  levelName,
  levelNumber,
  mode,
  onBack,
  status,
  simulationSpeed,
  canClear,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  soundEnabled,
  musicEnabled,
  onPlay,
  onPause,
  onResume,
  onReset,
  onClear,
  onSpeedChange,
  onToggleSound,
  onToggleMusic,
  onShowHints,
  isCompact = false,
}) => {
  const isEditing = status === 'idle';
  const isRunning = status === 'playing' || status === 'paused';

  // Compact toolbar for tablets
  if (isCompact) {
    return (
      <div className="h-14 bg-card/95 backdrop-blur-sm border-b border-border flex items-center px-3 gap-2">
        {/* Back button */}
        <Button
          onClick={onBack}
          variant="ghost"
          size="icon"
          className="h-10 w-10 shrink-0"
        >
          <Home className="w-5 h-5" />
        </Button>

        {/* Level info */}
        <div className="flex-1 min-w-0 px-2">
          {mode === 'puzzle' && levelNumber ? (
            <div className="text-sm font-semibold truncate">
              Bana {levelNumber}: {levelName}
            </div>
          ) : (
            <div className="text-sm font-semibold">Fritt bygge</div>
          )}
        </div>

        {/* Main game controls */}
        <div className="flex items-center gap-1.5">
          {status === 'idle' && (
            <Button
              onClick={onPlay}
              size="icon"
              className="h-10 w-10 bg-game-success hover:bg-game-success/90"
            >
              <Play className="h-5 w-5" />
            </Button>
          )}
          
          {status === 'playing' && (
            <Button
              onClick={onPause}
              size="icon"
              variant="secondary"
              className="h-10 w-10"
            >
              <Pause className="h-5 w-5" />
            </Button>
          )}
          
          {status === 'paused' && (
            <Button
              onClick={onResume}
              size="icon"
              className="h-10 w-10 bg-game-success hover:bg-game-success/90"
            >
              <Play className="h-5 w-5" />
            </Button>
          )}

          {isRunning && (
            <Button
              onClick={onReset}
              size="icon"
              variant="outline"
              className="h-10 w-10"
            >
              <RotateCcw className="h-5 w-5" />
            </Button>
          )}

          {isEditing && canClear && (
            <Button
              onClick={onClear}
              size="icon"
              variant="outline"
              className="h-10 w-10 border-destructive/50 text-destructive"
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          )}

          {/* Undo/Redo for compact */}
          {isEditing && onUndo && (
            <Button
              onClick={onUndo}
              size="icon"
              variant="ghost"
              disabled={!canUndo}
              className="h-10 w-10"
            >
              <Undo2 className="h-5 w-5" />
            </Button>
          )}
          {isEditing && onRedo && (
            <Button
              onClick={onRedo}
              size="icon"
              variant="ghost"
              disabled={!canRedo}
              className="h-10 w-10"
            >
              <Redo2 className="h-5 w-5" />
            </Button>
          )}
        </div>

        {/* Settings dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-10 w-10">
              <Settings className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {/* Speed control */}
            <div className="px-3 py-2">
              <div className="text-xs text-muted-foreground mb-2">Fart: {simulationSpeed}x</div>
              <Slider
                value={[simulationSpeed]}
                onValueChange={([value]) => onSpeedChange(value)}
                min={0.25}
                max={3}
                step={0.25}
                className="w-full"
              />
            </div>
            <DropdownMenuSeparator />
            
            {mode === 'puzzle' && onShowHints && (
              <>
                <DropdownMenuItem onClick={onShowHints}>
                  <Lightbulb className="h-4 w-4 mr-2" />
                  Visa tips
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            
            <DropdownMenuItem onClick={onToggleSound}>
              {soundEnabled ? <Volume2 className="h-4 w-4 mr-2" /> : <VolumeX className="h-4 w-4 mr-2" />}
              {soundEnabled ? 'Ljud: på' : 'Ljud: av'}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onToggleMusic}>
              {musicEnabled ? <Music className="h-4 w-4 mr-2" /> : <Music2 className="h-4 w-4 mr-2" />}
              {musicEnabled ? 'Musik: på' : 'Musik: av'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  // Full toolbar for desktop
  return (
    <div className="h-12 bg-card/95 backdrop-blur-sm border-b border-border flex items-center px-4 gap-3">
      {/* Game Controls */}
      {status === 'idle' && (
        <Button
          onClick={onPlay}
          size="sm"
          className="bg-game-success hover:bg-game-success/90 text-primary-foreground gap-1.5"
        >
          <Play className="h-4 w-4" />
          Starta
        </Button>
      )}
      
      {status === 'playing' && (
        <Button
          onClick={onPause}
          size="sm"
          variant="secondary"
          className="gap-1.5"
        >
          <Pause className="h-4 w-4" />
          Paus
        </Button>
      )}
      
      {status === 'paused' && (
        <Button
          onClick={onResume}
          size="sm"
          className="bg-game-success hover:bg-game-success/90 text-primary-foreground gap-1.5"
        >
          <Play className="h-4 w-4" />
          Fortsätt
        </Button>
      )}

      {(status === 'playing' || status === 'paused' || status === 'won' || status === 'lost') && (
        <Button
          onClick={onReset}
          size="sm"
          variant="outline"
          className="gap-1.5 border-border"
        >
          <RotateCcw className="h-4 w-4" />
          Börja om
        </Button>
      )}

      {isEditing && canClear && (
        <Button
          onClick={onClear}
          size="sm"
          variant="outline"
          className="gap-1.5 border-destructive/50 text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="h-4 w-4" />
          Rensa
        </Button>
      )}

      {/* Undo/Redo */}
      {isEditing && (
        <div className="flex items-center gap-1 ml-2 border-l border-border pl-3">
          <Button
            onClick={onUndo}
            size="icon"
            variant="ghost"
            disabled={!canUndo}
            className="h-8 w-8"
            title="Ångra (Ctrl+Z)"
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button
            onClick={onRedo}
            size="icon"
            variant="ghost"
            disabled={!canRedo}
            className="h-8 w-8"
            title="Gör om (Ctrl+Y)"
          >
            <Redo2 className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Speed Slider */}
      <div className="flex items-center gap-2 ml-2">
        <span className="text-xs text-muted-foreground">Fart</span>
        <Slider
          value={[simulationSpeed]}
          onValueChange={([value]) => onSpeedChange(value)}
          min={0.25}
          max={3}
          step={0.25}
          className="w-20"
        />
        <span className="text-xs text-muted-foreground w-6">
          {simulationSpeed}x
        </span>
      </div>

      <div className="flex-1" />

      {/* Hints button */}
      {mode === 'puzzle' && onShowHints && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onShowHints}
          className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
        >
          <Lightbulb className="h-4 w-4" />
        </Button>
      )}

      {/* Sound controls */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleSound}
        className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary"
      >
        {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleMusic}
        className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary"
      >
        {musicEnabled ? <Music className="h-4 w-4" /> : <Music2 className="h-4 w-4" />}
      </Button>
    </div>
  );
};
