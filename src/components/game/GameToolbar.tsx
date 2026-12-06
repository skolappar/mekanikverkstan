import React from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { 
  Home, 
  Play, 
  Pause, 
  RotateCcw, 
  Trash2, 
  Volume2, 
  VolumeX, 
  Music, 
  Music2,
  Lightbulb,
  Save,
  Share2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface GameToolbarProps {
  // Level info
  mode: 'puzzle' | 'sandbox';
  levelNumber?: number;
  levelName?: string;
  stars?: number;
  maxStars?: number;
  
  // Game controls
  status: 'idle' | 'playing' | 'paused' | 'won' | 'lost';
  simulationSpeed: number;
  isEditing: boolean;
  canClear: boolean;
  
  // Audio
  isSoundEnabled: boolean;
  isMusicEnabled: boolean;
  
  // Callbacks
  onBack: () => void;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onClear: () => void;
  onSpeedChange: (speed: number) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onShowHints?: () => void;
  onSave?: () => void;
  onShare?: () => void;
}

export const GameToolbar: React.FC<GameToolbarProps> = ({
  mode,
  levelNumber,
  levelName,
  stars = 0,
  maxStars = 3,
  status,
  simulationSpeed,
  isEditing,
  canClear,
  isSoundEnabled,
  isMusicEnabled,
  onBack,
  onPlay,
  onPause,
  onResume,
  onReset,
  onClear,
  onSpeedChange,
  onToggleSound,
  onToggleMusic,
  onShowHints,
  onSave,
  onShare,
}) => {
  return (
    <div className="h-14 bg-card/95 backdrop-blur-sm border-b border-border flex items-center px-4 gap-4">
      {/* Left section - Navigation & Level Info */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-secondary"
        >
          <Home className="h-5 w-5" />
        </Button>
        
        <div className="h-6 w-px bg-border" />
        
        <div className="flex items-center gap-2">
          {mode === 'puzzle' && levelNumber && (
            <>
              <span className="text-sm font-bold text-primary">
                Bana {levelNumber}
              </span>
              <span className="text-sm text-muted-foreground">
                {levelName}
              </span>
              <div className="flex gap-0.5 ml-2">
                {Array.from({ length: maxStars }).map((_, i) => (
                  <span 
                    key={i} 
                    className={cn(
                      "text-sm",
                      i < stars ? "text-primary" : "text-muted-foreground/30"
                    )}
                  >
                    ★
                  </span>
                ))}
              </div>
            </>
          )}
          {mode === 'sandbox' && (
            <span className="text-sm font-bold text-accent">
              Fritt bygge
            </span>
          )}
        </div>
      </div>

      {/* Center section - Game Controls */}
      <div className="flex-1 flex items-center justify-center gap-2">
        {/* Play/Pause/Resume */}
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

        {/* Reset */}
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

        {/* Clear */}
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

        {/* Speed Slider */}
        <div className="flex items-center gap-2 ml-4">
          <span className="text-xs text-muted-foreground">Fart</span>
          <Slider
            value={[simulationSpeed]}
            onValueChange={([value]) => onSpeedChange(value)}
            min={0.25}
            max={3}
            step={0.25}
            className="w-24"
          />
          <span className="text-xs text-muted-foreground w-8">
            {simulationSpeed}x
          </span>
        </div>
      </div>

      {/* Right section - Tools & Audio */}
      <div className="flex items-center gap-1">
        {mode === 'puzzle' && onShowHints && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onShowHints}
            className="h-9 w-9 text-primary hover:text-primary hover:bg-primary/10"
          >
            <Lightbulb className="h-5 w-5" />
          </Button>
        )}

        {onSave && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onSave}
            className="h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-secondary"
          >
            <Save className="h-5 w-5" />
          </Button>
        )}

        {onShare && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onShare}
            className="h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-secondary"
          >
            <Share2 className="h-5 w-5" />
          </Button>
        )}

        <div className="h-6 w-px bg-border mx-1" />

        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSound}
          className="h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-secondary"
        >
          {isSoundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleMusic}
          className="h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-secondary"
        >
          {isMusicEnabled ? <Music className="h-5 w-5" /> : <Music2 className="h-5 w-5" />}
        </Button>
      </div>
    </div>
  );
};