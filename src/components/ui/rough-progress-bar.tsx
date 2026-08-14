import React, { useRef, useEffect } from 'react';

export interface RoughProgressBarProps {
  progress: number; // A value between 0 and 100
  width?: number;
  height?: number;
  trackColor?: string;
  progressColor?: string;
  className?: string;
}

// This tells TypeScript that a 'rough' object will be available on the window,
// as it's loaded from a CDN script in index.html.
declare const rough: any;

export const RoughProgressBar: React.FC<RoughProgressBarProps> = ({
  progress,
  width = 500,
  height = 8,
  trackColor = 'hsl(var(--success-100))',
  progressColor = '#22c55e',
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof rough === 'undefined') {
      return;
    }
    
    const context = canvas.getContext('2d');
    if(!context){
        return;
    }
    context.clearRect(0, 0, canvas.width, canvas.height);

    const rc = rough.canvas(canvas);

    const progressWidth = (Math.min(Math.max(progress, 0), 100) / 100) * width;
    const strokeWidth = 2;
    const padding = strokeWidth / 2;

    // Use height to determine radius for a pill shape
    const r = (height - strokeWidth) / 2;
    const w = width - strokeWidth;
    const h = height - strokeWidth;

    // SVG path for a rounded rectangle
    const roundedRectPath = `
      M ${padding + r},${padding}
      L ${padding + w - r},${padding}
      A ${r},${r} 0 0 1 ${padding + w},${padding + r}
      L ${padding + w},${padding + h - r}
      A ${r},${r} 0 0 1 ${padding + w - r},${padding + h}
      L ${padding + r},${padding + h}
      A ${r},${r} 0 0 1 ${padding},${padding + h - r}
      L ${padding},${padding + r}
      A ${r},${r} 0 0 1 ${padding + r},${padding}
      Z
    `;
    
    // Draw the progress fill if progress is > 0
    if (progressWidth > 0) {
      context.save();
      // Create a clipping rectangle that matches the progress
      context.beginPath();
      context.rect(0, 0, progressWidth, height);
      context.clip();

      // Draw the filled rounded rect, which will be clipped by the context
      rc.path(roundedRectPath, {
        fill: progressColor,
        fillStyle: 'hachure',
        hachureAngle: 60,
        hachureGap: 5,
        fillWeight: 2,
        stroke: 'none',
        roughness: 1.8,
      });

      context.restore(); // Remove the clipping region
    }

    // Draw the background track (no border)
    rc.path(roundedRectPath, {
      stroke: 'none',
      roughness: 1.5,
    });

  }, [progress, width, height, trackColor, progressColor]);

  return <canvas ref={canvasRef} width={width} height={height} className={`w-full ${className}`} style={{maxWidth: `${width}px`}}/>;
};