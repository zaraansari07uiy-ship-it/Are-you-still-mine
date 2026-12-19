import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import guguHoldingHeart from '../assets/images/gugu_holding_heart_1797664197838.jpg';
import guguSurprisedBlush from '../assets/images/gugu_surprised_blush_1797664198740.jpg';

export type TeddyMood = 'sweet' | 'surprised' | 'pleading' | 'wink' | 'blush' | 'giggle';

interface KawaiiTeddyProps {
  mood?: TeddyMood;
  className?: string;
}

export default function KawaiiTeddy({
  mood = 'sweet',
  className = 'w-48 h-48 sm:w-56 sm:h-56 md:w-60 md:h-60',
}: KawaiiTeddyProps) {
  const [failed, setFailed] = useState(false);

  const isReactive =
    mood === 'surprised' || mood === 'pleading' || mood === 'wink' || mood === 'blush';
  const isGiggle = mood === 'giggle';
  const isBlush = mood === 'blush' || mood === 'surprised' || mood === 'pleading';
  const activeSrc = isReactive ? guguSurprisedBlush : guguHoldingHeart;

  return (
    <div className="relative mx-auto flex items-center justify-center">
      {/* Soft glowing pastel halo behind plush GUGU */}
      <motion.div
        aria-hidden="true"
        animate={
          isBlush
            ? { scale: [0.98, 1.12, 1.02], opacity: [0.75, 1, 0.82] }
            : { scale: [0.96, 1.05, 0.96], opacity: [0.65, 0.9, 0.65] }
        }
        transition={{ duration: isBlush ? 1.8 : 4.2, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute inset-1 rounded-full blur-2xl ${
          isBlush
            ? 'bg-gradient-to-tr from-pink-300/80 via-rose-200/75 to-purple-200/70'
            : 'bg-gradient-to-tr from-pink-200/75 via-purple-200/65 to-rose-100/75'
        }`}
      />

      {/* Subtle floating blush sparkle hearts */}
      <motion.svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        aria-hidden="true"
        animate={{ y: [0, -10, 0], opacity: [0.55, 1, 0.55], rotate: [-12, 8, -12] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-2 left-2 z-20 text-[#f472b6] drop-shadow-sm sm:left-4"
      >
        <path
          fill="currentColor"
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        />
      </motion.svg>
      <motion.svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        aria-hidden="true"
        animate={{ y: [0, -12, 0], opacity: [0.5, 0.95, 0.5], rotate: [10, -8, 10] }}
        transition={{ duration: 3.3, delay: 0.7, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-6 right-2 z-20 text-[#c084fc] drop-shadow-sm sm:right-4"
      >
        <path
          fill="currentColor"
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        />
      </motion.svg>

      {/* Main 3D Plush Portrait Frame with Bouncing, Blinking-Nod & Blush Animations */}
      <motion.div
        animate={
          mood === 'surprised'
            ? { y: [0, -11, 0], rotate: [0, -3.5, 3, 0], scaleY: [1, 1.04, 0.97, 1], scaleX: [1, 0.98, 1.03, 1] }
            : isGiggle
              ? { y: [0, -8, 0, -5, 0], rotate: [-3, 3, -2, 0], scale: [1, 1.03, 0.99, 1] }
              : mood === 'pleading'
                ? { y: [0, -4, 0], rotate: [-2.2, 2.2, -2.2], scaleY: [1, 0.98, 1] }
                : {
                    y: [0, -7, 0, -3, 0],
                    rotate: [-1, 1, -1],
                    // Gentle periodic blink-squish nod that brings the plush to life
                    scaleY: [1, 1, 0.96, 1.01, 1],
                    scaleX: [1, 1, 1.02, 0.99, 1],
                  }
        }
        transition={
          mood === 'surprised' || isGiggle
            ? { duration: 0.58, ease: [0.16, 1, 0.3, 1] }
            : { duration: 4.4, repeat: Infinity, ease: 'easeInOut' }
        }
        className={`relative z-10 overflow-hidden rounded-full bg-[#fff7fb] p-1.5 shadow-[0_22px_44px_-18px_rgba(196,86,144,0.34),0_4px_14px_rgba(255,255,255,0.9)] ring-2 ring-white/95 ${className}`}
      >
        {!failed ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.img
              key={activeSrc}
              src={activeSrc}
              alt={
                isReactive
                  ? 'Adorable 3D caramel-brown plush teddy bear Gugu blushing shyly while holding a pink heart'
                  : 'Adorable 3D caramel-brown plush teddy bear Gugu holding a soft pastel pink heart'
              }
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              initial={{ opacity: 0.72, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.72, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              draggable={false}
              className="h-full w-full rounded-full object-cover object-center select-none"
            />
          </AnimatePresence>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-gradient-to-br from-pink-100 via-white to-purple-100 text-pink-500">
            <Heart className="h-14 w-14 fill-pink-400 text-pink-400" aria-hidden="true" />
            <span className="mt-2 text-xs font-bold text-[#6e3a64]">GUGU</span>
          </div>
        )}

        {/* Soft rosy blush shimmer overlay on reactive/blushing moods */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: isBlush ? [0.12, 0.26, 0.12] : 0 }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_54%,rgba(255,112,174,0.45),transparent_36%),radial-gradient(circle_at_70%_54%,rgba(255,112,174,0.45),transparent_36%)]"
        />
      </motion.div>
    </div>
  );
}
