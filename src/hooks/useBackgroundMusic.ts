import { useRef, useEffect, useCallback } from 'react';

interface MusicState {
  isPlaying: boolean;
  audioContext: AudioContext | null;
  masterGain: GainNode | null;
  oscillators: OscillatorNode[];
  intervalId: number | null;
}

export function useBackgroundMusic(enabled: boolean, isGameRunning: boolean) {
  const stateRef = useRef<MusicState>({
    isPlaying: false,
    audioContext: null,
    masterGain: null,
    oscillators: [],
    intervalId: null
  });

  // Musical scales and progressions for a playful game feel
  const chordProgressions = [
    [261.63, 329.63, 392.00], // C major
    [293.66, 369.99, 440.00], // D major
    [329.63, 415.30, 493.88], // E major
    [349.23, 440.00, 523.25], // F major
    [392.00, 493.88, 587.33], // G major
    [440.00, 554.37, 659.25], // A major
  ];

  const playChord = useCallback((frequencies: number[], duration: number) => {
    const state = stateRef.current;
    if (!state.audioContext || !state.masterGain) return;

    const ctx = state.audioContext;
    const now = ctx.currentTime;

    frequencies.forEach((freq, index) => {
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(state.masterGain!);
      
      // Use different waveforms for texture
      oscillator.type = index === 0 ? 'sine' : 'triangle';
      oscillator.frequency.value = freq;
      
      // Soft attack and release
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.03, now + 0.1);
      gainNode.gain.setValueAtTime(0.03, now + duration - 0.3);
      gainNode.gain.linearRampToValueAtTime(0, now + duration);
      
      oscillator.start(now);
      oscillator.stop(now + duration);
      
      state.oscillators.push(oscillator);
    });
  }, []);

  const playBassNote = useCallback((frequency: number, duration: number) => {
    const state = stateRef.current;
    if (!state.audioContext || !state.masterGain) return;

    const ctx = state.audioContext;
    const now = ctx.currentTime;

    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(state.masterGain);
    
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency / 2; // One octave lower
    
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.05, now + 0.05);
    gainNode.gain.setValueAtTime(0.05, now + duration - 0.2);
    gainNode.gain.linearRampToValueAtTime(0, now + duration);
    
    oscillator.start(now);
    oscillator.stop(now + duration);
    
    state.oscillators.push(oscillator);
  }, []);

  const playArpeggio = useCallback((frequencies: number[]) => {
    const state = stateRef.current;
    if (!state.audioContext || !state.masterGain) return;

    const ctx = state.audioContext;
    const now = ctx.currentTime;

    frequencies.forEach((freq, index) => {
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(state.masterGain!);
      
      oscillator.type = 'sine';
      oscillator.frequency.value = freq * 2; // Higher octave
      
      const noteStart = now + index * 0.15;
      const noteDuration = 0.3;
      
      gainNode.gain.setValueAtTime(0, noteStart);
      gainNode.gain.linearRampToValueAtTime(0.02, noteStart + 0.02);
      gainNode.gain.linearRampToValueAtTime(0, noteStart + noteDuration);
      
      oscillator.start(noteStart);
      oscillator.stop(noteStart + noteDuration);
      
      state.oscillators.push(oscillator);
    });
  }, []);

  const startMusic = useCallback(() => {
    const state = stateRef.current;
    if (state.isPlaying) return;

    // Create audio context
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.4;
    masterGain.connect(ctx.destination);

    state.audioContext = ctx;
    state.masterGain = masterGain;
    state.isPlaying = true;

    let chordIndex = 0;
    let beat = 0;

    // Main music loop
    const playBeat = () => {
      if (!state.isPlaying) return;

      const chord = chordProgressions[chordIndex];
      
      // Play chord every 4 beats
      if (beat % 4 === 0) {
        playChord(chord, 2);
        playBassNote(chord[0], 2);
      }
      
      // Play arpeggio on beat 2
      if (beat % 4 === 2) {
        playArpeggio(chord);
      }

      beat++;
      
      // Change chord every 8 beats
      if (beat % 8 === 0) {
        chordIndex = (chordIndex + 1) % chordProgressions.length;
      }
    };

    // Start immediately
    playBeat();
    
    // Schedule beats
    state.intervalId = window.setInterval(playBeat, 500);
  }, [chordProgressions, playChord, playBassNote, playArpeggio]);

  const stopMusic = useCallback(() => {
    const state = stateRef.current;
    
    if (state.intervalId) {
      clearInterval(state.intervalId);
      state.intervalId = null;
    }

    // Stop all oscillators
    state.oscillators.forEach(osc => {
      try {
        osc.stop();
      } catch (e) {
        // Already stopped
      }
    });
    state.oscillators = [];

    // Fade out and close context
    if (state.masterGain && state.audioContext) {
      const now = state.audioContext.currentTime;
      state.masterGain.gain.linearRampToValueAtTime(0, now + 0.5);
      
      setTimeout(() => {
        if (state.audioContext) {
          state.audioContext.close();
          state.audioContext = null;
        }
        state.masterGain = null;
      }, 600);
    }

    state.isPlaying = false;
  }, []);

  // Handle music state based on enabled and game running
  useEffect(() => {
    if (enabled && isGameRunning) {
      startMusic();
    } else {
      stopMusic();
    }

    return () => {
      stopMusic();
    };
  }, [enabled, isGameRunning, startMusic, stopMusic]);

  return { isPlaying: stateRef.current.isPlaying };
}