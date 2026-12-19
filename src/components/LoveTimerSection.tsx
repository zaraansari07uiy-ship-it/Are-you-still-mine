import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface LoveTimerSectionProps {
  anniversaryIso: string;
  anniversaryDisplay: string;
}

interface TimeState {
  isPast: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTime(targetMs: number, nowMs: number): TimeState {
  const isPast = nowMs >= targetMs;
  const diff = Math.max(0, Math.abs(nowMs - targetMs));
  const totalSec = Math.floor(diff / 1000);
  return {
    isPast,
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export default function LoveTimerSection({
  anniversaryIso,
  anniversaryDisplay,
}: LoveTimerSectionProps) {
  const targetMs = useMemo(() => {
    const parsed = new Date(anniversaryIso).getTime();
    return Number.isNaN(parsed) ? new Date(2026, 9, 25, 0, 0, 0).getTime() : parsed;
  }, [anniversaryIso]);

  const [state, setState] = useState<TimeState>(() => computeTime(targetMs, Date.now()));

  useEffect(() => {
    const tick = () => setState(computeTime(targetMs, Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  const units = [
    { label: 'Days', value: String(state.days), accent: 'text-purple-100' },
    { label: 'Hours', value: pad2(state.hours), accent: 'text-pink-200' },
    { label: 'Minutes', value: pad2(state.minutes), accent: 'text-purple-100' },
    { label: 'Seconds', value: pad2(state.seconds), accent: 'text-pink-200' },
  ];

  return (
    <section id="love-timer" className="relative z-10 mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="galaxy-glass rounded-[2rem] p-7 text-center sm:p-11"
      >
        <p className="french-accent text-sm text-purple-100/90 sm:text-base">
          {state.isPast
            ? `Depuis le ${anniversaryDisplay} · Pour toujours`
            : `Until ${anniversaryDisplay} · Bientôt`}
        </p>

        <h2
          className="font-display text-moon-glow mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          Every Second With You Is Special.
        </h2>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-purple-100/80 sm:text-base">
          {state.isPast
            ? 'Je t’aime, not just today, but in all the little tomorrows we keep counting together.'
            : 'Counting down each quiet moment until our anniversary arrives.'}
        </p>

        <div
          role="timer"
          aria-live="off"
          className="mt-9 grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-5"
        >
          {units.map((u) => (
            <div
              key={u.label}
              className="galaxy-glass-soft flex flex-col items-center justify-center rounded-2xl px-4 py-6 sm:py-7"
            >
              <span
                className={`font-mono-tabular text-3xl font-semibold tracking-tight sm:text-5xl ${u.accent}`}
              >
                {u.value}
              </span>
              <span className="mt-2 text-xs font-medium tracking-[0.16em] text-purple-200/75">
                {u.label}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-7 inline-flex items-center gap-2 text-xs text-purple-200/80">
          <Heart className="h-3.5 w-3.5 fill-pink-300 text-pink-300" aria-hidden="true" />
          <span>{anniversaryDisplay}</span>
          <span aria-hidden="true">·</span>
          <span className="french-accent text-sm">À jamais, toi et moi</span>
        </p>
      </motion.div>
    </section>
  );
}
