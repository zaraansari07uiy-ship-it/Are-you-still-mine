import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Heart, Sparkles } from 'lucide-react';
import { GENERATED_ASSETS } from '../config/universeDefaults';
import type { SiteConfig } from '../types';

interface HeroSectionProps {
  config: SiteConfig;
}

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  dx: number;
  dy: number;
  color: string;
}

export default function HeroSection({ config }: HeroSectionProps) {
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [imgFailed, setImgFailed] = useState(false);
  const counterRef = useRef(0);

  const spawnBurst = (clientX: number, clientY: number, rect: DOMRect) => {
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const batch: BurstParticle[] = Array.from({ length: 6 }).map(() => {
      counterRef.current += 1;
      const angle = Math.random() * Math.PI * 2;
      const dist = 28 + Math.random() * 54;
      return {
        id: counterRef.current,
        x,
        y,
        size: 6 + Math.random() * 8,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 18,
        color:
          Math.random() > 0.45
            ? 'rgba(249, 168, 212, 0.95)'
            : 'rgba(233, 213, 255, 0.95)',
      };
    });
    setParticles((prev) => [...prev.slice(-18), ...batch]);
  };

  useEffect(() => {
    if (particles.length === 0) return;
    const timer = window.setTimeout(() => {
      setParticles((prev) => prev.slice(6));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [particles]);

  return (
    <section
      id="home"
      onClick={(e) => spawnBurst(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect())}
      className="relative flex min-h-[86vh] w-full items-center justify-center overflow-hidden px-5 pt-24 pb-20 sm:px-8"
    >
      {/* Background illustration with measured dark-lavender scrim */}
      {!imgFailed && (
        <img
          src={GENERATED_ASSETS.heroMoonBg}
          alt="Dreamy lavender night sky with glowing crescent moon and twinkling stars"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-65"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0f0820]/60 via-[#1a0f35]/45 to-[#120b24]"
      />

      {/* Interactive click sparkles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {particles.map((p) => (
          <motion.span
            key={p.id}
            initial={{ x: p.x, y: p.y, opacity: 1, scale: 1 }}
            animate={{ x: p.x + p.dx, y: p.y + p.dy, opacity: 0, scale: 0.3 }}
            transition={{ duration: 0.78, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              borderRadius: '9999px',
              backgroundColor: p.color,
              boxShadow: `0 0 12px ${p.color}`,
            }}
          />
        ))}
      </div>

      {/* Hero Centerpiece */}
      <div className="relative z-10 mx-auto max-w-4xl text-center">
        {/* Subtle floating glowing moon mark */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="animate-float-slow mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-purple-200/35 bg-gradient-to-br from-purple-200/30 via-pink-200/20 to-violet-500/25 shadow-[0_0_40px_rgba(216,180,254,0.35)] backdrop-blur-md"
        >
          <Sparkles className="h-7 w-7 text-purple-100" aria-hidden="true" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="french-accent text-sm sm:text-base"
        >
          {config.girlfriendName} · Pour toujours · {config.anniversaryDisplay}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-moon-glow mt-4 text-4xl leading-[1.08] font-semibold tracking-tight text-white sm:text-6xl md:text-7xl"
          style={{ textWrap: 'balance' }}
        >
          {config.heroHeading}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.7 }}
          className="font-handwritten mx-auto mt-5 max-w-2xl text-2xl leading-relaxed text-purple-100/95 sm:text-3xl"
        >
          “{config.heroSubtitle}”
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.43, duration: 0.6 }}
          className="french-accent mt-2 text-base text-pink-100/90 sm:text-lg"
        >
          Mon cœur, you make ordinary days feel magical.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="#our-story"
            onClick={(e) => e.stopPropagation()}
            className="moon-glow-btn inline-flex min-h-[50px] items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 whitespace-nowrap"
          >
            <span>Notre petite histoire</span>
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href="#love-letter"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-purple-200/35 bg-white/10 px-6 py-3 text-sm font-medium text-purple-50 backdrop-blur-md transition-colors hover:bg-white/18 whitespace-nowrap"
          >
            <Heart className="h-4 w-4 fill-pink-300/70 text-pink-200" aria-hidden="true" />
            <span>Read your letter</span>
          </a>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.85, duration: 0.7 }}
          className="mt-10 text-xs text-purple-200/70"
        >
          Tap anywhere in the sky to scatter a little stardust
        </motion.p>
      </div>
    </section>
  );
}
