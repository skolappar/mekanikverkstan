import { useRef, useCallback, useEffect } from 'react';
import Matter from 'matter-js';
import { PlacedPart } from './useGameState';

interface PhysicsOptions {
  width: number;
  height: number;
  onCollision?: (bodyA: Matter.Body, bodyB: Matter.Body) => void;
  onPartEnterBucket?: (partId: string) => void;
}

export function usePhysics(options: PhysicsOptions) {
  const { width, height, onCollision, onPartEnterBucket } = options;
  
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const worldRef = useRef<Matter.World | null>(null);
  const bodiesMapRef = useRef<Map<string, Matter.Body>>(new Map());
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const init = useCallback((container: HTMLDivElement) => {
    containerRef.current = container;
    
    // Create engine
    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 1 }
    });
    engineRef.current = engine;
    worldRef.current = engine.world;

    // Create renderer
    const render = Matter.Render.create({
      element: container,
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
    canvasRef.current = render.canvas;

    // Create runner
    const runner = Matter.Runner.create();
    runnerRef.current = runner;

    // Add walls (floor and sides)
    const walls = [
      // Floor
      Matter.Bodies.rectangle(width / 2, height + 25, width + 100, 50, { 
        isStatic: true, 
        render: { fillStyle: '#4a5568' },
        label: 'wall-floor'
      }),
      // Left wall
      Matter.Bodies.rectangle(-25, height / 2, 50, height, { 
        isStatic: true, 
        render: { fillStyle: '#4a5568' },
        label: 'wall-left'
      }),
      // Right wall
      Matter.Bodies.rectangle(width + 25, height / 2, 50, height, { 
        isStatic: true, 
        render: { fillStyle: '#4a5568' },
        label: 'wall-right'
      })
    ];
    Matter.Composite.add(engine.world, walls);

    // Collision events
    Matter.Events.on(engine, 'collisionStart', (event) => {
      event.pairs.forEach(pair => {
        if (onCollision) {
          onCollision(pair.bodyA, pair.bodyB);
        }
        
        // Check for bucket collisions
        const isBucketA = pair.bodyA.label?.startsWith('bucket');
        const isBucketB = pair.bodyB.label?.startsWith('bucket');
        
        if (isBucketA || isBucketB) {
          const otherBody = isBucketA ? pair.bodyB : pair.bodyA;
          if (otherBody.label && !otherBody.label.startsWith('wall') && onPartEnterBucket) {
            onPartEnterBucket(otherBody.label);
          }
        }
      });
    });

    // Start the renderer (but not the runner yet)
    Matter.Render.run(render);

    return () => {
      if (renderRef.current) {
        Matter.Render.stop(renderRef.current);
        renderRef.current.canvas.remove();
      }
      if (runnerRef.current) {
        Matter.Runner.stop(runnerRef.current);
      }
      if (engineRef.current) {
        Matter.Engine.clear(engineRef.current);
      }
      bodiesMapRef.current.clear();
    };
  }, [width, height, onCollision, onPartEnterBucket]);

  const addPartToWorld = useCallback((part: PlacedPart) => {
    if (!worldRef.current || !engineRef.current) return;
    
    const { partDef, x, y, angle, id } = part;
    let body: Matter.Body;

    if (partDef.isCircle && partDef.radius) {
      body = Matter.Bodies.circle(x, y, partDef.radius, {
        isStatic: partDef.isStatic || false,
        restitution: partDef.restitution || 0.5,
        friction: partDef.friction || 0.5,
        density: partDef.density || 0.001,
        isSensor: partDef.isSensor || false,
        angle: angle * (Math.PI / 180),
        label: id,
        render: {
          fillStyle: partDef.color,
          strokeStyle: '#000',
          lineWidth: 2
        }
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
        render: {
          fillStyle: partDef.color,
          strokeStyle: '#000',
          lineWidth: 2
        }
      });
    }

    Matter.Composite.add(engineRef.current.world, body);
    bodiesMapRef.current.set(id, body);
    
    return body;
  }, []);

  const removePartFromWorld = useCallback((partId: string) => {
    if (!worldRef.current || !engineRef.current) return;
    
    const body = bodiesMapRef.current.get(partId);
    if (body) {
      Matter.Composite.remove(engineRef.current.world, body);
      bodiesMapRef.current.delete(partId);
    }
  }, []);

  const syncParts = useCallback((parts: PlacedPart[]) => {
    if (!worldRef.current || !engineRef.current) return;

    // Remove bodies that no longer exist
    const currentIds = new Set(parts.map(p => p.id));
    bodiesMapRef.current.forEach((_, id) => {
      if (!currentIds.has(id)) {
        removePartFromWorld(id);
      }
    });

    // Add or update bodies
    parts.forEach(part => {
      const existingBody = bodiesMapRef.current.get(part.id);
      if (!existingBody) {
        addPartToWorld(part);
      } else {
        // Update position and angle
        Matter.Body.setPosition(existingBody, { x: part.x, y: part.y });
        Matter.Body.setAngle(existingBody, part.angle * (Math.PI / 180));
      }
    });
  }, [addPartToWorld, removePartFromWorld]);

  const startSimulation = useCallback(() => {
    if (runnerRef.current && engineRef.current) {
      Matter.Runner.run(runnerRef.current, engineRef.current);
    }
  }, []);

  const pauseSimulation = useCallback(() => {
    if (runnerRef.current) {
      Matter.Runner.stop(runnerRef.current);
    }
  }, []);

  const setSpeed = useCallback((speed: number) => {
    if (engineRef.current) {
      engineRef.current.timing.timeScale = speed;
    }
  }, []);

  const resetSimulation = useCallback((parts: PlacedPart[]) => {
    if (!engineRef.current || !worldRef.current) return;
    
    // Stop runner
    if (runnerRef.current) {
      Matter.Runner.stop(runnerRef.current);
    }

    // Clear all non-wall bodies
    const bodiesToRemove = Matter.Composite.allBodies(engineRef.current.world)
      .filter(b => !b.label?.startsWith('wall'));
    Matter.Composite.remove(engineRef.current.world, bodiesToRemove);
    bodiesMapRef.current.clear();

    // Re-add all parts
    parts.forEach(part => addPartToWorld(part));
  }, [addPartToWorld]);

  const applyForce = useCallback((partId: string, force: { x: number; y: number }) => {
    const body = bodiesMapRef.current.get(partId);
    if (body) {
      Matter.Body.applyForce(body, body.position, force);
    }
  }, []);

  const getBodyPosition = useCallback((partId: string) => {
    const body = bodiesMapRef.current.get(partId);
    if (body) {
      return {
        x: body.position.x,
        y: body.position.y,
        angle: body.angle * (180 / Math.PI)
      };
    }
    return null;
  }, []);

  // Apply special behaviors
  useEffect(() => {
    if (!engineRef.current) return;
    
    const handleBeforeUpdate = () => {
      bodiesMapRef.current.forEach((body, id) => {
        const label = body.label;
        
        // Balloon behavior - float upward
        if (label?.includes('balloon')) {
          Matter.Body.applyForce(body, body.position, { x: 0, y: -0.0005 });
        }
        
        // Conveyor behavior
        if (label?.includes('conveyor-left')) {
          // Apply force to objects on top
        }
        if (label?.includes('conveyor-right')) {
          // Apply force to objects on top
        }
        
        // Fan behavior
        if (label?.includes('fan')) {
          // Apply wind force to nearby objects
        }
      });
    };
    
    Matter.Events.on(engineRef.current, 'beforeUpdate', handleBeforeUpdate);
    
    return () => {
      if (engineRef.current) {
        Matter.Events.off(engineRef.current, 'beforeUpdate', handleBeforeUpdate);
      }
    };
  }, []);

  return {
    init,
    addPartToWorld,
    removePartFromWorld,
    syncParts,
    startSimulation,
    pauseSimulation,
    setSpeed,
    resetSimulation,
    applyForce,
    getBodyPosition,
    canvasRef
  };
}
