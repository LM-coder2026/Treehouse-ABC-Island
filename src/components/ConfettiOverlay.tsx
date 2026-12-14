import React, { useEffect, useRef } from 'react';

interface ConfettiOverlayProps {
  active: boolean;
  intensity?: 'burst' | 'grand';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  vr: number;
  shape: 'rect' | 'circle' | 'star';
  opacity: number;
  wobblePhase: number;
  wobbleSpeed: number;
}

const CONFETTI_COLORS = [
  '#0D9488',
  '#F59E0B',
  '#38BDF8',
  '#EC4899',
  '#10B981',
  '#A855F7',
  '#FACC15',
  '#FB7185',
];

export const ConfettiOverlay: React.FC<ConfettiOverlayProps> = ({
  active,
  intensity = 'grand',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const syncSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    window.addEventListener('resize', syncSize);

    const count = intensity === 'grand' ? 120 : 68;
    const particles: Particle[] = [];

    for (let i = 0; i < count; i++) {
      // Mix side fountain bursts and top shower for rich celebratory framing
      const mode = i % 3;
      let startX = width * (0.1 + Math.random() * 0.8);
      let startY = -12 - Math.random() * 40;
      let vx = (Math.random() - 0.5) * 4.2;
      let vy = 2.2 + Math.random() * 3.6;

      if (mode === 0) {
        startX = width * 0.14;
        startY = height * 0.72;
        vx = 2.8 + Math.random() * 6.5;
        vy = -(8.5 + Math.random() * 6.5);
      } else if (mode === 1) {
        startX = width * 0.86;
        startY = height * 0.72;
        vx = -(2.8 + Math.random() * 6.5);
        vy = -(8.5 + Math.random() * 6.5);
      }

      const shapeRoll = Math.random();
      const shape: Particle['shape'] =
        shapeRoll < 0.55 ? 'rect' : shapeRoll < 0.82 ? 'circle' : 'star';

      particles.push({
        x: startX,
        y: startY,
        vx,
        vy,
        w: 7 + Math.random() * 6,
        h: 5 + Math.random() * 5,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.22,
        shape,
        opacity: 1,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.06 + Math.random() * 0.06,
      });
    }

    let rafId = 0;
    const startTime = performance.now();
    const maxDurationMs = intensity === 'grand' ? 3200 : 2100;

    const drawStar = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let p = 0; p < 5; p++) {
        const outerAngle = (p * 2 * Math.PI) / 5 - Math.PI / 2;
        const innerAngle = outerAngle + Math.PI / 5;
        const ox = cx + Math.cos(outerAngle) * r;
        const oy = cy + Math.sin(outerAngle) * r;
        const ix = cx + Math.cos(innerAngle) * (r * 0.45);
        const iy = cy + Math.sin(innerAngle) * (r * 0.45);
        if (p === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
        ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fill();
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      let alive = 0;
      const fadeThreshold = maxDurationMs * 0.65;

      for (const p of particles) {
        p.wobblePhase += p.wobbleSpeed;
        p.vx *= 0.992;
        p.vy = Math.min(p.vy + 0.16, 7.2);
        p.x += p.vx + Math.sin(p.wobblePhase) * 0.8;
        p.y += p.vy;
        p.rotation += p.vr;

        if (elapsed > fadeThreshold) {
          p.opacity = Math.max(
            0,
            1 - (elapsed - fadeThreshold) / (maxDurationMs - fadeThreshold)
          );
        }

        if (p.opacity > 0.02 && p.y < height + 40) {
          alive++;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;

          if (p.shape === 'rect') {
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          } else if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.h * 0.65, 0, Math.PI * 2);
            ctx.fill();
          } else {
            drawStar(0, 0, p.w * 0.6);
          }
          ctx.restore();
        }
      }

      if (alive > 0 && elapsed < maxDurationMs) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncSize);
    };
  }, [active, intensity]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="confetti-canvas"
      className="fixed inset-0 z-[60] pointer-events-none w-full h-full"
    />
  );
};
