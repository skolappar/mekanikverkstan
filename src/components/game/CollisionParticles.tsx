import React, { useEffect, useState, useCallback } from 'react';

interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  opacity: number;
  life: number;
  maxLife: number;
  type: 'spark' | 'dust' | 'ring' | 'explosion' | 'debris' | 'shockwave';
  rotation: number;
  rotationSpeed: number;
}

interface CollisionEvent {
  x: number;
  y: number;
  velocity: number;
  timestamp: number;
  isExplosion?: boolean;
  explosionType?: 'dynamite' | 'rocket';
}

interface CollisionParticlesProps {
  collisions: CollisionEvent[];
  width: number;
  height: number;
  onScreenShake?: (intensity: number) => void;
}

export const CollisionParticles: React.FC<CollisionParticlesProps> = ({
  collisions,
  width,
  height,
  onScreenShake
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [rings, setRings] = useState<{ id: string; x: number; y: number; size: number; opacity: number; maxSize: number; color: string; isExplosion?: boolean }[]>([]);

  // Spawn explosion particles - much larger bursts
  const spawnExplosion = useCallback((x: number, y: number, type: 'dynamite' | 'rocket') => {
    const newParticles: Particle[] = [];
    const isDynamite = type === 'dynamite';
    
    // Trigger screen shake
    if (onScreenShake) {
      onScreenShake(isDynamite ? 15 : 12);
    }
    
    const particleCount = isDynamite ? 80 : 60;
    
    // Fire/explosion core particles
    for (let i = 0; i < particleCount * 0.5; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      const colors = isDynamite 
        ? ['#ff4500', '#ff6b35', '#ffa500', '#ffcc00', '#ffffff']
        : ['#00bfff', '#4169e1', '#ff4500', '#ffa500', '#ffffff'];
      
      newParticles.push({
        id: `explosion-${Date.now()}-${i}`,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: 6 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: 1,
        life: 1,
        maxLife: 0.4 + Math.random() * 0.4,
        type: 'explosion',
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 30
      });
    }
    
    // Flying debris
    for (let i = 0; i < particleCount * 0.3; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 10;
      const colors = isDynamite 
        ? ['#8b4513', '#654321', '#2f1810', '#4a3c31']
        : ['#708090', '#4a4a4a', '#2f2f2f', '#5c5c5c'];
      
      newParticles.push({
        id: `debris-${Date.now()}-${i}`,
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 3 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: 1,
        life: 1,
        maxLife: 0.8 + Math.random() * 0.6,
        type: 'debris',
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 40
      });
    }
    
    // Smoke clouds
    for (let i = 0; i < particleCount * 0.2; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3;
      
      newParticles.push({
        id: `smoke-${Date.now()}-${i}`,
        x: x + (Math.random() - 0.5) * 40,
        y: y + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 20 + Math.random() * 30,
        color: isDynamite ? '#1a1a1a' : '#4a5568',
        opacity: 0.6 + Math.random() * 0.3,
        life: 1,
        maxLife: 1 + Math.random() * 0.5,
        type: 'dust',
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 3
      });
    }
    
    setParticles(prev => [...prev, ...newParticles]);
    
    // Add multiple shockwave rings
    const ringColor = isDynamite ? '255, 100, 0' : '0, 150, 255';
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        setRings(prev => [...prev, {
          id: `shockwave-${Date.now()}-${i}`,
          x,
          y,
          size: 20,
          opacity: 0.9 - i * 0.2,
          maxSize: 150 + i * 50,
          color: ringColor,
          isExplosion: true
        }]);
      }, i * 50);
    }
  }, [onScreenShake]);

  // Spawn regular collision particles
  const spawnParticles = useCallback((x: number, y: number, velocity: number) => {
    const intensity = Math.min(velocity / 5, 1);
    const particleCount = Math.floor(8 + intensity * 12);
    
    const newParticles: Particle[] = [];
    
    // Sparks - bright, fast-moving
    for (let i = 0; i < particleCount * 0.4; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (2 + Math.random() * 4) * intensity;
      newParticles.push({
        id: `spark-${Date.now()}-${i}`,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: 2 + Math.random() * 3,
        color: ['#fbbf24', '#f59e0b', '#ef4444', '#ffffff'][Math.floor(Math.random() * 4)],
        opacity: 1,
        life: 1,
        maxLife: 0.3 + Math.random() * 0.3,
        type: 'spark',
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 20
      });
    }
    
    // Dust clouds - slower, larger, more transparent
    for (let i = 0; i < particleCount * 0.4; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.5 + Math.random() * 2) * intensity;
      newParticles.push({
        id: `dust-${Date.now()}-${i}`,
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        size: 8 + Math.random() * 12,
        color: ['#94a3b8', '#64748b', '#cbd5e1', '#e2e8f0'][Math.floor(Math.random() * 4)],
        opacity: 0.4 + Math.random() * 0.3,
        life: 1,
        maxLife: 0.5 + Math.random() * 0.5,
        type: 'dust',
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 5
      });
    }
    
    // Impact stars
    for (let i = 0; i < particleCount * 0.2; i++) {
      const angle = (i / (particleCount * 0.2)) * Math.PI * 2;
      const speed = (3 + Math.random() * 2) * intensity;
      newParticles.push({
        id: `star-${Date.now()}-${i}`,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 4 + Math.random() * 4,
        color: '#fef3c7',
        opacity: 1,
        life: 1,
        maxLife: 0.2 + Math.random() * 0.2,
        type: 'spark',
        rotation: Math.random() * 360,
        rotationSpeed: 0
      });
    }
    
    setParticles(prev => [...prev, ...newParticles]);
    
    // Add impact ring for larger collisions
    if (velocity > 3) {
      const ringId = `ring-${Date.now()}`;
      setRings(prev => [...prev, {
        id: ringId,
        x,
        y,
        size: 10,
        opacity: 0.8,
        maxSize: 60 + intensity * 40,
        color: '251, 191, 36'
      }]);
    }
  }, []);

  // Handle new collisions
  useEffect(() => {
    if (collisions.length === 0) return;
    
    const latestCollision = collisions[collisions.length - 1];
    
    if (latestCollision.isExplosion && latestCollision.explosionType) {
      spawnExplosion(latestCollision.x, latestCollision.y, latestCollision.explosionType);
    } else {
      spawnParticles(latestCollision.x, latestCollision.y, latestCollision.velocity);
    }
  }, [collisions, spawnParticles, spawnExplosion]);

  // Animate particles
  useEffect(() => {
    if (particles.length === 0 && rings.length === 0) return;
    
    let animationId: number;
    let lastTime = performance.now();
    
    const animate = (currentTime: number) => {
      const deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;
      
      // Update particles
      setParticles(prev => {
        const updated = prev
          .map(p => {
            const gravity = p.type === 'debris' ? 0.25 : p.type === 'explosion' ? 0.1 : 0.15;
            const airResistance = p.type === 'debris' ? 0.97 : 0.98;
            
            return {
              ...p,
              x: p.x + p.vx,
              y: p.y + p.vy,
              vy: p.vy + gravity,
              vx: p.vx * airResistance,
              life: p.life - deltaTime / p.maxLife,
              opacity: p.type === 'dust' 
                ? p.opacity * 0.97 
                : p.type === 'explosion'
                  ? Math.max(0, p.life * 1.2)
                  : Math.max(0, p.life),
              rotation: p.rotation + p.rotationSpeed,
              size: p.type === 'dust' 
                ? p.size * 1.02 
                : p.type === 'explosion'
                  ? p.size * 0.96
                  : p.size * 0.98
            };
          })
          .filter(p => p.life > 0 && p.opacity > 0.01);
        
        return updated;
      });
      
      // Update rings
      setRings(prev => {
        const updated = prev
          .map(r => ({
            ...r,
            size: r.size + (r.isExplosion ? 8 : 4),
            opacity: r.opacity * (r.isExplosion ? 0.92 : 0.9)
          }))
          .filter(r => r.opacity > 0.05 && r.size < r.maxSize);
        
        return updated;
      });
      
      if (particles.length > 0 || rings.length > 0) {
        animationId = requestAnimationFrame(animate);
      }
    };
    
    animationId = requestAnimationFrame(animate);
    
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [particles.length, rings.length]);

  return (
    <div 
      className="absolute inset-0 pointer-events-none overflow-hidden"
      style={{ width, height }}
    >
      {/* Impact and explosion rings */}
      {rings.map(ring => (
        <div
          key={ring.id}
          className="absolute rounded-full"
          style={{
            left: ring.x,
            top: ring.y,
            width: ring.size,
            height: ring.size,
            transform: 'translate(-50%, -50%)',
            border: `${ring.isExplosion ? 4 : 2}px solid rgba(${ring.color}, ${ring.opacity})`,
            boxShadow: ring.isExplosion 
              ? `0 0 ${ring.size / 2}px rgba(${ring.color}, ${ring.opacity * 0.8}), inset 0 0 ${ring.size / 4}px rgba(${ring.color}, ${ring.opacity * 0.3})`
              : `0 0 ${ring.size / 4}px rgba(${ring.color}, ${ring.opacity * 0.5})`,
            background: ring.isExplosion
              ? `radial-gradient(circle, rgba(${ring.color}, ${ring.opacity * 0.2}) 0%, transparent 60%)`
              : `radial-gradient(circle, rgba(${ring.color}, ${ring.opacity * 0.1}) 0%, transparent 70%)`
          }}
        />
      ))}
      
      {/* Particles */}
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute"
          style={{
            left: particle.x,
            top: particle.y,
            width: particle.size,
            height: particle.size,
            transform: `translate(-50%, -50%) rotate(${particle.rotation}deg)`,
            opacity: particle.opacity,
            ...(particle.type === 'spark' ? {
              background: particle.color,
              borderRadius: '50%',
              boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`
            } : particle.type === 'explosion' ? {
              background: `radial-gradient(circle, ${particle.color} 0%, transparent 70%)`,
              borderRadius: '50%',
              boxShadow: `0 0 ${particle.size * 3}px ${particle.color}, 0 0 ${particle.size}px ${particle.color}`
            } : particle.type === 'debris' ? {
              background: particle.color,
              borderRadius: '2px',
              boxShadow: `0 2px 4px rgba(0,0,0,0.5)`
            } : particle.type === 'dust' ? {
              background: `radial-gradient(circle, ${particle.color} 0%, transparent 70%)`,
              borderRadius: '50%',
              filter: 'blur(2px)'
            } : {})
          }}
        />
      ))}
    </div>
  );
};
