import { useCallback, useRef, useEffect } from 'react';

type SoundType = 
  | 'bounce' 
  | 'collision' 
  | 'collisionHard' 
  | 'collisionSoft'
  | 'drop' 
  | 'victory' 
  | 'click' 
  | 'whoosh' 
  | 'pop' 
  | 'firework' 
  | 'fireworkBurst' 
  | 'confetti'
  | 'spring'
  | 'gear'
  | 'domino'
  | 'metal'
  | 'wood'
  | 'balloon';

export function useGameSounds(enabled: boolean = true) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const lastPlayTimeRef = useRef<Map<SoundType, number>>(new Map());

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

  const playSound = useCallback((type: SoundType, debounceMs: number = 50) => {
    if (!enabled) return;

    // Debounce rapid sounds
    const now = Date.now();
    const lastPlay = lastPlayTimeRef.current.get(type) || 0;
    if (now - lastPlay < debounceMs) return;
    lastPlayTimeRef.current.set(type, now);

    // Initialize audio context if needed
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    switch (type) {
      case 'bounce':
        // High-pitched boing
        playTone(400, 0.15, 'sine', 0.15);
        setTimeout(() => playTone(600, 0.1, 'sine', 0.1), 30);
        break;

      case 'collision':
        // Thud sound
        playTone(150, 0.1, 'triangle', 0.25);
        playNoise(0.05, 0.08);
        break;

      case 'collisionHard':
        // Heavy impact
        playTone(80, 0.15, 'triangle', 0.3);
        playTone(120, 0.1, 'sawtooth', 0.15);
        playNoise(0.08, 0.15);
        break;

      case 'collisionSoft':
        // Gentle tap
        playTone(300, 0.05, 'sine', 0.1);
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

      case 'spring':
        // Springy boing effect
        playTone(200, 0.1, 'sine', 0.2);
        setTimeout(() => playTone(400, 0.1, 'sine', 0.15), 40);
        setTimeout(() => playTone(600, 0.1, 'sine', 0.1), 80);
        setTimeout(() => playTone(500, 0.08, 'sine', 0.08), 120);
        break;

      case 'gear':
        // Mechanical click
        playTone(600, 0.03, 'square', 0.12);
        playTone(400, 0.02, 'square', 0.08);
        break;

      case 'domino':
        // Wooden clack
        playTone(800, 0.04, 'triangle', 0.15);
        playNoise(0.02, 0.05);
        break;

      case 'metal':
        // Metallic clang
        playTone(1200, 0.1, 'square', 0.15);
        playTone(800, 0.08, 'triangle', 0.1);
        setTimeout(() => playTone(600, 0.15, 'sine', 0.05), 50);
        break;

      case 'wood':
        // Wooden thunk
        playTone(200, 0.08, 'triangle', 0.2);
        playNoise(0.03, 0.08);
        break;

      case 'balloon':
        // Soft rubbery squeak
        playTone(800, 0.05, 'sine', 0.08);
        playTone(900, 0.04, 'sine', 0.06);
        break;
    }
  }, [enabled, playTone, playNoise]);

  return { playSound };
}
