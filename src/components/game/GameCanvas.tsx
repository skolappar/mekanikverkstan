import React, { useRef, useEffect, useState, useCallback } from 'react';
import Matter from 'matter-js';
import { PlacedPart, GameStatus } from '@/hooks/useGameState';
import { PartDefinition } from '@/lib/parts';
import { cn } from '@/lib/utils';
import { PartVisual } from './PartVisual';
import { CollisionParticles } from './CollisionParticles';
import { useHapticFeedback } from '@/hooks/useHapticFeedback';
import { Maximize2, RotateCw } from 'lucide-react';

const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

interface CollisionEvent {
  x: number;
  y: number;
  velocity: number;
  timestamp: number;
  isExplosion?: boolean;
  explosionType?: 'dynamite' | 'rocket';
}

interface GameCanvasProps {
  width: number;
  height: number;
  placedParts: PlacedPart[];
  selectedPartId: string | null;
  status: GameStatus;
  simulationSpeed: number;
  onSelectPart: (id: string | null) => void;
  onUpdatePart: (id: string, updates: Partial<PlacedPart>) => void;
  onRemovePart: (id: string) => void;
  onDropPart?: (partDef: PartDefinition, x: number, y: number) => void;
  onBucketCatch?: (partId: string) => void;
  onCollision?: (velocity: number) => void;
  /** A part picked up from the parts box: the next tap on the field puts it there. */
  armedPart?: PartDefinition | null;
  onPlaceArmed?: (x: number, y: number) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  width,
  height,
  placedParts,
  selectedPartId,
  status,
  simulationSpeed,
  onSelectPart,
  onUpdatePart,
  onRemovePart,
  onDropPart,
  onBucketCatch,
  onCollision,
  armedPart,
  onPlaceArmed
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  // Callbacks and parts read through refs, so a re-render of the page never rebuilds the physics world mid-run.
  const onBucketCatchRef = useRef(onBucketCatch);
  onBucketCatchRef.current = onBucketCatch;
  const onCollisionRef = useRef(onCollision);
  onCollisionRef.current = onCollision;
  const placedPartsRef = useRef(placedParts);
  placedPartsRef.current = placedParts;
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const bodiesMapRef = useRef<Map<string, Matter.Body>>(new Map());
  const [isDragging, setIsDragging] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const initialPositionsRef = useRef<Map<string, { x: number; y: number; angle: number }>>(new Map());
  const ROTATION_HANDLE_DISTANCE = 50;
  const { vibrateOnRotate, vibrateOnSelect, vibrateOnDelete } = useHapticFeedback();
  const lastRotationAngleRef = useRef<number | null>(null);

  // Touch gesture state for pinch-to-zoom, two-finger pan, and rotation
  const [scale, setScale] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  
  // Live physics positions and velocities for simulation rendering
  const [livePositions, setLivePositions] = useState<Map<string, { x: number; y: number; angle: number; vx: number; vy: number }>>(new Map());
  
  // Collision events for particle effects
  const [collisionEvents, setCollisionEvents] = useState<CollisionEvent[]>([]);
  
  // Screen shake effect
  const [screenShake, setScreenShake] = useState({ x: 0, y: 0 });
  const shakeTimeoutRef = useRef<number | null>(null);
  
  // Handle screen shake
  const handleScreenShake = useCallback((intensity: number) => {
    let shakeCount = 0;
    const maxShakes = 8;
    
    const shake = () => {
      if (shakeCount >= maxShakes) {
        setScreenShake({ x: 0, y: 0 });
        return;
      }
      
      const decay = 1 - (shakeCount / maxShakes);
      const currentIntensity = intensity * decay;
      
      setScreenShake({
        x: (Math.random() - 0.5) * currentIntensity * 2,
        y: (Math.random() - 0.5) * currentIntensity * 2
      });
      
      shakeCount++;
      shakeTimeoutRef.current = window.setTimeout(shake, 50);
    };
    
    if (shakeTimeoutRef.current) {
      clearTimeout(shakeTimeoutRef.current);
    }
    shake();
  }, []);

