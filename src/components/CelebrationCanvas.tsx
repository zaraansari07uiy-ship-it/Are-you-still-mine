import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rotation: number;
  rotationSpeed: number;
  shape: 'heart' | 'ribbon' | 'circle';
  gravity: number;
  drag: number;
  wobble: number;
  wobbleSpeed: number;
}

const PALETTE = [
  '#ff6ba9',
  '#f472b6',
  '#fb7185',
  '#fbcfe8',
  '#c084fc',
  '#d8b4fe',
  '#fde68a',
  '#ffffff',
];

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  const s = size * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(s, -s * 0.55, s * 1.9, s * 0.45, 0, s * 1.55);
  ctx.bezierCurveTo(-s * 1.9, s * 0.45, -s, -s * 0.55, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawSparkle(ctx: CanvasRenderingContext2D, size: number) {
  const s = size * 0.65;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(0, 0, s, 0);
  ctx.quadraticCurveTo(0, 0, 0, s);
  ctx.quadraticCurveTo(0, 0, -s, 0);
  ctx.quadraticCurveTo(0, 0, 0, -s);
  ctx.closePath();
  ctx.fill();
}

interface CelebrationCanvasProps {
  burstKey: number;
  intensity?: 'big' | 'mini';
}

export default function CelebrationCanvas({
  burstKey,
  intensity = 'big',
}: CelebrationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (burstKey === 0) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const count = intensity === 'big' ? 190 : 88;
    const timers: number[] = [];

    const spawnBurst = (originX: number, originY: number, amount: number, spread = 1) => {
      for (let i = 0; i < amount; i += 1) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.2 * spread;
        const speed = 5.5 + Math.random() * 12 * (intensity === 'big' ? 1.15 : 0.92);
        const shapeRoll = Math.random();
        const shape: Particle['shape'] =
          shapeRoll < 0.36 ? 'heart' : shapeRoll < 0.68 ? 'ribbon' : 'circle';

        particlesRef.current.push({
          x: originX + (Math.random() - 0.5) * 44,
          y: originY + (Math.random() - 0.5) * 26,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - Math.random() * 2.8,
          size: shape === 'heart' ? 8 + Math.random() * 8 : 6 + Math.random() * 7,
          color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          alpha: 1,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.24,
          shape,
          gravity: 0.15 + Math.random() * 0.08,
          drag: 0.985,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.06 + Math.random() * 0.08,
        });
      }
    };

    if (intensity === 'big') {
      spawnBurst(w * 0.5, h * 0.44, Math.floor(count * 0.45), 1.35);
      spawnBurst(w * 0.16, h * 0.68, Math.floor(count * 0.25), 0.8);
      spawnBurst(w * 0.84, h * 0.68, Math.floor(count * 0.25), 0.8);
      timers.push(
        window.setTimeout(() => {
          spawnBurst(w * 0.3, h * 0.16, 36, 1.4);
          spawnBurst(w * 0.7, h * 0.16, 36, 1.4);
        }, 380)
      );
      timers.push(
        window.setTimeout(() => {
          spawnBurst(w * 0.5, h * 0.12, 34, 1.5);
        }, 820)
      );
    } else {
      spawnBurst(w * 0.5, h * 0.58, count, 1.2);
    }

    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      particlesRef.current = particlesRef.current.filter(
        (p) => p.alpha > 0.02 && p.y < window.innerHeight + 60
      );

      for (const p of particlesRef.current) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 0.85;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.alpha -= intensity === 'big' ? 0.0048 : 0.008;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.fillStyle = p.color;

        if (p.shape === 'heart') {
          drawHeart(ctx, p.size);
        } else if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
        } else {
          drawSparkle(ctx, p.size);
        }
        ctx.restore();
      }

      if (particlesRef.current.length > 0) {
        rafRef.current = window.requestAnimationFrame(animate);
      } else {
        rafRef.current = null;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(animate);
    }

    return () => {
      window.removeEventListener('resize', resize);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [burstKey, intensity]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
