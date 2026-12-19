import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import DancingTeddys from './DancingTeddys';
import GiftBoxIllustration from './GiftBoxIllustration';
import GuguMuguCouple from './GuguMuguCouple';

const CELEBRATION_MESSAGES = [
  'OMGGGGGG!!! 😭💗',
  'MUJHE MALUM THA AAP MERI HI HO!! 🥹',
  'HEHEHE! Aakhir YES bol hi diyaaa! 🤭',
  'Ab toh aapko mujhe unlimited hugs, kisses aur cuddles dene padenge! 😤💋',
  'Waise ek baat bolun?',
  'Main toh hamesha se sirf aapka tha, hoon aur rahunga. 💗',
];

const MEMBERSHIP_PERKS = [
  { id: 'pyaar', label: '💗 Unlimited Pyaar' },
  { id: 'hugs', label: '🫂 Unlimited Hugs' },
  { id: 'kisses', label: '💋 Unlimited Kisses' },
  { id: 'cuddles', label: '🧸 Unlimited Cuddles' },
  { id: 'irritation', label: '😂 Unlimited Irritation from GUGU' },
];

interface SuccessScreenProps {
  onOpenSurprise: () => void;
  onReplay: () => void;
}

export default function SuccessScreen({ onOpenSurprise, onReplay }: SuccessScreenProps) {
  const prefersReduced = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const [lineIndex, setLineIndex] = useState(
    prefersReduced ? CELEBRATION_MESSAGES.length : 0
  );
  const [charCount, setCharCount] = useState(0);
  const [surpriseOpen, setSurpriseOpen] = useState(false);

  const typingDone = lineIndex >= CELEBRATION_MESSAGES.length;

  useEffect(() => {
    if (prefersReduced || typingDone) return;

    const currentLine = CELEBRATION_MESSAGES[lineIndex];
    const chars = Array.from(currentLine); // Grapheme-safe for emojis!

    if (charCount < chars.length) {
      const speed = lineIndex === 0 ? 44 : 28;
      const timer = window.setTimeout(() => {
        setCharCount((prev) => prev + 1);
      }, speed);
      return () => window.clearTimeout(timer);
    }

    const pauseTimer = window.setTimeout(() => {
      setLineIndex((prev) => prev + 1);
      setCharCount(0);
    }, lineIndex === 4 ? 620 : 380);

    return () => window.clearTimeout(pauseTimer);
  }, [charCount, lineIndex, prefersReduced, typingDone]);

  const handleRevealAllText = () => {
    if (!typingDone) {
      setLineIndex(CELEBRATION_MESSAGES.length);
      setCharCount(0);
    }
  };

  const handleOpenGift = () => {
    setSurpriseOpen(true);
    onOpenSurprise();
  };

  const displayedLines = CELEBRATION_MESSAGES.slice(
    0,
    typingDone ? CELEBRATION_MESSAGES.length : lineIndex + 1
  ).map((line, idx) => {
    if (idx < lineIndex || typingDone) return { text: line, isTyping: false };
    const chars = Array.from(line);
    return { text: chars.slice(0, charCount).join(''), isTyping: true };
  });

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.96, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-16 sm:px-8 sm:py-20"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        {/* Main Celebration Card with Dancing Teddy Bears + Typing Love Notes */}
        <div className="dream-card grid w-full grid-cols-1 items-center gap-8 rounded-[2rem] px-6 py-9 sm:rounded-[2.5rem] sm:px-10 sm:py-12 md:grid-cols-12 md:gap-10">
          <div className="flex flex-col items-center justify-center md:col-span-5">
            <DancingTeddys />
          </div>

          <div
            onClick={handleRevealAllText}
            className="flex cursor-pointer flex-col items-center text-center md:col-span-7 md:items-start md:text-left"
          >
            <div className="w-full space-y-3 sm:space-y-3.5">
              {displayedLines.map((item, idx) => {
                const isFirst = idx === 0;
                const isQuestionPause = idx === 4;
                const isFinalVow = idx === 5;
                return (
                  <p
                    key={idx}
                    className={
                      isFirst
                        ? 'font-display text-[clamp(1.85rem,5.5vw,2.65rem)] leading-tight font-bold text-[#d4317a]'
                        : isFinalVow
                          ? 'text-base leading-relaxed font-bold text-[#b82d6f] sm:text-lg'
                          : isQuestionPause
                            ? 'pt-1 text-base leading-relaxed font-semibold italic text-[#7c4d8f] sm:text-lg'
                            : 'text-base leading-relaxed font-semibold text-[#552b4f] sm:text-lg'
                    }
                  >
                    {item.text}
                    {item.isTyping && (
                      <span
                        aria-hidden="true"
                        className="animate-cursor-blink ml-1 inline-block h-[1em] w-[2.5px] translate-y-[2px] rounded-full bg-[#ec4899]"
                      />
                    )}
                  </p>
                );
              })}
            </div>

            {!typingDone && (
              <p className="mt-4 text-xs font-medium text-[#95648a]">
                Tap anywhere to reveal the full message
              </p>
            )}
          </div>
        </div>

        {/* Final Romantic Card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.65,
            delay: prefersReduced ? 0 : 0.4,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="love-letter-card mt-8 w-full rounded-[2rem] px-6 py-9 text-center sm:rounded-[2.5rem] sm:px-12 sm:py-11"
        >
          <p
            aria-hidden="true"
            className="font-display text-3xl font-semibold tracking-wider text-[#db3b83] sm:text-4xl"
          >
            &lt;3
          </p>

          <h2
            className="font-display mt-3 text-[clamp(1.75rem,5.2vw,2.65rem)] leading-[1.18] font-bold tracking-tight text-[#44213e]"
            style={{ textWrap: 'balance' }}
          >
            STILL MINE. STILL YOURS.
          </h2>

          <p className="font-display mt-2 text-[clamp(1.35rem,4vw,2rem)] font-semibold italic text-[#db3b83]">
            AND ALWAYS US. 🥹💗
          </p>
        </motion.div>

        {/* GUGU & MUGU Cameo */}
        <GuguMuguCouple />

        {/* Final Surprise Gift Box Section */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            delay: prefersReduced ? 0 : 0.65,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="mt-10 flex w-full flex-col items-center"
        >
          <button
            type="button"
            onClick={handleOpenGift}
            aria-label="Open one last surprise gift box"
            className="group cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-pink-300"
          >
            <GiftBoxIllustration opened={surpriseOpen} />
          </button>

          <motion.button
            type="button"
            onClick={handleOpenGift}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            className={`gift-btn-surface mt-3 inline-flex min-h-[54px] cursor-pointer items-center justify-center rounded-full px-8 py-3.5 text-sm font-bold tracking-wide text-white transition-shadow focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-purple-300 sm:text-base ${
              !surpriseOpen ? 'animate-gift-wiggle' : ''
            }`}
          >
            <span className="whitespace-nowrap">
              {surpriseOpen ? 'MORE CONFETTI! 🎉' : 'ONE LAST SURPRISE? 🎀'}
            </span>
          </motion.button>

          <AnimatePresence>
            {surpriseOpen && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="love-letter-card mt-7 w-full max-w-xl rounded-[2rem] px-6 py-8 text-center sm:rounded-[2.5rem] sm:px-10 sm:py-10"
              >
                <h3 className="font-display text-2xl font-bold text-[#44213e] sm:text-3xl">
                  Congratulations madam!
                </h3>
                <p className="mt-2 text-sm font-semibold text-[#7a4b73] sm:text-base">
                  You&apos;ve officially renewed your membership of:
                </p>

                <ul className="mx-auto mt-6 max-w-sm divide-y divide-pink-200/65 text-left">
                  {MEMBERSHIP_PERKS.map((perk, index) => (
                    <motion.li
                      key={perk.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: prefersReduced ? 0 : 0.08 + index * 0.09,
                        duration: 0.36,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="py-3 text-center text-base font-bold text-[#5a2952] sm:text-lg"
                    >
                      {perk.label}
                    </motion.li>
                  ))}
                </ul>

                <p className="mt-6 text-sm font-bold text-[#c43279] sm:text-base">
                  Membership: LIFETIME. No cancellation allowed! 😭
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Quiet Replay Trigger */}
        <button
          type="button"
          onClick={onReplay}
          className="mt-10 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#87527c] transition-colors hover:bg-white/60 hover:text-[#be3476] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Replay from the start</span>
        </button>
      </div>
    </motion.section>
  );
}
