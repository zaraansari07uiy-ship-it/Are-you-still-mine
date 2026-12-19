import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import guguPlushSolo from '../assets/images/gugu_plush_solo_1797664202200.jpg';
import muguPlushSolo from '../assets/images/mugu_plush_solo_1797664201648.jpg';
import guguMuguHugging from '../assets/images/gugu_mugu_hugging_1797664202747.jpg';

type Speaker = 'gugu' | 'mugu' | 'hug';
type GuguMood = 'love' | 'confused' | 'pleading';
type MuguMood = 'pout' | 'smug' | 'blushLove';

interface DialogueStep {
  speaker: Speaker;
  text: string;
  guguMood: GuguMood;
  muguMood: MuguMood;
  muguTurnAway?: boolean;
  isHugging?: boolean;
}

const CAMEO_STEPS: DialogueStep[] = [
  {
    speaker: 'gugu',
    text: 'DEKHA MUGU! MERE UPAR ABHI BHI PYAAR KARTI HAI! 😭💗',
    guguMood: 'love',
    muguMood: 'pout',
  },
  {
    speaker: 'mugu',
    text: 'Chup karo pagal, itna bhi khush mat ho! 🙄',
    guguMood: 'confused',
    muguMood: 'pout',
    muguTurnAway: true,
  },
  {
    speaker: 'gugu',
    text: 'Ek hug toh banta hai naaa! 🥺',
    guguMood: 'pleading',
    muguMood: 'smug',
  },
  {
    speaker: 'mugu',
    text: 'Achha aao idhar! 🫂',
    guguMood: 'love',
    muguMood: 'blushLove',
    isHugging: true,
  },
];

const MAKEUP_HEARTS = [
  { id: 1, x: -38, delay: 0, size: 18, color: '#f472b6' },
  { id: 2, x: 0, delay: 0.16, size: 24, color: '#ec4899' },
  { id: 3, x: 38, delay: 0.32, size: 17, color: '#c084fc' },
  { id: 4, x: -18, delay: 0.48, size: 19, color: '#fb7185' },
  { id: 5, x: 20, delay: 0.64, size: 20, color: '#f9a8d4' },
];

interface PlushCardProps {
  who: 'gugu' | 'mugu';
  src: string;
  alt: string;
  mood: GuguMood | MuguMood;
  isTalking: boolean;
  turnAway: boolean;
  poked: boolean;
  onPoke: () => void;
}

function PlushCharacterButton({
  who,
  src,
  alt,
  mood,
  isTalking,
  turnAway,
  poked,
  onPoke,
}: PlushCardProps) {
  const [failed, setFailed] = useState(false);
  const isGugu = who === 'gugu';
  const isPout = mood === 'pout';
  const isPleading = mood === 'pleading';
  const isBlush = mood === 'love' || mood === 'blushLove';

  return (
    <motion.button
      type="button"
      onClick={onPoke}
      aria-label={`Tap ${isGugu ? 'GUGU' : 'MUGU'}`}
      animate={{
        x: turnAway ? (isGugu ? -6 : 8) : 0,
        y: poked
          ? -12
          : isTalking
            ? [0, -7, 0]
            : isPleading
              ? [0, -4, 0]
              : [0, -3, 0],
        rotate: turnAway
          ? isGugu
            ? -6
            : 7
          : isPout
            ? [0, 3, -2, 0]
            : isTalking
              ? [0, isGugu ? 3 : -3, 0]
              : [0, isGugu ? 1 : -1, 0],
        scaleY: poked ? 1.06 : isTalking ? [1, 1.03, 0.98, 1] : [1, 0.98, 1],
      }}
      transition={
        poked
          ? { type: 'spring', stiffness: 420, damping: 14 }
          : {
              duration: isTalking ? 0.95 : 2.8,
              repeat: Infinity,
              ease: 'easeInOut',
            }
      }
      className="group relative flex cursor-pointer flex-col items-center rounded-3xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-pink-300"
    >
      <div
        className={`relative h-28 w-28 overflow-hidden rounded-[1.75rem] p-1 shadow-[0_16px_32px_-16px_rgba(168,86,144,0.34)] ring-2 ring-white/95 transition-transform duration-200 group-hover:scale-[1.03] sm:h-36 sm:w-36 ${
          isGugu ? 'bg-[#f8f4ff]' : 'bg-[#fff6fa]'
        } ${isTalking ? 'shadow-[0_18px_36px_-14px_rgba(219,39,119,0.42)]' : ''}`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            draggable={false}
            className="h-full w-full rounded-[1.5rem] object-cover object-center select-none"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-pink-100 via-white to-purple-100 text-pink-500">
            <Heart className="h-10 w-10 fill-pink-400 text-pink-400" aria-hidden="true" />
          </div>
        )}

        {/* Rosy blush pulse overlay */}
        {(isBlush || isPout) && (
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.1, 0.25, 0.1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0 rounded-[1.5rem] bg-[radial-gradient(circle_at_30%_56%,rgba(255,105,168,0.48),transparent_42%),radial-gradient(circle_at_70%_56%,rgba(255,105,168,0.48),transparent_42%)]"
          />
        )}
      </div>

      {/* Clean character name label */}
      <span
        className={`mt-2 text-xs font-bold tracking-wider ${
          isGugu ? 'text-[#6c4cb8]' : 'text-[#c93c81]'
        }`}
      >
        {isGugu ? 'GUGU' : 'MUGU'}
      </span>
    </motion.button>
  );
}

