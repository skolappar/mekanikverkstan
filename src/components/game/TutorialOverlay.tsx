import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Cog, Hand, RotateCw, Play, Star, ArrowRight, type LucideIcon } from 'lucide-react';

interface TutorialStep {
  title: string;
  description: string;
  Icon: LucideIcon;
}

const tutorialSteps: TutorialStep[] = [
  {
    title: 'Välkommen till Mekanikverkstan',
    Icon: Cog,
    description: 'Bygg maskiner där en sak sätter igång nästa: en boll rullar, en bricka välter, en ballong spricker. Det kallas en kedjereaktion.'
  },
  {
    title: 'Sätt ut delar',
    Icon: Hand,
    description: 'Tryck på en del i lådan. Tryck sedan på spelplanen där den ska stå. Du kan också dra ut den.'
  },
  {
    title: 'Flytta och vrid',
    Icon: RotateCw,
    description: 'Tryck på en del för att välja den. Dra för att flytta den. Vrid den med pilknapparna tills den lutar rätt.'
  },
  {
    title: 'Starta maskinen',
    Icon: Play,
    description: 'Tryck på Starta. Se vad som händer. Gick det inte? Tryck på Börja om, ändra och prova igen.'
  },
  {
    title: 'Klara uppdragen',
    Icon: Star,
    description: 'Varje bana har ett uppdrag: få bollen i hinken, spräck ballongen eller tryck på knappen. Du kan få upp till 3 stjärnor.'
  }
];

interface TutorialOverlayProps {
  onComplete: () => void;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const step = tutorialSteps[currentStep];
  const isLast = currentStep === tutorialSteps.length - 1;

  const handleNext = () => {
    if (isLast) onComplete();
    else setCurrentStep(prev => prev + 1);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgb(20_24_31/0.4)] px-3 pb-3 pt-[88px]"
      role="dialog"
      aria-modal="true"
      aria-label={step.title}
    >
      <div className="skol-card w-full max-w-lg p-6 text-center sm:p-8">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-[28%] bg-teknik-wash text-teknik-deep">
          <step.Icon className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink">{step.title}</h2>
        <p className="mx-auto mt-3 max-w-[40ch] text-[17px] leading-relaxed text-ink-soft">{step.description}</p>

        <div className="mt-5 flex justify-center gap-3" aria-label={`Steg ${currentStep + 1} av ${tutorialSteps.length}`}>
          {tutorialSteps.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentStep(idx)}
              aria-label={`Steg ${idx + 1}: ${s.title}`}
              className="grid h-[52px] w-[52px] place-items-center touch-manipulation"
            >
              <span
                className={cn(
                  'block h-2.5 rounded-full transition-all duration-150 ease-out',
                  idx === currentStep ? 'w-7 bg-teknik' : idx < currentStep ? 'w-2.5 bg-teknik/50' : 'w-2.5 bg-line'
                )}
              />
            </button>
          ))}
        </div>

        <div className="mt-4 flex gap-3">
          <Button onClick={onComplete} variant="outline" className="flex-1">
            Hoppa över
          </Button>
          <Button onClick={handleNext} className="flex-1">
            {isLast ? 'Börja bygga' : 'Nästa'}
            <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
};
