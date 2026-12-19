import type { CSSProperties } from 'react';

interface HeartConfig {
  id: number;
  left: string;
  size: number;
  color: string;
  dur: string;
  delay: string;
  drift: string;
  maxOp: number;
}

interface SparkleConfig {
  id: number;
  left: string;
  top: string;
  size: number;
  color: string;
  dur: string;
  delay: string;
}

const HEARTS: HeartConfig[] = [
  { id: 1, left: '6%', size: 22, color: '#f9a8d4', dur: '15s', delay: '-2s', drift: '22px', maxOp: 0.58 },
  { id: 2, left: '16%', size: 14, color: '#d8b4fe', dur: '19s', delay: '-8s', drift: '-18px', maxOp: 0.52 },
  { id: 3, left: '28%', size: 26, color: '#fbcfe8', dur: '17s', delay: '-4s', drift: '28px', maxOp: 0.55 },
  { id: 4, left: '42%', size: 16, color: '#f472b6', dur: '21s', delay: '-11s', drift: '-22px', maxOp: 0.36 },
  { id: 5, left: '56%', size: 20, color: '#e9d5ff', dur: '16s', delay: '-6s', drift: '16px', maxOp: 0.62 },
  { id: 6, left: '69%', size: 18, color: '#f9a8d4', dur: '18s', delay: '-13s', drift: '-26px', maxOp: 0.48 },
  { id: 7, left: '81%', size: 28, color: '#fbcfe8', dur: '20s', delay: '-3s', drift: '20px', maxOp: 0.5 },
  { id: 8, left: '92%', size: 15, color: '#c4b5fd', dur: '14s', delay: '-9s', drift: '-16px', maxOp: 0.5 },
  { id: 9, left: '11%', size: 18, color: '#f472b6', dur: '22s', delay: '-15s', drift: '24px', maxOp: 0.35 },
  { id: 10, left: '75%', size: 14, color: '#f9a8d4', dur: '16s', delay: '-1s', drift: '-14px', maxOp: 0.52 },
  { id: 11, left: '34%', size: 15, color: '#d8b4fe', dur: '18s', delay: '-7s', drift: '18px', maxOp: 0.46 },
  { id: 12, left: '87%', size: 21, color: '#f9a8d4', dur: '19s', delay: '-5s', drift: '-20px', maxOp: 0.44 },
];

const EXTRA_CELEBRATION_HEARTS: HeartConfig[] = [
  { id: 101, left: '9%', size: 24, color: '#f472b6', dur: '11s', delay: '-1s', drift: '26px', maxOp: 0.62 },
  { id: 102, left: '22%', size: 20, color: '#f9a8d4', dur: '10s', delay: '-4s', drift: '-22px', maxOp: 0.66 },
  { id: 103, left: '37%', size: 18, color: '#c084fc', dur: '12s', delay: '-2s', drift: '20px', maxOp: 0.56 },
  { id: 104, left: '51%', size: 28, color: '#fb7185', dur: '11.5s', delay: '-6s', drift: '-24px', maxOp: 0.58 },
  { id: 105, left: '64%', size: 22, color: '#f9a8d4', dur: '10.5s', delay: '-3s', drift: '22px', maxOp: 0.65 },
  { id: 106, left: '78%', size: 25, color: '#f472b6', dur: '12.5s', delay: '-7s', drift: '-18px', maxOp: 0.6 },
  { id: 107, left: '90%', size: 19, color: '#d8b4fe', dur: '9.8s', delay: '-1.5s', drift: '-26px', maxOp: 0.62 },
];

const SPARKLES: SparkleConfig[] = [
  { id: 1, left: '12%', top: '14%', size: 14, color: '#f9a8d4', dur: '3.4s', delay: '0s' },
  { id: 2, left: '84%', top: '16%', size: 16, color: '#c4b5fd', dur: '4.1s', delay: '0.8s' },
  { id: 3, left: '22%', top: '38%', size: 10, color: '#f472b6', dur: '3.1s', delay: '1.5s' },
  { id: 4, left: '78%', top: '42%', size: 12, color: '#f9a8d4', dur: '3.8s', delay: '0.4s' },
  { id: 5, left: '10%', top: '74%', size: 15, color: '#d8b4fe', dur: '4.4s', delay: '1.2s' },
  { id: 6, left: '88%', top: '76%', size: 14, color: '#fb7185', dur: '3.5s', delay: '2.1s' },
  { id: 7, left: '30%', top: '88%', size: 11, color: '#c4b5fd', dur: '3.9s', delay: '0.9s' },
  { id: 8, left: '70%', top: '10%', size: 12, color: '#f9a8d4', dur: '3.2s', delay: '1.8s' },
  { id: 9, left: '46%', top: '7%', size: 11, color: '#f5d0fe', dur: '4.2s', delay: '0.5s' },
  { id: 10, left: '62%', top: '84%', size: 13, color: '#fbcfe8', dur: '3.7s', delay: '1.1s' },
];

interface ValentineBackdropProps {
  celebrating?: boolean;
}

export default function ValentineBackdrop({ celebrating = false }: ValentineBackdropProps) {
  const activeHearts = celebrating ? [...HEARTS, ...EXTRA_CELEBRATION_HEARTS] : HEARTS;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Soft pastel ambient bloom orbs */}
      <div
        className="animate-soft-aura absolute -top-24 -left-20 h-72 w-72 rounded-full opacity-60 blur-3xl sm:h-96 sm:w-96"
        style={{ background: 'radial-gradient(circle, rgba(255,182,217,0.65) 0%, transparent 70%)' }}
      />
      <div
        className="animate-soft-aura absolute top-1/4 -right-24 h-80 w-80 rounded-full opacity-55 blur-3xl sm:h-[28rem] sm:w-[28rem]"
        style={{
          background: 'radial-gradient(circle, rgba(216,188,255,0.62) 0%, transparent 70%)',
          animationDelay: '-2.2s',
        }}
      />
      <div
        className="animate-soft-aura absolute -bottom-24 left-1/3 h-72 w-72 rounded-full opacity-50 blur-3xl sm:h-96 sm:w-96"
        style={{
          background: 'radial-gradient(circle, rgba(255,204,229,0.58) 0%, transparent 70%)',
          animationDelay: '-1.1s',
        }}
      />

      {/* Twinkling 4-point sparkles */}
      {SPARKLES.map((s) => (
        <svg
          key={s.id}
          width={s.size}
          height={s.size}
          viewBox="0 0 24 24"
          className="animate-sparkle-twinkle absolute"
          style={
            {
              left: s.left,
              top: s.top,
              color: s.color,
              '--dur': s.dur,
              '--delay': s.delay,
            } as CSSProperties
          }
        >
          <path
            fill="currentColor"
            d="M12 0C12 7.2 16.8 12 24 12C16.8 12 12 16.8 12 24C12 16.8 7.2 12 0 12C7.2 12 12 7.2 12 0Z"
          />
        </svg>
      ))}

      {/* Rising floating pastel hearts */}
      {activeHearts.map((h) => (
        <svg
          key={h.id}
          width={h.size}
          height={h.size}
          viewBox="0 0 24 24"
          className="animate-float-heart absolute bottom-0"
          style={
            {
              left: h.left,
              color: h.color,
              '--dur': celebrating ? `calc(${h.dur} * 0.8)` : h.dur,
              '--delay': h.delay,
              '--drift': h.drift,
              '--max-op': h.maxOp,
            } as CSSProperties
          }
        >
          <path
            fill="currentColor"
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          />
        </svg>
      ))}
    </div>
  );
}
