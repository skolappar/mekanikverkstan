import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Level, DIFFICULTY_LABELS } from '@/lib/levels';
import { GameMode, Contraption } from '@/hooks/useGameState';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Home, Save, FolderOpen, Share2, HelpCircle, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface GameHeaderProps {
  mode: GameMode;
  currentLevel: Level | null;
  savedContraptions: Contraption[];
  onGoToMenu: () => void;
  onSaveContraption: (name: string) => void;
  onLoadContraption: (id: string) => void;
  onDeleteContraption: (id: string) => void;
  onShare: () => string;
  onShowHints: () => void;
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  mode,
  currentLevel,
  savedContraptions,
  onGoToMenu,
  onSaveContraption,
  onLoadContraption,
  onDeleteContraption,
  onShare,
  onShowHints
}) => {
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [loadDialogOpen, setLoadDialogOpen] = useState(false);
  const [contraptionName, setContraptionName] = useState('');

  const handleSave = () => {
    if (!contraptionName.trim()) {
      toast.error('Skriv ett namn på din maskin');
      return;
    }
    onSaveContraption(contraptionName.trim());
    setContraptionName('');
    setSaveDialogOpen(false);
    toast.success('Maskinen är sparad!');
  };

  const handleShare = () => {
    const shareUrl = onShare();
    navigator.clipboard.writeText(shareUrl);
    toast.success('Länken är kopierad! Klistra in den där du vill dela.');
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-orange-500';
      case 'expert': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <header className="flex items-center justify-between p-4 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-border">
      {/* Left - Menu & Level Info */}
      <div className="flex items-center gap-4">
        <Button
          onClick={onGoToMenu}
          variant="outline"
          size="icon"
          className="shrink-0"
        >
          <Home className="w-5 h-5" />
        </Button>

        {mode === 'puzzle' && currentLevel && (
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className={cn(
                  "px-2 py-0.5 rounded-full text-xs font-bold text-white uppercase",
                  getDifficultyColor(currentLevel.difficulty)
                )}>
                  {DIFFICULTY_LABELS[currentLevel.difficulty]}
                </span>
                <h1 className="font-bold text-lg">
                  Bana {currentLevel.id}: {currentLevel.name}
                </h1>
              </div>
              <p className="text-sm text-muted-foreground">{currentLevel.description}</p>
            </div>
          </div>
        )}

        {mode === 'sandbox' && (
          <div>
            <h1 className="font-bold text-lg flex items-center gap-2">
              <span>🏗️</span> Fritt bygge
            </h1>
            <p className="text-sm text-muted-foreground">Bygg vad du vill!</p>
          </div>
        )}
      </div>

      {/* Right - Actions */}
      <div className="flex items-center gap-2">
        {mode === 'puzzle' && currentLevel && (
          <Button
            onClick={onShowHints}
            variant="outline"
            size="sm"
            className="gap-1"
          >
            <HelpCircle className="w-4 h-4" />
            Tips
          </Button>
        )}

        {/* Save Dialog */}
        <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1">
              <Save className="w-4 h-4" />
              Spara
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Spara maskin</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Skriv ett namn på din maskin..."
                value={contraptionName}
                onChange={(e) => setContraptionName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              />
              <Button onClick={handleSave} className="w-full">
                Spara maskin
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Load Dialog */}
        <Dialog open={loadDialogOpen} onOpenChange={setLoadDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1">
              <FolderOpen className="w-4 h-4" />
              Öppna
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Öppna maskin</DialogTitle>
            </DialogHeader>
            <ScrollArea className="max-h-80">
              {savedContraptions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-4xl mb-2">📂</p>
                  <p>Du har inga sparade maskiner än</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {savedContraptions.map(contraption => (
                    <div
                      key={contraption.id}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                    >
                      <div>
                        <p className="font-medium">{contraption.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {contraption.parts.length} delar • {new Date(contraption.createdAt).toLocaleDateString('sv-SE')}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          onClick={() => {
                            onLoadContraption(contraption.id);
                            setLoadDialogOpen(false);
                          }}
                        >
                          Öppna
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onDeleteContraption(contraption.id)}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </DialogContent>
        </Dialog>

        <Button
          onClick={handleShare}
          variant="outline"
          size="sm"
          className="gap-1"
        >
          <Share2 className="w-4 h-4" />
          Dela
        </Button>
      </div>
    </header>
  );
};
