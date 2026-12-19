import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import guguMuguDancing from '../assets/images/gugu_mugu_dancing_1797664200727.jpg';

interface DancingTeddysProps {
  className?: string;
}

export default function DancingTeddys({ className = '' }: DancingTeddysProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative mx-auto flex items-center justify-center ${className}`}
      aria-label="Adorable 3D plush teddy bears GUGU and MUGU dancing happily together"
    >
      {/* Floating heart sparkling above GUGU & MUGU */}
      <motion.svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        className="pointer-events-none absolute -top-3 z-20 text-[#f45497] drop-shadow-[0_6px_14px_rgba(244,84,151,0.45)]"
        animate={{ y: [0, -10, 0], scale: [0.95, 1.2, 0.95], rotate: [-10, 10, -10] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        />
      </motion.svg>

      {/* Soft pastel celebration glow aura */}
      <div
        aria-hidden="true"
        className="animate-soft-aura absolute inset-2 rounded-full bg-gradient-to-tr from-pink-300/65 via-purple-200/60 to-rose-200/60 blur-2xl"
      />

      {/* Joyful bouncing & swaying 3D plush celebration pair */}
      <motion.div
        animate={{
          y: [0, -10, 0, -6, 0],
          rotate: [-2.2, 2.2, -1.8, 1.8, -2.2],
          scaleY: [1, 1.03, 0.97, 1.02, 1],
          scaleX: [1, 0.98, 1.02, 0.99, 1],
        }}
        transition={{
          duration: 1.65,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="relative z-10 h-56 w-56 overflow-hidden rounded-[2.25rem] bg-[#fff6fa] p-1.5 shadow-[0_24px_48px_-20px_rgba(196,82,140,0.38)] ring-2 ring-white/95 sm:h-64 sm:w-64"
      >
        {!failed ? (
          <img
            src={guguMuguDancing}
            alt="Collectible 3D plush caramel-brown bear GUGU and creamy-white bear MUGU with pink bow dancing joyfully together"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            draggable={false}
            className="h-full w-full rounded-[1.9rem] object-cover object-center select-none"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-[1.9rem] bg-gradient-to-br from-pink-100 via-white to-purple-100 text-pink-500">
            <Heart className="h-14 w-14 fill-pink-400 text-pink-400" aria-hidden="true" />
            <span className="mt-2 text-xs font-bold text-[#6e3a64]">GUGU &amp; MUGU</span>
          </div>
        )}
      </motion.div>
    </div>
  );
}
