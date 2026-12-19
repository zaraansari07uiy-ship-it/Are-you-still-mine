import { useMemo, type CSSProperties } from 'react';
import { Heart } from 'lucide-react';

export default function GalaxyBackdrop() {
  const stars = useMemo(() => {
    return Array.from({ length: 64 }).map((_, i) => ({
      id: i,
      left: `${(i * 37.3 + 11) % 98}%`,
      top: `${(i * 53.7 + 7) % 98}%`,
      size: i % 9 === 0 ? 3 : i % 4 === 0 ? 2 : 1.5,
      dur: `${2.8 + (i % 5) * 0.9}s`,
      delay: `${(i % 7) * 0.45}s`,
      tint:
        i % 5 === 0
          ? 'bg-pink-200'
          : i % 3 === 0
            ? 'bg-purple-200'
            : 'bg-white',
    }));
  }, []);

  const hearts = useMemo(() => {
    return Array.from({ length: 9 }).map((_, i) => ({
      id: i,
      left: `${8 + ((i * 11) % 86)}%`,
      size: 14 + (i % 3) * 6,
      dur: `${17 + (i % 4) * 4}s`,
      delay: `${i * 1.9}s`,
      color: i % 2 === 0 ? 'text-pink-300/30' : 'text-purple-300/30',
    }));
  }, []);

  return (
    <div
      aria-hidden="true"
      className="nebula-canvas pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Dreamy drifting lavender & blush clouds */}
      <div className="animate-drift-cloud absolute -top-24 -left-24 h-96 w-[34rem] rounded-full bg-purple-500/18 blur-3xl" />
      <div
        className="animate-drift-cloud absolute top-[28%] -right-24 h-[26rem] w-[32rem] rounded-full bg-pink-400/14 blur-3xl"
        style={{ animationDelay: '-9s' }}
      />
      <div
        className="animate-drift-cloud absolute bottom-[12%] left-[12%] h-80 w-[30rem] rounded-full bg-violet-400/15 blur-3xl"
        style={{ animationDelay: '-14s' }}
      />

      {/* Twinkling star field */}
      {stars.map((star) => (
        <span
          key={star.id}
          className={`animate-twinkle-star absolute rounded-full ${star.tint}`}
          style={
            {
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              '--dur': star.dur,
              '--delay': star.delay,
            } as CSSProperties
          }
        />
      ))}

      {/* Subtle shooting stars */}
      <span
        className="animate-shooting-star absolute top-[14%] right-[8%] h-[1.5px] w-28 rounded-full bg-gradient-to-l from-white via-purple-200 to-transparent"
        style={{ '--dur': '11s', '--delay': '1.5s' } as CSSProperties}
      />
      <span
        className="animate-shooting-star absolute top-[46%] right-[2%] h-[1.5px] w-24 rounded-full bg-gradient-to-l from-pink-100 via-pink-300/70 to-transparent"
        style={{ '--dur': '15s', '--delay': '6s' } as CSSProperties}
      />

      {/* Rising soft hearts */}
      {hearts.map((heart) => (
        <Heart
          key={heart.id}
          width={heart.size}
          height={heart.size}
          fill="currentColor"
          className={`animate-heart-rise absolute -bottom-10 ${heart.color}`}
          style={
            {
              left: heart.left,
              '--dur': heart.dur,
              '--delay': heart.delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
