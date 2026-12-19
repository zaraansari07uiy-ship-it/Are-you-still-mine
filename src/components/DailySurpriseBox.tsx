import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Gift, Heart, Sparkles } from 'lucide-react';
import {
  ensureDailyPickInFirestore,
  markDailyPickOpened,
  removeDailyFavourite,
  saveDailyFavourite,
  subscribeDailyFavourites,
} from '../services/universeFirestore';
import type { DailySurpriseItem, SurpriseFavouriteRecord } from '../types';
import { formatKolkataDayLabel, getKolkataDateKey } from '../utils/istTime';

interface DailySurpriseBoxProps {
  items: DailySurpriseItem[];
}

export default function DailySurpriseBox({ items }: DailySurpriseBoxProps) {
  const todayKey = useMemo(() => getKolkataDateKey(), []);
  const todayLabel = useMemo(() => formatKolkataDayLabel(), []);

  const [unwrapped, setUnwrapped] = useState(false);
  const [currentId, setCurrentId] = useState<string>('');
  const [favourites, setFavourites] = useState<SurpriseFavouriteRecord[]>([]);
  const [showFavs, setShowFavs] = useState(false);
  const [loadingPick, setLoadingPick] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeDailyFavourites(setFavourites);
    return unsub;
  }, []);

  useEffect(() => {
    if (items.length === 0) return;
    let active = true;
    setLoadingPick(true);
    void ensureDailyPickInFirestore(items)
      .then((pick) => {
        if (!active || !pick) return;
        const matched = items.find((it) => it.id === pick.surpriseId);
        setCurrentId(matched ? matched.id : items[0].id);
        setUnwrapped(pick.opened);
      })
      .finally(() => {
        if (active) setLoadingPick(false);
      });
    return () => {
      active = false;
    };
  }, [items, todayKey]);

  const current = useMemo(
    () => items.find((i) => i.id === currentId) || items[0] || null,
    [items, currentId]
  );

  const favIdSet = useMemo(
    () => new Set(favourites.map((f) => f.surpriseId)),
    [favourites]
  );

  const handleUnwrap = async () => {
    if (!current) return;
    setErrorMsg(null);
    setUnwrapped(true);
    try {
      await markDailyPickOpened(todayKey, current.title);
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Opened locally — please reconnect to save today’s status.'
      );
    }
  };

  const toggleFav = async (item: DailySurpriseItem) => {
    setErrorMsg(null);
    try {
      if (favIdSet.has(item.id)) {
        await removeDailyFavourite(item.id);
      } else {
        await saveDailyFavourite(item);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Could not update favourites right now. Please check your internet.'
      );
    }
  };

  if (!current) return null;
  const isFav = favIdSet.has(current.id);

  return (
    <section id="daily-surprise" className="relative z-10 mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-20">
      <div className="galaxy-glass rounded-[2rem] p-7 sm:p-11">
        <div className="mx-auto max-w-2xl text-center">
          <p className="french-accent text-sm sm:text-base">
            {todayLabel} (IST) · Un mot doux
          </p>
          <h2
            className="font-display text-moon-glow mt-2 text-4xl font-semibold tracking-tight text-white sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            Un petit bonheur pour toi.
          </h2>
          <p className="mt-3 text-sm text-purple-100/80 sm:text-base">
            One note waits for you each day — <span className="french-accent">tu es mon petit bonheur</span>. Reopening brings back the very same note until tomorrow arrives in Asia/Kolkata time.
          </p>
        </div>

        {errorMsg && (
          <p role="alert" className="mx-auto mt-5 max-w-md rounded-xl border border-pink-300/40 bg-pink-500/20 px-4 py-2 text-center text-xs text-pink-100">
            {errorMsg}
          </p>
        )}

        <div className="mx-auto mt-10 max-w-2xl">
          {loadingPick ? (
            <div className="galaxy-glass-soft flex h-56 items-center justify-center rounded-3xl">
              <p className="text-sm text-purple-200/80">Preparing today&apos;s surprise...</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {!unwrapped ? (
                <motion.button
                  key="gift-box"
                  type="button"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.08 }}
                  whileHover={{ scale: 1.03, y: -4 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => void handleUnwrap()}
                  className="group galaxy-glass-soft flex w-full cursor-pointer flex-col items-center justify-center rounded-3xl px-8 py-14 text-center"
                >
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-400/80 via-purple-400/80 to-violet-500/80 shadow-[0_0_48px_rgba(232,121,168,0.48)]">
                    <Gift className="h-11 w-11 text-white transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110" />
                    <Sparkles className="animate-twinkle-star absolute -top-3 -right-3 h-5 w-5 text-pink-200" />
                  </div>
                  <p className="font-handwritten mt-6 text-3xl text-white">
                    Tap to unwrap today&apos;s note, ma belle
                  </p>
                  <p className="mt-1.5 text-xs text-purple-200/80">
                    Waiting quietly for you · {todayLabel}
                  </p>
                </motion.button>
              ) : (
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="parchment-letter rounded-3xl border border-pink-200/80 p-7 sm:p-9"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7e22ce]">
                    <span>
                      {current.category} · {current.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => void toggleFav(current)}
                      aria-label={isFav ? 'Remove from favourites' : 'Save to favourites'}
                      className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                        isFav
                          ? 'border-pink-400 bg-pink-100 text-[#9d174d]'
                          : 'border-purple-200 text-[#6b21a8] hover:bg-purple-100/70'
                      }`}
                    >
                      <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-[#db2777]' : ''}`} />
                      <span>{isFav ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>

                  <p className="font-display mt-5 text-2xl leading-snug font-semibold text-[#2b193d] sm:text-3xl">
                    “{current.message}”
                  </p>

                  <p className="font-handwritten mt-4 text-xl text-[#7e22ce]">
                    {current.compliment}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-purple-200/70 pt-5">
                    <span className="text-xs font-medium text-[#6b21a8]">
                      Today&apos;s locked message · New note arrives midnight IST
                    </span>

                    <button
                      type="button"
                      onClick={() => setShowFavs((p) => !p)}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-purple-200 px-4 py-2 text-xs font-semibold text-[#5b21b6] hover:bg-purple-100/60"
                    >
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Favourites ({favourites.length})</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {showFavs && (
            <div className="galaxy-glass-soft mt-5 space-y-2.5 rounded-2xl p-5">
              {favourites.length === 0 ? (
                <p className="text-center text-xs text-purple-100/75">
                  No favourite notes saved yet — tap Save on any surprise you love.
                </p>
              ) : (
                favourites.map((it) => (
                  <div
                    key={it.surpriseId}
                    className="flex items-start justify-between gap-3 border-b border-white/10 pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{it.message}</p>
                      <p className="mt-0.5 text-xs text-pink-200/85">{it.title}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void removeDailyFavourite(it.surpriseId).catch(() =>
                          setErrorMsg('Could not remove favourite right now.')
                        )
                      }
                      className="shrink-0 cursor-pointer text-xs text-purple-200 hover:text-white"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
