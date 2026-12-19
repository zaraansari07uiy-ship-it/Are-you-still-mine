import { useEffect, useState, type CSSProperties } from 'react';

const FLOATING_HEARTS = [
  { left: '6%', size: 15, duration: '19s', delay: '0s', tone: 'text-[#DDA8BE]/60' },
  { left: '21%', size: 13, duration: '23s', delay: '3s', tone: 'text-[#D8C8EF]/70' },
  { left: '38%', size: 17, duration: '21s', delay: '7s', tone: 'text-[#F3C9DA]/75' },
  { left: '57%', size: 14, duration: '25s', delay: '2s', tone: 'text-[#80669F]/35' },
  { left: '74%', size: 16, duration: '20s', delay: '5s', tone: 'text-[#DDA8BE]/55' },
  { left: '90%', size: 12, duration: '22s', delay: '9s', tone: 'text-[#D8C8EF]/65' },
];

const CHERRY_PETALS = [
  { left: '11%', size: 17, duration: '22s', delay: '1s', tone: 'text-[#F3C9DA]/80' },
  { left: '29%', size: 14, duration: '25s', delay: '6s', tone: 'text-[#F8DDE8]/85' },
  { left: '49%', size: 16, duration: '23s', delay: '3s', tone: 'text-[#D8C8EF]/70' },
  { left: '68%', size: 15, duration: '26s', delay: '8s', tone: 'text-[#F3C9DA]/75' },
  { left: '84%', size: 16, duration: '21s', delay: '4s', tone: 'text-[#E6DDF5]/80' },
];

const SPARKLES = [
  { top: '10%', left: '10%', size: 13, duration: '4.2s', delay: '0.2s', tone: 'text-[#DDA8BE]/65' },
  { top: '19%', left: '86%', size: 12, duration: '3.8s', delay: '1.1s', tone: 'text-[#80669F]/50' },
  { top: '38%', left: '5%', size: 10, duration: '5.0s', delay: '0.7s', tone: 'text-[#DDA8BE]/60' },
  { top: '54%', left: '93%', size: 14, duration: '4.1s', delay: '1.6s', tone: 'text-[#80669F]/45' },
  { top: '72%', left: '14%', size: 11, duration: '4.8s', delay: '0.5s', tone: 'text-[#DDA8BE]/60' },
  { top: '84%', left: '81%', size: 13, duration: '3.7s', delay: '1.3s', tone: 'text-[#80669F]/50' },
];

export default function AmbientBackdrop() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cloudOffsetSlow = Math.min(scrollY * 0.06, 90);
  const cloudOffsetReverse = Math.min(scrollY * 0.04, 60);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Soft dreamy clouds: Warm Ivory, Pastel Lavender, and Dreamy Blush Pink */}
      <div
        className="absolute -top-44 -left-32 h-[36rem] w-[36rem] rounded-full opacity-70 blur-3xl transition-transform duration-150 ease-out"
        style={{
          transform: `translate3d(0, ${cloudOffsetSlow}px, 0)`,
          background:
            'radial-gradient(circle, rgba(230,221,245,0.82) 0%, rgba(255,253,245,0) 72%)',
        }}
      />
      <div
        className="absolute top-1/5 right-1/4 h-[28rem] w-[28rem] rounded-full opacity-65 blur-3xl"
        style={{
          transform: `translate3d(0, -${cloudOffsetReverse}px, 0)`,
          background:
            'radial-gradient(circle, rgba(248,221,232,0.82) 0%, rgba(255,253,245,0) 70%)',
        }}
      />
      <div
        className="absolute top-1/3 -right-36 h-[34rem] w-[34rem] rounded-full opacity-65 blur-3xl"
        style={{
          transform: `translate3d(0, ${cloudOffsetReverse}px, 0)`,
          background:
            'radial-gradient(circle, rgba(216,200,239,0.72) 0%, rgba(255,253,245,0) 72%)',
        }}
      />
      <div
        className="absolute -bottom-32 left-1/4 h-[32rem] w-[32rem] rounded-full opacity-60 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(243,201,218,0.62) 0%, rgba(255,253,245,0) 72%)',
        }}
      />

      {/* Delicate cherry blossom & lavender petals */}
      {CHERRY_PETALS.map((petal, idx) => (
        <svg
          key={`petal-${idx}`}
          viewBox="0 0 24 24"
          fill="currentColor"
          width={petal.size}
          height={petal.size}
          className={`animate-float-petal absolute -top-8 ${petal.tone}`}
          style={
            {
              left: petal.left,
              '--petal-duration': petal.duration,
              '--petal-delay': petal.delay,
            } as CSSProperties
          }
        >
          <path d="M12 2C16.2 6.2 18.2 11.4 15.8 16.5C14.1 19.9 10.6 21.5 8 22C6.4 18.2 6.8 12.6 9.2 8.2C10.2 6.3 11.2 4.1 12 2Z" />
        </svg>
      ))}

      {/* Slowly floating pink & lavender hearts */}
      {FLOATING_HEARTS.map((heart, idx) => (
        <svg
          key={`heart-${idx}`}
          viewBox="0 0 24 24"
          fill="currentColor"
          width={heart.size}
          height={heart.size}
          className={`animate-float-heart absolute -bottom-8 ${heart.tone}`}
          style={
            {
              left: heart.left,
              '--float-duration': heart.duration,
              '--float-delay': heart.delay,
            } as CSSProperties
          }
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      ))}

      {/* Tiny glowing stars & subtle glitter sparkles */}
      {SPARKLES.map((sparkle, idx) => (
        <svg
          key={`sparkle-${idx}`}
          viewBox="0 0 24 24"
          fill="currentColor"
          width={sparkle.size}
          height={sparkle.size}
          className={`animate-twinkle absolute ${sparkle.tone}`}
          style={
            {
              top: sparkle.top,
              left: sparkle.left,
              '--twinkle-duration': sparkle.duration,
              '--twinkle-delay': sparkle.delay,
            } as CSSProperties
          }
        >
          <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
        </svg>
      ))}
    </div>
  );
}
