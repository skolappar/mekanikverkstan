import React from 'react';
import { PlacedPart } from '@/hooks/useGameState';

interface PartVisualProps {
  part: PlacedPart;
  isSelected?: boolean;
  scale?: number;
  isRunning?: boolean;
  velocity?: { x: number; y: number };
}

export const PartVisual: React.FC<PartVisualProps> = ({ part, isSelected, scale = 1, isRunning = false, velocity = { x: 0, y: 0 } }) => {
  const { partDef, x, y, angle } = part;
  const color = partDef.color;
  
  // Calculate speed for motion effects
  const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
  const motionBlur = isRunning && speed > 3 ? Math.min(speed * 0.2, 3) : 0;
  
  // Trail effect
  const getTrailStyle = (): React.CSSProperties => {
    if (!isRunning || speed < 4) return {};
    const trailOpacity = Math.min(speed * 0.03, 0.3);
    return {
      boxShadow: `
        ${-velocity.x * 0.8}px ${-velocity.y * 0.8}px 8px rgba(255,255,255,${trailOpacity}),
        ${-velocity.x * 1.5}px ${-velocity.y * 1.5}px 15px rgba(255,255,255,${trailOpacity * 0.5})
      `,
    };
  };
  
  // Common wrapper style - POINTER EVENTS ENABLED for interaction
  const getWrapperStyle = (width: number, height: number): React.CSSProperties => ({
    position: 'absolute',
    left: (x - width / 2) * scale,
    top: (y - height / 2) * scale,
    width: width * scale,
    height: height * scale,
    transform: `rotate(${angle}deg)`,
    transformOrigin: 'center center',
    pointerEvents: 'none', // Let parent handle clicks
    zIndex: isSelected ? 100 : 10,
    filter: motionBlur > 0 ? `blur(${motionBlur}px)` : undefined,
    transition: isRunning ? 'none' : 'all 0.08s ease-out',
    ...getTrailStyle(),
  });

  // Selection glow
  const selectionGlow: React.CSSProperties = isSelected ? {
    boxShadow: '0 0 25px 8px rgba(250, 204, 21, 0.7), 0 0 50px 15px rgba(250, 204, 21, 0.3)',
  } : {};

  // ============ BALLS - Real 3D Spheres ============
  if (partDef.category === 'balls' && partDef.isCircle && partDef.radius) {
    const diameter = partDef.radius * 2;
    const isBowling = partDef.id === 'bowling-ball';
    const isBaseball = partDef.id === 'baseball';
    const isTennis = partDef.id === 'tennis-ball';
    const isBasketball = partDef.id === 'basketball';
    const isCannonball = partDef.id === 'cannonball';
    
    return (
      <div
        style={{
          ...getWrapperStyle(diameter, diameter),
          borderRadius: '50%',
          background: isCannonball
            ? `radial-gradient(circle at 30% 25%, #555, #1a1a1a 50%, #000 100%)`
            : `radial-gradient(circle at 30% 25%, ${adjustBrightness(color, 60)}, ${color} 45%, ${adjustBrightness(color, -40)} 100%)`,
          boxShadow: `
            inset -${diameter * 0.12}px -${diameter * 0.12}px ${diameter * 0.3}px rgba(0,0,0,0.5),
            inset ${diameter * 0.08}px ${diameter * 0.08}px ${diameter * 0.2}px rgba(255,255,255,0.3),
            ${diameter * 0.15}px ${diameter * 0.15}px ${diameter * 0.4}px rgba(0,0,0,0.4)
          `,
          ...selectionGlow,
        }}
      >
        {/* Highlight shine */}
        <div
          style={{
            position: 'absolute',
            top: '12%',
            left: '18%',
            width: '30%',
            height: '25%',
            background: 'radial-gradient(ellipse, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 70%)',
            borderRadius: '50%',
          }}
        />
        
        {/* Bowling ball holes */}
        {isBowling && (
          <>
            <div style={{
              position: 'absolute',
              top: '35%',
              left: '30%',
              width: '12%',
              height: '12%',
              background: 'radial-gradient(circle, #000 40%, #222 100%)',
              borderRadius: '50%',
              boxShadow: 'inset 1px 1px 3px rgba(0,0,0,0.8)',
            }} />
            <div style={{
              position: 'absolute',
              top: '35%',
              left: '50%',
              width: '12%',
              height: '12%',
              background: 'radial-gradient(circle, #000 40%, #222 100%)',
              borderRadius: '50%',
              boxShadow: 'inset 1px 1px 3px rgba(0,0,0,0.8)',
            }} />
            <div style={{
              position: 'absolute',
              top: '55%',
              left: '40%',
              width: '12%',
              height: '12%',
              background: 'radial-gradient(circle, #000 40%, #222 100%)',
              borderRadius: '50%',
              boxShadow: 'inset 1px 1px 3px rgba(0,0,0,0.8)',
            }} />
          </>
        )}
        
        {/* Baseball seams */}
        {isBaseball && (
          <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <path 
              d="M 25,50 Q 30,25 50,20 Q 70,25 75,50" 
              fill="none" 
              stroke="#c41e3a" 
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path 
              d="M 25,50 Q 30,75 50,80 Q 70,75 75,50" 
              fill="none" 
              stroke="#c41e3a" 
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        )}
        
        {/* Tennis ball felt texture */}
        {isTennis && (
          <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <path 
              d="M 20,35 Q 50,20 80,35" 
              fill="none" 
              stroke="rgba(255,255,255,0.6)" 
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path 
              d="M 20,65 Q 50,80 80,65" 
              fill="none" 
              stroke="rgba(255,255,255,0.6)" 
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        )}
        
        {/* Basketball lines */}
        {isBasketball && (
          <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <line x1="50" y1="5" x2="50" y2="95" stroke="rgba(0,0,0,0.4)" strokeWidth="2" />
            <line x1="5" y1="50" x2="95" y2="50" stroke="rgba(0,0,0,0.4)" strokeWidth="2" />
            <path d="M 5,50 Q 25,30 25,50 Q 25,70 5,50" fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth="2" />
            <path d="M 95,50 Q 75,30 75,50 Q 75,70 95,50" fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth="2" />
          </svg>
        )}
      </div>
    );
  }

  // ============ BUCKET - Real U-shaped Container ============
  if (partDef.specialBehavior === 'bucket') {
    const width = partDef.width;
    const height = partDef.height;
    const wallThickness = 6;
    
    return (
      <div style={getWrapperStyle(width, height)}>
        {/* Bucket body */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(180deg, ${adjustBrightness(color, 30)} 0%, ${color} 50%, ${adjustBrightness(color, -20)} 100%)`,
          borderRadius: '4px 4px 12px 12px',
          boxShadow: `
            inset 3px 0 8px rgba(255,255,255,0.2),
            inset -3px 0 8px rgba(0,0,0,0.2),
            4px 4px 15px rgba(0,0,0,0.3)
          `,
          ...selectionGlow,
        }}>
          {/* Inner cavity */}
          <div style={{
            position: 'absolute',
            top: wallThickness,
            left: wallThickness,
            right: wallThickness,
            bottom: wallThickness,
            background: `linear-gradient(180deg, ${adjustBrightness(color, -50)} 0%, ${adjustBrightness(color, -60)} 100%)`,
            borderRadius: '2px 2px 8px 8px',
          }} />
          
          {/* Rim highlight */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: wallThickness,
            background: `linear-gradient(90deg, ${adjustBrightness(color, -10)}, ${adjustBrightness(color, 20)}, ${adjustBrightness(color, -10)})`,
            borderRadius: '4px 4px 0 0',
          }} />
          
          {/* Metal bands */}
          <div style={{
            position: 'absolute',
            top: '30%',
            left: 0,
            right: 0,
            height: 3,
            background: 'linear-gradient(90deg, #666, #888, #666)',
          }} />
          <div style={{
            position: 'absolute',
            top: '70%',
            left: 0,
            right: 0,
            height: 3,
            background: 'linear-gradient(90deg, #666, #888, #666)',
          }} />
        </div>
      </div>
    );
  }

  // ============ RAMPS & PLATFORMS - Real Wood/Metal ============
  if (partDef.category === 'ramps') {
    const width = partDef.width;
    const height = partDef.height;
    const isWood = partDef.id.includes('wood') || partDef.id === 'wooden-ramp';
    const isMetal = partDef.id.includes('metal') || partDef.id.includes('platform');
    const isTrampoline = partDef.id === 'trampoline';
    const isConveyor = partDef.specialBehavior?.includes('conveyor');
    const isLeft = partDef.specialBehavior === 'conveyor-left';
    
    if (isTrampoline) {
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          ...selectionGlow,
        }}>
          {/* Frame */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(180deg, #444 0%, #222 100%)`,
            borderRadius: 6,
            boxShadow: '3px 3px 10px rgba(0,0,0,0.4)',
          }} />
          {/* Bouncy surface */}
          <div style={{
            position: 'absolute',
            top: 2,
            left: 4,
            right: 4,
            bottom: 2,
            background: `linear-gradient(180deg, ${adjustBrightness(color, 30)}, ${color})`,
            borderRadius: 4,
            boxShadow: 'inset 0 2px 8px rgba(255,255,255,0.4), inset 0 -2px 8px rgba(0,0,0,0.3)',
          }}>
            {/* Spring indicators */}
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: '10%',
              right: '10%',
              height: '50%',
              display: 'flex',
              justifyContent: 'space-around',
            }}>
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} style={{
                  width: 2,
                  height: '100%',
                  background: `repeating-linear-gradient(0deg, transparent 0px, transparent 2px, rgba(0,0,0,0.2) 2px, rgba(0,0,0,0.2) 4px)`,
                }} />
              ))}
            </div>
          </div>
        </div>
      );
    }
    
    if (isConveyor) {
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          borderRadius: 4,
          overflow: 'hidden',
          boxShadow: '3px 3px 12px rgba(0,0,0,0.3)',
          ...selectionGlow,
        }}>
          {/* Frame */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(180deg, #555, #333)`,
            border: '2px solid #222',
            borderRadius: 4,
          }} />
          {/* Belt */}
          <div style={{
            position: 'absolute',
            top: 3,
            left: 8,
            right: 8,
            bottom: 3,
            background: `repeating-linear-gradient(${isLeft ? '-90deg' : '90deg'}, 
              #2a2a2a 0px, #3a3a3a 4px, #2a2a2a 8px)`,
            animation: isRunning ? `conveyorMove 0.3s linear infinite ${isLeft ? 'reverse' : 'normal'}` : 'none',
          }}>
            {/* Grip lines */}
            <div style={{
              position: 'absolute',
              inset: 0,
              background: `repeating-linear-gradient(${isLeft ? 45 : -45}deg, 
                transparent 0px, transparent 3px, rgba(255,255,255,0.1) 3px, rgba(255,255,255,0.1) 4px)`,
            }} />
          </div>
          {/* Rollers */}
          <div style={{
            position: 'absolute',
            left: 2,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 8,
            height: height - 6,
            background: 'radial-gradient(circle at 50% 30%, #777, #444)',
            borderRadius: '50%',
            animation: isRunning ? 'spin 0.2s linear infinite' : 'none',
          }} />
          <div style={{
            position: 'absolute',
            right: 2,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 8,
            height: height - 6,
            background: 'radial-gradient(circle at 50% 30%, #777, #444)',
            borderRadius: '50%',
            animation: isRunning ? 'spin 0.2s linear infinite' : 'none',
          }} />
          {/* Direction arrow */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: height * 0.5,
            color: 'rgba(255,255,255,0.3)',
          }}>
            {isLeft ? '←' : '→'}
          </div>
        </div>
      );
    }
    
    return (
      <div style={{
        ...getWrapperStyle(width, height),
        background: isWood
          ? `linear-gradient(90deg, 
              ${adjustBrightness(color, -10)} 0%, 
              ${adjustBrightness(color, 10)} 20%, 
              ${color} 40%, 
              ${adjustBrightness(color, -5)} 60%, 
              ${adjustBrightness(color, 15)} 80%, 
              ${adjustBrightness(color, -10)} 100%)`
          : isMetal
          ? `linear-gradient(180deg, 
              ${adjustBrightness(color, 40)} 0%, 
              ${color} 30%, 
              ${adjustBrightness(color, -15)} 70%, 
              ${adjustBrightness(color, 20)} 100%)`
          : `linear-gradient(135deg, ${adjustBrightness(color, 20)}, ${color}, ${adjustBrightness(color, -20)})`,
        borderRadius: 4,
        boxShadow: `
          inset 1px 1px 4px rgba(255,255,255,0.25),
          inset -1px -1px 4px rgba(0,0,0,0.2),
          4px 4px 12px rgba(0,0,0,0.3)
        `,
        border: `2px solid ${adjustBrightness(color, -25)}`,
        ...selectionGlow,
      }}>
        {/* Wood grain lines */}
        {isWood && (
          <div style={{
            position: 'absolute',
            inset: 2,
            background: `repeating-linear-gradient(90deg, 
              transparent 0px, transparent 8px, 
              rgba(0,0,0,0.08) 8px, rgba(0,0,0,0.08) 10px)`,
            borderRadius: 2,
          }} />
        )}
        {/* Metal shine */}
        {isMetal && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '30%',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.3), transparent)',
            borderRadius: '4px 4px 0 0',
          }} />
        )}
      </div>
    );
  }

  // ============ MECHANICAL - Gears, Springs, Fans ============
  if (partDef.category === 'mechanical') {
    const width = partDef.width || (partDef.radius ? partDef.radius * 2 : 40);
    const height = partDef.height || width;
    const isGear = partDef.id.includes('gear');
    const isSpring = partDef.id.includes('spring');
    const isFan = partDef.specialBehavior === 'fan';
    const isPulley = partDef.id === 'pulley';
    const isSeesaw = partDef.id === 'seesaw';
    
    if (isGear && partDef.radius) {
      const diameter = partDef.radius * 2;
      const teethCount = partDef.id === 'gear-large' ? 12 : 8;
      
      return (
        <div style={{
          ...getWrapperStyle(diameter + 12, diameter + 12),
          ...selectionGlow,
        }}>
          {/* Gear teeth using SVG */}
          <svg 
            viewBox="0 0 100 100" 
            style={{ 
              position: 'absolute', 
              inset: 0, 
              width: '100%', 
              height: '100%',
              animation: isRunning ? 'spin 1.5s linear infinite' : 'none',
            }}
          >
            {/* Teeth */}
            {Array.from({ length: teethCount }).map((_, i) => {
              const angle = (i * 360) / teethCount;
              const rad = angle * Math.PI / 180;
              const innerR = 35;
              const outerR = 48;
              const toothWidth = 8;
              
              const x1 = 50 + innerR * Math.cos(rad - toothWidth * Math.PI / 180 / 2);
              const y1 = 50 + innerR * Math.sin(rad - toothWidth * Math.PI / 180 / 2);
              const x2 = 50 + outerR * Math.cos(rad - toothWidth * Math.PI / 180 / 3);
              const y2 = 50 + outerR * Math.sin(rad - toothWidth * Math.PI / 180 / 3);
              const x3 = 50 + outerR * Math.cos(rad + toothWidth * Math.PI / 180 / 3);
              const y3 = 50 + outerR * Math.sin(rad + toothWidth * Math.PI / 180 / 3);
              const x4 = 50 + innerR * Math.cos(rad + toothWidth * Math.PI / 180 / 2);
              const y4 = 50 + innerR * Math.sin(rad + toothWidth * Math.PI / 180 / 2);
              
              return (
                <polygon 
                  key={i}
                  points={`${x1},${y1} ${x2},${y2} ${x3},${y3} ${x4},${y4}`}
                  fill={adjustBrightness(color, -15)}
                />
              );
            })}
            {/* Main gear body */}
            <circle cx="50" cy="50" r="35" fill={`url(#gearGrad-${partDef.id})`} />
            <circle cx="50" cy="50" r="32" fill="none" stroke={adjustBrightness(color, -30)} strokeWidth="1" />
            {/* Center hole */}
            <circle cx="50" cy="50" r="8" fill="#333" />
            <circle cx="50" cy="50" r="5" fill="#555" />
            {/* Spokes */}
            {[0, 60, 120, 180, 240, 300].map(angle => (
              <line 
                key={angle}
                x1={50 + 10 * Math.cos(angle * Math.PI / 180)}
                y1={50 + 10 * Math.sin(angle * Math.PI / 180)}
                x2={50 + 28 * Math.cos(angle * Math.PI / 180)}
                y2={50 + 28 * Math.sin(angle * Math.PI / 180)}
                stroke={adjustBrightness(color, -20)}
                strokeWidth="4"
              />
            ))}
            <defs>
              <radialGradient id={`gearGrad-${partDef.id}`} cx="35%" cy="35%">
                <stop offset="0%" stopColor={adjustBrightness(color, 40)} />
                <stop offset="50%" stopColor={color} />
                <stop offset="100%" stopColor={adjustBrightness(color, -25)} />
              </radialGradient>
            </defs>
          </svg>
        </div>
      );
    }
    
    if (isSpring) {
      const coilCount = 5;
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          ...selectionGlow,
        }}>
          {/* Spring base */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: '10%',
            right: '10%',
            height: 8,
            background: `linear-gradient(180deg, ${adjustBrightness(color, -20)}, ${adjustBrightness(color, -40)})`,
            borderRadius: 2,
          }} />
          {/* Spring coils */}
          <svg viewBox="0 0 30 50" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            {Array.from({ length: coilCount }).map((_, i) => {
              const y = 8 + (i * 34) / coilCount;
              const compress = isRunning ? 0.8 : 1;
              return (
                <ellipse
                  key={i}
                  cx="15"
                  cy={y * compress + (isRunning ? 5 : 0)}
                  rx="10"
                  ry="3"
                  fill="none"
                  stroke={adjustBrightness(color, i % 2 === 0 ? 20 : -10)}
                  strokeWidth="3"
                />
              );
            })}
          </svg>
          {/* Top platform */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            background: `linear-gradient(180deg, ${adjustBrightness(color, 20)}, ${color})`,
            borderRadius: '4px 4px 0 0',
            boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
          }} />
        </div>
      );
    }
    
    if (isFan) {
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          background: `linear-gradient(135deg, ${adjustBrightness(color, 25)}, ${color}, ${adjustBrightness(color, -20)})`,
          borderRadius: 8,
          boxShadow: '4px 4px 15px rgba(0,0,0,0.3)',
          border: `2px solid ${adjustBrightness(color, -30)}`,
          overflow: 'hidden',
          ...selectionGlow,
        }}>
          {/* Fan cage */}
          <div style={{
            position: 'absolute',
            inset: 4,
            borderRadius: '50%',
            border: `2px solid ${adjustBrightness(color, -40)}`,
            background: 'rgba(0,0,0,0.1)',
          }}>
            {/* Spinning blades */}
            <div style={{
              position: 'absolute',
              inset: 2,
              animation: isRunning ? 'spin 0.1s linear infinite' : 'none',
            }}>
              {[0, 72, 144, 216, 288].map(angle => (
                <div
                  key={angle}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '45%',
                    height: 6,
                    background: `linear-gradient(90deg, ${adjustBrightness(color, -30)}, ${adjustBrightness(color, 10)})`,
                    borderRadius: 3,
                    transformOrigin: '0% 50%',
                    transform: `rotate(${angle}deg)`,
                  }}
                />
              ))}
              {/* Hub */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: 12,
                height: 12,
                transform: 'translate(-50%, -50%)',
                background: `radial-gradient(circle, ${adjustBrightness(color, 30)}, ${adjustBrightness(color, -20)})`,
                borderRadius: '50%',
                boxShadow: 'inset 0 0 4px rgba(0,0,0,0.5)',
              }} />
            </div>
          </div>
          {/* Wind lines */}
          {isRunning && (
            <div style={{
              position: 'absolute',
              right: -15,
              top: '50%',
              transform: 'translateY(-50%)',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
            }}>
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  style={{
                    width: 12 - i * 3,
                    height: 2,
                    background: `rgba(200,230,255,${0.5 - i * 0.15})`,
                    borderRadius: 1,
                    animation: `windLine 0.2s ease-in-out infinite ${i * 0.05}s`,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      );
    }
    
    if (isPulley && partDef.radius) {
      const diameter = partDef.radius * 2;
      return (
        <div style={{
          ...getWrapperStyle(diameter, diameter),
          borderRadius: '50%',
          background: `conic-gradient(from 0deg, 
            ${adjustBrightness(color, 20)}, 
            ${adjustBrightness(color, -10)}, 
            ${adjustBrightness(color, 20)}, 
            ${adjustBrightness(color, -10)}, 
            ${adjustBrightness(color, 20)})`,
          boxShadow: `
            inset 0 0 ${diameter * 0.2}px rgba(0,0,0,0.3),
            4px 4px 12px rgba(0,0,0,0.3)
          `,
          border: `3px solid ${adjustBrightness(color, -30)}`,
          ...selectionGlow,
        }}>
          {/* Groove */}
          <div style={{
            position: 'absolute',
            inset: '15%',
            borderRadius: '50%',
            border: `4px solid ${adjustBrightness(color, -40)}`,
            background: `radial-gradient(circle, ${adjustBrightness(color, -30)}, ${adjustBrightness(color, -50)})`,
          }} />
          {/* Center axle */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '20%',
            height: '20%',
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 30% 30%, #666, #333)',
            boxShadow: 'inset 0 0 4px rgba(0,0,0,0.5)',
          }} />
        </div>
      );
    }
    
    if (isSeesaw) {
      return (
        <div style={{
          ...getWrapperStyle(width, height + 15),
          ...selectionGlow,
        }}>
          {/* Pivot */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '12px solid transparent',
            borderRight: '12px solid transparent',
            borderBottom: `15px solid ${adjustBrightness(color, -30)}`,
          }} />
          {/* Plank */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: height,
            background: `linear-gradient(90deg, 
              ${adjustBrightness(color, -10)}, 
              ${adjustBrightness(color, 15)}, 
              ${color}, 
              ${adjustBrightness(color, 15)}, 
              ${adjustBrightness(color, -10)})`,
            borderRadius: 4,
            boxShadow: '3px 3px 10px rgba(0,0,0,0.3)',
            border: `2px solid ${adjustBrightness(color, -25)}`,
          }}>
            {/* End markers */}
            <div style={{
              position: 'absolute',
              left: 4,
              top: 2,
              bottom: 2,
              width: 6,
              background: adjustBrightness(color, -20),
              borderRadius: 2,
            }} />
            <div style={{
              position: 'absolute',
              right: 4,
              top: 2,
              bottom: 2,
              width: 6,
              background: adjustBrightness(color, -20),
              borderRadius: 2,
            }} />
          </div>
        </div>
      );
    }
    
    // Default mechanical
    return (
      <div style={{
        ...getWrapperStyle(width, height),
        background: `linear-gradient(135deg, ${adjustBrightness(color, 25)}, ${color}, ${adjustBrightness(color, -20)})`,
        borderRadius: partDef.isCircle ? '50%' : 6,
        boxShadow: '4px 4px 12px rgba(0,0,0,0.3)',
        ...selectionGlow,
      }} />
    );
  }

  // ============ INTERACTIVE - Balloons, Dominoes, etc ============
  if (partDef.category === 'interactive') {
    const width = partDef.width || (partDef.radius ? partDef.radius * 2 : 40);
    const height = partDef.height || width;
    
    if (partDef.specialBehavior === 'balloon') {
      const diameter = partDef.radius ? partDef.radius * 2 : width;
      return (
        <div style={getWrapperStyle(diameter, diameter + 25)}>
          {/* Balloon body */}
          <div style={{
            width: diameter * scale,
            height: diameter * 1.15 * scale,
            borderRadius: '50% 50% 50% 50% / 45% 45% 55% 55%',
            background: `radial-gradient(ellipse at 35% 30%, 
              ${adjustBrightness(color, 50)}, 
              ${adjustBrightness(color, 20)} 30%, 
              ${color} 60%, 
              ${adjustBrightness(color, -25)} 100%)`,
            boxShadow: `
              inset -${diameter * 0.1}px -${diameter * 0.1}px ${diameter * 0.25}px rgba(0,0,0,0.25),
              inset ${diameter * 0.08}px ${diameter * 0.08}px ${diameter * 0.2}px rgba(255,255,255,0.4),
              4px 4px 15px rgba(0,0,0,0.2)
            `,
            animation: isRunning ? 'float 2s ease-in-out infinite' : 'none',
            ...selectionGlow,
          }}>
            {/* Shine */}
            <div style={{
              position: 'absolute',
              top: '15%',
              left: '22%',
              width: '25%',
              height: '20%',
              background: 'radial-gradient(ellipse, rgba(255,255,255,0.6) 0%, transparent 70%)',
              borderRadius: '50%',
            }} />
          </div>
          {/* Knot */}
          <div style={{
            position: 'absolute',
            bottom: 22 * scale,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 8,
            height: 6,
            background: adjustBrightness(color, -30),
            borderRadius: '0 0 4px 4px',
          }} />
          {/* String */}
          <svg 
            style={{ 
              position: 'absolute', 
              bottom: 0, 
              left: '50%', 
              transform: 'translateX(-50%)',
              width: 20,
              height: 25,
            }}
            viewBox="0 0 20 25"
          >
            <path 
              d="M 10,0 Q 5,8 10,12 Q 15,16 10,25" 
              fill="none" 
              stroke="#555" 
              strokeWidth="1.5"
            />
          </svg>
        </div>
      );
    }
    
    if (partDef.id === 'domino') {
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          background: `linear-gradient(180deg, 
            ${adjustBrightness(color, 30)} 0%, 
            ${color} 50%, 
            ${adjustBrightness(color, -20)} 100%)`,
          borderRadius: 4,
          boxShadow: '3px 3px 10px rgba(0,0,0,0.35)',
          border: `1px solid ${adjustBrightness(color, -40)}`,
          ...selectionGlow,
        }}>
          {/* Divider line */}
          <div style={{
            position: 'absolute',
            top: '48%',
            left: '10%',
            right: '10%',
            height: 2,
            background: adjustBrightness(color, -50),
            borderRadius: 1,
          }} />
          {/* Dots - top */}
          <div style={{
            position: 'absolute',
            top: '20%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 5,
            height: 5,
            background: 'white',
            borderRadius: '50%',
            boxShadow: 'inset 1px 1px 2px rgba(0,0,0,0.3)',
          }} />
          {/* Dots - bottom */}
          <div style={{
            position: 'absolute',
            bottom: '15%',
            left: '30%',
            width: 4,
            height: 4,
            background: 'white',
            borderRadius: '50%',
            boxShadow: 'inset 1px 1px 2px rgba(0,0,0,0.3)',
          }} />
          <div style={{
            position: 'absolute',
            bottom: '15%',
            right: '30%',
            width: 4,
            height: 4,
            background: 'white',
            borderRadius: '50%',
            boxShadow: 'inset 1px 1px 2px rgba(0,0,0,0.3)',
          }} />
        </div>
      );
    }
    
    if (partDef.id === 'scissors') {
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          ...selectionGlow,
        }}>
          <svg viewBox="0 0 40 30" style={{ width: '100%', height: '100%' }}>
            {/* Blade 1 */}
            <path 
              d="M 5,15 L 25,5 L 27,8 L 10,17 Z" 
              fill={`linear-gradient(${adjustBrightness(color, 30)}, ${color})`}
              stroke="#666"
              strokeWidth="0.5"
            />
            {/* Blade 2 */}
            <path 
              d="M 5,15 L 25,25 L 27,22 L 10,13 Z" 
              fill={color}
              stroke="#666"
              strokeWidth="0.5"
            />
            {/* Handles */}
            <ellipse cx="32" cy="8" rx="6" ry="5" fill="#c41e3a" stroke="#8b0000" strokeWidth="1" />
            <ellipse cx="32" cy="22" rx="6" ry="5" fill="#c41e3a" stroke="#8b0000" strokeWidth="1" />
            {/* Pivot */}
            <circle cx="10" cy="15" r="3" fill="#888" stroke="#555" strokeWidth="1" />
          </svg>
        </div>
      );
    }
    
    if (partDef.id === 'boxing-glove') {
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          ...selectionGlow,
        }}>
          {/* Arm/spring */}
          <div style={{
            position: 'absolute',
            left: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            width: '35%',
            height: 10,
            background: `repeating-linear-gradient(90deg, #777 0px, #555 3px, #777 6px)`,
            borderRadius: 3,
          }} />
          {/* Glove body */}
          <div style={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: '70%',
            height: '100%',
            background: `radial-gradient(ellipse at 60% 40%, 
              ${adjustBrightness(color, 30)}, 
              ${color} 50%, 
              ${adjustBrightness(color, -25)} 100%)`,
            borderRadius: '45% 55% 55% 45% / 50% 50% 50% 50%',
            boxShadow: `
              inset -3px -3px 10px rgba(0,0,0,0.3),
              inset 2px 2px 8px rgba(255,255,255,0.2),
              3px 3px 10px rgba(0,0,0,0.3)
            `,
          }}>
            {/* Thumb */}
            <div style={{
              position: 'absolute',
              left: '5%',
              top: '20%',
              width: '25%',
              height: '30%',
              background: adjustBrightness(color, -10),
              borderRadius: '50%',
            }} />
          </div>
        </div>
      );
    }
    
    // Default interactive
    return (
      <div style={{
        ...getWrapperStyle(width, height),
        background: `linear-gradient(135deg, ${adjustBrightness(color, 20)}, ${color}, ${adjustBrightness(color, -15)})`,
        borderRadius: 8,
        boxShadow: '4px 4px 12px rgba(0,0,0,0.25)',
        ...selectionGlow,
      }} />
    );
  }

  // ============ EXPLOSIVE - Cannons, Rockets, etc ============
  if (partDef.category === 'explosive') {
    const width = partDef.width || 40;
    const height = partDef.height || 40;
    
    if (partDef.id === 'cannon') {
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          ...selectionGlow,
        }}>
          {/* Cannon barrel */}
          <div style={{
            position: 'absolute',
            right: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            width: '70%',
            height: '55%',
            background: `linear-gradient(180deg, #555 0%, #333 40%, #222 60%, #444 100%)`,
            borderRadius: '4px 15px 15px 4px',
            boxShadow: 'inset 0 3px 6px rgba(255,255,255,0.1), 3px 3px 8px rgba(0,0,0,0.4)',
          }}>
            {/* Barrel opening */}
            <div style={{
              position: 'absolute',
              right: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 8,
              height: '70%',
              background: 'radial-gradient(circle, #000, #222)',
              borderRadius: '0 10px 10px 0',
            }} />
          </div>
          {/* Cannon body/wheel */}
          <div style={{
            position: 'absolute',
            left: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            width: '45%',
            height: '90%',
            background: `radial-gradient(circle at 40% 40%, #666, #333)`,
            borderRadius: '50%',
            boxShadow: '2px 2px 8px rgba(0,0,0,0.4)',
          }}>
            {/* Wheel spokes */}
            {[0, 45, 90, 135].map(angle => (
              <div
                key={angle}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: '80%',
                  height: 2,
                  background: '#222',
                  transformOrigin: 'center',
                  transform: `translate(-50%, -50%) rotate(${angle}deg)`,
                }}
              />
            ))}
          </div>
        </div>
      );
    }
    
    if (partDef.id === 'rocket') {
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          ...selectionGlow,
        }}>
          {/* Rocket body */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(90deg, 
              ${adjustBrightness(color, -20)} 0%, 
              ${adjustBrightness(color, 20)} 30%, 
              ${color} 50%, 
              ${adjustBrightness(color, 20)} 70%, 
              ${adjustBrightness(color, -20)} 100%)`,
            borderRadius: '50% 50% 20% 20%',
            clipPath: 'polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)',
          }} />
          {/* Nose cone */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: '25%',
            width: '50%',
            height: '30%',
            background: `linear-gradient(180deg, #ddd 0%, #999 100%)`,
            borderRadius: '50% 50% 0 0',
          }} />
          {/* Window */}
          <div style={{
            position: 'absolute',
            top: '35%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 10,
            height: 10,
            background: 'radial-gradient(circle at 30% 30%, #88d4ff, #2196f3)',
            borderRadius: '50%',
            border: '2px solid #666',
          }} />
          {/* Fins */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: -3,
            width: 8,
            height: '35%',
            background: adjustBrightness(color, -30),
            borderRadius: '50% 0 0 0',
          }} />
          <div style={{
            position: 'absolute',
            bottom: 0,
            right: -3,
            width: 8,
            height: '35%',
            background: adjustBrightness(color, -30),
            borderRadius: '0 50% 0 0',
          }} />
          {/* Flame when running */}
          {isRunning && (
            <div style={{
              position: 'absolute',
              bottom: -15,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 0,
              height: 0,
              borderLeft: '8px solid transparent',
              borderRight: '8px solid transparent',
              borderTop: '20px solid orange',
              filter: 'blur(2px)',
              animation: 'flicker 0.1s ease-in-out infinite',
            }} />
          )}
        </div>
      );
    }
    
    if (partDef.id === 'dynamite') {
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          ...selectionGlow,
        }}>
          {/* Dynamite stick */}
          <div style={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            top: '15%',
            width: '70%',
            height: '85%',
            background: `linear-gradient(90deg, 
              ${adjustBrightness(color, -15)} 0%, 
              ${adjustBrightness(color, 15)} 40%, 
              ${color} 60%, 
              ${adjustBrightness(color, -15)} 100%)`,
            borderRadius: 4,
            boxShadow: '2px 2px 6px rgba(0,0,0,0.3)',
          }}>
            {/* Label */}
            <div style={{
              position: 'absolute',
              top: '30%',
              left: '10%',
              right: '10%',
              height: '40%',
              background: '#f5e6c8',
              border: '1px solid #c9a959',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 6,
              fontWeight: 'bold',
              color: '#333',
            }}>
              TNT
            </div>
          </div>
          {/* Fuse */}
          <svg style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 20, height: 15 }} viewBox="0 0 20 15">
            <path d="M 10,15 Q 5,10 10,5 Q 15,0 10,0" fill="none" stroke="#333" strokeWidth="2" />
          </svg>
          {/* Spark when running */}
          {isRunning && (
            <div style={{
              position: 'absolute',
              top: -3,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 6,
              height: 6,
              background: 'radial-gradient(circle, #fff, orange, transparent)',
              borderRadius: '50%',
              animation: 'flicker 0.1s ease-in-out infinite',
            }} />
          )}
        </div>
      );
    }
    
    if (partDef.id === 'magnet') {
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          ...selectionGlow,
        }}>
          {/* U-shape magnet */}
          <svg viewBox="0 0 45 30" style={{ width: '100%', height: '100%' }}>
            <path 
              d="M 5,30 L 5,12 Q 5,2 15,2 L 30,2 Q 40,2 40,12 L 40,30 L 32,30 L 32,12 Q 32,10 30,10 L 15,10 Q 13,10 13,12 L 13,30 Z"
              fill="url(#magnetGrad)"
            />
            {/* Red end */}
            <rect x="5" y="22" width="8" height="8" rx="1" fill="#c41e3a" />
            {/* Blue end */}
            <rect x="32" y="22" width="8" height="8" rx="1" fill="#2196f3" />
            <defs>
              <linearGradient id="magnetGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#888" />
                <stop offset="50%" stopColor="#aaa" />
                <stop offset="100%" stopColor="#888" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      );
    }
    
    // Default explosive
    return (
      <div style={{
        ...getWrapperStyle(width, height),
        background: `radial-gradient(circle at 40% 40%, ${adjustBrightness(color, 30)}, ${color} 60%, ${adjustBrightness(color, -25)})`,
        borderRadius: partDef.isCircle ? '50%' : 6,
        boxShadow: '4px 4px 15px rgba(0,0,0,0.3)',
        ...selectionGlow,
      }} />
    );
  }

  // ============ ELECTRICAL ============
  if (partDef.category === 'electrical') {
    const width = partDef.width || 40;
    const height = partDef.height || 40;
    
    if (partDef.id === 'switch') {
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          background: '#444',
          borderRadius: 6,
          boxShadow: '3px 3px 10px rgba(0,0,0,0.35)',
          border: '2px solid #222',
          ...selectionGlow,
        }}>
          {/* Switch lever */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: isRunning ? '60%' : '25%',
            transform: 'translateY(-50%)',
            width: '35%',
            height: '50%',
            background: `linear-gradient(180deg, ${adjustBrightness(color, 30)}, ${color})`,
            borderRadius: 4,
            boxShadow: '1px 1px 4px rgba(0,0,0,0.4)',
            transition: 'left 0.2s ease-out',
          }} />
          {/* Status light */}
          <div style={{
            position: 'absolute',
            top: 3,
            right: 3,
            width: 6,
            height: 6,
            background: isRunning ? '#4caf50' : '#666',
            borderRadius: '50%',
            boxShadow: isRunning ? '0 0 6px #4caf50' : 'none',
          }} />
        </div>
      );
    }
    
    if (partDef.id === 'button' && partDef.radius) {
      const diameter = partDef.radius * 2;
      return (
        <div style={{
          ...getWrapperStyle(diameter, diameter),
          borderRadius: '50%',
          background: '#333',
          boxShadow: '3px 3px 10px rgba(0,0,0,0.4)',
          border: '3px solid #222',
          ...selectionGlow,
        }}>
          {/* Button surface */}
          <div style={{
            position: 'absolute',
            inset: '15%',
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 35%, 
              ${adjustBrightness(color, 40)}, 
              ${color} 60%, 
              ${adjustBrightness(color, -20)} 100%)`,
            boxShadow: 'inset -2px -2px 6px rgba(0,0,0,0.4), inset 2px 2px 6px rgba(255,255,255,0.2)',
          }} />
        </div>
      );
    }
    
    if (partDef.id === 'motor') {
      return (
        <div style={{
          ...getWrapperStyle(width, height),
          background: `linear-gradient(180deg, #555 0%, #333 40%, #222 60%, #444 100%)`,
          borderRadius: 6,
          boxShadow: '3px 3px 10px rgba(0,0,0,0.35)',
          ...selectionGlow,
        }}>
          {/* Motor body */}
          <div style={{
            position: 'absolute',
            inset: '10%',
            background: `linear-gradient(135deg, ${adjustBrightness(color, 30)}, ${color}, ${adjustBrightness(color, -20)})`,
            borderRadius: 4,
          }}>
            {/* Shaft */}
            <div style={{
              position: 'absolute',
              top: '50%',
              right: -8,
              transform: 'translateY(-50%)',
              width: 12,
              height: 8,
              background: 'linear-gradient(180deg, #888, #555)',
              borderRadius: 2,
              animation: isRunning ? 'spin 0.3s linear infinite' : 'none',
            }} />
          </div>
          {/* Lightning icon */}
          <svg viewBox="0 0 24 24" style={{ position: 'absolute', inset: '25%', width: '50%', height: '50%' }}>
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill={isRunning ? '#ffeb3b' : '#666'} />
          </svg>
        </div>
      );
    }
    
    if (partDef.id === 'light-sensor' && partDef.radius) {
      const diameter = partDef.radius * 2;
      return (
        <div style={{
          ...getWrapperStyle(diameter, diameter),
          borderRadius: '50%',
          background: '#333',
          boxShadow: '3px 3px 10px rgba(0,0,0,0.35)',
          border: '2px solid #222',
          ...selectionGlow,
        }}>
          {/* Sensor lens */}
          <div style={{
            position: 'absolute',
            inset: '20%',
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 35%, 
              ${adjustBrightness(color, 50)}, 
              ${color} 60%, 
              ${adjustBrightness(color, -30)} 100%)`,
            boxShadow: isRunning 
              ? `0 0 15px ${color}, inset 0 0 10px rgba(255,255,255,0.5)` 
              : 'inset -2px -2px 6px rgba(0,0,0,0.4)',
          }} />
        </div>
      );
    }
    
    // Default electrical
    return (
      <div style={{
        ...getWrapperStyle(width, height),
        background: `linear-gradient(135deg, ${adjustBrightness(color, 20)}, ${color}, ${adjustBrightness(color, -15)})`,
        borderRadius: 6,
        boxShadow: '4px 4px 12px rgba(0,0,0,0.3)',
        ...selectionGlow,
      }} />
    );
  }

  // ============ DEFAULT FALLBACK ============
  const width = partDef.width || (partDef.radius ? partDef.radius * 2 : 40);
  const height = partDef.height || width;
  
  return (
    <div style={{
      ...getWrapperStyle(width, height),
      background: `linear-gradient(135deg, ${adjustBrightness(color, 20)}, ${color}, ${adjustBrightness(color, -20)})`,
      borderRadius: partDef.isCircle ? '50%' : 6,
      boxShadow: '4px 4px 12px rgba(0,0,0,0.3)',
      ...selectionGlow,
    }} />
  );
};

// Helper: adjust brightness of hex color
function adjustBrightness(hex: string, amount: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return hex;
  
  const r = Math.max(0, Math.min(255, parseInt(result[1], 16) + amount));
  const g = Math.max(0, Math.min(255, parseInt(result[2], 16) + amount));
  const b = Math.max(0, Math.min(255, parseInt(result[3], 16) + amount));
  
  return `rgb(${r}, ${g}, ${b})`;
}

export default PartVisual;
