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
    title: 'Welcome to Contraption Lab! 🎉',
    icon: '🔧',
    description: 'Build amazing Rube Goldberg machines by combining physics objects to solve puzzles or create your own contraptions!'
  },
  {
    title: 'Drag & Drop Parts 🧰',
    icon: '🎯',
    description: 'Select parts from the toolbox on the left and drag them onto the canvas. Position them carefully to create your machine.'
  },
  {
    title: 'Rotate & Position 🔄',
    icon: '📐',
    description: 'Click on a part to select it, then drag to reposition. You can also rotate parts to get the perfect angle.'
  },
  {
    title: 'Run Your Machine ▶️',
    icon: '⚡',
    description: 'Press the Play button to start the simulation. Watch physics in action as balls roll, gears turn, and dominoes fall!'
  },
  {
    title: 'Complete Objectives ⭐',
    icon: '🏆',
    description: 'Each puzzle has specific goals. Get balls into buckets, pop balloons, or trigger switches to earn up to 3 stars!'
  },
  {
    title: 'Save & Share 💾',
    icon: '🌐',
    description: 'Save your creations and share them with friends. Import shared contraptions using the link feature!'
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
              Skip Tutorial
            </Button>
            <Button
              onClick={handleNext}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              {currentStep < tutorialSteps.length - 1 ? 'Next →' : 'Let\'s Build! 🚀'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
