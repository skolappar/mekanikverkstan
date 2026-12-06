import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TutorialStep {
  title: string;
  description: string;
  icon: string;
}

const tutorialSteps: TutorialStep[] = [
  {
    title: 'Välkommen till Uppfinnarlabbet! 🎉',
    icon: '🔧',
    description: 'Här bygger du galna maskiner där en sak sätter igång nästa: en boll rullar, en bricka välter, en ballong spricker. Det kallas en kedjereaktion! Lös banor eller hitta på dina egna maskiner.'
  },
  {
    title: 'Dra ut delar 🧰',
    icon: '🎯',
    description: 'Välj delar i verktygslådan och dra ut dem på spelplanen. Placera dem noga så att maskinen fungerar.'
  },
  {
    title: 'Vrid och flytta 🔄',
    icon: '📐',
    description: 'Klicka på en del för att välja den och dra för att flytta den. Du kan också vrida delar så att de lutar precis rätt.'
  },
  {
    title: 'Starta maskinen ▶️',
    icon: '⚡',
    description: 'Tryck på Starta så sätter maskinen igång. Se bollar rulla, kugghjul snurra och dominobrickor välta!'
  },
  {
    title: 'Klara uppdragen ⭐',
    icon: '🏆',
    description: 'Varje bana har sina egna mål. Få bollar i hinkar, spräck ballonger eller tryck på knappar och få upp till 3 stjärnor!'
  },
  {
    title: 'Spara och dela 💾',
    icon: '🌐',
    description: 'Spara det du bygger och dela med dina kompisar. Öppna en länk som någon har delat så får du deras maskin!'
  }
];

interface TutorialOverlayProps {
  onComplete: () => void;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const step = tutorialSteps[currentStep];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden">
        {/* Colorful Header */}
        <div className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 p-8 text-white text-center">
          <div className="text-6xl mb-4 animate-bounce">{step.icon}</div>
          <h2 className="text-2xl font-bold">{step.title}</h2>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-lg text-center text-muted-foreground leading-relaxed">
            {step.description}
          </p>

          {/* Progress Dots */}
          <div className="flex justify-center gap-2 mt-6">
            {tutorialSteps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={cn(
                  "w-3 h-3 rounded-full transition-all",
                  idx === currentStep
                    ? "bg-primary w-8"
                    : idx < currentStep
                    ? "bg-primary/60"
                    : "bg-muted"
                )}
              />
            ))}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 mt-6">
            <Button
              onClick={handleSkip}
              variant="ghost"
              className="flex-1"
            >
              Hoppa över
            </Button>
            <Button
              onClick={handleNext}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              {currentStep < tutorialSteps.length - 1 ? 'Nästa →' : 'Nu bygger vi! 🚀'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
