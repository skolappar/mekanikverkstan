import React from 'react';
import { PartDefinition } from '@/lib/parts';
import { cn } from '@/lib/utils';

interface PartThumbnailProps {
  part: PartDefinition;
  size?: number;
  className?: string;
}

export const PartThumbnail: React.FC<PartThumbnailProps> = ({ 
  part, 
  size = 32,
  className 
}) => {
  const renderShape = () => {
    const baseStyle = {
      width: size,
      height: size,
    };

    switch (part.id) {
      // Balls
      case 'ball':
        return (
          <div
            style={{
              ...baseStyle,
              borderRadius: '50%',
              background: `radial-gradient(circle at 30% 30%, #ff6b6b, #c92a2a)`,
              boxShadow: 'inset -2px -2px 4px rgba(0,0,0,0.3), inset 2px 2px 4px rgba(255,255,255,0.2)',
            }}
          />
        );
      case 'bowling-ball':
        return (
          <div
            style={{
              ...baseStyle,
              borderRadius: '50%',
              background: `radial-gradient(circle at 30% 30%, #4a4a4a, #1a1a1a)`,
              boxShadow: 'inset -2px -2px 4px rgba(0,0,0,0.5), inset 2px 2px 4px rgba(255,255,255,0.1)',
            }}
          >
            {/* Finger holes */}
            <div className="absolute" style={{ top: '20%', left: '25%', width: size * 0.12, height: size * 0.12, borderRadius: '50%', background: '#0a0a0a' }} />
            <div className="absolute" style={{ top: '20%', left: '45%', width: size * 0.12, height: size * 0.12, borderRadius: '50%', background: '#0a0a0a' }} />
            <div className="absolute" style={{ top: '35%', left: '35%', width: size * 0.12, height: size * 0.12, borderRadius: '50%', background: '#0a0a0a' }} />
          </div>
        );
      case 'basketball':
        return (
          <div
            style={{
              ...baseStyle,
              borderRadius: '50%',
              background: `radial-gradient(circle at 30% 30%, #ff922b, #e8590c)`,
              boxShadow: 'inset -2px -2px 4px rgba(0,0,0,0.3), inset 2px 2px 4px rgba(255,255,255,0.2)',
              position: 'relative',
            }}
          >
            {/* Lines */}
            <div className="absolute inset-0 rounded-full border-2 border-orange-900/40" />
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-orange-900/40 -translate-y-1/2" />
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-orange-900/40 -translate-x-1/2" />
          </div>
        );
      case 'tennis-ball':
        return (
          <div
            style={{
              ...baseStyle,
              borderRadius: '50%',
              background: `radial-gradient(circle at 30% 30%, #c0eb75, #94d82d)`,
              boxShadow: 'inset -2px -2px 4px rgba(0,0,0,0.2), inset 2px 2px 4px rgba(255,255,255,0.3)',
            }}
          />
        );
      case 'balloon':
        return (
          <div style={{ ...baseStyle, position: 'relative' }}>
            <div
              style={{
                width: size * 0.8,
                height: size * 0.9,
                borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                background: `radial-gradient(circle at 30% 25%, #ff8787, #f03e3e)`,
                boxShadow: 'inset -2px -2px 6px rgba(0,0,0,0.2), inset 3px 3px 6px rgba(255,255,255,0.4)',
                margin: '0 auto',
              }}
            />
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 2,
              height: size * 0.15,
              background: '#666',
            }} />
          </div>
        );

      // Ramps
      case 'ramp':
      case 'ramp-steep':
      case 'ramp-long':
        return (
          <div style={{ ...baseStyle, position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                bottom: 2,
                left: 2,
                right: 2,
                borderLeft: `${size - 4}px solid transparent`,
                borderBottom: `${size * 0.6}px solid #8b7355`,
              }}
            />
          </div>
        );
      case 'curved-ramp':
        return (
          <div style={{ ...baseStyle, position: 'relative' }}>
            <svg viewBox="0 0 32 32" width={size} height={size}>
              <path
                d="M 4 28 Q 4 8, 28 8"
                fill="none"
                stroke="#8b7355"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        );

      // Machines
      case 'gear':
        return (
          <div
            style={{
              ...baseStyle,
              borderRadius: '50%',
              background: `conic-gradient(from 0deg, #6b6b6b, #9b9b9b, #6b6b6b, #9b9b9b, #6b6b6b, #9b9b9b, #6b6b6b, #9b9b9b, #6b6b6b)`,
              boxShadow: 'inset 0 0 4px rgba(0,0,0,0.5)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: size * 0.3,
                height: size * 0.3,
                borderRadius: '50%',
                background: '#4a4a4a',
              }}
            />
          </div>
        );
      case 'pulley':
        return (
          <div style={{ ...baseStyle, position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                top: 2,
                left: '50%',
                transform: 'translateX(-50%)',
                width: size * 0.6,
                height: size * 0.6,
                borderRadius: '50%',
                background: `radial-gradient(circle, #9b9b9b, #6b6b6b)`,
                border: '2px solid #4a4a4a',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 4,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 2,
                height: size * 0.4,
                background: '#8b7355',
              }}
            />
          </div>
        );
      case 'conveyor':
        return (
          <div
            style={{
              ...baseStyle,
              borderRadius: 4,
              background: `repeating-linear-gradient(90deg, #4a4a4a, #4a4a4a 4px, #6b6b6b 4px, #6b6b6b 8px)`,
              border: '2px solid #3a3a3a',
            }}
          />
        );
      case 'spring':
        return (
          <div style={{ ...baseStyle, position: 'relative' }}>
            <svg viewBox="0 0 32 32" width={size} height={size}>
              <path
                d="M 8 28 L 24 28 L 24 24 L 8 24 L 8 20 L 24 20 L 24 16 L 8 16 L 8 12 L 24 12 L 24 8 L 16 4"
                fill="none"
                stroke="#888"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        );
      case 'fan':
        return (
          <div style={{ ...baseStyle, position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: size * 0.3,
                height: size * 0.3,
                borderRadius: '50%',
                background: '#4a4a4a',
              }}
            />
            {[0, 90, 180, 270].map((angle) => (
              <div
                key={angle}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: size * 0.35,
                  height: size * 0.12,
                  background: 'linear-gradient(to right, #6b9ac4, #4a7c9b)',
                  borderRadius: 2,
                  transform: `translate(-50%, -50%) rotate(${angle}deg) translateX(${size * 0.25}px)`,
                  transformOrigin: 'left center',
                }}
              />
            ))}
          </div>
        );

      // Hazards
      case 'dynamite':
        return (
          <div style={{ ...baseStyle, position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                bottom: 2,
                left: '50%',
                transform: 'translateX(-50%)',
                width: size * 0.4,
                height: size * 0.7,
                background: 'linear-gradient(to right, #e03131, #c92a2a)',
                borderRadius: 2,
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 2,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 2,
                height: size * 0.3,
                background: '#666',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 4,
                height: 4,
                borderRadius: '50%',
                background: '#ff6b6b',
                boxShadow: '0 0 4px #ff6b6b',
              }}
            />
          </div>
        );
      case 'rocket':
        return (
          <div style={{ ...baseStyle, position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                bottom: 4,
                left: '50%',
                transform: 'translateX(-50%)',
                width: size * 0.4,
                height: size * 0.6,
                background: 'linear-gradient(to right, #e8e8e8, #c0c0c0)',
                borderRadius: '4px 4px 2px 2px',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 2,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 0,
                height: 0,
                borderLeft: `${size * 0.2}px solid transparent`,
                borderRight: `${size * 0.2}px solid transparent`,
                borderBottom: `${size * 0.25}px solid #e03131`,
              }}
            />
          </div>
        );
      case 'trampoline':
        return (
          <div style={{ ...baseStyle, position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                bottom: size * 0.3,
                left: 2,
                right: 2,
                height: 4,
                background: 'linear-gradient(to bottom, #51cf66, #37b24d)',
                borderRadius: 2,
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 2,
                left: 4,
                width: 3,
                height: size * 0.25,
                background: '#666',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 2,
                right: 4,
                width: 3,
                height: size * 0.25,
                background: '#666',
              }}
            />
          </div>
        );

      // Goals
      case 'bucket':
        return (
          <div style={{ ...baseStyle, position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                bottom: 2,
                left: 4,
                right: 4,
                height: size * 0.7,
                background: 'linear-gradient(to right, #228be6, #1971c2)',
                borderRadius: '0 0 4px 4px',
                clipPath: 'polygon(10% 0, 90% 0, 100% 100%, 0% 100%)',
              }}
            />
          </div>
        );
      case 'target':
        return (
          <div
            style={{
              ...baseStyle,
              borderRadius: '50%',
              background: 'radial-gradient(circle, #fff 0%, #fff 20%, #e03131 20%, #e03131 40%, #fff 40%, #fff 60%, #e03131 60%, #e03131 80%, #fff 80%, #fff 100%)',
              border: '1px solid #ccc',
            }}
          />
        );
      case 'bell':
        return (
          <div style={{ ...baseStyle, position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                top: 2,
                left: '50%',
                transform: 'translateX(-50%)',
                width: size * 0.7,
                height: size * 0.6,
                background: 'linear-gradient(to right, #ffd43b, #fab005)',
                borderRadius: '50% 50% 0 0',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 4,
                left: '50%',
                transform: 'translateX(-50%)',
                width: size * 0.2,
                height: size * 0.2,
                background: '#666',
                borderRadius: '50%',
              }}
            />
          </div>
        );

      default:
        return (
          <div
            style={{
              ...baseStyle,
              borderRadius: 4,
              background: part.color || '#888',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: size * 0.5,
            }}
          >
            {part.icon}
          </div>
        );
    }
  };

  return (
    <div 
      className={cn("relative flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      {renderShape()}
    </div>
  );
};