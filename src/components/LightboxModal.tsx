import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import type { PhotoItem } from '../types';

interface LightboxModalProps {
  photos: PhotoItem[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export default function LightboxModal({
  photos,
  currentIndex,
  onClose,
  onNavigate,
}: LightboxModalProps) {
  const [imageError, setImageError] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const isOpen = currentIndex !== null && photos[currentIndex] !== undefined;
  const photo = isOpen ? photos[currentIndex] : null;

  useEffect(() => {
    setImageError(false);
  }, [currentIndex, photo?.url]);

  useEffect(() => {
    if (!isOpen || currentIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && photos.length > 1) {
        onNavigate((currentIndex - 1 + photos.length) % photos.length);
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        onNavigate((currentIndex + 1) % photos.length);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, currentIndex, photos.length, onClose, onNavigate]);

  if (!isOpen || currentIndex === null || !photo) {
    return null;
  }

  const goPrev = () => {
    onNavigate((currentIndex - 1 + photos.length) % photos.length);
  };

  const goNext = () => {
    onNavigate((currentIndex + 1) % photos.length);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#F8DDE8]/88 via-[#E6DDF5]/90 to-[#FFFDF5]/90 p-4 backdrop-blur-xl md:p-8"
      onClick={onClose}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || photos.length <= 1) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        if (Math.abs(delta) > 48) {
          if (delta > 0) goPrev();
          else goNext();
        }
        touchStartX.current = null;
      }}
    >
      {/* Top Bar */}
      <div
        className="fixed top-4 right-4 left-4 z-20 flex items-center justify-between md:top-6 md:right-8 md:left-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="font-mono-tabular rounded-xl border border-[#F3C9DA] bg-[#FFFDF5]/95 px-3.5 py-1.5 text-xs font-semibold text-[#80669F] shadow-xs">
          {currentIndex + 1} / {photos.length}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo viewer"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D8C8EF] bg-[#FFFDF5]/95 text-[#3E2E52] shadow-sm transition-colors hover:bg-[#F8DDE8] focus-visible:ring-2 focus-visible:ring-[#80669F] focus-visible:outline-none"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Main Content */}
      <div
        className="animate-modal-rise relative flex max-h-[90vh] w-full max-w-5xl flex-col items-center gap-5 md:flex-row md:items-center md:gap-8"
        onClick={(e) => e.stopPropagation()}
      >
        {photos.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photo"
            className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D8C8EF] bg-[#FFFDF5]/95 text-[#3E2E52] shadow-sm transition-colors hover:bg-[#F8DDE8] focus-visible:ring-2 focus-visible:ring-[#80669F] focus-visible:outline-none md:flex"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
        )}

        <div className="flex w-full flex-1 flex-col overflow-hidden rounded-3xl border border-[#F3C9DA] bg-[#FFFDF5] shadow-[0_24px_60px_-24px_rgba(128,102,159,0.42)] md:flex-row">
          <div className="relative flex max-h-[58vh] w-full items-center justify-center bg-[#F8F1E8] p-3 md:max-h-[78vh] md:w-3/5">
            {!imageError ? (
              <img
                src={photo.url}
                alt={photo.title}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="max-h-[55vh] w-full rounded-2xl object-contain md:max-h-[74vh]"
              />
            ) : (
              <div className="flex h-72 w-full flex-col items-center justify-center gap-3 rounded-2xl bg-gradient-to-br from-[#F8DDE8] to-[#E6DDF5] p-8 text-center text-[#80669F]">
                <Heart className="h-10 w-10 fill-[#F3C9DA]" aria-hidden="true" />
                <p className="font-display text-xl text-[#3E2E52]">{photo.title}</p>
              </div>
            )}
          </div>

          <div className="cream-paper flex flex-col justify-between p-6 text-[#3E2E52] md:w-2/5 md:p-8">
            <div>
              {photo.dateLabel && (
                <p className="text-xs font-semibold tracking-wider text-[#80669F] uppercase">
                  {photo.dateLabel}
                </p>
              )}
              <h3 className="font-display mt-2 text-3xl font-semibold text-[#3E2E52]">
                {photo.title}
              </h3>
              {photo.caption && (
                <p className="font-handwritten mt-3 text-xl text-[#80669F]">
                  {photo.caption}
                </p>
              )}
              {photo.description && (
                <p className="mt-4 text-sm leading-relaxed text-[#544369]">
                  {photo.description}
                </p>
              )}
            </div>

            {photos.length > 1 && (
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#F3C9DA] pt-5 md:hidden">
                <button
                  type="button"
                  onClick={goPrev}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D8C8EF] bg-[#FFFDF5] px-4 py-2 text-sm font-medium text-[#3E2E52] hover:bg-[#F8DDE8]/60"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D8C8EF] bg-[#FFFDF5] px-4 py-2 text-sm font-medium text-[#3E2E52] hover:bg-[#F8DDE8]/60"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>

        {photos.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next photo"
            className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D8C8EF] bg-[#FFFDF5]/95 text-[#3E2E52] shadow-sm transition-colors hover:bg-[#F8DDE8] focus-visible:ring-2 focus-visible:ring-[#80669F] focus-visible:outline-none md:flex"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
