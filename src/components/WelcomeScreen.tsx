import { useMemo, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { GENERATED_ASSETS } from '../config/universeDefaults';

interface WelcomeScreenProps {
  onEnter: () => void;
}

export default function WelcomeScreen({ onEnter }: WelcomeScreenProps) {
  const isReturning = useMemo(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage.getItem('cutu_has_visited') === '1';
    } catch {
      return false;
    }
  }, []);

  const handleEnter = () => {
    try {
      window.localStorage.setItem('cutu_has_visited', '1');
    } catch {
      // Ignore storage errors in restricted contexts
    }
    onEnter();
  };

  const stars = useMemo(
    () =>
      Array.from({ length: 42 }).map((_, i) => ({
        id: i,
        left: `${(i * 41.7 + 5) % 97}%`,
        top: `${(i * 29.3 + 9) % 95}%`,
        size: i % 6 === 0 ? 3.5 : 2,
        dur: `${2.4 + (i % 4) * 0.7}s`,
        delay: `${(i % 6) * 0.35}s`,
      })),
    []
  );

  const hearts = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        left: `${6 + i * 8}%`,
        size: 16 + (i % 3) * 7,
        dur: `${12 + (i % 4) * 3}s`,
        delay: `${i * 0.75}s`,
      })),
    []
  );

  return (
    <motion.div
      key="welcome-splash"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(10px)' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0e081f] px-6 text-center text-[#faf5ff]"
    >
      {/* Dreamy background image with deep scrim */}
      <img
        src={GENERATED_ASSETS.heroMoonBg}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0d071c]/70 via-[#190d34]/55 to-[#0d071c]/90"
      />

      {/* Twinkling stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {stars.map((s) => (
          <span
            key={s.id}
            className="animate-twinkle-star absolute rounded-full bg-white"
            style={
              {
                left: s.left,
                top: s.top,
                width: `${s.size}px`,
                height: `${s.size}px`,
                '--dur': s.dur,
                '--delay': s.delay,
              } as CSSProperties
            }
          />
        ))}
        {hearts.map((h) => (
          <Heart
            key={h.id}
            width={h.size}
            height={h.size}
            fill="currentColor"
            className={`animate-heart-rise absolute -bottom-10 ${
              h.id % 2 === 0 ? 'text-pink-300/45' : 'text-purple-200/40'
            }`}
            style={
              {
                left: h.left,
                '--dur': h.dur,
                '--delay': h.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Main welcome center content */}
      <div className="relative z-10 flex max-w-xl flex-col items-center">
        {/* Glowing purple crescent moon */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative mb-8 flex h-28 w-28 items-center justify-center"
        >
          <div className="animate-moon-halo absolute inset-0 rounded-full bg-purple-400/35 blur-2xl" />
          <div className="animate-float-slow relative flex h-24 w-24 items-center justify-center rounded-full border border-purple-200/40 bg-gradient-to-br from-purple-200/95 via-pink-100/90 to-violet-400/90 shadow-[0_0_50px_rgba(216,180,254,0.65)]">
            <div className="absolute -top-1 -right-2 h-20 w-20 rounded-full bg-[#1a0f36]/92" />
            <Sparkles
              className="relative -top-5 -left-4 h-5 w-5 text-white drop-shadow"
              aria-hidden="true"
            />
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.6 }}
          className="french-accent text-sm sm:text-base"
        >
          {isReturning
            ? 'Pour toi, Zarnish · Always waiting here'
            : 'Pour toi, Zarnish · La plus belle chose de ma vie'}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38, duration: 0.7 }}
          className="font-display text-moon-glow mt-3 text-4xl leading-[1.12] font-semibold tracking-tight text-white sm:text-6xl"
          style={{ textWrap: 'balance' }}
        >
          {isReturning
            ? "Te revoilà, ma belle. Tu m'as manqué."
            : 'Bienvenue dans notre petit univers, mon amour. 💜'}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.52, duration: 0.7 }}
          className="mt-4 max-w-md text-sm leading-relaxed text-purple-100/88 sm:text-base"
        >
          {isReturning
            ? 'Welcome back into our little sky — everything you left here is waiting just as it was.'
            : 'Welcome to our little universe — crafted quietly, just for you.'}
        </motion.p>

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleEnter}
          className="moon-glow-btn mt-10 inline-flex min-h-[54px] cursor-pointer items-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-semibold tracking-wide text-white transition-all sm:text-base whitespace-nowrap"
        >
          <span>Entrer dans notre univers ✨</span>
        </motion.button>
      </div>
    </motion.div>
  );
}
