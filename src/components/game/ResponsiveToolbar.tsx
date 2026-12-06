import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Play,
  Pause,
  RotateCcw,
  Trash2,
  Lightbulb,
  Volume2,
  VolumeX,
  Music,
  Home,
  Undo2,
  Redo2,
  MoreHorizontal,
  Gauge,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResponsiveToolbarProps {
  levelName?: string;
  levelNumber?: number;
  mode: 'puzzle' | 'sandbox';
  onBack: () => void;

  status: 'idle' | 'playing' | 'paused' | 'won' | 'lost';
  simulationSpeed: number;
  canClear: boolean;

  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;

  soundEnabled: boolean;
  musicEnabled: boolean;

  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onClear: () => void;
  onSpeedChange: (speed: number) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onShowHints?: () => void;

  isCompact?: boolean;
}

/** Height of the toolbar; Index reserves this much above the field. */
export const TOOLBAR_HEIGHT = 72;

const SPEEDS: { value: number; label: string }[] = [
  { value: 0.5, label: 'Långsamt' },
  { value: 1, label: 'Normalt' },
  { value: 2, label: 'Snabbt' },
];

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
  const [moreOpen, setMoreOpen] = useState(false);
  const isEditing = status === 'idle';
  const isRunning = status !== 'idle';

  const runButton =
    status === 'idle' ? (
      <Button onClick={onPlay} aria-label="Starta maskinen" className={cn(isCompact ? 'w-[52px] px-0 sm:w-auto sm:px-5' : 'px-5')}>
        <Play className="fill-current" />
        <span className={cn(isCompact && 'hidden sm:inline')}>Starta</span>
      </Button>
    ) : status === 'playing' ? (
      <Button onClick={onPause} variant="outline" aria-label="Pausa" className={cn(isCompact ? 'w-[52px] px-0 sm:w-auto sm:px-5' : 'px-5')}>
        <Pause />
        <span className={cn(isCompact && 'hidden sm:inline')}>Paus</span>
      </Button>
    ) : status === 'paused' ? (
      <Button onClick={onResume} aria-label="Fortsätt" className={cn(isCompact ? 'w-[52px] px-0 sm:w-auto sm:px-5' : 'px-5')}>
        <Play className="fill-current" />
        <span className={cn(isCompact && 'hidden sm:inline')}>Fortsätt</span>
      </Button>
    ) : null;

  const resetButton = isRunning && (
    <Button onClick={onReset} variant="outline" aria-label="Börja om" className={cn(isCompact ? 'w-[52px] px-0 sm:w-auto sm:px-5' : 'px-5')}>
      <RotateCcw />
      <span className={cn(isCompact && 'hidden sm:inline')}>Börja om</span>
    </Button>
  );

  const soundButton = (
    <Button
      onClick={onToggleSound}
      variant="outline"
      aria-pressed={soundEnabled}
      aria-label={soundEnabled ? 'Ljud på – tryck för att stänga av' : 'Ljud av – tryck för att slå på'}
      className={cn(isCompact ? 'w-[52px] px-0 sm:w-auto sm:px-4' : 'px-4', soundEnabled && 'border-teknik/50 bg-teknik-wash text-teknik-deep hover:bg-teknik-wash')}
    >
      {soundEnabled ? <Volume2 /> : <VolumeX />}
      <span className={cn(isCompact && 'hidden sm:inline')}>{soundEnabled ? 'Ljud på' : 'Ljud av'}</span>
    </Button>
  );

  const moreButton = (
    <Button onClick={() => setMoreOpen(true)} variant="outline" size="icon" aria-label="Mer: fart, musik, ångra">
      <MoreHorizontal />
    </Button>
  );

  const moreDialog = (
    <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
      <DialogContent className="max-w-sm">
        <DialogHeader className="pr-14 text-left">
          <DialogTitle className="text-2xl font-bold text-ink">Mer</DialogTitle>
          <DialogDescription className="text-ink-muted">Fart, ljud och verktyg.</DialogDescription>
        </DialogHeader>

        <section>
          <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            <Gauge className="h-4 w-4" /> Fart
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {SPEEDS.map(s => (
              <button
                key={s.value}
                type="button"
                onClick={() => onSpeedChange(s.value)}
                aria-pressed={simulationSpeed === s.value}
                className={cn(
                  'min-h-[52px] rounded-btn border text-[15px] font-semibold touch-manipulation',
                  simulationSpeed === s.value ? 'border-teknik bg-teknik text-white' : 'border-line bg-white text-ink hover:bg-paper-sunken'
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </section>

        <section className="grid gap-3">
          <Button variant="outline" onClick={onToggleSound} aria-pressed={soundEnabled} className="justify-start">
            {soundEnabled ? <Volume2 /> : <VolumeX />}
            {soundEnabled ? 'Ljud på' : 'Ljud av'}
          </Button>
          <Button variant="outline" onClick={onToggleMusic} aria-pressed={musicEnabled} className="justify-start">
            <Music />
            {musicEnabled ? 'Musik på' : 'Musik av'}
          </Button>
        </section>

        {isEditing && (
          <section className="grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={onUndo} disabled={!canUndo}>
              <Undo2 /> Ångra
            </Button>
            <Button variant="outline" onClick={onRedo} disabled={!canRedo}>
              <Redo2 /> Gör om
            </Button>
            {canClear && (
              <Button
                variant="outline"
                onClick={() => { onClear(); setMoreOpen(false); }}
                className="col-span-2 text-[#b91c1c] hover:bg-[#fdeceb]"
              >
                <Trash2 /> Ta bort alla dina delar
              </Button>
            )}
          </section>
        )}

        {onShowHints && (
          <Button variant="outline" onClick={() => { setMoreOpen(false); onShowHints(); }} className="justify-start">
            <Lightbulb /> Visa tips
          </Button>
        )}

        <Button variant="outline" onClick={() => { setMoreOpen(false); onBack(); }} className="justify-start">
          <Home /> Till menyn
        </Button>
      </DialogContent>
    </Dialog>
  );

  if (isCompact) {
    return (
      // The top-left 80 x 80 px stays empty: skolappar.org puts its home button there.
      <header
        className="flex shrink-0 items-center gap-3 border-b border-line bg-white pr-3"
        style={{ height: TOOLBAR_HEIGHT, paddingLeft: 'calc(88px + env(safe-area-inset-left))' }}
      >

        <div className="min-w-0 flex-1 text-[15px] font-semibold leading-tight text-ink">
          {mode === 'puzzle' && levelNumber ? (
            <>
              <span className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">Bana {levelNumber}</span>
              <span className="block truncate">{levelName}</span>
            </>
          ) : (
            <span className="block truncate">Fritt bygge</span>
          )}
        </div>

        {runButton}
        {resetButton}
        {soundButton}
        {moreButton}
        <Button onClick={onBack} variant="outline" size="icon" aria-label="Till menyn" className="hidden sm:inline-flex">
          <Home />
        </Button>
        {moreDialog}
      </header>
    );
  }

  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-line bg-white px-4" style={{ height: TOOLBAR_HEIGHT }}>
      {runButton}
      {resetButton}

      {isEditing && canClear && (
        <Button onClick={onClear} variant="outline" className="px-4 text-[#b91c1c] hover:bg-[#fdeceb]">
          <Trash2 />
          Rensa
        </Button>
      )}

      {isEditing && (
        <>
          <Button onClick={onUndo} variant="outline" size="icon" disabled={!canUndo} aria-label="Ångra (Ctrl+Z)">
            <Undo2 />
          </Button>
          <Button onClick={onRedo} variant="outline" size="icon" disabled={!canRedo} aria-label="Gör om (Ctrl+Y)">
            <Redo2 />
          </Button>
        </>
      )}

      <div className="flex-1" />

      {onShowHints && (
        <Button onClick={onShowHints} variant="outline" className="px-4">
          <Lightbulb className="text-teknik" />
          Tips
        </Button>
      )}
      {soundButton}
      {moreButton}
      {moreDialog}
    </header>
  );
};
