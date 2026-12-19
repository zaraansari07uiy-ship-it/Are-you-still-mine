import { useEffect, useState } from 'react';
import { CalendarHeart, Heart, Sparkles } from 'lucide-react';

// Exact relationship anniversary: 25 October 2026
const ANNIVERSARY_DATE = new Date(2026, 9, 25, 0, 0, 0);

interface TimeBreakdown {
  isAnniversaryReached: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeBreakdown(nowMs: number): TimeBreakdown {
  const targetMs = ANNIVERSARY_DATE.getTime();
  const isAnniversaryReached = nowMs >= targetMs;
  const diffMs = Math.max(0, Math.abs(nowMs - targetMs));

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isAnniversaryReached,
    days,
    hours,
    minutes,
    seconds,
  };
}

function padTwo(n: number): string {
  return String(n).padStart(2, '0');
}

export default function RelationshipTimer() {
  const [timeState, setTimeState] = useState<TimeBreakdown>(() =>
    calculateTimeBreakdown(Date.now())
  );

  useEffect(() => {
    const update = () => setTimeState(calculateTimeBreakdown(Date.now()));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const units = [
    { label: 'Days', value: String(timeState.days), isPink: false },
    { label: 'Hours', value: padTwo(timeState.hours), isPink: true },
    { label: 'Minutes', value: padTwo(timeState.minutes), isPink: false },
    { label: 'Seconds', value: padTwo(timeState.seconds), isPink: true },
  ];

  return (
    <section
      id="our-timer"
      aria-labelledby="timer-heading"
      className="relative z-10 mx-auto max-w-5xl px-6 py-16 md:py-22"
    >
      <div className="ivory-glass-card rounded-3xl border border-[#F3C9DA] p-7 backdrop-blur-md md:p-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#80669F] uppercase">
            <CalendarHeart className="h-4 w-4 text-[#DDA8BE]" aria-hidden="true" />
            <span>
              {timeState.isAnniversaryReached
                ? 'Together Since 25 October 2026'
                : 'Counting Down to 25 October 2026'}
            </span>
          </p>

          <h2
            id="timer-heading"
            className="font-display mt-2.5 text-3xl font-semibold tracking-tight text-[#3E2E52] md:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            {timeState.isAnniversaryReached
              ? 'Every Glowing Second Together'
              : 'Counting Down to Our Fairytale Day'}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#6A577F] md:text-base">
            {timeState.isAnniversaryReached
              ? 'Since October 25, 2026, each second adds another soft page to our little diary.'
              : 'Counting down every single day, hour, minute, and second until October 25, 2026 arrives.'}
          </p>
        </div>

        <div
          className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 md:gap-6"
          role="timer"
          aria-live="off"
        >
          {units.map((unit) => (
            <div
              key={unit.label}
              className={`group relative flex flex-col items-center justify-center rounded-2xl border px-4 py-6 text-center shadow-[0_12px_30px_-18px_rgba(128,102,159,0.28)] transition-transform duration-200 hover:-translate-y-0.5 ${
                unit.isPink
                  ? 'border-[#F3C9DA] bg-gradient-to-b from-[#FFFDF5] via-[#F8F1E8]/85 to-[#F8DDE8]/65'
                  : 'border-[#D8C8EF] bg-gradient-to-b from-[#FFFDF5] via-[#F8F1E8]/85 to-[#E6DDF5]/60'
              }`}
            >
              <span
                className={`font-mono-tabular glow-lavender-num text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl ${
                  unit.isPink ? 'text-[#9C5C78]' : 'text-[#6C528D]'
                }`}
              >
                {unit.value}
              </span>
              <span className="mt-2.5 text-xs font-semibold tracking-widest text-[#80669F] uppercase">
                {unit.label}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#6A577F]">
          <span className="inline-flex items-center gap-1.5">
            <Heart className="h-3.5 w-3.5 fill-[#F3C9DA] text-[#9C5C78]" aria-hidden="true" />
            <span>Anniversary: 25 October 2026</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#80669F]" aria-hidden="true" />
            <span>Zarnish · My CUTU</span>
          </span>
        </div>
      </div>
    </section>
  );
}
