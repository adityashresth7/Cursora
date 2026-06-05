import React, { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  blur?: number;
  distortion?: number;
  flexibility?: number;
  borderColor?: string;
  borderSize?: number;
  borderRadius?: number;
  borderOpacity?: number;
  backgroundColor?: string;
  backgroundOpacity?: number;
  innerLightColor?: string;
  innerLightSpread?: number;
  innerLightBlur?: number;
  innerLightOpacity?: number;
  outerLightColor?: string;
  outerLightSpread?: number;
  outerLightBlur?: number;
  outerLightOpacity?: number;
  color?: string;
  chromaticAberration?: number;
  onHoverScale?: number;
  saturation?: number;
  brightness?: number;
  className?: string;
}

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  blur = 5,
  distortion = 284,
  flexibility = 23,
  borderColor = '#ffffff',
  borderSize = 1,
  borderRadius = 30,
  borderOpacity = 0.4,
  backgroundColor = '#000000ff',
  backgroundOpacity = 0,
  innerLightColor = '#ffffff',
  innerLightSpread = 1,
  innerLightBlur = 10,
  innerLightOpacity = 0,
  outerLightColor = '#ffffff',
  outerLightSpread = 1,
  outerLightBlur = 10,
  outerLightOpacity = 0,
  color = '#ffffff',
  chromaticAberration = 0,
  onHoverScale = 1,
  saturation = 171,
  brightness = 86,
  className = '',
}) => {
  const hexToRgba = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const cardStyle = {
    '--blur': `${blur}px`,
    '--distortion': distortion,
    '--flexibility': flexibility,
    '--border-color': hexToRgba(borderColor, borderOpacity),
    '--border-size': `${borderSize}px`,
    '--border-radius': `${borderRadius}px`,
    '--bg-color': hexToRgba(backgroundColor, backgroundOpacity),
    '--inner-light-color': hexToRgba(innerLightColor, innerLightOpacity),
    '--inner-light-spread': `${innerLightSpread}px`,
    '--inner-light-blur': `${innerLightBlur}px`,
    '--outer-light-color': hexToRgba(outerLightColor, outerLightOpacity),
    '--outer-light-spread': `${outerLightSpread}px`,
    '--outer-light-blur': `${outerLightBlur}px`,
    '--text-color': color,
    '--chromatic-aberration': `${chromaticAberration}px`,
    '--hover-scale': onHoverScale,
    '--saturation': `${saturation}%`,
    '--brightness': `${brightness}%`,
  } as React.CSSProperties;

  const glassStyles = `
    .glass-card {
      position: relative;
      border: var(--border-size) solid var(--border-color);
      border-radius: var(--border-radius);
      background: var(--bg-color);
      backdrop-filter: blur(var(--blur));
      -webkit-backdrop-filter: blur(var(--blur));
      overflow: hidden;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .glass-card:hover {
      transform: scale(var(--hover-scale));
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    }

    .glass-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: radial-gradient(
        ellipse at 50% 0%,
        var(--inner-light-color),
        transparent 50%
      );
      pointer-events: none;
      opacity: var(--inner-light-opacity);
      border-radius: var(--border-radius);
    }

    .glass-card::after {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(
        circle,
        var(--outer-light-color),
        transparent 70%
      );
      pointer-events: none;
      opacity: var(--outer-light-opacity);
      animation: moveGradient 6s ease-in-out infinite;
    }

    @keyframes moveGradient {
      0%, 100% {
        transform: translate(0, 0);
      }
      50% {
        transform: translate(10px, 10px);
      }
    }

    .glass-card-content {
      position: relative;
      z-index: 1;
      color: var(--text-color);
    }
  `;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: glassStyles }} />
      <div
        className={`glass-card ${className}`}
        style={cardStyle}
      >
        <div className="glass-card-content">
          {children}
        </div>
      </div>
    </>
  );
};

export { GlassCard };
