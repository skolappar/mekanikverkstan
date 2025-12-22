import { useCallback, useRef, useEffect } from 'react';

type SoundType = 'bounce' | 'collision' | 'drop' | 'victory' | 'click' | 'whoosh' | 'pop' | 'firework' | 'fireworkBurst' | 'confetti';

export function useGameSounds(enabled: boolean = true) {
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Create audio context on first user interaction
    const initAudio = () => {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
    };

    window.addEventListener('click', initAudio, { once: true });
    window.addEventListener('touchstart', initAudio, { once: true });

    return () => {
      window.removeEventListener('click', initAudio);
      window.removeEventListener('touchstart', initAudio);
    };
  }, []);

  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.3) => {
    if (!enabled || !audioContextRef.current) return;

    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  }, [enabled]);

  const playNoise = useCallback((duration: number, volume: number = 0.1) => {
    if (!enabled || !audioContextRef.current) return;

    const ctx = audioContextRef.current;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * volume;
    }

    const noise = ctx.createBufferSource();
    const gainNode = ctx.createGain();

    noise.buffer = buffer;
    noise.connect(gainNode);
    gainNode.connect(ctx.destination);

    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    noise.start();
  }, [enabled]);

  const playSound = useCallback((type: SoundType) => {
    if (!enabled) return;

    // Initialize audio context if needed
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    switch (type) {
      case 'bounce':
        // High-pitched boing
        playTone(400, 0.15, 'sine', 0.2);
        setTimeout(() => playTone(600, 0.1, 'sine', 0.15), 30);
        break;

      case 'collision':
        // Thud sound
        playTone(150, 0.1, 'triangle', 0.3);
        playNoise(0.05, 0.1);
        break;

      case 'drop':
        // Soft placement sound
        playTone(300, 0.08, 'sine', 0.15);
        break;

      case 'victory':
        // Celebratory fanfare
        playTone(523, 0.15, 'square', 0.2); // C5
        setTimeout(() => playTone(659, 0.15, 'square', 0.2), 150); // E5
        setTimeout(() => playTone(784, 0.15, 'square', 0.2), 300); // G5
        setTimeout(() => playTone(1047, 0.3, 'square', 0.25), 450); // C6
        break;

      case 'click':
        // UI click
        playTone(800, 0.05, 'sine', 0.1);
        break;

      case 'whoosh':
        // Swoosh for fast movement
        playTone(200, 0.2, 'sawtooth', 0.1);
        playTone(400, 0.15, 'sawtooth', 0.08);
        break;

      case 'pop':
        // Balloon pop
        playNoise(0.08, 0.25);
        playTone(1000, 0.05, 'square', 0.15);
        break;

      case 'firework':
        // Ascending whistle sound
        playTone(400, 0.3, 'sine', 0.08);
        setTimeout(() => playTone(800, 0.2, 'sine', 0.06), 100);
        setTimeout(() => playTone(1200, 0.15, 'sine', 0.04), 200);
        break;

      case 'fireworkBurst':
        // Explosion burst with crackle
        playNoise(0.15, 0.2);
        playTone(200, 0.1, 'sawtooth', 0.15);
        setTimeout(() => playNoise(0.1, 0.1), 50);
        setTimeout(() => playTone(150, 0.08, 'triangle', 0.1), 80);
        // Sparkle aftermath
        setTimeout(() => playTone(1500, 0.05, 'sine', 0.05), 120);
        setTimeout(() => playTone(1800, 0.04, 'sine', 0.04), 160);
        setTimeout(() => playTone(2000, 0.03, 'sine', 0.03), 200);
        break;

      case 'confetti':
        // Soft shimmer/rustle
        playTone(2500, 0.08, 'sine', 0.02);
        playTone(3000, 0.06, 'sine', 0.015);
        break;
    }
  }, [enabled, playTone, playNoise]);

  return { playSound };
}
