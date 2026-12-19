import { useState, type CSSProperties } from 'react';
import { Heart, Sparkles } from 'lucide-react';

const SURPRISE_PETALS = [
  { left: '7%', size: 20, duration: '12s', delay: '0s', tone: 'text-[#F3C9DA]/90' },
  { left: '19%', size: 16, duration: '15s', delay: '2s', tone: 'text-[#D8C8EF]/90' },
  { left: '34%', size: 18, duration: '13s', delay: '4s', tone: 'text-[#FFFDF5]/90' },
  { left: '51%', size: 21, duration: '14s', delay: '1s', tone: 'text-[#F3C9DA]/85' },
  { left: '68%', size: 17, duration: '16s', delay: '3s', tone: 'text-[#D8C8EF]/90' },
  { left: '84%', size: 19, duration: '12s', delay: '5s', tone: 'text-[#FFFDF5]/90' },
];

const CONFETTI_PIECES = [
  { left: '14%', top: '18%', color: '#F3C9DA', rotate: '14deg' },
  { left: '26%', top: '76%', color: '#D8C8EF', rotate: '-22deg' },
  { left: '42%', top: '12%', color: '#FFFDF5', rotate: '30deg' },
  { left: '63%', top: '82%', color: '#DDA8BE', rotate: '-18deg' },
  { left: '78%', top: '20%', color: '#FFFDF5', rotate: '24deg' },
  { left: '89%', top: '72%', color: '#F3C9DA', rotate: '-12deg' },
];

export default function FinalSurpriseSection() {
  const [revealed, setRevealed] = useState(false);

  return (
    <section
      id="final-surprise"
      aria-labelledby="final-surprise-heading"
      className="relative z-10 overflow-hidden bg-gradient-to-b from-[#F8F1E8] via-[#F8DDE8] to-[#E6DDF5] py-24 md:py-32"
    >
      {/* Drifting Cherry Blossom & Lavender Petals, Glowing Hearts, and Confetti */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {SURPRISE_PETALS.map((petal, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            fill="currentColor"
            width={petal.size}
            height={petal.size}
            className={`animate-float-petal absolute -top-8 ${petal.tone}`}
            style={
              {
                left: petal.left,
                '--petal-duration': petal.duration,
                '--petal-delay': petal.delay,
              } as CSSProperties
            }
          >
            <path d="M12 2C16.5 6.2 18.5 11.4 16 16.5C14.3 19.9 10.6 21.5 8 22C6.4 18.2 6.8 12.6 9.2 8.2C10.2 6.3 11.2 4.1 12 2Z" />
          </svg>
        ))}

        {/* Soft confetti petals & sparkles */}
        {CONFETTI_PIECES.map((piece, idx) => (
          <span
            key={`confetti-${idx}`}
            style={{
              left: piece.left,
              top: piece.top,
              backgroundColor: piece.color,
              transform: `rotate(${piece.rotate})`,
            }}
            className="animate-twinkle absolute h-2.5 w-1.5 rounded-full opacity-80"
          />
        ))}

        <Sparkles className="animate-twinkle absolute top-14 left-[14%] h-5 w-5 text-[#80669F]/60" />
        <Sparkles className="animate-twinkle absolute top-24 right-[16%] h-6 w-6 text-[#FFFDF5]" />
        <Sparkles className="animate-twinkle absolute bottom-20 left-[22%] h-4 w-4 text-[#FFFDF5]" />
        <Sparkles className="animate-twinkle absolute right-[24%] bottom-16 h-5 w-5 text-[#DDA8BE]" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
        <div className="ivory-glass-card rounded-[2rem] border border-[#FFFDF5]/95 p-8 shadow-[0_24px_60px_-24px_rgba(128,102,159,0.42)] backdrop-blur-md md:p-14">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F8DDE8] to-[#E6DDF5] text-[#80669F] shadow-sm">
            <Heart className="h-7 w-7 fill-[#F3C9DA] text-[#80669F]" aria-hidden="true" />
          </div>

          <p className="mt-5 text-xs font-semibold tracking-wider text-[#80669F] uppercase">
            One Last Dream · For Zarnish
          </p>

          <h2
            id="final-surprise-heading"
            className="font-display mt-3 text-4xl font-semibold tracking-tight text-[#3E2E52] md:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            A Pink &amp; Lavender Fairytale Sky for My CUTU
          </h2>

          {!revealed ? (
            <div className="mt-6">
              <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#544369] md:text-base">
                Before you close this diary today, open your final fairytale promise beneath the glowing hearts and falling blossoms.
              </p>
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="glow-lavender-btn mt-8 inline-flex min-h-[50px] items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#80669F] via-[#9172A6] to-[#A67896] px-8 py-3.5 text-sm font-semibold text-[#FFFDF5] transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Open Final Surprise</span>
              </button>
            </div>
          ) : (
            <div className="cream-paper animate-modal-rise mx-auto mt-8 max-w-2xl rounded-2xl border border-[#F3C9DA] p-7 text-center md:p-9">
              <p className="font-handwritten text-3xl text-[#80669F]">
                Always &amp; Forever, My CUTU
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#4D3C63]">
                No matter how many seasons turn, I promise to keep choosing you—in quiet ivory mornings, blush-pink sunsets, lavender nights, and every dream we haven&apos;t even imagined yet. You will always be my favorite fairytale, Zarnish.
              </p>
              <div className="mt-6 flex items-center justify-center gap-3 text-xs font-semibold tracking-wider text-[#80669F] uppercase">
                <Heart className="h-4 w-4 fill-[#F3C9DA] text-[#9C5C78]" aria-hidden="true" />
                <span>25 October 2026 · Forever Yours</span>
                <Heart className="h-4 w-4 fill-[#D8C8EF] text-[#80669F]" aria-hidden="true" />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
