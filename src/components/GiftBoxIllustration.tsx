import { motion } from 'framer-motion';

interface GiftBoxIllustrationProps {
  opened: boolean;
}

export default function GiftBoxIllustration({ opened }: GiftBoxIllustrationProps) {
  return (
    <div className="relative mx-auto flex h-32 w-32 items-center justify-center sm:h-36 sm:w-36" aria-hidden="true">
      {/* Glow behind box */}
      <div
        className={`animate-soft-aura absolute inset-2 rounded-full blur-2xl transition-opacity duration-500 ${
          opened
            ? 'bg-gradient-to-tr from-pink-300/80 via-purple-300/70 to-amber-200/65 opacity-100'
            : 'bg-gradient-to-tr from-pink-200/65 via-purple-200/55 to-rose-100/60 opacity-75'
        }`}
      />

      <svg viewBox="0 0 140 140" className="relative z-10 h-full w-full overflow-visible drop-shadow-[0_12px_22px_rgba(182,88,154,0.22)]">
        {/* Popping hearts when opened */}
        {opened && (
          <g>
            <motion.path
              initial={{ opacity: 0, y: 18, scale: 0.4 }}
              animate={{ opacity: [0, 1, 1, 0], y: -26, x: -18, scale: [0.5, 1.1, 0.9] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
              d="M52 54c-4-3-8-6-8-9.5a4 4 0 0 1 8-1.2 4 4 0 0 1 8 1.2c0 3.5-4 6.5-8 9.5z"
              fill="#f472b6"
            />
            <motion.path
              initial={{ opacity: 0, y: 18, scale: 0.4 }}
              animate={{ opacity: [0, 1, 1, 0], y: -34, x: 0, scale: [0.6, 1.25, 1] }}
              transition={{ duration: 2.1, delay: 0.25, repeat: Infinity, ease: 'easeOut' }}
              d="M70 50c-5-4-10-7.5-10-12a5 5 0 0 1 10-1.5 5 5 0 0 1 10 1.5c0 4.5-5 8-10 12z"
              fill="#ec4899"
            />
            <motion.path
              initial={{ opacity: 0, y: 18, scale: 0.4 }}
              animate={{ opacity: [0, 1, 1, 0], y: -24, x: 20, scale: [0.5, 1.05, 0.9] }}
              transition={{ duration: 1.7, delay: 0.5, repeat: Infinity, ease: 'easeOut' }}
              d="M88 56c-4-3-8-6-8-9.5a4 4 0 0 1 8-1.2 4 4 0 0 1 8 1.2c0 3.5-4 6.5-8 9.5z"
              fill="#c084fc"
            />
          </g>
        )}

        {/* Shadow */}
        <ellipse cx="70" cy="122" rx="44" ry="8" fill="rgba(168, 92, 146, 0.16)" />

        {/* Box Body */}
        <rect
          x="28"
          y="64"
          width="84"
          height="54"
          rx="12"
          fill="#ffe4f1"
          stroke="#b85a8f"
          strokeWidth="2.8"
        />
        {/* Vertical Ribbon */}
        <rect x="61" y="64" width="18" height="54" fill="#c084fc" opacity="0.9" />
        {/* Soft highlight */}
        <rect x="36" y="72" width="10" height="38" rx="5" fill="#ffffff" opacity="0.45" />

        {/* Box Lid + Bow — pops up and tilts when opened */}
        <motion.g
          animate={
            opened
              ? { y: -24, x: 10, rotate: 22 }
              : { y: [0, -3, 0], rotate: [0, -1.5, 1.5, 0] }
          }
          transition={
            opened
              ? { type: 'spring', stiffness: 280, damping: 16 }
              : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{ transformOrigin: '70px 64px' }}
        >
          <rect
            x="22"
            y="48"
            width="96"
            height="20"
            rx="8"
            fill="#f9a8d4"
            stroke="#b85a8f"
            strokeWidth="2.8"
          />
          <rect x="61" y="48" width="18" height="20" fill="#a855f7" opacity="0.88" />

          {/* Big Cute Ribbon Bow */}
          <path
            d="M70 48 C52 24 30 34 42 46 C49 52 63 49 70 48Z"
            fill="#d8b4fe"
            stroke="#8e439c"
            strokeWidth="2.5"
          />
          <path
            d="M70 48 C88 24 110 34 98 46 C91 52 77 49 70 48Z"
            fill="#d8b4fe"
            stroke="#8e439c"
            strokeWidth="2.5"
          />
          <circle cx="70" cy="46" r="7" fill="#f472b6" stroke="#8e439c" strokeWidth="2.4" />
        </motion.g>
      </svg>
    </div>
  );
}
