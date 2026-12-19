import { useEffect } from 'react';
import { Heart, Sparkles, X } from 'lucide-react';

interface HugKissOverlayProps {
  mode: 'hug' | 'kiss' | null;
  hugMessage: string;
  kissMessage: string;
  kissTranslation: string;
  onClose: () => void;
}

const FLOATING_HEARTS = [
  { left: '12%', top: '76%', size: 28, delay: '0s', color: '#E89AB8' },
  { left: '24%', top: '84%', size: 22, delay: '0.2s', color: '#B7A0D5' },
  { left: '38%', top: '78%', size: 32, delay: '0.4s', color: '#DDA8BE' },
  { left: '54%', top: '85%', size: 24, delay: '0.1s', color: '#80669F' },
  { left: '68%', top: '80%', size: 30, delay: '0.35s', color: '#F3C9DA' },
  { left: '82%', top: '75%', size: 24, delay: '0.15s', color: '#B7A0D5' },
  { left: '18%', top: '34%', size: 20, delay: '0.25s', color: '#DDA8BE' },
  { left: '78%', top: '28%', size: 22, delay: '0.45s', color: '#80669F' },
];

export default function HugKissOverlay({
  mode,
  hugMessage,
  kissMessage,
  kissTranslation,
  onClose,
}: HugKissOverlayProps) {
  useEffect(() => {
    if (!mode) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mode, onClose]);

  if (!mode) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'hug' ? 'Virtual Hug for Zarnish' : 'Virtual Kiss for Zarnish'}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#F8DDE8]/85 via-[#FFFDF5]/88 to-[#E6DDF5]/85 p-6 backdrop-blur-md"
    >
      {/* Floating Pink & Lavender Hearts + Sparkles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {FLOATING_HEARTS.map((item, idx) => (
          <div
            key={idx}
            style={{
              left: item.left,
              top: item.top,
              animationDelay: item.delay,
            }}
            className="animate-flying-kiss absolute"
          >
            <Heart
              style={{ width: item.size, height: item.size, color: item.color, fill: item.color }}
              className="opacity-85 drop-shadow-sm"
            />
          </div>
        ))}
        <Sparkles className="animate-twinkle absolute top-16 left-[20%] h-6 w-6 text-[#DDA8BE]" />
        <Sparkles className="animate-twinkle absolute top-24 right-[22%] h-7 w-7 text-[#80669F]" />
        <Sparkles className="animate-twinkle absolute bottom-24 left-[28%] h-5 w-5 text-[#80669F]" />
        <Sparkles className="animate-twinkle absolute right-[26%] bottom-20 h-6 w-6 text-[#DDA8BE]" />
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-rise ivory-glass-card relative w-full max-w-lg rounded-[2rem] border border-[#F3C9DA] p-8 text-center shadow-2xl md:p-11"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close affection overlay"
          className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full text-[#6A577F] transition-colors hover:bg-[#F8DDE8] hover:text-[#80669F]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {mode === 'hug' ? (
          <>
            <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
              <span
                aria-hidden="true"
                className="animate-hug-ring absolute inset-0 rounded-full border-2 border-[#DDA8BE] bg-[#F8DDE8]/60"
              />
              <span
                aria-hidden="true"
                style={{ animationDelay: '0.8s' }}
                className="animate-hug-ring absolute inset-2 rounded-full border-2 border-[#D8C8EF] bg-[#E6DDF5]/60"
              />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#F8DDE8] via-[#FFFDF5] to-[#E6DDF5] shadow-md">
                <Heart
                  className="h-10 w-10 fill-[#E89AB8] text-[#80669F]"
                  aria-hidden="true"
                />
              </div>
            </div>

            <p className="mt-5 text-xs font-semibold tracking-wider text-[#80669F] uppercase">
              Virtual Hug · Mon trésor
            </p>
            <h3 className="font-display mt-2 text-3xl font-semibold text-[#3E2E52] md:text-4xl">
              Wrapped in All My Love
            </h3>
            <p className="mt-4 text-base leading-relaxed text-[#4D3C63]">
              {hugMessage}
            </p>
            <p className="font-handwritten mt-4 text-2xl text-[#80669F]">
              Je t&apos;aime, pour toujours (I love you, forever)
            </p>
          </>
        ) : (
          <>
            <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-[#F3C9DA] bg-gradient-to-br from-[#F8DDE8] to-[#FFFDF5] shadow-md">
              <span className="text-4xl" role="img" aria-label="Blowing a kiss">
                😚
              </span>
              <Sparkles
                className="animate-twinkle absolute -top-2 -right-2 h-6 w-6 text-[#DDA8BE]"
                aria-hidden="true"
              />
            </div>

            <p className="mt-5 text-xs font-semibold tracking-wider text-[#9C5C78] uppercase">
              Sweet Flying Kiss · Ma princesse
            </p>
            <h3 className="font-display mt-2 text-3xl font-semibold text-[#3E2E52] md:text-4xl">
              {kissMessage}
            </h3>
            <p className="mt-2 text-sm text-[#6A577F]">
              ({kissTranslation})
            </p>
            <p className="font-handwritten mt-4 text-2xl text-[#80669F]">
              Catch a thousand soft pink kisses, Ma belle!
            </p>
          </>
        )}

        <button
          type="button"
          onClick={onClose}
          className="glow-lavender-btn mt-7 inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-gradient-to-r from-[#80669F] to-[#A27494] px-7 py-2.5 text-sm font-semibold text-[#FFFDF5] transition-opacity hover:opacity-95"
        >
          Keep in My Heart
        </button>
      </div>
    </div>
  );
}
