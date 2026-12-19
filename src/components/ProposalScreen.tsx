import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import KawaiiTeddy, { type TeddyMood } from './KawaiiTeddy';

interface FunnyReaction {
  text: string;
  mood: TeddyMood;
}

const FUNNY_REACTIONS: FunnyReaction[] = [
  { text: 'AYYYYY! Kya kar rahi hooo? 😭', mood: 'surprised' },
  { text: 'NOOO allowed nahi hai madam! 😂', mood: 'giggle' },
  { text: 'Itni bhi kya narazgi hai? 🥺', mood: 'pleading' },
  { text: 'Pakad ke dikhao pehle! Hehehe 😭', mood: 'wink' },
  { text: 'Aapka NO application reject kar diya gaya hai! 😂', mood: 'giggle' },
  { text: 'Mujhe pata hai aap YES hi karogi! 💗', mood: 'blush' },
  { text: 'Button bhi aapse sharma raha hai! 🙈', mood: 'wink' },
];

type EscapeMode = 'slide' | 'jump' | 'bounce' | 'teleport';

interface EscapeState {
  escaped: boolean;
  x: number;
  y: number;
  rotate: number;
  scale: number;
  opacity: number;
  mode: EscapeMode;
}

interface ProposalScreenProps {
  onAccept: () => void;
}

interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function rectsOverlap(a: Rect, b: Rect, pad = 16): boolean {
  return !(
    a.right + pad < b.left ||
    a.left - pad > b.right ||
    a.bottom + pad < b.top ||
    a.top - pad > b.bottom
  );
}

function getViewportSize() {
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  return {
    width: vv?.width ?? window.innerWidth,
    height: vv?.height ?? window.innerHeight,
  };
}

