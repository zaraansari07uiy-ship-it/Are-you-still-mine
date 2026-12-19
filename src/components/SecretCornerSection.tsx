import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Heart, Lock, Sparkles, Unlock } from 'lucide-react';
import type { SecretCornerUnlockPayload } from '../types';

export default function SecretCornerSection() {
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [unlocked, setUnlocked] = useState<SecretCornerUnlockPayload | null>(null);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setErrorMsg('Enter our secret passcode first, ma chérie.');
      setShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/secret/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: password.trim() }),
      });
      const data = (await res.json()) as Partial<SecretCornerUnlockPayload> & {
        error?: string;
      };
      if (!res.ok || !data.unlocked) {
        setErrorMsg(data.error || 'That passcode did not match — try again, mon amour.');
        setShakeKey((k) => k + 1);
        return;
      }
      setUnlocked(data as SecretCornerUnlockPayload);
      setPassword('');
    } catch {
      setErrorMsg('Could not reach the vault right now. Please try again.');
      setShakeKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="secret-corner" className="relative z-10 mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
      <div className="galaxy-glass rounded-[2rem] p-7 sm:p-11">
        <AnimatePresence mode="wait">
          {!unlocked ? (
            <motion.div
              key="locked-corner"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="mx-auto max-w-md text-center"
            >
              <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
                <span
                  aria-hidden="true"
                  className="animate-moon-halo absolute inset-0 rounded-full bg-pink-400/30 blur-xl"
                />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-200/35 bg-white/10 text-pink-100 backdrop-blur-md">
                  <Lock className="h-6 w-6" aria-hidden="true" />
                </div>
              </div>

              <p className="french-accent mt-5 text-sm sm:text-base">
                Between you &amp; me · En secret
              </p>
              <h2
                className="font-display text-moon-glow mt-2 text-4xl font-semibold tracking-tight text-white sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                Entre toi et moi.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-purple-100/80">
                You&apos;re my calm in a noisy universe. Enter our special date (DDMMYY) to open private notes, hidden surprises, and keepsakes.
              </p>

              <form
                key={shakeKey}
                onSubmit={handleUnlock}
                className={`mt-7 space-y-4 ${errorMsg ? 'animate-cute-shake' : ''}`}
              >
                <div className="relative">
                  <label htmlFor="secret-corner-input" className="sr-only">
                    Secret corner passcode
                  </label>
                  <input
                    id="secret-corner-input"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="off"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="Enter secret passcode..."
                    className="font-mono-tabular min-h-[50px] w-full rounded-full border border-purple-200/30 bg-[#120b24]/80 px-5 pr-12 text-center text-base tracking-[0.2em] text-white placeholder:font-sans placeholder:tracking-normal placeholder:text-purple-300/45 focus:border-pink-300 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showPass ? 'Hide passcode' : 'Show passcode'}
                    onClick={() => setShowPass((p) => !p)}
                    className="absolute top-1/2 right-2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-purple-200 hover:bg-white/10"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-pink-200">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="moon-glow-btn inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white disabled:opacity-60"
                >
                  <Unlock className="h-4 w-4" aria-hidden="true" />
                  <span>{submitting ? 'Unlocking...' : 'Unlock Secret Corner'}</span>
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="unlocked-corner"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs text-pink-200">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Unlocked · {unlocked.promiseDate}</span>
                  </p>
                  <h2 className="font-display mt-1 text-3xl font-semibold text-white sm:text-4xl">
                    {unlocked.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setUnlocked(null)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-purple-200/30 px-4 text-xs font-semibold text-purple-100 hover:bg-white/10"
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lock Again</span>
                </button>
              </div>

              {/* Secret letter */}
              <div className="parchment-letter rounded-3xl p-6 sm:p-8">
                <p className="font-handwritten text-2xl text-[#6b21a8]">
                  {unlocked.salutation}
                </p>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#351f4a] sm:text-base">
                  {unlocked.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                <p className="font-handwritten mt-5 text-2xl text-[#7e22ce]">
                  {unlocked.signature}
                </p>
              </div>

              {/* Private Love Notes */}
              <div>
                <h3 className="font-display text-2xl font-semibold text-white">
                  Private Love Notes
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {unlocked.privateNotes.map((n) => (
                    <div key={n.id} className="galaxy-glass-soft rounded-2xl p-5">
                      <p className="text-xs text-pink-200/85">{n.tag}</p>
                      <h4 className="font-display mt-1 text-xl font-semibold text-white">
                        {n.title}
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-purple-100/85">
                        {n.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Secret Surprises */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {unlocked.secretSurprises.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-2xl border border-pink-200/25 bg-gradient-to-br from-pink-400/15 to-purple-500/15 p-5"
                  >
                    <p className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Heart className="h-4 w-4 fill-pink-300 text-pink-200" aria-hidden="true" />
                      <span>{s.title}</span>
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-purple-100/85">
                      {s.message}
                    </p>
                  </div>
                ))}
              </div>

              {/* Special Photographs */}
              <div>
                <h3 className="font-display text-2xl font-semibold text-white">
                  Special Photographs
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {unlocked.specialPhotos.map((ph) => (
                    <div
                      key={ph.id}
                      className="rounded-2xl bg-[#fffaf7] p-3 pb-4 text-[#2b193d]"
                    >
                      <div className="aspect-[16/10] overflow-hidden rounded-xl bg-purple-100">
                        <img
                          src={ph.url}
                          alt={ph.caption}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p className="font-handwritten mt-2.5 px-1 text-xl text-[#4a266a]">
                        {ph.caption}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
