import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Gift,
  Heart,
  MessageCircleHeart,
  Sparkles,
  Star,
  Ticket,
} from 'lucide-react';
import { redeemLoveCoupon } from '../services/universeFirestore';
import type { CouponRedemptionRecord, LoveCouponDef } from '../types';
import { formatKolkataDateTime } from '../utils/istTime';

interface CouponsSectionProps {
  coupons: LoveCouponDef[];
  redemptions: CouponRedemptionRecord[];
  currentUser: User | null;
}

function getCouponIcon(icon: LoveCouponDef['icon']) {
  switch (icon) {
    case 'hug':
      return Heart;
    case 'date':
      return Sparkles;
    case 'chat':
      return MessageCircleHeart;
    case 'gift':
      return Gift;
    case 'star':
      return Star;
    default:
      return Ticket;
  }
}

export default function CouponsSection({
  coupons,
  redemptions,
  currentUser,
}: CouponsSectionProps) {
  const [promptId, setPromptId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [celebrateCouponId, setCelebrateCouponId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const latestByCouponId = useMemo(() => {
    const map = new Map<string, CouponRedemptionRecord>();
    for (const rec of redemptions) {
      if (!map.has(rec.couponId)) {
        map.set(rec.couponId, rec);
      }
    }
    return map;
  }, [redemptions]);

  const redeemedCount = coupons.filter((c) => latestByCouponId.has(c.id)).length;
  const remainingCount = Math.max(0, coupons.length - redeemedCount);

  const handleConfirm = async (coupon: LoveCouponDef) => {
    if (latestByCouponId.has(coupon.id)) {
      setErrorMsg('Already Redeemed 💜 This coupon has already been claimed.');
      return;
    }

    setRedeemingId(coupon.id);
    setErrorMsg(null);
    try {
      await redeemLoveCoupon({
        couponId: coupon.id,
        couponTitle: coupon.title,
        note: note.trim(),
        user: currentUser,
      });
      setPromptId(null);
      setNote('');
      setCelebrateCouponId(coupon.id);
      window.setTimeout(() => setCelebrateCouponId(null), 2600);
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Could not redeem this coupon right now. Please check your internet and try again.';
      setErrorMsg(msg);
    } finally {
      setRedeemingId(null);
    }
  };

  return (
    <section id="coupons" className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-22">
      <div className="mx-auto max-w-2xl text-center">
        <p className="french-accent text-sm sm:text-base">
          Little gifts of love · {redeemedCount} redeemed · {remainingCount} remaining
        </p>
        <h2
          className="font-display text-moon-glow mt-2 text-4xl font-semibold tracking-tight text-white sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          Petits cadeaux d&apos;amour.
        </h2>
        <p className="mt-3 text-sm text-purple-100/80 sm:text-base">
          Claim any little promise whenever your heart wants one — saved permanently with the exact date and time.
        </p>
      </div>

      <AnimatePresence>
        {celebrateCouponId && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            role="status"
            className="mx-auto mt-6 max-w-md rounded-2xl border border-pink-300/45 bg-gradient-to-r from-purple-500/30 via-pink-400/25 to-violet-500/30 px-5 py-3.5 text-center shadow-[0_0_28px_rgba(244,114,182,0.3)]"
          >
            <p className="french-accent text-xl text-white">Un câlin pour toi! 🫂</p>
            <p className="mt-0.5 text-xs text-purple-100/85">
              A warm hug for you — saved permanently in our universe.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {errorMsg && (
        <p
          role="alert"
          className="mx-auto mt-6 max-w-lg rounded-2xl border border-pink-300/40 bg-pink-500/20 px-4 py-2.5 text-center text-xs text-pink-100"
        >
          {errorMsg}
        </p>
      )}

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {coupons.map((coupon, idx) => {
          const Icon = getCouponIcon(coupon.icon);
          const redeemed = latestByCouponId.get(coupon.id);
          const isPrompting = promptId === coupon.id;
          const isCelebrating = celebrateCouponId === coupon.id;

          const gradientAccent =
            coupon.tone === 'rose'
              ? 'from-pink-400/20 via-transparent to-purple-500/15'
              : coupon.tone === 'lavender'
                ? 'from-purple-300/20 via-transparent to-pink-400/15'
                : 'from-violet-400/22 via-transparent to-fuchsia-400/12';

          return (
            <motion.article
              key={coupon.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.2) }}
              className={`galaxy-glass relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br p-6 ${gradientAccent}`}
            >
              {/* Celebratory floating hearts on redemption */}
              <AnimatePresence>
                {isCelebrating && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: [0, 1, 1, 0], y: -70, scale: [0.8, 1.25, 1] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.8, ease: 'easeOut' }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-16 z-20 flex justify-center gap-3"
                  >
                    <Heart className="h-6 w-6 fill-pink-300 text-pink-100 drop-shadow-[0_0_12px_rgba(249,168,212,0.9)]" />
                    <Sparkles className="h-6 w-6 text-purple-200 drop-shadow-[0_0_12px_rgba(216,180,254,0.9)]" />
                    <Heart className="h-5 w-5 fill-purple-300 text-white" />
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <div className="flex items-center justify-between border-b border-dashed border-purple-200/25 pb-3.5 text-xs">
                  <span className="text-purple-200/85">{coupon.subtitle}</span>
                  {redeemed ? (
                    <span className="inline-flex items-center gap-1 font-medium text-pink-200">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{redeemed.status === 'fulfilled' ? 'Fulfilled' : 'Redeemed'}</span>
                    </span>
                  ) : (
                    <span className="text-purple-200/60">Available</span>
                  )}
                </div>

                <div className="mt-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-pink-200">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>

                <h3 className="font-display mt-4 text-2xl font-semibold text-white">
                  {coupon.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-purple-100/80">
                  {coupon.description}
                </p>

                <p className="mt-3 text-xs text-pink-200/80">{coupon.validity}</p>
              </div>

              <div className="mt-6 border-t border-dashed border-purple-200/25 pt-4">
                {redeemed ? (
                  <div className="rounded-2xl border border-pink-300/25 bg-white/10 px-4 py-3 text-xs text-purple-100/90">
                    <p className="font-semibold text-pink-200">
                      Already Redeemed 💜
                    </p>
                    <p className="mt-0.5 text-[11px] text-purple-100/80">
                      Redeemed on: {formatKolkataDateTime(redeemed.createdAt)}
                    </p>
                    {redeemed.status === 'fulfilled' && (
                      <p className="mt-1 text-[11px] font-medium text-emerald-200">
                        Marked fulfilled with love ✨
                      </p>
                    )}
                    {redeemed.note && (
                      <p className="font-handwritten mt-1 text-lg text-white">
                        “{redeemed.note}”
                      </p>
                    )}
                  </div>
                ) : isPrompting ? (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      maxLength={300}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Optional cute note (when & how)..."
                      className="min-h-[42px] w-full rounded-xl border border-purple-200/25 bg-[#120b24]/75 px-3 py-2 text-xs text-white placeholder:text-purple-300/45 focus:border-pink-300 focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={redeemingId === coupon.id}
                        onClick={() => handleConfirm(coupon)}
                        className="moon-glow-btn min-h-[40px] flex-1 cursor-pointer rounded-full px-4 text-xs font-semibold text-white disabled:opacity-60"
                      >
                        {redeemingId === coupon.id ? 'Saving...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPromptId(null);
                          setNote('');
                        }}
                        className="min-h-[40px] cursor-pointer rounded-full border border-purple-200/25 px-4 text-xs font-medium text-purple-100"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setPromptId(coupon.id);
                      setNote('');
                    }}
                    className="moon-glow-btn inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5"
                  >
                    <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Redeem Coupon</span>
                  </button>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