interface GuguMuguCoupleProps {
  compact?: boolean;
}

export default function GuguMuguCouple({ compact = false }: GuguMuguCoupleProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [pokedWho, setPokedWho] = useState<'gugu' | 'mugu' | null>(null);
  const [hugFailed, setHugFailed] = useState(false);
  const pokeTimerRef = useRef<number | null>(null);

  const step = CAMEO_STEPS[Math.min(stepIndex, CAMEO_STEPS.length - 1)];

  const handleReplay = useCallback(() => {
    setStepIndex(0);
  }, []);

  // Auto-advance the exact 4-line cameo dialogue and linger sweetly on the hug
  useEffect(() => {
    const isLastStep = stepIndex >= CAMEO_STEPS.length - 1;
    const delay = isLastStep ? 4800 : 2900;

    const timer = window.setTimeout(() => {
      setStepIndex((prev) => (isLastStep ? 0 : prev + 1));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [stepIndex]);

  useEffect(() => {
    return () => {
      if (pokeTimerRef.current !== null) {
        window.clearTimeout(pokeTimerRef.current);
      }
    };
  }, []);

  const handlePoke = (who: 'gugu' | 'mugu') => {
    setPokedWho(who);
    if (pokeTimerRef.current !== null) {
      window.clearTimeout(pokeTimerRef.current);
    }
    pokeTimerRef.current = window.setTimeout(() => setPokedWho(null), 340);
  };

  const bubbleAlignClass = useMemo(() => {
    if (step.isHugging) {
      return 'self-center bg-gradient-to-r from-[#fff0f6] via-[#ffffff] to-[#f4eeff] border-[#f1bdd7] text-[#a5316c]';
    }
    if (step.speaker === 'gugu') {
      return 'self-start rounded-bl-sm bg-[#f5f0ff] border-[#dcd0fb] text-[#4c3480]';
    }
    return 'self-end rounded-br-sm bg-[#fff0f6] border-[#f9c9df] text-[#9b2f66]';
  }, [step.isHugging, step.speaker]);

  const speakerLabel = step.isHugging ? 'MUGU → GUGU' : step.speaker === 'gugu' ? 'GUGU' : 'MUGU';

  return (
    <aside
      aria-label="GUGU and MUGU 3D plush couple cameo"
      className={`mx-auto w-full ${compact ? 'mt-5 max-w-sm' : 'mt-8 max-w-lg'}`}
    >
      <div className="dream-card rounded-[2rem] px-5 pt-4 pb-5 sm:rounded-[2.25rem] sm:px-7 sm:pt-5 sm:pb-6">
        {/* Cute Dialogue Speech Bubble */}
        <div className="flex min-h-[72px] flex-col justify-end">
          <AnimatePresence mode="wait">
            <motion.div
              key={stepIndex}
              initial={{ opacity: 0, y: 8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.95 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className={`relative max-w-[94%] rounded-2xl border px-4 py-2.5 text-center shadow-sm ${bubbleAlignClass}`}
            >
              <span className="block text-[10px] font-bold tracking-wider opacity-75">
                {speakerLabel}
              </span>
              <p className="text-xs leading-snug font-bold sm:text-sm">{step.text}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 3D Plush Stage — seamlessly cross-fades to GUGU & MUGU hugging! */}
        <div className="relative mt-4 flex min-h-[168px] items-center justify-center sm:min-h-[196px]">
          {/* Floating Pastel Hearts during Hug */}
          {step.isHugging && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center"
            >
              {MAKEUP_HEARTS.map((heart) => (
                <motion.svg
                  key={`hug-heart-${heart.id}`}
                  width={heart.size}
                  height={heart.size}
                  viewBox="0 0 24 24"
                  initial={{ opacity: 0, x: heart.x, y: 18, scale: 0.5 }}
                  animate={{ opacity: [0, 1, 0], y: -36, scale: [0.6, 1.2, 0.9] }}
                  transition={{
                    duration: 1.6,
                    delay: heart.delay,
                    repeat: Infinity,
                    repeatDelay: 0.35,
                    ease: 'easeOut',
                  }}
                  className="absolute drop-shadow-sm"
                  style={{ color: heart.color }}
                >
                  <path
                    fill="currentColor"
                    d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  />
                </motion.svg>
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">
            {step.isHugging ? (
              <motion.div
                key="hugging-scene"
                initial={{ opacity: 0, scale: 0.88, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: -6 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                className="flex flex-col items-center"
              >
                <motion.div
                  animate={{
                    scale: [1, 1.04, 1],
                    rotate: [-1.5, 1.5, -1.5],
                  }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative h-44 w-44 overflow-hidden rounded-[2rem] bg-[#fff7fb] p-1.5 shadow-[0_22px_44px_-18px_rgba(219,39,119,0.38)] ring-2 ring-white/95 sm:h-48 sm:w-48"
                >
                  {!hugFailed ? (
                    <img
                      src={guguMuguHugging}
                      alt="Collectible 3D plush bears GUGU and MUGU warmly hugging each other with happy blushing cheeks"
                      referrerPolicy="no-referrer"
                      onError={() => setHugFailed(true)}
                      draggable={false}
                      className="h-full w-full rounded-[1.65rem] object-cover object-center select-none"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center rounded-[1.65rem] bg-gradient-to-br from-pink-100 via-white to-purple-100 text-pink-500">
                      <Heart className="h-12 w-12 fill-pink-400 text-pink-400" aria-hidden="true" />
                    </div>
                  )}
                </motion.div>
                <span className="mt-2 text-xs font-bold tracking-wider text-[#b93678]">
                  GUGU &amp; MUGU 🫂
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="talking-scene"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-end justify-center gap-5 sm:gap-8"
              >
                <PlushCharacterButton
                  who="gugu"
                  src={guguPlushSolo}
                  alt="Collectible 3D caramel-brown plush teddy bear GUGU with glossy eyes and rosy cheeks"
                  mood={step.guguMood}
                  isTalking={step.speaker === 'gugu'}
                  turnAway={false}
                  poked={pokedWho === 'gugu'}
                  onPoke={() => handlePoke('gugu')}
                />
                <PlushCharacterButton
                  who="mugu"
                  src={muguPlushSolo}
                  alt="Collectible 3D creamy-white plush teddy bear MUGU with a cute little pink bow pouting sweetly"
                  mood={step.muguMood}
                  isTalking={step.speaker === 'mugu'}
                  turnAway={Boolean(step.muguTurnAway)}
                  poked={pokedWho === 'mugu'}
                  onPoke={() => handlePoke('mugu')}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Replay Cameo Button */}
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-full border border-pink-200/80 bg-[#fff7fb] px-5 py-1.5 text-xs font-bold text-[#a33b72] transition-all hover:scale-[1.03] hover:bg-[#ffeef6] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-pink-200"
          >
            <span className="whitespace-nowrap">Replay GUGU &amp; MUGU 🫂</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
