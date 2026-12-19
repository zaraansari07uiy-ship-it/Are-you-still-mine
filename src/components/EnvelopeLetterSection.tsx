import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Mail, MailOpen } from 'lucide-react';
import { GENERATED_ASSETS } from '../config/universeDefaults';
import type { LoveLetterContent } from '../types';

interface EnvelopeLetterSectionProps {
  letter: LoveLetterContent;
}

export default function EnvelopeLetterSection({ letter }: EnvelopeLetterSectionProps) {
  const [opened, setOpened] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const paragraphs = letter.body
    .split(/\n{2,}|\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <section id="love-letter" className="relative z-10 mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <p className="french-accent text-sm sm:text-base">
          Sealed with a heart · Un mot doux
        </p>
        <h2
          className="font-display text-moon-glow mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          {letter.heading}
        </h2>
      </div>

      <div className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Aesthetic flatlay photography */}
        <div className="galaxy-glass overflow-hidden rounded-[2rem] p-3 lg:col-span-5">
          <div className="relative h-full min-h-[260px] overflow-hidden rounded-[1.5rem] bg-[#1e1238]">
            {!imgFailed ? (
              <img
                src={GENERATED_ASSETS.envelopeFlatlay}
                alt="Pearlescent blush pink love letter sealed with deep lavender wax under moonlight shimmer"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[260px] items-center justify-center bg-gradient-to-br from-purple-900/50 to-pink-900/40">
                <Heart className="h-10 w-10 text-pink-200" aria-hidden="true" />
              </div>
            )}
          </div>
        </div>

        {/* Interactive Animated Envelope */}
        <div className="flex flex-col justify-center lg:col-span-7">
          <AnimatePresence mode="wait">
            {!opened ? (
              <motion.button
                key="closed-envelope"
                type="button"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.96 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.35 }}
                onClick={() => setOpened(true)}
                className="group relative flex min-h-[360px] w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-pink-200/45 bg-gradient-to-br from-[#f8dce8] via-[#ecdcf9] to-[#dfcff6] p-8 text-center text-[#2b193d] shadow-[0_28px_60px_-20px_rgba(8,3,22,0.85)]"
              >
                {/* Decorative envelope flap lines */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-white/55 to-transparent"
                  style={{ clipPath: 'polygon(0 0, 50% 92%, 100% 0)' }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-purple-200/55 to-transparent"
                  style={{ clipPath: 'polygon(0 100%, 50% 18%, 100% 100%)' }}
                />

                {/* Glowing heart wax seal */}
                <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#9d4edd] to-[#e05780] shadow-[0_0_36px_rgba(224,87,128,0.55)] transition-transform duration-300 group-hover:scale-110">
                  <span className="animate-moon-halo absolute inset-0 rounded-full bg-pink-400/45 blur-md" />
                  <Heart
                    className="relative h-8 w-8 fill-white text-white"
                    aria-hidden="true"
                  />
                </div>

                <p className="font-handwritten relative z-10 mt-6 text-2xl font-medium text-[#3b1e54] sm:text-3xl">
                  J&apos;ai quelque chose à te dire, mon amour...
                </p>
                <p className="relative z-10 mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#6b3c8a]">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>I have something to tell you — tap the wax heart to open</span>
                </p>
              </motion.button>
            ) : (
              <motion.article
                key="opened-letter"
                initial={{ opacity: 0, y: 24, rotateX: -10 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="parchment-letter rounded-[2rem] border border-pink-200/80 p-7 sm:p-10"
              >
                <div className="flex items-center justify-between gap-3 border-b border-purple-200/70 pb-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#7e22ce]">
                    <MailOpen className="h-4 w-4 text-[#db2777]" aria-hidden="true" />
                    <span>Handwritten with love · Pour toi</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpened(false)}
                    className="min-h-[36px] cursor-pointer rounded-full border border-purple-200 px-3.5 text-xs font-semibold text-[#5b21b6] hover:bg-purple-100/70 whitespace-nowrap"
                  >
                    Fold Envelope
                  </button>
                </div>

                <p className="font-handwritten mt-6 text-3xl font-medium text-[#6b21a8]">
                  {letter.salutation}
                </p>

                <div className="font-handwritten mt-4 space-y-3.5 text-xl leading-relaxed text-[#351f4a] sm:text-2xl">
                  {paragraphs.map((line, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + i * 0.1, duration: 0.45 }}
                    >
                      {line}
                    </motion.p>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-pink-200 pt-5">
                  <p className="font-handwritten text-2xl font-medium text-[#7e22ce]">
                    {letter.signature}
                  </p>
                  <Heart className="h-5 w-5 fill-[#ec4899] text-[#ec4899]" aria-hidden="true" />
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