export default function ProposalScreen({ onAccept }: ProposalScreenProps) {
  const [attempts, setAttempts] = useState(0);
  const [messageKey, setMessageKey] = useState(0);
  const [escapeState, setEscapeState] = useState<EscapeState>({
    escaped: false,
    x: 0,
    y: 0,
    rotate: 0,
    scale: 1,
    opacity: 1,
    mode: 'slide',
  });

  const yesRef = useRef<HTMLButtonElement | null>(null);
  const noRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const lastDodgeAtRef = useRef<number>(0);
  const teleportTimerRef = useRef<number | null>(null);
  const bounceTimerRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (teleportTimerRef.current !== null) window.clearTimeout(teleportTimerRef.current);
      if (bounceTimerRef.current !== null) window.clearTimeout(bounceTimerRef.current);
    };
  }, []);

  // Compute a guaranteed safe viewport coordinate that never escapes screen,
  // stays away from the pointer/finger, never covers YES, and avoids content when space permits.
  const pickSafePosition = useCallback((avoidX: number, avoidY: number) => {
    const { width: vw, height: vh } = getViewportSize();
    const btnRect = noRef.current?.getBoundingClientRect();
    const btnW = Math.max(btnRect?.width ?? 108, 100);
    const btnH = Math.max(btnRect?.height ?? 48, 48);

    const padX = 16;
    const padTop = 76; // Stay below floating music toggle
    const padBottom = 22;

    const minX = padX;
    const maxX = Math.max(minX, vw - btnW - padX);
    const minY = padTop;
    const maxY = Math.max(minY, vh - btnH - padBottom);

    const yesRect = yesRef.current?.getBoundingClientRect();
    const contentRect = contentRef.current?.getBoundingClientRect();
    const minJumpDist = Math.max(96, Math.min(vw, vh) * 0.24);

    let bestClearPos: { x: number; y: number } | null = null;
    let bestClearScore = -1;

    let bestFallbackPos: { x: number; y: number } = { x: minX, y: minY };
    let bestFallbackScore = -1;

    for (let i = 0; i < 64; i += 1) {
      const candX = minX + Math.random() * (maxX - minX);
      const candY = minY + Math.random() * (maxY - minY);
      const candRect: Rect = {
        left: candX,
        top: candY,
        right: candX + btnW,
        bottom: candY + btnH,
      };

      // Strictly avoid covering the YES button
      if (yesRect && rectsOverlap(candRect, yesRect, 26)) continue;

      const centerX = candX + btnW / 2;
      const centerY = candY + btnH / 2;
      const distFromPointer = Math.hypot(centerX - avoidX, centerY - avoidY);

      const overlapsContent = contentRect ? rectsOverlap(candRect, contentRect, 14) : false;
      const score = distFromPointer + (distFromPointer >= minJumpDist ? 120 : 0);

      if (!overlapsContent && score > bestClearScore) {
        bestClearScore = score;
        bestClearPos = { x: Math.round(candX), y: Math.round(candY) };
      }

      if (score > bestFallbackScore) {
        bestFallbackScore = score;
        bestFallbackPos = { x: Math.round(candX), y: Math.round(candY) };
      }
    }

    if (bestClearPos && bestClearScore > minJumpDist * 0.8) {
      return bestClearPos;
    }

    return bestFallbackPos;
  }, []);

  const dodgeNoButton = useCallback(
    (pointerX?: number, pointerY?: number) => {
      const now = Date.now();
      // Guard against duplicate touch + pointer + proximity triggers in the same instant
      if (now - lastDodgeAtRef.current < 150) return;
      lastDodgeAtRef.current = now;

      const { width: vw, height: vh } = getViewportSize();
      const currentRect = noRef.current?.getBoundingClientRect();
      const avoidX = pointerX ?? (currentRect ? currentRect.left + currentRect.width / 2 : vw / 2);
      const avoidY = pointerY ?? (currentRect ? currentRect.top + currentRect.height / 2 : vh / 2);

      const modes: EscapeMode[] = ['slide', 'jump', 'bounce', 'teleport'];
      const mode = modes[Math.floor(Math.random() * modes.length)];
      const nextPos = pickSafePosition(avoidX, avoidY);
      const nextRotate =
        mode === 'bounce'
          ? (Math.random() > 0.5 ? 1 : -1) * (10 + Math.floor(Math.random() * 14))
          : (Math.random() - 0.5) * 26;

      setAttempts((prev) => prev + 1);
      setMessageKey((prev) => prev + 1);

      if (teleportTimerRef.current !== null) {
        window.clearTimeout(teleportTimerRef.current);
        teleportTimerRef.current = null;
      }
      if (bounceTimerRef.current !== null) {
        window.clearTimeout(bounceTimerRef.current);
        bounceTimerRef.current = null;
      }

      if (mode === 'teleport') {
        setEscapeState((prev) => ({
          ...prev,
          escaped: true,
          opacity: 0,
          scale: 0.42,
          rotate: (Math.random() > 0.5 ? 1 : -1) * 18,
          mode,
        }));
        teleportTimerRef.current = window.setTimeout(() => {
          if (!isMountedRef.current) return;
          setEscapeState({
            escaped: true,
            x: nextPos.x,
            y: nextPos.y,
            rotate: (Math.random() - 0.5) * 16,
            scale: 1,
            opacity: 1,
            mode: 'teleport',
          });
        }, 100);
      } else {
        setEscapeState({
          escaped: true,
          x: nextPos.x,
          y: nextPos.y,
          rotate: nextRotate,
          scale: mode === 'jump' ? 0.88 : mode === 'bounce' ? 1.08 : 1,
          opacity: 1,
          mode,
        });
        if (mode === 'jump' || mode === 'bounce') {
          bounceTimerRef.current = window.setTimeout(() => {
            if (!isMountedRef.current) return;
            setEscapeState((prev) => ({ ...prev, scale: 1 }));
          }, 170);
        }
      }
    },
    [pickSafePosition]
  );

  // Proximity evasion: dodge when mouse or moving finger gets close to NO button
  useEffect(() => {
    const checkProximity = (clientX: number, clientY: number, isTouch: boolean) => {
      const btn = noRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const closestX = Math.max(rect.left, Math.min(clientX, rect.right));
      const closestY = Math.max(rect.top, Math.min(clientY, rect.bottom));
      const distance = Math.hypot(clientX - closestX, clientY - closestY);
      const threshold = isTouch ? 48 : 64;

      if (distance <= threshold) {
        dodgeNoButton(clientX, clientY);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return; // Handled by touchmove below for faster mobile response
      checkProximity(e.clientX, e.clientY, false);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      checkProximity(touch.clientX, touch.clientY, true);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [dodgeNoButton]);

  // Native non-passive touchstart on NO button so iPhone/Android Safari never fires synthetic click
  useEffect(() => {
    const btn = noRef.current;
    if (!btn) return;

    const handleNativeTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const touch = e.touches[0];
      dodgeNoButton(touch?.clientX, touch?.clientY);
    };

    btn.addEventListener('touchstart', handleNativeTouchStart, { passive: false });
    return () => {
      btn.removeEventListener('touchstart', handleNativeTouchStart);
    };
  }, [dodgeNoButton, escapeState.escaped]);

  // Re-clamp runaway NO button if viewport resizes, rotates, or mobile address bar shifts
  useEffect(() => {
    if (!escapeState.escaped) return;
    const handleResize = () => {
      const { width: vw, height: vh } = getViewportSize();
      const btnRect = noRef.current?.getBoundingClientRect();
      const btnW = btnRect?.width ?? 108;
      const btnH = btnRect?.height ?? 48;
      const maxX = Math.max(16, vw - btnW - 16);
      const maxY = Math.max(76, vh - btnH - 22);

      setEscapeState((prev) => ({
        ...prev,
        x: Math.min(Math.max(16, prev.x), maxX),
        y: Math.min(Math.max(76, prev.y), maxY),
      }));
    };

    window.addEventListener('resize', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
    };
  }, [escapeState.escaped]);

  // Gradually enlarge YES button slightly after every failed NO attempt (staying screen-safe)
  const yesScale = Math.min(1 + attempts * 0.08, 1.48);
  const currentReaction =
    attempts > 0 ? FUNNY_REACTIONS[(attempts - 1) % FUNNY_REACTIONS.length] : null;
  const teddyMood: TeddyMood = currentReaction?.mood ?? 'sweet';

  const noTransition =
    escapeState.mode === 'teleport'
      ? { duration: 0.16, ease: [0.16, 1, 0.3, 1] as const }
      : escapeState.mode === 'bounce'
        ? { type: 'spring' as const, stiffness: 480, damping: 14 }
        : escapeState.mode === 'jump'
          ? { type: 'spring' as const, stiffness: 520, damping: 19 }
          : { type: 'spring' as const, stiffness: 420, damping: 24 };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -14 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-14 sm:px-8 sm:py-16"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        {/* Dreamy Frosted Main Card */}
        <div
          ref={contentRef}
          className="dream-card relative w-full rounded-[2rem] px-6 pt-7 pb-9 sm:rounded-[2.5rem] sm:px-12 sm:pt-10 sm:pb-11"
        >
          {/* Cute Speech Bubble near the Teddy Bear (shows funny message after every failed NO attempt) */}
          <div className="relative mx-auto flex min-h-[3.5rem] max-w-sm items-end justify-center pb-1">
            <AnimatePresence mode="wait">
              {currentReaction && (
                <motion.div
                  key={messageKey}
                  initial={{ opacity: 0, y: 10, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  aria-live="polite"
                  className="speech-bubble relative rounded-2xl border border-pink-200/80 bg-white/95 px-4 py-2.5 text-sm font-bold text-[#b83273] shadow-[0_10px_24px_-10px_rgba(219,39,119,0.28)] sm:text-[15px]"
                >
                  {currentReaction.text}
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-r border-b border-pink-200/80 bg-white/95"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Adorable Animated Kawaii Teddy Bear Holding a Beating Heart */}
          <div className="mt-1 mb-4 sm:mb-5">
            <KawaiiTeddy
              mood={teddyMood}
              className="h-44 w-44 sm:h-52 sm:w-52 md:h-56 md:w-56"
            />
          </div>

          {/* Romantic Prompt Copy */}
          <p className="text-base font-bold tracking-wide text-[#c24283] sm:text-lg">
            HEYYYY MY CUTIEEE! 🥹💗
          </p>

          <p className="mt-1.5 text-sm font-semibold text-[#7d5278] sm:text-base">
            Ek important sawaal poochna tha aapse...
          </p>

          <h1
            className="font-display mt-3.5 text-[clamp(2rem,6.8vw,3.35rem)] leading-[1.12] font-bold tracking-tight text-[#44213e]"
            style={{ textWrap: 'balance' }}
          >
            ARE YOU STILL{' '}
            <span className="italic text-[#db3b83]">MINE?</span>{' '}
            <span className="inline-block whitespace-nowrap">🥺👉👈</span>
          </h1>

          <p className="mx-auto mt-3.5 max-w-md text-sm font-semibold text-[#764a6c] sm:text-base">
            Please soch samajh ke answer dena! 👀
          </p>

          {/* Button Arena */}
          <div className="relative mt-8 flex min-h-[108px] flex-col items-center justify-center gap-4 sm:mt-9 sm:min-h-[82px] sm:flex-row sm:gap-6">
            {/* Growing YES Button — Always clickable, always on top */}
            <motion.button
              ref={yesRef}
              type="button"
              onClick={onAccept}
              animate={{ scale: yesScale }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              whileTap={{ scale: yesScale * 0.93 }}
              className={`yes-btn-surface relative z-20 inline-flex min-h-[54px] max-w-[calc(100vw-60px)] cursor-pointer items-center justify-center rounded-full px-8 py-3.5 text-sm font-bold tracking-wide text-white transition-shadow focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-pink-300 sm:px-9 sm:text-base ${
                attempts === 0 ? 'animate-gentle-heartbeat' : ''
              }`}
            >
              <span className="whitespace-nowrap">💗 YES, ALWAYS!</span>
            </motion.button>

            {/* Initial NO button slot */}
            {!escapeState.escaped ? (
              <button
                ref={noRef}
                type="button"
                onMouseEnter={(e) => dodgeNoButton(e.clientX, e.clientY)}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  dodgeNoButton(e.clientX, e.clientY);
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  dodgeNoButton();
                }}
                style={{ touchAction: 'none' }}
                className="no-btn-surface relative z-10 inline-flex min-h-[48px] min-w-[112px] cursor-pointer items-center justify-center rounded-full px-6 py-3 text-sm font-bold text-[#6e3a64] select-none transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-purple-200 sm:text-base"
                aria-label="No button"
              >
                <span className="whitespace-nowrap">🙈 NO</span>
              </button>
            ) : (
              /* Spacer prevents layout jump once NO escapes into fixed viewport space */
              <span aria-hidden="true" className="hidden h-[48px] w-[112px] sm:inline-block" />
            )}
          </div>
        </div>
      </div>

      {/* Escaped Runaway NO Button — Portaled to body so fixed positioning is strictly clamped inside viewport */}
      {escapeState.escaped &&
        typeof document !== 'undefined' &&
        createPortal(
          <motion.button
            ref={noRef}
            type="button"
            initial={false}
            animate={{
              x: escapeState.x,
              y: escapeState.y,
              rotate: escapeState.rotate,
              scale: escapeState.scale,
              opacity: escapeState.opacity,
            }}
            transition={noTransition}
            onMouseEnter={(e) => dodgeNoButton(e.clientX, e.clientY)}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              dodgeNoButton(e.clientX, e.clientY);
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              dodgeNoButton();
            }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              touchAction: 'none',
            }}
            className="no-btn-surface z-30 inline-flex min-h-[48px] min-w-[104px] cursor-pointer items-center justify-center rounded-full px-6 py-3 text-sm font-bold text-[#6e3a64] select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-purple-200 sm:text-base"
            aria-label="Runaway No button"
          >
            <span className="whitespace-nowrap">🙈 NO</span>
          </motion.button>,
          document.body
        )}
    </motion.section>
  );
}
