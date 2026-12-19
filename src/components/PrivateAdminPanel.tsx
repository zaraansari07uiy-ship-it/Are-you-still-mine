import { useEffect, useState, type FormEvent } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Gift,
  Heart,
  Image as ImageIcon,
  ListChecks,
  LogOut,
  Mail,
  Plus,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Star,
  Ticket,
  Trash2,
} from 'lucide-react';
import { auth, googleProvider, OWNER_EMAIL } from '../firebase';
import {
  addBucketListItem,
  deleteBucketListItem,
  deleteCouponRedemption,
  deleteMemoryPhoto,
  deletePublicWish,
  saveCouponsList,
  saveDailySurprises,
  saveLoveLetter,
  saveTimeline,
  saveUniverseConfig,
  subscribeActivityLogs,
  subscribeBucketList,
  subscribeCouponRedemptions,
  subscribePublicWishes,
  syncUserProfile,
  toggleBucketListItem,
  updateCouponRedemptionStatus,
  updateWishStatus,
} from '../services/universeFirestore';
import type {
  ActivityLogRecord,
  BucketCategory,
  BucketListItem,
  CouponRedemptionRecord,
  DailySurpriseItem,
  GalleryConfig,
  LoveLetterContent,
  PhotoItem,
  SiteConfig,
  TimelineEntry,
  UniverseContentBundle,
  WishRecord,
} from '../types';
import { formatKolkataDateTime } from '../utils/istTime';

interface PrivateAdminPanelProps {
  bundle: UniverseContentBundle;
  gallery: GalleryConfig;
  onBundleChanged: (next: UniverseContentBundle) => void;
  onGalleryChanged: (next: GalleryConfig) => void;
  onBackHome: () => void;
}

type TabKey =
  | 'wishes'
  | 'coupons'
  | 'memories'
  | 'letter'
  | 'surprises'
  | 'timeline'
  | 'bucket'
  | 'activity'
  | 'settings';

