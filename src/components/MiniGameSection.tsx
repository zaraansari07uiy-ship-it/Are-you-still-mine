import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, RotateCcw, Sparkles } from 'lucide-react';

interface FloatingHeartTarget {
  id: number;
  xPercent: number;
  yPercent: number;
  size: number;
  fillColor: string;
  strokeColor: string;
  speedY: number;
  swayPhase: number;
}

const HEART_PALETTE = [
  { fill: '#F3C9DA', stroke: '#B67794' },
  { fill: '#D8C8EF', stroke: '#80669F' },
  { fill: '#F8DDE8', stroke: '#C48AA3' },
  { fill: '#E6DDF5', stroke: '#80669F' },
  { fill: '#DDA8BE', stroke: '#9C5C78' },
];

const SWEET_WHISPERS = [
  'My Cutu makes every day brighter',
  'Your smile is my favorite magic',
  'Forever grateful for you, Zarnish',
  'A little pink and lavender wish for you',
  'You are my calm and my joy',
  'Every moment with you is a treasure',
];

const BEST_SCORE_KEY = 'cutu_hearts_best_score_v1';

export default function MiniGameSection() {
  const [hearts, setHearts] = useState<FloatingHeartTarget[]>([]);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(BEST_SCORE_KEY);
      return saved ? Math.max(0, Number(saved) || 0) : 0;
    } catch {
      return 0;
    }
  });
  const [mode, setMode] = useState<'timed' | 'calm'>('timed');
  const [timeLeft, setTimeLeft] = useState(30);
  const [isPlaying, setIsPlaying] = useState(false);
  const [roundEnded, setRoundEnded] = useState(false);
  const [whisper, setWhisper] = useState(
    'Tap the floating pink and purple hearts to collect sweet wishes for Zarnish.'
  );

  const nextIdRef = useRef(1);

  const createHeart = useCallback((startY = 96): FloatingHeartTarget => {
    const id = nextIdRef.current++;
    const pair = HEART_PALETTE[id % HEART_PALETTE.length] || HEART_PALETTE[0];
    return {
      id,
      xPercent: 10 + Math.random() * 80,
      yPercent: startY,
      size: 32 + Math.floor(Math.random() * 14),
      fillColor: pair.fill,
      strokeColor: pair.stroke,
      speedY: 0.45 + Math.random() * 0.45,
      swayPhase: Math.random() * Math.PI * 2,
    };
  }, []);

  useEffect(() => {
    const initial: FloatingHeartTarget[] = [];
    for (let i = 0; i < 6; i++) {
      initial.push(createHeart(20 + i * 13));
    }
    setHearts(initial);
  }, [createHeart]);

  useEffect(() => {
    const tick = window.setInterval(() => {
      setHearts((prev) => {
        const moved = prev
          .map((h) => ({
            ...h,
            yPercent: h.yPercent - h.speedY,
            swayPhase: h.swayPhase + 0.06,
          }))
          .filter((h) => h.yPercent > -10);

        while (moved.length < 7) {
          moved.push(createHeart(95 + Math.random() * 10));
        }
        return moved;
      });
    }, 45);

    return () => window.clearInterval(tick);
  }, [createHeart]);

  useEffect(() => {
    if (!isPlaying || mode !== 'timed') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsPlaying(false);
          setRoundEnded(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, mode]);

  const startRound = (nextMode: 'timed' | 'calm' = mode) => {
    setMode(nextMode);
    setScore(0);
    setTimeLeft(30);
    setRoundEnded(false);
    setIsPlaying(true);
    setWhisper('Catch as many pink and purple hearts as you can, Cutu!');
  };

  const handleCatchHeart = (heartId: number) => {
    if (!isPlaying && !roundEnded) {
      setIsPlaying(true);
    }
    if (roundEnded && mode === 'timed') return;

    setHearts((prev) => {
      const remaining = prev.filter((h) => h.id !== heartId);
      remaining.push(createHeart(96));
      return remaining;
    });

    setScore((prev) => {
      const nextScore = prev + 1;
      if (nextScore > bestScore) {
        setBestScore(nextScore);
        try {
          window.localStorage.setItem(BEST_SCORE_KEY, String(nextScore));
        } catch {
          // Ignore storage error
        }
      }
      setWhisper(SWEET_WHISPERS[nextScore % SWEET_WHISPERS.length] || SWEET_WHISPERS[0]);
      return nextScore;
    });
  };

  return (
    <section
      id="mini-game"
      aria-labelledby="mini-game-heading"
      className="relative z-10 mx-auto max-w-5xl px-6 py-16 md:py-22"
    >
      <div className="ivory-glass-card rounded-3xl border border-[#F3C9DA] p-6 backdrop-blur-md md:p-10">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#80669F] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#DDA8BE]" aria-hidden="true" />
              <span>Little Fairytale Game · For My CUTU</span>
            </p>
            <h2
              id="mini-game-heading"
              className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#3E2E52] md:text-4xl"
            >
              Catch Pink &amp; Lavender Hearts
            </h2>
            <p className="mt-1.5 text-sm text-[#6A577F]">{whisper}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => startRound('timed')}
              className={`min-h-[42px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'timed'
                  ? 'bg-[#80669F] text-[#FFFDF5]'
                  : 'border border-[#D8C8EF] bg-[#FFFDF5] text-[#6A577F] hover:bg-[#F8DDE8]/60'
              }`}
            >
              30s Round
            </button>
            <button
              type="button"
              onClick={() => startRound('calm')}
              className={`min-h-[42px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'calm'
                  ? 'bg-[#80669F] text-[#FFFDF5]'
                  : 'border border-[#D8C8EF] bg-[#FFFDF5] text-[#6A577F] hover:bg-[#F8DDE8]/60'
              }`}
            >
              Endless Calm
            </button>
          </div>
        </div>

        {/* Score & Timer Strip */}
        <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-[#F3C9DA] bg-[#FFFDF5]/90 p-3.5 text-center">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#9C5C78] uppercase">
              Hearts Caught
            </p>
            <p className="font-mono-tabular mt-0.5 text-2xl font-semibold text-[#3E2E52]">
              {score}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#80669F] uppercase">
              {mode === 'timed' ? 'Time Left' : 'Mode'}
            </p>
            <p className="font-mono-tabular mt-0.5 text-2xl font-semibold text-[#3E2E52]">
              {mode === 'timed' ? `${timeLeft}s` : 'Calm'}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#9C5C78] uppercase">
              Best Score
            </p>
            <p className="font-mono-tabular mt-0.5 text-2xl font-semibold text-[#3E2E52]">
              {bestScore}
            </p>
          </div>
        </div>

        {/* Interactive Ivory, Blush Pink & Lilac Sky Canvas */}
        <div className="relative mt-5 h-72 w-full overflow-hidden rounded-3xl border border-[#D8C8EF] bg-gradient-to-b from-[#FFFDF5] via-[#F8DDE8]/55 to-[#E6DDF5] sm:h-80">
          {hearts.map((heart) => {
            const swayOffset = Math.sin(heart.swayPhase) * 3.5;
            return (
              <button
                key={heart.id}
                type="button"
                onClick={() => handleCatchHeart(heart.id)}
                aria-label="Catch pastel heart"
                style={{
                  left: `calc(${heart.xPercent}% + ${swayOffset}px)`,
                  top: `${heart.yPercent}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition-transform duration-150 hover:scale-115 active:scale-90 focus-visible:ring-2 focus-visible:ring-[#80669F] focus-visible:outline-none"
              >
                <Heart
                  style={{
                    width: heart.size,
                    height: heart.size,
                    fill: heart.fillColor,
                    color: heart.strokeColor,
                  }}
                  className="drop-shadow-[0_4px_10px_rgba(128,102,159,0.28)]"
                  aria-hidden="true"
                />
              </button>
            );
          })}

          {roundEnded && mode === 'timed' && (
            <div className="animate-modal-rise absolute inset-0 flex flex-col items-center justify-center bg-[#FFFDF5]/90 p-6 text-center backdrop-blur-sm">
              <Sparkles className="h-8 w-8 text-[#DDA8BE]" aria-hidden="true" />
              <h3 className="font-display mt-2 text-3xl font-semibold text-[#3E2E52]">
                {score} Hearts for My CUTU
              </h3>
              <p className="mt-2 max-w-sm text-sm text-[#6A577F]">
                Every single pink and purple heart is a quiet thank-you for making life so gentle and magical, Zarnish.
              </p>
              <button
                type="button"
                onClick={() => startRound('timed')}
                className="glow-lavender-btn mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#80669F] px-5 py-2.5 text-sm font-semibold text-[#FFFDF5] hover:bg-[#6E548E]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Play Again</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
