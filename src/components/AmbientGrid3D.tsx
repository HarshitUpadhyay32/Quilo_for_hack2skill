import { useEffect, useRef } from 'react';

interface ParticleNode {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
}

const NODE_COLORS = ['#4f46e5', '#06b6d4', '#8b5cf6', '#10b981'];

export function AmbientGrid3D() {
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

    let w = window.innerWidth;
    let h = window.innerHeight;
    let mouseX = 0.5;
    let mouseY = 0.5;
    let rafId = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };
    resize();

    const nodes: ParticleNode[] = Array.from({ length: 24 }, (_, idx) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: 0.4 + Math.random() * 0.8,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      color: NODE_COLORS[idx % NODE_COLORS.length] ?? '#4f46e5',
      size: 2.5 + Math.random() * 3,
    }));

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX / Math.max(1, w);
      mouseY = e.clientY / Math.max(1, h);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });

    const render = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);

      const offsetX = (mouseX - 0.5) * 36;
      const offsetY = (mouseY - 0.5) * 28;

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        if (!a) continue;

        if (!reducedMotion) {
          a.x += a.vx * a.z;
          a.y += a.vy * a.z;
          if (a.x < -20) a.x = w + 20;
          if (a.x > w + 20) a.x = -20;
          if (a.y < -20) a.y = h + 20;
          if (a.y > h + 20) a.y = -20;
        }

        const ax = a.x + offsetX * a.z;
        const ay = a.y + offsetY * a.z;

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          if (!b) continue;
          const bx = b.x + offsetX * b.z;
          const by = b.y + offsetY * b.z;
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < 170) {
            ctx.beginPath();
            ctx.strokeStyle = a.color;
            ctx.globalAlpha = (1 - dist / 170) * 0.14;
            ctx.lineWidth = 1;
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.fillStyle = a.color;
        ctx.globalAlpha = 0.28 * a.z;
        ctx.arc(ax, ay, a.size * a.z, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="ambient-3d-canvas" aria-hidden="true" />;
}