export default function PrivateAdminPanel({
  bundle,
  gallery,
  onBundleChanged,
  onGalleryChanged,
  onBackHome,
}: PrivateAdminPanelProps) {
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<TabKey>('wishes');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<CouponRedemptionRecord | null>(null);

  // Live Firestore collections (owner-only)
  const [wishes, setWishes] = useState<WishRecord[]>([]);
  const [redemptions, setRedemptions] = useState<CouponRedemptionRecord[]>([]);
  const [bucketItems, setBucketItems] = useState<BucketListItem[]>([]);
  const [activities, setActivities] = useState<ActivityLogRecord[]>([]);

  // Editable local drafts
  const [letterDraft, setLetterDraft] = useState<LoveLetterContent>(bundle.letter);
  const [timelineDraft, setTimelineDraft] = useState<TimelineEntry[]>(bundle.timeline);
  const [surprisesDraft, setSurprisesDraft] = useState<DailySurpriseItem[]>(bundle.dailySurprises);
  const [configDraft, setConfigDraft] = useState<SiteConfig>(bundle.config);
  const [newBucketTitle, setNewBucketTitle] = useState('');
  const [newBucketCat, setNewBucketCat] = useState<BucketCategory>('romance');
  const [saving, setSaving] = useState(false);

  const isOwner = Boolean(
    fbUser?.emailVerified && fbUser.email?.trim().toLowerCase() === OWNER_EMAIL
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setFbUser(u);
      setAuthReady(true);
      if (u?.emailVerified) {
        void syncUserProfile(u);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    setLetterDraft(bundle.letter);
    setTimelineDraft(bundle.timeline);
    setSurprisesDraft(bundle.dailySurprises);
    setConfigDraft(bundle.config);
  }, [bundle]);

  useEffect(() => {
    if (!authReady || !isOwner) return;
    const u1 = subscribePublicWishes(setWishes, () =>
      setErrorMsg('Could not sync wishes right now.')
    );
    const u2 = subscribeCouponRedemptions(setRedemptions);
    const u3 = subscribeBucketList(setBucketItems);
    const u4 = subscribeActivityLogs(setActivities, () =>
      setErrorMsg('Could not sync activity logs right now.')
    );
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [authReady, isOwner]);

  const flash = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 3200);
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('Sign-in was cancelled or blocked. Please try again.');
    }
  };

  const handleSaveLetter = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveLoveLetter(letterDraft);
      onBundleChanged({ ...bundle, letter: letterDraft });
      flash('Love letter saved permanently to Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save letter.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTimeline = async () => {
    setSaving(true);
    try {
      await saveTimeline(timelineDraft);
      onBundleChanged({ ...bundle, timeline: timelineDraft });
      flash('Timeline saved permanently to Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save timeline.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSurprises = async () => {
    setSaving(true);
    try {
      const cleaned = surprisesDraft.filter((s) => s.message.trim().length > 0);
      await saveDailySurprises(cleaned);
      onBundleChanged({ ...bundle, dailySurprises: cleaned });
      flash('Daily surprises saved permanently to Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save surprises.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveConfig = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveUniverseConfig(configDraft);
      await saveCouponsList(bundle.coupons);
      onBundleChanged({ ...bundle, config: configDraft });
      flash('Universe settings saved permanently to Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMemory = async (photo: PhotoItem) => {
    try {
      if (photo.storageProvider === 'seed' || !photo.uploadedByUid) {
        const res = await fetch(`/api/memories/${encodeURIComponent(photo.id)}`, {
          method: 'DELETE',
        });
        const data = (await res.json()) as { gallery?: GalleryConfig };
        if (res.ok && data.gallery) {
          onGalleryChanged(data.gallery);
          flash('Memory deleted.');
        }
      } else {
        await deleteMemoryPhoto(photo);
        onGalleryChanged({
          ...gallery,
          photos: gallery.photos.filter((p) => p.id !== photo.id),
          updatedAt: new Date().toISOString(),
        });
        flash('Memory deleted permanently.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not delete memory.');
    }
  };

  const handleConfirmRestoreCoupon = async () => {
    if (!restoreTarget) return;
    try {
      await deleteCouponRedemption(restoreTarget.id, restoreTarget.couponTitle);
      setRestoreTarget(null);
      flash('Coupon restored and available for Zarnish again.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not restore coupon.');
    }
  };

  const handleAddBucket = async (e: FormEvent) => {
    e.preventDefault();
    if (!newBucketTitle.trim()) return;
    try {
      await addBucketListItem({
        title: newBucketTitle.trim(),
        category: newBucketCat,
        addedBy: 'owner',
      });
      setNewBucketTitle('');
      flash('Dream added permanently.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add dream.');
    }
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-white">
        <p className="text-sm text-purple-200">Checking owner authorization...</p>
      </div>
    );
  }

  if (!fbUser || !isOwner) {
    return (
      <div className="relative z-10 flex min-h-screen items-center justify-center px-5 py-16">
        <div className="galaxy-glass w-full max-w-md rounded-[2rem] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-pink-200">
            <ShieldCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-semibold text-white">
            Private Owner Dashboard
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-purple-100/80">
            This area is locked by Firebase Authentication and Firestore Security Rules. Sign in with the verified owner Google account to manage Zarnish&apos;s universe.
          </p>

          {fbUser && !isOwner && (
            <p className="mt-4 rounded-xl bg-rose-500/20 px-4 py-2.5 text-xs text-pink-100">
              Signed in as {fbUser.email}, which is not authorized as the owner.
            </p>
          )}
          {authError && <p className="mt-4 text-xs text-pink-200">{authError}</p>}

          <div className="mt-6 flex flex-col gap-3">
            {!fbUser ? (
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="moon-glow-btn min-h-[48px] w-full cursor-pointer rounded-full text-sm font-semibold text-white"
              >
                Sign In with Google
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="min-h-[48px] w-full cursor-pointer rounded-full border border-purple-200/30 text-sm font-semibold text-white"
              >
                Sign Out &amp; Switch Account
              </button>
            )}
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 text-xs font-medium text-purple-200 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Universe</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalCoupons = bundle.coupons.length;
  const redeemedCouponIds = new Set(redemptions.map((r) => r.couponId));
  const redeemedCount = bundle.coupons.filter((c) => redeemedCouponIds.has(c.id)).length;
  const remainingCoupons = Math.max(0, totalCoupons - redeemedCount);
  const completedBucketCount = bucketItems.filter((i) => i.completed).length;

  const tabs: Array<{ id: TabKey; label: string; icon: typeof Star }> = [
    { id: 'wishes', label: `Wishes (${wishes.length})`, icon: Star },
    { id: 'coupons', label: `Coupons (${redeemedCount}/${totalCoupons})`, icon: Ticket },
    { id: 'memories', label: `Memories (${gallery.photos.length})`, icon: ImageIcon },
    { id: 'letter', label: 'Love Letter', icon: Mail },
    { id: 'surprises', label: 'Daily Notes', icon: Gift },
    { id: 'timeline', label: 'Timeline', icon: BookOpen },
    { id: 'bucket', label: 'Bucket List', icon: ListChecks },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const kpis = [
    { label: 'Total Coupons', value: totalCoupons },
    { label: 'Redeemed Coupons', value: redeemedCount },
    { label: 'Remaining Coupons', value: remainingCoupons },
    { label: 'Submitted Wishes', value: wishes.length },
    { label: 'Dreams Completed', value: `${completedBucketCount}/${bucketItems.length}` },
    { label: 'Gallery Uploads', value: gallery.photos.length },
  ];

  return (
    <div className="relative z-10 mx-auto min-h-screen max-w-6xl px-5 py-10 sm:px-8">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-white/15 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs text-pink-200/90">Owner Admin · {fbUser.email}</p>
          <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            Manage A Little Universe
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-purple-200/25 px-4 text-xs font-semibold text-purple-100 hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>View Site</span>
          </button>
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-pink-300/30 px-4 text-xs font-semibold text-pink-100 hover:bg-pink-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Live KPI Summary */}
      <section aria-label="Live summary" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {kpis.map((k) => (
          <div key={k.label} className="galaxy-glass rounded-2xl p-4">
            <p className="text-[11px] font-medium text-purple-200/75">{k.label}</p>
            <p className="font-display mt-1 text-2xl font-semibold text-white">{k.value}</p>
          </div>
        ))}
      </section>

      {/* Tabs */}
      <nav className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'border-pink-300 bg-pink-400/25 text-white'
                  : 'border-white/15 bg-white/5 text-purple-100/80 hover:bg-white/10'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {statusMsg && (
        <div role="status" className="mt-5 flex items-center gap-2 rounded-2xl border border-emerald-300/40 bg-emerald-500/20 px-4 py-2.5 text-xs text-emerald-50">
          <Check className="h-4 w-4" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="mt-5 rounded-2xl border border-pink-300/40 bg-pink-500/20 px-4 py-2.5 text-xs text-pink-100">
          {errorMsg}
        </div>
      )}

      {/* Content */}
      <div className="galaxy-glass mt-6 rounded-3xl p-6 sm:p-8">
        {tab === 'wishes' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-white">Submitted Wishes</h2>
            {wishes.length === 0 ? (
              <p className="text-sm text-purple-200/75">No wishes received yet.</p>
            ) : (
              wishes.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm text-white">{w.text}</p>
                    <p className="mt-1 text-xs text-purple-200/70">
                      {w.authorName} · {w.category} · {w.status} · {formatKolkataDateTime(w.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void updateWishStatus(w.id, w.status === 'granted' ? 'received' : 'granted')
                      }
                      className="min-h-[36px] cursor-pointer rounded-full border border-purple-200/30 px-3.5 text-xs text-white hover:bg-white/10"
                    >
                      {w.status === 'granted' ? 'Mark Pending' : 'Mark Granted'}
                    </button>
                    <button
                      type="button"
                      aria-label="Delete wish"
                      onClick={() => void deletePublicWish(w.id)}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-pink-200 hover:bg-pink-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'coupons' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold text-white">Redeemed Coupons</h2>
              <span className="text-xs text-purple-200/80">
                {redeemedCount} redeemed · {remainingCoupons} remaining of {totalCoupons}
              </span>
            </div>
            {redemptions.length === 0 ? (
              <p className="text-sm text-purple-200/75">No coupons redeemed yet.</p>
            ) : (
              redemptions.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{r.couponTitle}</p>
                    {r.note && (
                      <p className="font-handwritten mt-1 text-lg text-pink-200">“{r.note}”</p>
                    )}
                    <p className="mt-1 text-xs text-purple-200/70">
                      {r.redeemedByName} · {r.status} · Redeemed on: {formatKolkataDateTime(r.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void updateCouponRedemptionStatus(
                          r.id,
                          r.status === 'fulfilled' ? 'redeemed' : 'fulfilled'
                        )
                      }
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full border border-purple-200/30 px-3.5 text-xs text-white hover:bg-white/10"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{r.status === 'fulfilled' ? 'Reopen' : 'Mark Fulfilled'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRestoreTarget(r)}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full border border-pink-300/35 px-3.5 text-xs text-pink-100 hover:bg-pink-500/20"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Restore</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'memories' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-white">Uploaded Memories</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.photos.map((p) => (
                <div key={p.id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                  <img
                    src={p.url}
                    alt={p.title}
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="flex items-start justify-between gap-2 p-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{p.title}</p>
                      <p className="truncate text-xs text-purple-200/75">{p.caption}</p>
                      <p className="mt-0.5 text-[10px] text-purple-200/55">
                        {p.storageProvider === 'firebase'
                          ? 'Firebase Storage'
                          : p.storageProvider === 'server'
                            ? 'Server + Firestore'
                            : 'Starter Frame'}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${p.title}`}
                      onClick={() => void handleDeleteMemory(p)}
                      className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-pink-200 hover:bg-pink-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'letter' && (
          <form onSubmit={handleSaveLetter} className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-white">Edit Love Letter</h2>
            <div>
              <label className="block text-xs text-purple-100">Heading</label>
              <input
                type="text"
                value={letterDraft.heading}
                onChange={(e) => setLetterDraft({ ...letterDraft, heading: e.target.value })}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-white/20 bg-[#120b24]/75 px-3.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-purple-100">Salutation</label>
              <input
                type="text"
                value={letterDraft.salutation}
                onChange={(e) => setLetterDraft({ ...letterDraft, salutation: e.target.value })}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-white/20 bg-[#120b24]/75 px-3.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-purple-100">Letter Body</label>
              <textarea
                rows={9}
                value={letterDraft.body}
                onChange={(e) => setLetterDraft({ ...letterDraft, body: e.target.value })}
                className="mt-1 w-full rounded-xl border border-white/20 bg-[#120b24]/75 p-3.5 text-sm leading-relaxed text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-purple-100">Signature</label>
              <input
                type="text"
                value={letterDraft.signature}
                onChange={(e) => setLetterDraft({ ...letterDraft, signature: e.target.value })}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-white/20 bg-[#120b24]/75 px-3.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="moon-glow-btn inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-6 text-xs font-semibold text-white"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Love Letter'}</span>
            </button>
          </form>
        )}

        {tab === 'surprises' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-white">
                Daily Surprise Messages
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSurprisesDraft([
                      {
                        id: `ds-${Date.now()}`,
                        title: 'New Sweet Note',
                        message: '',
                        compliment: 'You are so loved, My CUTU.',
                        category: 'Daily Note',
                      },
                      ...surprisesDraft,
                    ])
                  }
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-full border border-purple-200/30 px-4 text-xs text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Note</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveSurprises()}
                  className="moon-glow-btn inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full px-5 text-xs font-semibold text-white"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save All</span>
                </button>
              </div>
            </div>

            {surprisesDraft.map((item, idx) => (
              <div key={item.id} className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...surprisesDraft];
                      next[idx] = { ...item, title: e.target.value };
                      setSurprisesDraft(next);
                    }}
                    placeholder="Title"
                    className="min-h-[38px] flex-1 rounded-lg border border-white/15 bg-[#120b24]/70 px-3 text-xs text-white"
                  />
                  <button
                    type="button"
                    aria-label="Remove surprise"
                    onClick={() => setSurprisesDraft(surprisesDraft.filter((s) => s.id !== item.id))}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-pink-200 hover:bg-pink-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={item.message}
                  onChange={(e) => {
                    const next = [...surprisesDraft];
                    next[idx] = { ...item, message: e.target.value };
                    setSurprisesDraft(next);
                  }}
                  placeholder="Romantic message..."
                  className="w-full rounded-lg border border-white/15 bg-[#120b24]/70 p-2.5 text-xs text-white"
                />
              </div>
            ))}
          </div>
        )}

        {tab === 'timeline' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-white">
                Manage Love Story Timeline
              </h2>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveTimeline()}
                className="moon-glow-btn inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full px-5 text-xs font-semibold text-white"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Timeline</span>
              </button>
            </div>
            {timelineDraft.map((entry, idx) => (
              <div key={entry.id} className="space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={entry.title}
                    onChange={(e) => {
                      const next = [...timelineDraft];
                      next[idx] = { ...entry, title: e.target.value };
                      setTimelineDraft(next);
                    }}
                    className="min-h-[38px] rounded-lg border border-white/15 bg-[#120b24]/70 px-3 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={entry.dateLabel}
                    onChange={(e) => {
                      const next = [...timelineDraft];
                      next[idx] = { ...entry, dateLabel: e.target.value };
                      setTimelineDraft(next);
                    }}
                    className="min-h-[38px] rounded-lg border border-white/15 bg-[#120b24]/70 px-3 text-xs text-white"
                  />
                </div>
                <textarea
                  rows={2}
                  value={entry.description}
                  onChange={(e) => {
                    const next = [...timelineDraft];
                    next[idx] = { ...entry, description: e.target.value };
                    setTimelineDraft(next);
                  }}
                  className="w-full rounded-lg border border-white/15 bg-[#120b24]/70 p-2.5 text-xs text-white"
                />
              </div>
            ))}
          </div>
        )}

        {tab === 'bucket' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-white">Manage Bucket List</h2>
            <form onSubmit={handleAddBucket} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newBucketTitle}
                onChange={(e) => setNewBucketTitle(e.target.value)}
                placeholder="New dream..."
                className="min-h-[42px] flex-1 rounded-full border border-white/20 bg-[#120b24]/75 px-4 text-xs text-white"
              />
              <select
                value={newBucketCat}
                onChange={(e) => setNewBucketCat(e.target.value as BucketCategory)}
                className="min-h-[42px] rounded-full border border-white/20 bg-[#1b1036] px-3 text-xs text-white"
              >
                <option value="romance">Romance</option>
                <option value="travel">Travel</option>
                <option value="memories">Memories</option>
                <option value="milestone">Milestone</option>
                <option value="everyday">Everyday</option>
              </select>
              <button
                type="submit"
                className="moon-glow-btn min-h-[42px] cursor-pointer rounded-full px-5 text-xs font-semibold text-white"
              >
                Add
              </button>
            </form>
            {bucketItems.map((it) => (
              <div
                key={it.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <button
                  type="button"
                  onClick={() => void toggleBucketListItem(it.id, !it.completed, it.title, 'Owner')}
                  className="flex cursor-pointer items-center gap-3 text-left text-sm text-white"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      it.completed ? 'fill-pink-300 text-pink-200' : 'text-purple-300/60'
                    }`}
                  />
                  <div>
                    <span className={it.completed ? 'line-through opacity-60' : ''}>{it.title}</span>
                    {it.completed && it.completedAt && (
                      <p className="text-[10px] text-purple-200/70">
                        Completed {formatKolkataDateTime(it.completedAt)}
                      </p>
                    )}
                  </div>
                </button>
                <button
                  type="button"
                  aria-label="Delete dream"
                  onClick={() => void deleteBucketListItem(it.id)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-pink-200 hover:bg-pink-500/20"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'activity' && (
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-white">Activity History</h2>
            {activities.length === 0 ? (
              <p className="text-sm text-purple-200/75">No activity recorded yet.</p>
            ) : (
              activities.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 text-xs"
                >
                  <span className="text-white">{log.summary}</span>
                  <span className="text-purple-200/65">
                    {log.type} · {formatKolkataDateTime(log.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'settings' && (
          <form onSubmit={handleSaveConfig} className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-white">Site &amp; Music Settings</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-purple-100">Hero Heading</label>
                <input
                  type="text"
                  value={configDraft.heroHeading}
                  onChange={(e) => setConfigDraft({ ...configDraft, heroHeading: e.target.value })}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-white/20 bg-[#120b24]/75 px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-purple-100">Anniversary Date (ISO)</label>
                <input
                  type="text"
                  value={configDraft.anniversaryIso}
                  onChange={(e) => setConfigDraft({ ...configDraft, anniversaryIso: e.target.value })}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-white/20 bg-[#120b24]/75 px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-purple-100">Music Audio URL (optional HTTPS MP3)</label>
                <input
                  type="url"
                  value={configDraft.musicUrl}
                  onChange={(e) => setConfigDraft({ ...configDraft, musicUrl: e.target.value })}
                  placeholder="https://example.com/song.mp3"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-white/20 bg-[#120b24]/75 px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-purple-100">Song Title</label>
                <input
                  type="text"
                  value={configDraft.musicTitle}
                  onChange={(e) => setConfigDraft({ ...configDraft, musicTitle: e.target.value })}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-white/20 bg-[#120b24]/75 px-3 text-sm text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="moon-glow-btn inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-6 text-xs font-semibold text-white"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </form>
        )}
      </div>

      {/* Confirm Coupon Restore Modal */}
      {restoreTarget && (
        <div
          onClick={() => setRestoreTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c061b]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="galaxy-glass w-full max-w-sm rounded-3xl p-6 text-center"
          >
            <h3 className="font-display text-2xl font-semibold text-white">
              Restore this coupon?
            </h3>
            <p className="mt-2 text-sm text-purple-100/80">
              “{restoreTarget.couponTitle}” will become available again for Zarnish to redeem.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setRestoreTarget(null)}
                className="min-h-[44px] flex-1 cursor-pointer rounded-full border border-purple-200/25 text-xs font-semibold text-purple-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmRestoreCoupon()}
                className="min-h-[44px] flex-1 cursor-pointer rounded-full bg-purple-500 text-xs font-semibold text-white hover:bg-purple-400"
              >
                Restore Coupon
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
