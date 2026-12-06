import { useEffect, useRef } from 'react';

const PALETTES: readonly [string, string, string][] = [
  ['#f967fb', '#06b6d4', '#a3e635'],
  ['#06b6d4', '#a3e635', '#f967fb'],
  ['#a3e635', '#f967fb', '#06b6d4'],
];

interface TubeSpec {
  zOffset: number;
  amplitude: number;
  freq: number;
  speed: number;
  phase: number;
  width: number;
}

const TUBES: readonly TubeSpec[] = [
  { zOffset: 0.25, amplitude: 90, freq: 0.0045, speed: 0.015, phase: 0, width: 3 },
  { zOffset: 0.52, amplitude: 120, freq: 0.0038, speed: -0.012, phase: 2.1, width: 2.5 },
  { zOffset: 0.78, amplitude: 75, freq: 0.0052, speed: 0.018, phase: 4.2, width: 2.5 },
];

export function NeonTubesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      return;
    }
    if (!ctx) return;

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let mouseX = 0.5;
    let mouseY = 0.5;
    let paletteIndex = 0;
    let tick = 0;
    let rafId = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX / Math.max(1, width);
      mouseY = e.clientY / Math.max(1, height);
    };

    const onClick = () => {
      paletteIndex = (paletteIndex + 1) % PALETTES.length;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('click', onClick);

    const drawFrame = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const palette = PALETTES[paletteIndex] ?? ['#f967fb', '#06b6d4', '#a3e635'];
      const tiltY = (mouseY - 0.5) * 140;
      const tiltX = (mouseX - 0.5) * 2.4;

      TUBES.forEach((tube, idx) => {
        const color = palette[idx] ?? '#f967fb';
        const baseY = height * tube.zOffset + tiltY * (0.4 + idx * 0.25);

        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = tube.width;
        ctx.globalAlpha = 0.34;
        ctx.shadowColor = color;
        ctx.shadowBlur = 18;

        for (let x = -20; x <= width + 20; x += 24) {
          const perspective = 0.75 + 0.25 * Math.sin(x * 0.003 + tick * 0.01);
          const y =
            baseY +
            Math.sin(x * tube.freq + tick * tube.speed + tube.phase + tiltX) *
              tube.amplitude *
              perspective +
            Math.cos(x * 0.002 - tick * 0.01) * 28;
          if (x === -20) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
        ctx.restore();
      });

      if (!reducedMotion) {
        tick += 1;
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onClick);
    };
  }, []);

  return <canvas ref={canvasRef} className="neon-tubes-canvas" aria-hidden="true" />;
}
