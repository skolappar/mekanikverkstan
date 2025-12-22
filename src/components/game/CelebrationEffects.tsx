import React, { useEffect, useRef, useCallback } from 'react';
import { useGameSounds } from '@/hooks/useGameSounds';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
  rotationSpeed: number;
  life: number;
  maxLife: number;
  type: 'confetti' | 'spark' | 'star';
  shape: 'rect' | 'circle' | 'star';
}

interface Firework {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  color: string;
  exploded: boolean;
  trail: { x: number; y: number; alpha: number }[];
}

interface CelebrationEffectsProps {
  active: boolean;
  stars: number;
}

const CONFETTI_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
];

const FIREWORK_COLORS = [
  '#FF4757', '#3742FA', '#2ED573', '#FFA502', '#FF6B81',
  '#70A1FF', '#7BED9F', '#ECCC68'
];

export const CelebrationEffects: React.FC<CelebrationEffectsProps> = ({ active, stars }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const fireworksRef = useRef<Firework[]>([]);
  const animationRef = useRef<number>();
  const lastSpawnRef = useRef(0);
  const lastConfettiSoundRef = useRef(0);
  const { playSound } = useGameSounds(true);
  const spawnConfetti = useCallback((count: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI * 2);
      const speed = 3 + Math.random() * 5;
      const shapes: ('rect' | 'circle' | 'star')[] = ['rect', 'rect', 'rect', 'circle', 'star'];
      
      particlesRef.current.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 100,
        vx: Math.cos(angle) * speed * 0.3,
        vy: 2 + Math.random() * 3,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        size: 6 + Math.random() * 8,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.3,
        life: 1,
        maxLife: 1,
        type: 'confetti',
        shape: shapes[Math.floor(Math.random() * shapes.length)]
      });
    }
  }, []);

  const spawnFirework = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    playSound('firework');

    fireworksRef.current.push({
      x: 50 + Math.random() * (canvas.width - 100),
      y: canvas.height,
      targetY: 100 + Math.random() * (canvas.height * 0.4),
      vy: -8 - Math.random() * 4,
      color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
      exploded: false,
      trail: []
    });
  }, [playSound]);

  const explodeFirework = useCallback((firework: Firework) => {
    playSound('fireworkBurst');
    
    const particleCount = 50 + Math.floor(Math.random() * 30);
    
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 + Math.random() * 0.5;
      const speed = 2 + Math.random() * 4;
      
      particlesRef.current.push({
        x: firework.x,
        y: firework.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: firework.color,
        size: 2 + Math.random() * 3,
        rotation: 0,
        rotationSpeed: 0,
        life: 1,
        maxLife: 1,
        type: 'spark',
        shape: 'circle'
      });
    }

    // Add star burst for extra flair
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const speed = 5 + Math.random() * 2;
      
      particlesRef.current.push({
        x: firework.x,
        y: firework.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: '#FFFFFF',
        size: 4 + Math.random() * 2,
        rotation: 0,
        rotationSpeed: 0.1,
        life: 1,
        maxLife: 1,
        type: 'star',
        shape: 'star'
      });
    }
  }, [playSound]);

  const drawStar = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const r = i === 0 ? size : size;
      if (i === 0) {
        ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
      } else {
        ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
      }
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }, []);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const now = Date.now();

    // Spawn confetti continuously
    if (now - lastSpawnRef.current > 100) {
      spawnConfetti(3);
      lastSpawnRef.current = now;
    }

    // Play confetti sound occasionally (every 500ms)
    if (now - lastConfettiSoundRef.current > 500) {
      playSound('confetti');
      lastConfettiSoundRef.current = now;
    }

    // Spawn fireworks occasionally (more for higher stars)
    if (Math.random() < 0.02 * stars) {
      spawnFirework();
    }

    // Update and draw fireworks
    fireworksRef.current = fireworksRef.current.filter(fw => {
      if (!fw.exploded) {
        fw.trail.push({ x: fw.x, y: fw.y, alpha: 1 });
        if (fw.trail.length > 10) fw.trail.shift();
        
        fw.y += fw.vy;
        fw.vy += 0.1; // gravity
        
        // Draw trail
        fw.trail.forEach((t, i) => {
          const alpha = (i / fw.trail.length) * 0.5;
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 2, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Draw firework head
        ctx.fillStyle = fw.color;
        ctx.shadowColor = fw.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        if (fw.y <= fw.targetY || fw.vy >= 0) {
          fw.exploded = true;
          explodeFirework(fw);
        }
        return true;
      }
      return false;
    });

    // Update and draw particles
    particlesRef.current = particlesRef.current.filter(p => {
      // Update physics
      p.vy += p.type === 'confetti' ? 0.05 : 0.08;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      
      if (p.type !== 'confetti') {
        p.life -= 0.015;
      } else if (p.y > canvas.height + 50) {
        return false;
      }

      const alpha = p.type === 'confetti' ? 1 : p.life;
      
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      
      if (p.type === 'spark' || p.type === 'star') {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
      }

      if (p.shape === 'star') {
        drawStar(ctx, p.x, p.y, p.size, p.rotation);
      } else if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      
      ctx.restore();

      return p.life > 0;
    });

    animationRef.current = requestAnimationFrame(animate);
  }, [spawnConfetti, spawnFirework, explodeFirework, drawStar, stars, playSound]);

  useEffect(() => {
    if (!active) {
      particlesRef.current = [];
      fireworksRef.current = [];
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    updateSize();
    window.addEventListener('resize', updateSize);

    // Initial burst
    spawnConfetti(50);
    for (let i = 0; i < 3 + stars; i++) {
      setTimeout(() => spawnFirework(), i * 200);
    }

    animate();

    return () => {
      window.removeEventListener('resize', updateSize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [active, animate, spawnConfetti, spawnFirework, stars]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      style={{ mixBlendMode: 'screen' }}
    />
  );
};
