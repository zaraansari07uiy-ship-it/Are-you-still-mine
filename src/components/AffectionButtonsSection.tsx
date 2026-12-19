import { Heart, Sparkles } from 'lucide-react';

interface AffectionButtonsSectionProps {
  onHugClick: () => void;
  onKissClick: () => void;
}

const FRENCH_PHRASES = [
  { fr: 'Mon amour', en: 'My love' },
  { fr: 'Ma chérie', en: 'My darling' },
  { fr: 'Mon cœur', en: 'My heart' },
  { fr: 'Ma princesse', en: 'My princess' },
  { fr: 'Ma belle', en: 'My beautiful' },
  { fr: 'Mon trésor', en: 'My treasure' },
  { fr: 'Ma douce', en: 'My sweet' },
  { fr: "Je t'aime", en: 'I love you' },
  { fr: 'Pour toujours', en: 'Forever' },
  { fr: 'Mon étoile', en: 'My star' },
];

export default function AffectionButtonsSection({
  onHugClick,
  onKissClick,
}: AffectionButtonsSectionProps) {
  return (
    <section
      id="hugs-kisses"
      aria-labelledby="affection-heading"
      className="relative z-10 mx-auto max-w-6xl px-6 py-12 md:py-16"
    >
      <div className="grid grid-cols-1 items-stretch gap-7 lg:grid-cols-12">
        {/* Left: Hug Me & Kiss Me Glowing Controls */}
        <div className="ivory-glass-card flex flex-col justify-between rounded-3xl border border-[#F3C9DA] p-7 backdrop-blur-md md:p-9 lg:col-span-6">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#80669F] uppercase">
              <Heart className="h-3.5 w-3.5 fill-[#F3C9DA] text-[#9C5C78]" aria-hidden="true" />
              <span>Instant Affection · Whenever You Miss Me</span>
            </p>
            <h2
              id="affection-heading"
              className="font-display mt-2.5 text-3xl font-semibold tracking-tight text-[#3E2E52] md:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Send a Virtual Hug or Flying Kiss, Ma Douce
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6A577F]">
              Tap either glowing heart anytime you want a warm squeeze or a sweet little kiss from afar—right away, as many times as you like.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={onHugClick}
              className="glow-lavender-btn group flex min-h-[112px] flex-col items-center justify-center gap-2.5 rounded-3xl border border-[#D8C8EF] bg-gradient-to-br from-[#80669F] via-[#9270A3] to-[#9C5C78] px-5 py-5 text-[#FFFDF5] transition-transform duration-200 hover:-translate-y-1"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFFDF5]/20 transition-transform duration-200 group-hover:scale-110">
                <Heart
                  className="h-7 w-7 fill-[#F8DDE8] text-[#FFFDF5]"
                  aria-hidden="true"
                />
              </span>
              <span className="font-display text-2xl font-semibold tracking-wide">
                Hug Me
              </span>
              <span className="text-[11px] font-medium text-[#FFFDF5]/90">
                Big virtual squeeze for My CUTU
              </span>
            </button>

            <button
              type="button"
              onClick={onKissClick}
              className="group flex min-h-[112px] flex-col items-center justify-center gap-2.5 rounded-3xl border border-[#DDA8BE] bg-gradient-to-br from-[#F8DDE8] via-[#F3C9DA] to-[#E6DDF5] px-5 py-5 text-[#3E2E52] shadow-[0_12px_30px_-10px_rgba(221,168,190,0.65)] transition-transform duration-200 hover:-translate-y-1"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFFDF5]/85 text-2xl shadow-xs transition-transform duration-200 group-hover:scale-110">
                <span role="img" aria-hidden="true">
                  😚
                </span>
              </span>
              <span className="font-display text-2xl font-semibold tracking-wide text-[#3E2E52]">
                Kiss Me
              </span>
              <span className="text-[11px] font-medium text-[#6A577F]">
                Un bisou pour ma princesse
              </span>
            </button>
          </div>
        </div>

        {/* Right: French Romantic Personalization Dictionary */}
        <div className="ivory-glass-card flex flex-col justify-between rounded-3xl border border-[#D8C8EF] p-7 backdrop-blur-md md:p-9 lg:col-span-6">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#80669F] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#DDA8BE]" aria-hidden="true" />
              <span>Sweet Words in French · Just For Zarnish</span>
            </p>
            <h3 className="font-display mt-2 text-2xl font-semibold text-[#3E2E52] md:text-3xl">
              Little Names My Heart Calls You
            </h3>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-2">
            {FRENCH_PHRASES.map((item, idx) => (
              <div
                key={item.fr}
                className={`flex items-baseline justify-between gap-2 rounded-2xl border px-3.5 py-2.5 ${
                  idx % 2 === 0
                    ? 'border-[#F3C9DA] bg-[#FFFDF5]/85'
                    : 'border-[#D8C8EF] bg-[#E6DDF5]/40'
                }`}
              >
                <span className="font-handwritten text-xl font-medium text-[#80669F]">
                  {item.fr}
                </span>
                <span className="text-xs text-[#6A577F]">{item.en}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
