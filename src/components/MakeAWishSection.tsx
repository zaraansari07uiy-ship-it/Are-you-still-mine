import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { User } from 'firebase/auth';
import { LogIn, MoonStar, Send, Sparkles, Star } from 'lucide-react';
import {
  submitPublicWish,
  subscribeMyWishes,
} from '../services/universeFirestore';
import type { WishCategory, WishRecord } from '../types';
import { formatKolkataDateTime } from '../utils/istTime';

interface MakeAWishSectionProps {
  currentUser: User | null;
  onSignIn: () => void;
}

const WISH_CATEGORIES: Array<{ id: WishCategory; label: string }> = [
  { id: 'love', label: 'Us & Love' },
  { id: 'date', label: 'Cute Date' },
  { id: 'future', label: 'Our Future' },
  { id: 'dream', label: 'Big Dream' },
  { id: 'surprise', label: 'Sweet Surprise' },
  { id: 'self', label: 'Just For Me' },
];

export default function MakeAWishSection({
  currentUser,
  onSignIn,
}: MakeAWishSectionProps) {
  const [text, setText] = useState('');
  const [category, setCategory] = useState<WishCategory>('love');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentConfirmation, setSentConfirmation] = useState(false);
  const [launchKey, setLaunchKey] = useState(0);
  const [myWishes, setMyWishes] = useState<WishRecord[]>([]);
  const [sessionSubmitted, setSessionSubmitted] = useState<WishRecord[]>([]);

  useEffect(() => {
    if (!currentUser?.emailVerified) {
      setMyWishes([]);
      return;
    }
    const unsub = subscribeMyWishes(currentUser.uid, (items) => {
      setMyWishes(items);
    });
    return unsub;
  }, [currentUser]);

  const displayedWishes = currentUser?.emailVerified ? myWishes : sessionSubmitted;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setErrorMsg('Write your wish before sending it to the stars, mon étoile.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSentConfirmation(false);
    try {
      const saved = await submitPublicWish({
        text: trimmed,
        category,
        user: currentUser,
      });
      // Clear input strictly AFTER successful Firestore write
      setText('');
      if (!currentUser?.emailVerified) {
        setSessionSubmitted((prev) => [saved, ...prev]);
      }
      setLaunchKey((k) => k + 1);
      setSentConfirmation(true);
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Could not send your wish right now. Please check your internet and try again.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="make-a-wish" className="relative z-10 mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-22">
      <div className="galaxy-glass relative overflow-hidden rounded-[2rem] p-7 sm:p-11">
        {/* Shooting star confirmation burst */}
        <AnimatePresence>
          {sentConfirmation && (
            <motion.div
              key={launchKey}
              initial={{ opacity: 0, x: -40, y: 40, scale: 0.4 }}
              animate={{ opacity: [0, 1, 1, 0], x: 180, y: -120, scale: [0.6, 1.3, 1.1, 0.7] }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-14 left-1/3 z-20"
            >
              <Star className="h-9 w-9 fill-pink-200 text-white drop-shadow-[0_0_20px_rgba(249,168,212,0.9)]" />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left dreamy moon visual */}
          <div className="flex flex-col items-center text-center lg:col-span-5">
            <div className="relative flex h-48 w-48 items-center justify-center">
              <div className="animate-moon-halo absolute inset-0 rounded-full bg-purple-400/25 blur-3xl" />
              <div className="animate-float-slow relative flex h-36 w-36 items-center justify-center rounded-full border border-purple-200/35 bg-gradient-to-br from-purple-200/90 via-pink-100/85 to-violet-400/80 shadow-[0_0_60px_rgba(216,180,254,0.5)]">
                <div className="absolute -top-2 -right-3 h-28 w-28 rounded-full bg-[#1e1238]" />
                <MoonStar className="relative -bottom-2 -left-3 h-8 w-8 text-white/90" aria-hidden="true" />
              </div>
              <Sparkles
                aria-hidden="true"
                className="animate-twinkle-star absolute top-4 right-5 h-5 w-5 text-pink-200"
              />
              <Sparkles
                aria-hidden="true"
                className="animate-twinkle-star absolute bottom-6 left-4 h-4 w-4 text-purple-200"
              />
            </div>

            <p className="font-handwritten mt-4 text-2xl text-purple-100">
              Even the moon gets jealous of how much I adore you.
            </p>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-purple-200/75">
              Every wish is kept safely and sent straight to the heart waiting for you.
            </p>
          </div>

          {/* Right wish form */}
          <div className="lg:col-span-7">
            <p className="french-accent text-sm sm:text-base">
              Wish Box · Pour tes rêves
            </p>
            <h2
              className="font-display text-moon-glow mt-2 text-4xl font-semibold tracking-tight text-white sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Make A Wish, mon étoile. 🌙
            </h2>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <span className="block text-xs font-medium text-purple-100/90">
                  Choose a category
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {WISH_CATEGORIES.map((cat) => {
                    const active = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`min-h-[40px] cursor-pointer rounded-full border px-4 text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'border-pink-300/80 bg-pink-400/25 text-white'
                            : 'border-purple-200/20 bg-white/5 text-purple-100/80 hover:bg-white/10'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="cutu-wish-input" className="block text-xs font-medium text-purple-100/90">
                  Your wish
                </label>
                <textarea
                  id="cutu-wish-input"
                  rows={4}
                  maxLength={500}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                    if (sentConfirmation) setSentConfirmation(false);
                  }}
                  placeholder="Write a secret wish, a date idea, or anything your heart is hoping for..."
                  className="mt-2 w-full rounded-2xl border border-purple-200/25 bg-[#120b24]/75 px-4 py-3.5 text-sm leading-relaxed text-white placeholder:text-purple-300/45 focus:border-pink-300 focus:outline-none"
                />
                <div className="mt-1.5 flex justify-end text-[11px] text-purple-200/60">
                  <span>{text.length} / 500</span>
                </div>
              </div>

              {errorMsg && (
                <p role="alert" className="rounded-xl border border-pink-300/40 bg-pink-500/20 px-3.5 py-2 text-xs font-medium text-pink-100">
                  {errorMsg}
                </p>
              )}

              <AnimatePresence>
                {sentConfirmation && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    role="status"
                    className="rounded-2xl border border-pink-300/45 bg-gradient-to-r from-purple-500/25 via-pink-400/25 to-violet-500/25 px-5 py-3.5 text-sm font-medium text-white"
                  >
                    <span className="french-accent block text-lg text-white">
                      Ton souhait est précieux. ✨
                    </span>
                    <span className="mt-0.5 block text-xs text-purple-100/85">
                      Your wish is precious — safely saved under our sky.
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={submitting}
                className="moon-glow-btn inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60 sm:w-auto"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? 'Saving wish...' : 'Send My Wish'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Previously submitted wishes (securely scoped to authenticated user) */}
        <div className="mt-10 border-t border-white/15 pt-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl font-semibold text-white">
                Your Saved Wishes ({displayedWishes.length})
              </h3>
              <p className="mt-0.5 text-xs text-purple-200/75">
                {currentUser?.emailVerified
                  ? 'Synced securely to your Google account across every device.'
                  : 'Sign in with Google so you can always see all your past wishes across every device.'}
              </p>
            </div>
            {!currentUser?.emailVerified && (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-purple-200/30 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20"
              >
                <LogIn className="h-3.5 w-3.5 text-pink-200" aria-hidden="true" />
                <span>Sign in to see all wishes</span>
              </button>
            )}
          </div>

          {displayedWishes.length > 0 && (
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {displayedWishes.map((w) => (
                <div
                  key={w.id}
                  className="galaxy-glass-soft rounded-2xl border border-white/10 p-4"
                >
                  <p className="text-sm text-white">{w.text}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-purple-200/75">
                    <span className="capitalize">
                      {w.category} · {w.status === 'granted' ? 'Granted ✨' : 'Received 💜'}
                    </span>
                    <span>{formatKolkataDateTime(w.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
