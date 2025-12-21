import React from 'react';
import { PlacedPart } from '@/hooks/useGameState';

interface PartVisualProps {
  part: PlacedPart;
  isSelected?: boolean;
  scale?: number;
  isRunning?: boolean;
  velocity?: { x: number; y: number };
}

// Helper functions for color manipulation
const hexToHsl = (hex: string): { h: number; s: number; l: number } => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 0, s: 0, l: 50 };
  
  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  
  return { h: h * 360, s: s * 100, l: l * 100 };
};

const hslToString = (h: number, s: number, l: number) => `hsl(${h}, ${s}%, ${l}%)`;

const lighten = (hex: string, amount: number = 20) => {
  const { h, s, l } = hexToHsl(hex);
  return hslToString(h, s, Math.min(100, l + amount));
};

const darken = (hex: string, amount: number = 20) => {
  const { h, s, l } = hexToHsl(hex);
  return hslToString(h, s, Math.max(0, l - amount));
};

export const PartVisual: React.FC<PartVisualProps> = ({ part, isSelected, scale = 1, isRunning = false, velocity = { x: 0, y: 0 } }) => {
  const { partDef, x, y, angle } = part;
  const color = partDef.color;
  
  // Calculate speed for motion effects
  const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
  const isMovingFast = speed > 2;
  const motionBlur = isRunning && isMovingFast ? Math.min(speed * 0.3, 4) : 0;
  const motionAngle = Math.atan2(velocity.y, velocity.x) * (180 / Math.PI);
  
  // Trail effect based on velocity direction
  const getTrailStyle = (): React.CSSProperties => {
    if (!isRunning || speed < 3) return {};
    const trailLength = Math.min(speed * 2, 30);
    const trailOpacity = Math.min(speed * 0.05, 0.4);
    return {
      boxShadow: `
        ${-velocity.x * 0.5}px ${-velocity.y * 0.5}px ${trailLength * 0.3}px rgba(255,255,255,${trailOpacity * 0.5}),
        ${-velocity.x * 1}px ${-velocity.y * 1}px ${trailLength * 0.5}px rgba(255,255,255,${trailOpacity * 0.3}),
        ${-velocity.x * 1.5}px ${-velocity.y * 1.5}px ${trailLength}px rgba(255,255,255,${trailOpacity * 0.15})
      `,
    };
  };
  
  // Common wrapper style
  const getWrapperStyle = (width: number, height: number): React.CSSProperties => ({
    position: 'absolute',
    left: (x - width / 2) * scale,
    top: (y - height / 2) * scale,
    width: width * scale,
    height: height * scale,
    transform: `rotate(${angle}deg)`,
    transformOrigin: 'center center',
    pointerEvents: 'none',
    zIndex: isSelected ? 100 : 10,
    filter: motionBlur > 0 ? `blur(${motionBlur}px)` : undefined,
    transition: isRunning ? 'none' : 'all 0.1s ease-out',
    ...getTrailStyle(),
  });

  // Selection glow effect
  const selectionGlow = isSelected ? {
    boxShadow: '0 0 20px 5px rgba(59, 130, 246, 0.6), 0 0 40px 10px rgba(59, 130, 246, 0.3)',
    animation: 'pulse 1.5s ease-in-out infinite',
  } : {};

  // Render based on part type
  const renderPartVisual = () => {
    // BALLS - spherical 3D effect
    if (partDef.isCircle && partDef.radius) {
      const diameter = partDef.radius * 2;
      return (
        <div
          style={{
            ...getWrapperStyle(diameter, diameter),
            borderRadius: '50%',
            background: `radial-gradient(circle at 30% 30%, ${lighten(color, 40)}, ${color} 50%, ${darken(color, 30)} 100%)`,
            boxShadow: `
              inset -4px -4px 12px rgba(0,0,0,0.4),
              inset 4px 4px 12px rgba(255,255,255,0.2),
              4px 4px 16px rgba(0,0,0,0.3)
            `,
            ...selectionGlow,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '15%',
              left: '20%',
              width: '25%',
              height: '20%',
              background: 'rgba(255,255,255,0.4)',
              borderRadius: '50%',
              filter: 'blur(2px)',
            }}
          />
          <span
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontSize: `${Math.max(14, diameter * scale * 0.5)}px`,
              filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.3))',
            }}
          >
            {partDef.icon}
          </span>
        </div>
      );
    }

    // BUCKET - U-shaped container
    if (partDef.specialBehavior === 'bucket') {
      const width = partDef.width;
      const height = partDef.height;
      return (
        <div style={getWrapperStyle(width, height)}>
          {/* Bucket body - U shape using borders */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(135deg, ${lighten(color, 20)}, ${color}, ${darken(color, 20)})`,
              borderRadius: '0 0 12px 12px',
              boxShadow: `
                inset 2px 2px 8px rgba(255,255,255,0.2),
                inset -2px -2px 8px rgba(0,0,0,0.3),
                4px 4px 12px rgba(0,0,0,0.25)
              `,
              ...selectionGlow,
            }}
          >
            {/* Inner bucket cavity */}
            <div
              style={{
                position: 'absolute',
                top: '8px',
                left: '8px',
                right: '8px',
                bottom: '8px',
                background: `linear-gradient(180deg, ${darken(color, 40)}, ${darken(color, 50)})`,
                borderRadius: '0 0 8px 8px',
              }}
            />
            {/* Bucket rim */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '8px',
                background: `linear-gradient(90deg, ${darken(color, 10)}, ${lighten(color, 10)}, ${darken(color, 10)})`,
                borderRadius: '4px 4px 0 0',
              }}
            />
          </div>
          <span
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontSize: `${Math.max(16, width * scale * 0.4)}px`,
              filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.5))',
              zIndex: 5,
            }}
          >
            {partDef.icon}
          </span>
        </div>
      );
    }

    // RAMPS & PLATFORMS - textured surfaces
    if (partDef.category === 'ramps') {
      const width = partDef.width;
      const height = partDef.height;
      const isWood = partDef.id.includes('wood') || partDef.id === 'ramp';
      const isMetal = partDef.id.includes('metal') || partDef.id.includes('platform');
      
      return (
        <div
          style={{
            ...getWrapperStyle(width, height),
            background: isWood
              ? `repeating-linear-gradient(90deg, ${color}, ${lighten(color, 10)} 2px, ${color} 4px)`
              : isMetal
              ? `linear-gradient(180deg, ${lighten(color, 30)}, ${color} 30%, ${darken(color, 10)} 70%, ${lighten(color, 20)})`
              : `linear-gradient(135deg, ${lighten(color, 15)}, ${color}, ${darken(color, 15)})`,
            borderRadius: '4px',
            boxShadow: `
              inset 1px 1px 3px rgba(255,255,255,0.3),
              inset -1px -1px 3px rgba(0,0,0,0.2),
              3px 3px 10px rgba(0,0,0,0.25)
            `,
            border: `2px solid ${darken(color, 20)}`,
            ...selectionGlow,
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontSize: `${Math.max(12, Math.min(width, height) * scale * 0.4)}px`,
              filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.3))',
            }}
          >
            {partDef.icon}
          </span>
        </div>
      );
    }

    // MECHANICAL PARTS - gears, springs, etc.
    if (partDef.category === 'mechanical') {
      const width = partDef.width || (partDef.radius ? partDef.radius * 2 : 40);
      const height = partDef.height || width;
      const isGear = partDef.id.includes('gear');
      const isSpring = partDef.id.includes('spring');
      
      if (isGear && partDef.radius) {
        const diameter = partDef.radius * 2;
        return (
          <div
            style={{
              ...getWrapperStyle(diameter, diameter),
              borderRadius: '50%',
              background: `conic-gradient(from 0deg, ${lighten(color, 20)}, ${color}, ${darken(color, 20)}, ${lighten(color, 20)})`,
              boxShadow: `
                inset 0 0 10px rgba(0,0,0,0.3),
                4px 4px 12px rgba(0,0,0,0.3)
              `,
              border: `3px solid ${darken(color, 30)}`,
              animation: isRunning ? 'spin 2s linear infinite' : 'none',
              ...selectionGlow,
            }}
          >
            {/* Gear teeth visual */}
            <div
              style={{
                position: 'absolute',
                inset: '-8px',
                borderRadius: '50%',
                border: `8px dashed ${darken(color, 15)}`,
                animation: isRunning ? 'spin 2s linear infinite' : 'none',
              }}
            />
            <span
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: `${Math.max(16, diameter * scale * 0.4)}px`,
              }}
            >
              {partDef.icon}
            </span>
          </div>
        );
      }
      
      if (isSpring) {
        return (
          <div
            style={{
              ...getWrapperStyle(width, height),
              background: `repeating-linear-gradient(0deg, ${color} 0px, ${color} 3px, ${lighten(color, 30)} 3px, ${lighten(color, 30)} 6px)`,
              borderRadius: '6px',
              boxShadow: `
                inset 2px 0 4px rgba(255,255,255,0.3),
                inset -2px 0 4px rgba(0,0,0,0.2),
                3px 3px 8px rgba(0,0,0,0.25)
              `,
              ...selectionGlow,
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: `${Math.max(14, Math.min(width, height) * scale * 0.5)}px`,
              }}
            >
              {partDef.icon}
            </span>
          </div>
        );
      }
      
      // Default mechanical
      return (
        <div
          style={{
            ...getWrapperStyle(width, height),
            background: `linear-gradient(135deg, ${lighten(color, 25)}, ${color}, ${darken(color, 20)})`,
            borderRadius: partDef.isCircle ? '50%' : '6px',
            boxShadow: `
              inset 2px 2px 6px rgba(255,255,255,0.25),
              inset -2px -2px 6px rgba(0,0,0,0.25),
              4px 4px 12px rgba(0,0,0,0.3)
            `,
            ...selectionGlow,
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontSize: `${Math.max(14, Math.min(width, height) * scale * 0.5)}px`,
            }}
          >
            {partDef.icon}
          </span>
        </div>
      );
    }

    // INTERACTIVE PARTS - balloons, fans, conveyors
    if (partDef.category === 'interactive') {
      const width = partDef.width || (partDef.radius ? partDef.radius * 2 : 40);
      const height = partDef.height || width;
      
      if (partDef.specialBehavior === 'balloon') {
        const diameter = partDef.radius ? partDef.radius * 2 : width;
        return (
          <div style={getWrapperStyle(diameter, diameter + 20)}>
            {/* Balloon body */}
            <div
              style={{
                width: diameter * scale,
                height: diameter * scale,
                borderRadius: '50% 50% 50% 50% / 40% 40% 60% 60%',
                background: `radial-gradient(circle at 35% 35%, ${lighten(color, 35)}, ${color} 60%, ${darken(color, 20)})`,
                boxShadow: `
                  inset -4px -4px 15px rgba(0,0,0,0.2),
                  inset 4px 4px 15px rgba(255,255,255,0.3),
                  4px 4px 15px rgba(0,0,0,0.2)
                `,
                ...selectionGlow,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '20%',
                  left: '25%',
                  width: '20%',
                  height: '15%',
                  background: 'rgba(255,255,255,0.5)',
                  borderRadius: '50%',
                  filter: 'blur(3px)',
                }}
              />
            </div>
            {/* Balloon string */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: '50%',
                width: '2px',
                height: '20px',
                background: '#666',
                transform: 'translateX(-50%)',
              }}
            />
            <span
              style={{
                position: 'absolute',
                top: '35%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: `${Math.max(16, diameter * scale * 0.4)}px`,
              }}
            >
              {partDef.icon}
            </span>
          </div>
        );
      }
      
      if (partDef.specialBehavior === 'conveyor') {
        return (
          <div
            style={{
              ...getWrapperStyle(width, height),
              borderRadius: '4px',
              boxShadow: `
                inset 0 3px 6px rgba(0,0,0,0.3),
                inset 0 -3px 6px rgba(0,0,0,0.3),
                3px 3px 10px rgba(0,0,0,0.25)
              `,
              border: `3px solid ${darken(color, 30)}`,
              overflow: 'hidden',
              ...selectionGlow,
            }}
          >
            {/* Animated belt surface */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `repeating-linear-gradient(90deg, ${darken(color, 20)} 0px, ${color} 10px, ${darken(color, 20)} 20px)`,
                backgroundSize: '40px 100%',
                animation: isRunning ? 'conveyorMove 0.5s linear infinite' : 'none',
              }}
            />
            {/* Conveyor rollers */}
            <div
              style={{
                position: 'absolute',
                left: '5px',
                top: '50%',
                width: '10px',
                height: '80%',
                transform: 'translateY(-50%)',
                background: `radial-gradient(circle, ${lighten(color, 20)}, ${darken(color, 10)})`,
                borderRadius: '50%',
                animation: isRunning ? 'spin 0.3s linear infinite' : 'none',
              }}
            />
            <div
              style={{
                position: 'absolute',
                right: '5px',
                top: '50%',
                width: '10px',
                height: '80%',
                transform: 'translateY(-50%)',
                background: `radial-gradient(circle, ${lighten(color, 20)}, ${darken(color, 10)})`,
                borderRadius: '50%',
                animation: isRunning ? 'spin 0.3s linear infinite' : 'none',
              }}
            />
            <span
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: `${Math.max(12, Math.min(width, height) * scale * 0.35)}px`,
                zIndex: 2,
              }}
            >
              {partDef.icon}
            </span>
          </div>
        );
      }
      
      if (partDef.specialBehavior === 'fan') {
        return (
          <div
            style={{
              ...getWrapperStyle(width, height),
              background: `linear-gradient(135deg, ${lighten(color, 20)}, ${color}, ${darken(color, 15)})`,
              borderRadius: '8px',
              boxShadow: `
                inset 2px 2px 8px rgba(255,255,255,0.2),
                inset -2px -2px 8px rgba(0,0,0,0.2),
                4px 4px 12px rgba(0,0,0,0.25)
              `,
              border: `2px solid ${darken(color, 25)}`,
              overflow: 'hidden',
              ...selectionGlow,
            }}
          >
            {/* Fan blades container */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '80%',
                height: '80%',
                transform: 'translate(-50%, -50%)',
                animation: isRunning ? 'spin 0.15s linear infinite' : 'none',
              }}
            >
              {/* Fan blades */}
              {[0, 90, 180, 270].map((rotation) => (
                <div
                  key={rotation}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '35%',
                    height: '8px',
                    background: `linear-gradient(90deg, ${darken(color, 30)}, ${lighten(color, 10)})`,
                    borderRadius: '4px',
                    transformOrigin: '0% 50%',
                    transform: `rotate(${rotation}deg)`,
                  }}
                />
              ))}
              {/* Center hub */}
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: '20%',
                  height: '20%',
                  transform: 'translate(-50%, -50%)',
                  background: `radial-gradient(circle, ${lighten(color, 30)}, ${darken(color, 20)})`,
                  borderRadius: '50%',
                  boxShadow: 'inset 0 0 4px rgba(0,0,0,0.4)',
                }}
              />
            </div>
            {/* Wind effect when running */}
            {isRunning && (
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  right: '-20px',
                  transform: 'translateY(-50%)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  animation: 'windWave 0.5s ease-in-out infinite',
                }}
              >
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: '15px',
                      height: '2px',
                      background: `rgba(200, 220, 255, ${0.6 - i * 0.15})`,
                      borderRadius: '1px',
                      animation: `windLine 0.3s ease-in-out infinite ${i * 0.1}s`,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        );
      }
      
      // Default interactive
      return (
        <div
          style={{
            ...getWrapperStyle(width, height),
            background: `linear-gradient(135deg, ${lighten(color, 20)}, ${color}, ${darken(color, 15)})`,
            borderRadius: '8px',
            boxShadow: `4px 4px 12px rgba(0,0,0,0.25)`,
            ...selectionGlow,
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontSize: `${Math.max(14, Math.min(width, height) * scale * 0.5)}px`,
            }}
          >
            {partDef.icon}
          </span>
        </div>
      );
    }

    // EXPLOSIVE/SPECIAL
    if (partDef.category === 'explosive') {
      const width = partDef.width || (partDef.radius ? partDef.radius * 2 : 40);
      const height = partDef.height || width;
      const isCircular = partDef.isCircle;
      
      return (
        <div
          style={{
            ...getWrapperStyle(width, height),
            background: `radial-gradient(circle at 40% 40%, ${lighten(color, 30)}, ${color} 60%, ${darken(color, 25)})`,
            borderRadius: isCircular ? '50%' : '6px',
            boxShadow: `
              inset -3px -3px 10px rgba(0,0,0,0.3),
              inset 3px 3px 10px rgba(255,255,255,0.2),
              4px 4px 15px rgba(0,0,0,0.3),
              0 0 20px ${color}40
            `,
            ...selectionGlow,
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontSize: `${Math.max(14, Math.min(width, height) * scale * 0.5)}px`,
              filter: 'drop-shadow(0 0 3px rgba(255,200,0,0.5))',
            }}
          >
            {partDef.icon}
          </span>
        </div>
      );
    }

    // DEFAULT FALLBACK - generic styled box
    const width = partDef.width || (partDef.radius ? partDef.radius * 2 : 40);
    const height = partDef.height || width;
    
    return (
      <div
        style={{
          ...getWrapperStyle(width, height),
          background: `linear-gradient(135deg, ${lighten(color, 20)}, ${color}, ${darken(color, 20)})`,
          borderRadius: partDef.isCircle ? '50%' : '6px',
          boxShadow: `
            inset 2px 2px 6px rgba(255,255,255,0.2),
            inset -2px -2px 6px rgba(0,0,0,0.2),
            4px 4px 12px rgba(0,0,0,0.25)
          `,
          ...selectionGlow,
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: `${Math.max(14, Math.min(width, height) * scale * 0.5)}px`,
          }}
        >
          {partDef.icon}
        </span>
      </div>
    );
  };

  return renderPartVisual();
};

export default PartVisual;
