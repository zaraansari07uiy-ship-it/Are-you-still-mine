import { useEffect, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Sparkles, X } from 'lucide-react';
import { GENERATED_ASSETS } from '../config/universeDefaults';

export default function FinaleSection() {
  const [hugOpen, setHugOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!hugOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHugOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hugOpen]);

  return (
    <section
      id="final-surprise"
      className="relative overflow-hidden py-28 text-center sm:py-36"
    >
      {/* Generated starry fireworks twilight sky backdrop */}
      {!imgFailed && (
        <img
          src={GENERATED_ASSETS.finaleFireworks}
          alt="Pastel lavender and rose twilight sky with fireworks and shooting stars"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#120b24] via-[#1a0f35]/45 to-[#0d071c]/95"
      />

      {/* Animated shooting stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <span
          className="animate-shooting-star absolute top-[18%] right-[12%] h-[2px] w-36 rounded-full bg-gradient-to-l from-white via-pink-200 to-transparent"
          style={{ '--dur': '7s', '--delay': '0s' } as CSSProperties}
        />
        <span
          className="animate-shooting-star absolute top-[35%] right-[5%] h-[2px] w-28 rounded-full bg-gradient-to-l from-white via-purple-200 to-transparent"
          style={{ '--dur': '9.5s', '--delay': '3.5s' } as CSSProperties}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="galaxy-glass rounded-[2.25rem] px-7 py-12 sm:px-12 sm:py-16"
        >
          <Sparkles className="mx-auto h-7 w-7 text-pink-200" aria-hidden="true" />

          <h2
            className="font-display text-moon-glow mt-6 text-3xl leading-snug font-semibold text-white sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            Dans tous les univers, je te choisirais encore.
          </h2>

          <p className="font-handwritten mt-6 text-2xl leading-relaxed text-pink-100 sm:text-3xl">
            In every universe, in every lifetime, I&apos;d still choose you. <span className="french-accent">À jamais, toi et moi.</span> 💜
          </p>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setHugOpen(true)}
            className="moon-glow-btn mt-10 inline-flex min-h-[54px] cursor-pointer items-center gap-2.5 rounded-full px-8 py-3.5 text-base font-semibold text-white"
          >
            <span>One More Hug? 🥺</span>
          </motion.button>
        </motion.div>
      </div>

      {/* Full-screen heart shower overlay */}
      <AnimatePresence>
        {hugOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setHugOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#190c33]/92 via-[#2b1448]/90 to-[#3d1743]/92 p-6 backdrop-blur-lg"
            role="dialog"
            aria-modal="true"
          >
            {/* Bursting floating hearts */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {Array.from({ length: 24 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{
                    x: `${5 + ((i * 19) % 90)}vw`,
                    y: '105vh',
                    scale: 0.6 + (i % 4) * 0.25,
                    opacity: 0,
                  }}
                  animate={{
                    y: '-15vh',
                    opacity: [0, 1, 0.9, 0],
                    rotate: i % 2 === 0 ? 18 : -18,
                  }}
                  transition={{
                    duration: 3.4 + (i % 4) * 0.7,
                    repeat: Infinity,
                    delay: (i % 8) * 0.28,
                    ease: 'easeOut',
                  }}
                  className="absolute"
                >
                  <Heart
                    className={`h-8 w-8 ${
                      i % 3 === 0
                        ? 'fill-pink-300 text-pink-200'
                        : i % 3 === 1
                          ? 'fill-purple-300 text-purple-200'
                          : 'fill-rose-200 text-white'
                    }`}
                  />
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="galaxy-glass relative z-10 w-full max-w-md rounded-[2rem] p-9 text-center"
            >
              <button
                type="button"
                aria-label="Close hug overlay"
                onClick={() => setHugOpen(false)}
                className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-purple-100 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>

              <motion.div
                animate={{ scale: [1, 1.16, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-pink-400/40 to-purple-400/40 shadow-[0_0_60px_rgba(244,114,182,0.65)]"
              >
                <Heart className="h-12 w-12 fill-pink-300 text-white" aria-hidden="true" />
              </motion.div>

              <h3 className="font-display mt-6 text-4xl font-semibold text-white">
                Un câlin pour toi! 💜
              </h3>
              <p className="font-handwritten mt-3 text-2xl leading-relaxed text-pink-100">
                Wrapping you up tightly, My CUTU — tu es la plus belle chose de ma vie.
              </p>

              <button
                type="button"
                onClick={() => setHugOpen(false)}
                className="moon-glow-btn mt-8 inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-full px-7 text-sm font-semibold text-white"
              >
                Keep Smiling, Zarnish
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