  const touchStateRef = useRef<{
    initialDistance: number;
    initialScale: number;
    initialPan: { x: number; y: number };
    initialMidpoint: { x: number; y: number };
    initialAngle: number;
    initialPartAngle: number;
    isGesturing: boolean;
    isRotatingPart: boolean;
    rotatingPartId: string | null;
  }>({
    initialDistance: 0,
    initialScale: 1,
    initialPan: { x: 0, y: 0 },
    initialMidpoint: { x: 0, y: 0 },
    initialAngle: 0,
    initialPartAngle: 0,
    isGesturing: false,
    isRotatingPart: false,
    rotatingPartId: null
  });

  // Initialize physics engine
  useEffect(() => {
    if (!containerRef.current) return;

    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 1 }
    });
    engineRef.current = engine;

    const render = Matter.Render.create({
      element: containerRef.current,
      engine: engine,
      options: {
        width,
        height,
        wireframes: false,
        background: 'transparent',
        pixelRatio: window.devicePixelRatio || 1
      }
    });
    renderRef.current = render;

    const runner = Matter.Runner.create();
    runnerRef.current = runner;

    // Add floor and walls
    const walls = [
      Matter.Bodies.rectangle(width / 2, height + 25, width + 100, 50, {
        isStatic: true,
        render: { fillStyle: '#64748b' },
        label: 'wall-floor'
      }),
      Matter.Bodies.rectangle(-25, height / 2, 50, height, {
        isStatic: true,
        render: { fillStyle: '#64748b' },
        label: 'wall-left'
      }),
      Matter.Bodies.rectangle(width + 25, height / 2, 50, height, {
        isStatic: true,
        render: { fillStyle: '#64748b' },
        label: 'wall-right'
      })
    ];
    Matter.Composite.add(engine.world, walls);

    // Collision detection for buckets, sounds, particles, and explosions
    Matter.Events.on(engine, 'collisionStart', (event) => {
      event.pairs.forEach(pair => {
        const isBucketA = pair.bodyA.label?.startsWith('bucket-');
        const isBucketB = pair.bodyB.label?.startsWith('bucket-');

        if ((isBucketA || isBucketB) && onBucketCatchRef.current) {
          const otherBody = isBucketA ? pair.bodyB : pair.bodyA;
          if (otherBody.label && !otherBody.label.startsWith('wall') && !otherBody.label.startsWith('bucket-')) {
            onBucketCatchRef.current(otherBody.label);
          }
        }

        // Calculate collision velocity for sound and particles
        const relativeVelocity = Math.sqrt(
          Math.pow(pair.bodyA.velocity.x - pair.bodyB.velocity.x, 2) +
          Math.pow(pair.bodyA.velocity.y - pair.bodyB.velocity.y, 2)
        );
        
        onCollisionRef.current?.(relativeVelocity);
        
        // Check for explosive parts (dynamite or rocket)
        const checkExplosive = (body: Matter.Body): { isExplosive: boolean; type: 'dynamite' | 'rocket' | null } => {
          const partId = body.label?.replace('bucket-', '');
          const part = placedPartsRef.current.find(p => p.id === partId);
          if (part?.partDef.id === 'dynamite') return { isExplosive: true, type: 'dynamite' };
          if (part?.partDef.id === 'rocket') return { isExplosive: true, type: 'rocket' };
          return { isExplosive: false, type: null };
        };
        
        const explosiveA = checkExplosive(pair.bodyA);
        const explosiveB = checkExplosive(pair.bodyB);
        
        const collisionPoint = pair.collision?.supports?.[0] || {
          x: (pair.bodyA.position.x + pair.bodyB.position.x) / 2,
          y: (pair.bodyA.position.y + pair.bodyB.position.y) / 2
        };
        
        // Trigger explosion for dynamite or rocket collisions (with sufficient velocity)
        if ((explosiveA.isExplosive || explosiveB.isExplosive) && relativeVelocity > 3) {
          const explosionType = explosiveA.type || explosiveB.type;
          
          setCollisionEvents(prev => [...prev.slice(-20), {
            x: collisionPoint.x,
            y: collisionPoint.y,
            velocity: relativeVelocity,
            timestamp: Date.now(),
            isExplosion: true,
            explosionType: explosionType!
          }]);
        }
        // Regular collision particles
        else if (relativeVelocity > 2) {
          setCollisionEvents(prev => [...prev.slice(-20), {
            x: collisionPoint.x,
            y: collisionPoint.y,
            velocity: relativeVelocity,
            timestamp: Date.now()
          }]);
        }
      });
    });

    Matter.Render.run(render);

    return () => {
      Matter.Render.stop(render);
      Matter.Runner.stop(runner);
      Matter.Engine.clear(engine);
      render.canvas.remove();
      bodiesMapRef.current.clear();
    };
  }, [width, height]);

  // Create body for a part
  const createBody = useCallback((part: PlacedPart) => {
    const { partDef, x, y, angle, id } = part;
    let body: Matter.Body;

    // Make physics bodies invisible - we render custom visuals instead
    const renderOptions = {
      fillStyle: 'transparent',
      strokeStyle: 'transparent',
      lineWidth: 0,
      visible: false
    };

    if (partDef.isCircle && partDef.radius) {
      body = Matter.Bodies.circle(x, y, partDef.radius, {
        isStatic: partDef.isStatic || false,
        restitution: partDef.restitution || 0.5,
        friction: partDef.friction || 0.5,
        density: partDef.density || 0.001,
        isSensor: partDef.isSensor || false,
        angle: angle * (Math.PI / 180),
        label: partDef.specialBehavior === 'bucket' ? `bucket-${id}` : id,
        render: renderOptions
      });
    } else {
      body = Matter.Bodies.rectangle(x, y, partDef.width, partDef.height, {
        isStatic: partDef.isStatic || false,
        restitution: partDef.restitution || 0.5,
        friction: partDef.friction || 0.5,
        density: partDef.density || 0.001,
        isSensor: partDef.isSensor || false,
        angle: angle * (Math.PI / 180),
        label: partDef.specialBehavior === 'bucket' ? `bucket-${id}` : id,
        render: renderOptions
      });
    }

    return body;
  }, []);

  // Sync parts with physics world
  useEffect(() => {
    if (!engineRef.current) return;

    const engine = engineRef.current;
    const currentIds = new Set(placedParts.map(p => p.id));

    // Remove bodies that no longer exist
    bodiesMapRef.current.forEach((body, id) => {
      if (!currentIds.has(id)) {
        Matter.Composite.remove(engine.world, body);
        bodiesMapRef.current.delete(id);
      }
    });

    // Add or update bodies
    placedParts.forEach(part => {
      const existingBody = bodiesMapRef.current.get(part.id);
      if (!existingBody) {
        const body = createBody(part);
        Matter.Composite.add(engine.world, body);
        bodiesMapRef.current.set(part.id, body);
      } else if (status === 'editing') {
        Matter.Body.setPosition(existingBody, { x: part.x, y: part.y });
        Matter.Body.setAngle(existingBody, part.angle * (Math.PI / 180));
        Matter.Body.setVelocity(existingBody, { x: 0, y: 0 });
        Matter.Body.setAngularVelocity(existingBody, 0);
      }
    });
  }, [placedParts, status, createBody]);

  // Handle simulation state changes
  useEffect(() => {
    if (!runnerRef.current || !engineRef.current) return;

    const runner = runnerRef.current;
    const engine = engineRef.current;

    if (status === 'running') {
      // Store initial positions before starting
      initialPositionsRef.current.clear();
      placedParts.forEach(part => {
        initialPositionsRef.current.set(part.id, { x: part.x, y: part.y, angle: part.angle });
      });
      Matter.Runner.run(runner, engine);
    } else if (status === 'paused' || status === 'won') {
      // A won machine stays where it ended, so the child sees what worked.
      Matter.Runner.stop(runner);
    } else if (status === 'editing') {
      Matter.Runner.stop(runner);
      // Reset positions
      placedParts.forEach(part => {
        const body = bodiesMapRef.current.get(part.id);
        const initial = initialPositionsRef.current.get(part.id);
        if (body && initial) {
          Matter.Body.setPosition(body, { x: initial.x, y: initial.y });
          Matter.Body.setAngle(body, initial.angle * (Math.PI / 180));
          Matter.Body.setVelocity(body, { x: 0, y: 0 });
          Matter.Body.setAngularVelocity(body, 0);
        }
      });
    }
  }, [status, placedParts]);

  // Handle speed changes
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.timing.timeScale = simulationSpeed;
    }
  }, [simulationSpeed]);

  // Live position and velocity synchronization during simulation
  useEffect(() => {
    if (status !== 'running' && status !== 'paused' && status !== 'won') {
      setLivePositions(new Map());
      return;
    }

    let animationId: number;
    
    const updatePositions = () => {
      const newPositions = new Map<string, { x: number; y: number; angle: number; vx: number; vy: number }>();
      
      bodiesMapRef.current.forEach((body, id) => {
        newPositions.set(id, {
          x: body.position.x,
          y: body.position.y,
          angle: body.angle * (180 / Math.PI),
          vx: body.velocity.x,
          vy: body.velocity.y
        });
      });
      
      setLivePositions(newPositions);
      
      if (status === 'running') {
        animationId = requestAnimationFrame(updatePositions);
      }
    };
    
    // Initial sync
    updatePositions();
    
    if (status === 'running') {
      animationId = requestAnimationFrame(updatePositions);
    }
    
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [status]);

  // Apply special behaviors during simulation
  useEffect(() => {
    if (!engineRef.current) return;

    const engine = engineRef.current;

    const handleBeforeUpdate = () => {
      if (status !== 'running') return;

      bodiesMapRef.current.forEach((body) => {
        const part = placedParts.find(p => p.id === body.label || `bucket-${p.id}` === body.label);
        if (!part) return;

        // Balloon behavior - float upward
        if (part.partDef.specialBehavior === 'balloon') {
          Matter.Body.applyForce(body, body.position, { x: 0, y: -0.0008 });
        }

        // Conveyor behavior
        if (part.partDef.specialBehavior === 'conveyor-left' || part.partDef.specialBehavior === 'conveyor-right') {
          const direction = part.partDef.specialBehavior === 'conveyor-left' ? -1 : 1;
          const topY = body.position.y - part.partDef.height / 2;
          
          bodiesMapRef.current.forEach((otherBody) => {
            if (otherBody === body) return;
            if (otherBody.isStatic) return;
            
            const otherBottom = otherBody.position.y + 20;
            const isOnTop = Math.abs(otherBottom - topY) < 10 &&
                           Math.abs(otherBody.position.x - body.position.x) < part.partDef.width / 2;
            
            if (isOnTop) {
              Matter.Body.applyForce(otherBody, otherBody.position, { x: direction * 0.0003, y: 0 });
            }
          });
        }

        // Fan behavior
        if (part.partDef.specialBehavior === 'fan') {
          const fanX = body.position.x;
          const fanY = body.position.y;
          
          bodiesMapRef.current.forEach((otherBody) => {
            if (otherBody === body) return;
            if (otherBody.isStatic) return;
            
            const dx = otherBody.position.x - fanX;
            const dy = otherBody.position.y - fanY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 150 && dist > 0) {
              const force = 0.0002 * (1 - dist / 150);
              Matter.Body.applyForce(otherBody, otherBody.position, {
                x: (dx / dist) * force,
                y: -0.0001
              });
            }
          });
        }

        // Spring behavior
        if (part.partDef.specialBehavior === 'spring' || part.partDef.restitution && part.partDef.restitution > 1.5) {
          // Springs are handled via high restitution
        }
      });
    };

    Matter.Events.on(engine, 'beforeUpdate', handleBeforeUpdate);

    return () => {
      Matter.Events.off(engine, 'beforeUpdate', handleBeforeUpdate);
    };
  }, [status, placedParts]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== 'editing') return;
      
      // Delete or Backspace - remove selected part
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedPartId) {
        const part = placedParts.find(p => p.id === selectedPartId);
        if (part && !part.isLocked) {
          e.preventDefault();
          onRemovePart(selectedPartId);
        }
      }
      
      // R - rotate 15 degrees (Shift+R for -15 degrees)
      if (e.key === 'r' || e.key === 'R') {
        if (selectedPartId) {
          const part = placedParts.find(p => p.id === selectedPartId);
          if (part && !part.isLocked) {
            e.preventDefault();
            const delta = e.shiftKey ? -15 : 15;
            onUpdatePart(selectedPartId, { angle: part.angle + delta });
          }
        }
      }
      
      // Escape - deselect
      if (e.key === 'Escape') {
        onSelectPart(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, selectedPartId, placedParts, onRemovePart, onUpdatePart, onSelectPart]);

  // Convert screen coordinates to canvas coordinates - simple since container has no transform
  const screenToCanvas = useCallback((clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    
    // The field has a fixed logical size and is scaled to fit the screen.
    const sx = rect.width ? width / rect.width : 1;
    const sy = rect.height ? height / rect.height : 1;
    return {
      x: (clientX - rect.left) * sx,
      y: (clientY - rect.top) * sy
    };
  }, [width, height]);

  // Handle mouse/touch interactions
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (status !== 'editing') return;

    const { x, y } = screenToCanvas(e.clientX, e.clientY);

    // Tap-to-place: a part picked up from the parts box lands where the field is tapped.
    if (armedPart && onPlaceArmed) {
      onPlaceArmed(x, y);
      return;
    }

    // Check if clicking on rotation handle of selected part
    if (selectedPartId) {
      const selectedPart = placedParts.find(p => p.id === selectedPartId);
      if (selectedPart && !selectedPart.isLocked) {
        const angleRad = selectedPart.angle * (Math.PI / 180);
        const handleX = selectedPart.x + Math.sin(angleRad) * ROTATION_HANDLE_DISTANCE;
        const handleY = selectedPart.y - Math.cos(angleRad) * ROTATION_HANDLE_DISTANCE;
        const distToHandle = Math.sqrt((x - handleX) ** 2 + (y - handleY) ** 2);
        
        if (distToHandle < 20) {
          setIsRotating(true);
          return;
        }
      }
    }

    // Find clicked part with improved hit detection
    for (let i = placedParts.length - 1; i >= 0; i--) {
      const part = placedParts[i];
      if (part.isLocked) continue;

      const padding = 8; // Extra tolerance for easier grabbing
      
      // For circles, use distance-based detection
      if (part.partDef.isCircle && part.partDef.radius) {
        const dist = Math.sqrt((x - part.x) ** 2 + (y - part.y) ** 2);
        if (dist <= part.partDef.radius + padding) {
          onSelectPart(part.id);
          vibrateOnSelect();
          setIsDragging(true);
          setDragOffset({ x: part.x - x, y: part.y - y });
          return;
        }
      } else {
        // For rectangles, account for rotation
        const angleRad = -part.angle * (Math.PI / 180);
        const cos = Math.cos(angleRad);
        const sin = Math.sin(angleRad);
        
        // Transform point into part's local coordinate system
        const dx = x - part.x;
        const dy = y - part.y;
        const localX = dx * cos - dy * sin;
        const localY = dx * sin + dy * cos;
        
        const halfW = part.partDef.width / 2 + padding;
        const halfH = part.partDef.height / 2 + padding;
        
        if (Math.abs(localX) <= halfW && Math.abs(localY) <= halfH) {
          onSelectPart(part.id);
          vibrateOnSelect();
          setIsDragging(true);
          setDragOffset({ x: part.x - x, y: part.y - y });
          return;
        }
      }
    }

    onSelectPart(null);
  }, [status, placedParts, selectedPartId, onSelectPart, ROTATION_HANDLE_DISTANCE, screenToCanvas, vibrateOnSelect, armedPart, onPlaceArmed]);

  // Handle rotation
  const handleRotationMove = useCallback((e: React.PointerEvent) => {
    if (!isRotating || !selectedPartId || status !== 'editing') return;

    const part = placedParts.find(p => p.id === selectedPartId);
    if (!part) return;

    const { x, y } = screenToCanvas(e.clientX, e.clientY);

    // Calculate angle from part center to mouse position
    const dx = x - part.x;
    const dy = y - part.y;
    let angle = Math.atan2(dx, -dy) * (180 / Math.PI);
    
    // Snap to 15-degree increments when shift is held
    if (e.shiftKey) {
      angle = Math.round(angle / 15) * 15;
    }

    onUpdatePart(selectedPartId, { angle });
  }, [isRotating, selectedPartId, status, placedParts, onUpdatePart, screenToCanvas]);

  const handlePointerMoveAll = useCallback((e: React.PointerEvent) => {
    if (isRotating) {
      handleRotationMove(e);
    } else {
      // Original drag logic
      if (!isDragging || !selectedPartId || status !== 'editing') return;

      const { x: canvasX, y: canvasY } = screenToCanvas(e.clientX, e.clientY);
      const x = canvasX + dragOffset.x;
      const y = canvasY + dragOffset.y;

      const part = placedParts.find(p => p.id === selectedPartId);
      if (!part) return;

      const halfW = part.partDef.width / 2;
      const halfH = part.partDef.height / 2;

      const clampedX = Math.max(halfW, Math.min(width - halfW, x));
      const clampedY = Math.max(halfH, Math.min(height - halfH, y));

      onUpdatePart(selectedPartId, { x: clampedX, y: clampedY });
    }
  }, [isRotating, isDragging, selectedPartId, status, dragOffset, width, height, placedParts, onUpdatePart, handleRotationMove, screenToCanvas]);

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
    setIsRotating(false);
  }, []);

  // Handle drag and drop from parts palette
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (status !== 'editing' || !onDropPart) return;

    const partData = e.dataTransfer.getData('application/json');
    if (!partData) return;

    try {
      const partDef: PartDefinition = JSON.parse(partData);
      const { x, y } = screenToCanvas(e.clientX, e.clientY);

      onDropPart(partDef, x, y);
    } catch (err) {
      console.error('Failed to parse dropped part:', err);
    }
  }, [status, onDropPart, screenToCanvas]);

  // Touch gesture handlers for pinch-to-zoom, two-finger pan, and rotation
  const getDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const getMidpoint = (touches: React.TouchList) => ({
    x: (touches[0].clientX + touches[1].clientX) / 2,
    y: (touches[0].clientY + touches[1].clientY) / 2
  });

  const getAngle = (touches: React.TouchList) => {
    const dx = touches[1].clientX - touches[0].clientX;
    const dy = touches[1].clientY - touches[0].clientY;
    return Math.atan2(dy, dx) * (180 / Math.PI);
  };

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const distance = getDistance(e.touches);
      const midpoint = getMidpoint(e.touches);
      const angle = getAngle(e.touches);
      
      // Check if we're touching a selected part for rotation
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect && selectedPartId && status === 'editing') {
        const canvasMidX = midpoint.x - rect.left;
        const canvasMidY = midpoint.y - rect.top;
        
        const selectedPart = placedParts.find(p => p.id === selectedPartId);
        if (selectedPart && !selectedPart.isLocked) {
          // Check if midpoint is near the part
          const distToPart = Math.sqrt(
            Math.pow(canvasMidX - selectedPart.x, 2) + 
            Math.pow(canvasMidY - selectedPart.y, 2)
          );
          const partRadius = Math.max(selectedPart.partDef.width, selectedPart.partDef.height) / 2 + 60;
          
          if (distToPart < partRadius) {
            // Rotate this part
            touchStateRef.current = {
              initialDistance: distance,
              initialScale: scale,
              initialPan: { ...panOffset },
              initialMidpoint: midpoint,
              initialAngle: angle,
              initialPartAngle: selectedPart.angle,
              isGesturing: true,
              isRotatingPart: true,
              rotatingPartId: selectedPart.id
            };
            return;
          }
        }
      }
      
      // Default: pinch-to-zoom and pan
      touchStateRef.current = {
        initialDistance: distance,
        initialScale: scale,
        initialPan: { ...panOffset },
        initialMidpoint: midpoint,
        initialAngle: angle,
        initialPartAngle: 0,
        isGesturing: true,
        isRotatingPart: false,
        rotatingPartId: null
      };
    }
  }, [scale, panOffset, selectedPartId, status, placedParts]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && touchStateRef.current.isGesturing) {
      e.preventDefault();
      
      const currentDistance = getDistance(e.touches);
      const currentMidpoint = getMidpoint(e.touches);
      const currentAngle = getAngle(e.touches);
      
      // If rotating a part
      if (touchStateRef.current.isRotatingPart && touchStateRef.current.rotatingPartId) {
        const angleDelta = currentAngle - touchStateRef.current.initialAngle;
        const newPartAngle = touchStateRef.current.initialPartAngle + angleDelta;
        
        // Vibrate every 15 degrees of rotation
        const snappedAngle = Math.round(newPartAngle / 15) * 15;
        if (lastRotationAngleRef.current !== snappedAngle) {
          vibrateOnRotate();
          lastRotationAngleRef.current = snappedAngle;
        }
        
        onUpdatePart(touchStateRef.current.rotatingPartId, { angle: newPartAngle });
        return;
      }
      
      // Calculate new scale (pinch-to-zoom)
      const scaleRatio = currentDistance / touchStateRef.current.initialDistance;
      const newScale = Math.min(3, Math.max(0.5, touchStateRef.current.initialScale * scaleRatio));
      
      // Calculate pan offset (two-finger pan)
      const dx = currentMidpoint.x - touchStateRef.current.initialMidpoint.x;
      const dy = currentMidpoint.y - touchStateRef.current.initialMidpoint.y;
      
      setScale(newScale);
      setPanOffset({
        x: touchStateRef.current.initialPan.x + dx,
        y: touchStateRef.current.initialPan.y + dy
      });
    }
  }, [onUpdatePart, vibrateOnRotate]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      touchStateRef.current.isGesturing = false;
      touchStateRef.current.isRotatingPart = false;
      touchStateRef.current.rotatingPartId = null;
    }
  }, []);

  const resetZoom = useCallback(() => {
    setScale(1);
    setPanOffset({ x: 0, y: 0 });
  }, []);

  return (
    <div className="relative">
      {/* Zoom controls */}
      {(scale !== 1 || panOffset.x !== 0 || panOffset.y !== 0) && (
        <button
          onClick={resetZoom}
          className="absolute top-2 right-2 z-20 flex min-h-[52px] items-center gap-2 rounded-btn border border-line bg-white px-4 text-[15px] font-semibold text-ink shadow-skol1 touch-manipulation"
        >
          <Maximize2 className="h-5 w-5" /> Visa hela planen
        </button>
      )}
      
      {/* Zoom indicator */}
      {scale !== 1 && (
        <div className="absolute top-2 left-2 z-20 rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink shadow-skol1 tabular-nums">
          {Math.round(scale * 100)}%
        </div>
      )}

      <div
        ref={containerRef}
        className={cn(
          "relative overflow-hidden",
          "bg-[linear-gradient(180deg,#fdfcf9_0%,#f8f4ec_70%,#efe8dc_100%)]",
          "select-none touch-none",
          status === 'editing' ? (armedPart ? 'cursor-copy' : 'cursor-crosshair') : 'cursor-default'
        )}
        style={{ 
          width, 
          height,
          transform: `translate(${screenShake.x}px, ${screenShake.y}px)`
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMoveAll}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
      {/* Grid overlay for editing */}
      {status === 'editing' && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(to right, #e7e2d9 1px, transparent 1px), linear-gradient(to bottom, #e7e2d9 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />
      )}

      {/* Selection highlight with rotation handle */}
      {selectedPartId && status === 'editing' && (
        <>
          {placedParts.filter(p => p.id === selectedPartId && !p.isLocked).map(part => {
            const angleRad = part.angle * (Math.PI / 180);
            const handleX = Math.sin(angleRad) * ROTATION_HANDLE_DISTANCE;
            const handleY = -Math.cos(angleRad) * ROTATION_HANDLE_DISTANCE;
            
            return (
              <div key={`selection-${part.id}`}>
                {/* Selection border - adapts to circles */}
                <div
                  className="absolute border-2 border-[#16a34a] pointer-events-none"
                  style={{
                    left: part.x - (part.partDef.isCircle && part.partDef.radius 
                      ? part.partDef.radius + 4 
                      : part.partDef.width / 2 + 4),
                    top: part.y - (part.partDef.isCircle && part.partDef.radius 
                      ? part.partDef.radius + 4 
                      : part.partDef.height / 2 + 4),
                    width: part.partDef.isCircle && part.partDef.radius 
                      ? part.partDef.radius * 2 + 8 
                      : part.partDef.width + 8,
                    height: part.partDef.isCircle && part.partDef.radius 
                      ? part.partDef.radius * 2 + 8 
                      : part.partDef.height + 8,
                    borderRadius: part.partDef.isCircle ? '50%' : '8px',
                    transform: part.partDef.isCircle ? 'none' : `rotate(${part.angle}deg)`,
                    transformOrigin: 'center',
                    boxShadow: '0 0 0 4px rgba(22, 163, 74, 0.15)'
                  }}
                />
                
                {/* Rotation line */}
                <svg
                  className="absolute pointer-events-none"
                  style={{
                    left: part.x - 2,
                    top: part.y - ROTATION_HANDLE_DISTANCE,
                    width: 4,
                    height: ROTATION_HANDLE_DISTANCE,
                    transform: `rotate(${part.angle}deg)`,
                    transformOrigin: `2px ${ROTATION_HANDLE_DISTANCE}px`
                  }}
                >
                  <line
                    x1="2" y1="0" x2="2" y2={ROTATION_HANDLE_DISTANCE}
                    stroke="#16a34a"
                    strokeWidth="2"
                    strokeDasharray="4 2"
                  />
                </svg>
                
                {/* Rotation handle - visible on non-touch, hidden on touch */}
                <div
                  className={cn(
                    "absolute w-8 h-8 rounded-full border-2 border-[#16a34a] bg-white shadow-skol1 cursor-grab active:cursor-grabbing",
                    "flex items-center justify-center text-[#15773c]",
                    "hidden lg:flex", // Mouse handle; touch uses the rotate buttons under the field
                    isRotating && "bg-[#dfedde]"
                  )}
                  style={{
                    left: part.x + handleX - 16,
                    top: part.y + handleY - 16
                  }}
                >
                  <RotateCw className="h-4 w-4" />
                </div>
                
                {/* Angle indicator */}
                <div
                  className="absolute rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-ink shadow-skol1 pointer-events-none tabular-nums"
                  style={{
                    left: part.x + handleX + 20,
                    top: part.y + handleY - 10
                  }}
                >
                  {Math.round(part.angle)}°
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* Stunning part visuals overlay - use live positions during simulation */}
      {placedParts.map(part => {
        const livePos = livePositions.get(part.id);
        const isSimulating = status === 'running' || status === 'paused' || status === 'won';
        
        // Use live physics positions during simulation, otherwise use placedParts
        const displayPart = isSimulating && livePos
          ? { ...part, x: livePos.x, y: livePos.y, angle: livePos.angle }
          : part;
        
        // Get velocity for motion effects
        const velocity = livePos ? { x: livePos.vx, y: livePos.vy } : { x: 0, y: 0 };
        
        return (
          <PartVisual
            key={`visual-${part.id}`}
            part={displayPart}
            isSelected={selectedPartId === part.id && status === 'editing'}
            scale={1}
            isRunning={status === 'running'}
            velocity={velocity}
          />
        );
      })}
      
      {/* Collision particle effects */}
      <CollisionParticles
        collisions={collisionEvents}
        width={width}
        height={height}
        onScreenShake={prefersReducedMotion ? undefined : handleScreenShake}
      />
    </div>
    </div>
  );
};
