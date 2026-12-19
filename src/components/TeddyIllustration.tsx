import { useState } from 'react';
import { Heart } from 'lucide-react';

interface TeddyIllustrationProps {
  src: string;
  alt: string;
  sizeClass?: string;
  glowClass?: string;
  floatDelay?: string;
}

export default function TeddyIllustration({
  src,
  alt,
  sizeClass = 'h-48 w-48 sm:h-56 sm:w-56 md:h-64 md:w-64',
  glowClass = 'from-pink-200/75 via-purple-200/65 to-rose-100/70',
  floatDelay = '0s',
}: TeddyIllustrationProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative mx-auto flex items-center justify-center">
      {/* Soft pastel glow halo */}
      <div
        aria-hidden="true"
        className={`animate-soft-aura absolute inset-2 rounded-full bg-gradient-to-tr ${glowClass} blur-2xl`}
      />

      {/* Circular frosted blush cushion frame that blends the watercolor background seamlessly */}
      <div
        className={`animate-teddy-float relative flex items-center justify-center overflow-hidden rounded-full bg-[#fff6fa]/90 p-1.5 shadow-[0_18px_40px_-18px_rgba(219,39,119,0.28)] ring-2 ring-white/85 ${sizeClass}`}
        style={{ animationDelay: floatDelay }}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full rounded-full object-cover mix-blend-multiply select-none"
            draggable={false}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-gradient-to-br from-pink-100 via-white to-purple-100 text-pink-500">
            <Heart className="h-16 w-16 fill-pink-400 text-pink-400" aria-hidden="true" />
            <span className="mt-2 text-xs font-semibold text-[#6e3a64]">Teddy Love</span>
          </div>
        )}
      </div>
    </div>
  );
}
