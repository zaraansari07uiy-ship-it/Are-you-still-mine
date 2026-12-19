import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref as storageRef,
  uploadBytes,
} from 'firebase/storage';
import type { User } from 'firebase/auth';
import { DEFAULT_UNIVERSE_BUNDLE } from '../config/universeDefaults';
import {
  db,
  handleFirestoreError,
  OperationType,
  OWNER_EMAIL,
  storage,
} from '../firebase';
import type {
  ActivityLogRecord,
  BucketCategory,
  BucketListItem,
  CouponRedemptionRecord,
  DailyPickRecord,
  DailySurpriseItem,
  LoveCouponDef,
  LoveLetterContent,
  PhotoItem,
  SiteConfig,
  SurpriseFavouriteRecord,
  TimelineEntry,
  UniverseContentBundle,
  WishCategory,
  WishRecord,
} from '../types';
import { getKolkataDateKey } from '../utils/istTime';

function toIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function toNullableIso(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  return toIso(value);
}

function sortDesc<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

function sanitizeId(raw: string, maxLen = 64): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen) || `item-${Date.now()}`;
}

export class OfflineError extends Error {
  constructor(message = 'You are offline right now. Please reconnect so your change is saved safely to our database.') {
    super(message);
    this.name = 'OfflineError';
  }
}

function assertOnline(): void {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new OfflineError();
  }
}

async function withOnlineTimeout<T>(promise: Promise<T>, ms = 12000): Promise<T> {
  assertOnline();
  let timer: number | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => {
          reject(
            new OfflineError(
              'Connection timed out before saving. Please check your internet and try again.'
            )
          );
        }, ms);
      }),
    ]);
  } finally {
    if (timer !== undefined) window.clearTimeout(timer);
  }
}

function getActorInfo(user: User | null | undefined, fallbackName = 'Zarnish'): {
  uid: string;
  name: string;
} {
  if (user && user.emailVerified) {
    const cleanName = (user.displayName || user.email?.split('@')[0] || fallbackName)
      .trim()
      .slice(0, 80);
    return {
      uid: user.uid,
      name: cleanName || fallbackName,
    };
  }
  return {
    uid: 'guest',
    name: fallbackName,
  };
}

// ---------------------------------------------------------------------------
// Authenticated User Profile Synchronization (users/{uid})
// ---------------------------------------------------------------------------
export async function syncUserProfile(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const path = `users/${user.uid}`;
  const isOwner = user.email?.trim().toLowerCase() === OWNER_EMAIL;
  const role: 'owner' | 'zarnish' = isOwner ? 'owner' : 'zarnish';
  const displayName = (user.displayName || (isOwner ? 'Owner' : 'Zarnish'))
    .trim()
    .slice(0, 80);

  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        role,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName,
        lastLoginAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.warn(`Could not sync profile at ${path}:`, error);
  }
}

// ---------------------------------------------------------------------------
// Activity Logging (append-only, readable only by verified owner)
// ---------------------------------------------------------------------------
export async function logUniverseActivity(
  type: ActivityLogRecord['type'],
  summary: string,
  actorName = 'Zarnish'
): Promise<void> {
  const path = 'activity_logs';
  try {
    await addDoc(collection(db, path), {
      type,
      summary: summary.trim().slice(0, 200) || 'Universe updated',
      actorName: actorName.trim().slice(0, 80) || 'Zarnish',
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal so primary save never fails if activity log is blocked offline
  }
}

export function subscribeActivityLogs(
  onData: (logs: ActivityLogRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'activity_logs';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ActivityLogRecord[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const t = data.type;
        const validType: ActivityLogRecord['type'] =
          t === 'wish' ||
          t === 'coupon' ||
          t === 'bucket' ||
          t === 'memory' ||
          t === 'surprise' ||
          t === 'content'
            ? t
            : 'content';
        return {
          id: d.id,
          type: validType,
          summary: String(data.summary ?? ''),
          actorName: String(data.actorName ?? 'Zarnish'),
          createdAt: toIso(data.createdAt),
        };
      });
      onData(sortDesc(items));
    },
    (error) => {
      onError?.(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

// ---------------------------------------------------------------------------
// Universe Public Editable Content — Real-time sync, NEVER overwrites DB on load
// ---------------------------------------------------------------------------
function mergeUniverseDocs(
  docs: Array<{ id: string; data: Record<string, unknown> }>
): UniverseContentBundle {
  const bundle: UniverseContentBundle = {
    config: { ...DEFAULT_UNIVERSE_BUNDLE.config },
    letter: { ...DEFAULT_UNIVERSE_BUNDLE.letter },
    timeline: [...DEFAULT_UNIVERSE_BUNDLE.timeline],
    dailySurprises: [...DEFAULT_UNIVERSE_BUNDLE.dailySurprises],
    coupons: [...DEFAULT_UNIVERSE_BUNDLE.coupons],
  };

  for (const d of docs) {
    if (d.id === 'config' && d.data.payload && typeof d.data.payload === 'object') {
      bundle.config = {
        ...bundle.config,
        ...(d.data.payload as Partial<SiteConfig>),
      };
    } else if (d.id === 'letter' && d.data.payload && typeof d.data.payload === 'object') {
      bundle.letter = {
        ...bundle.letter,
        ...(d.data.payload as Partial<LoveLetterContent>),
      };
    } else if (
      d.id === 'timeline' &&
      Array.isArray(d.data.items) &&
      d.data.items.length > 0
    ) {
      bundle.timeline = d.data.items as TimelineEntry[];
    } else if (
      d.id === 'dailySurprises' &&
      Array.isArray(d.data.items) &&
      d.data.items.length > 0
    ) {
      bundle.dailySurprises = d.data.items as DailySurpriseItem[];
    } else if (
      d.id === 'coupons' &&
      Array.isArray(d.data.items) &&
      d.data.items.length > 0
    ) {
      bundle.coupons = d.data.items as LoveCouponDef[];
    }
  }

  return bundle;
}

export function subscribeUniverseContent(
  onData: (bundle: UniverseContentBundle) => void,
  onReady?: () => void
): Unsubscribe {
  const q = query(collection(db, 'universe_content'), limit(10));
  let firstDone = false;
  return onSnapshot(
    q,
    (snapshot) => {
      const docs = snapshot.docs.map((d) => ({
        id: d.id,
        data: d.data() as Record<string, unknown>,
      }));
      onData(mergeUniverseDocs(docs));
      if (!firstDone) {
        firstDone = true;
        onReady?.();
      }
    },
    (error) => {
      console.warn('Universe content sync fallback to defaults:', error);
      if (!firstDone) {
        firstDone = true;
        onReady?.();
      }
    }
  );
}

export async function loadUniverseContentFromFirestore(): Promise<UniverseContentBundle> {
  try {
    const snap = await getDocs(query(collection(db, 'universe_content'), limit(10)));
    return mergeUniverseDocs(
      snap.docs.map((d) => ({ id: d.id, data: d.data() as Record<string, unknown> }))
    );
  } catch (error) {
    console.warn('Using default universe content:', error);
    return DEFAULT_UNIVERSE_BUNDLE;
  }
}

export async function saveUniverseConfig(config: SiteConfig): Promise<void> {
  const path = 'universe_content/config';
  try {
    await withOnlineTimeout(
      setDoc(doc(db, 'universe_content', 'config'), {
        kind: 'config',
        payload: config,
        updatedAt: serverTimestamp(),
      })
    );
    void logUniverseActivity('content', 'Owner updated universe settings ✨', 'Owner');
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveLoveLetter(letter: LoveLetterContent): Promise<void> {
  const path = 'universe_content/letter';
  try {
    await withOnlineTimeout(
      setDoc(doc(db, 'universe_content', 'letter'), {
        kind: 'letter',
        payload: letter,
        updatedAt: serverTimestamp(),
      })
    );
    void logUniverseActivity('content', 'Owner updated the love letter 💌', 'Owner');
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveTimeline(items: TimelineEntry[]): Promise<void> {
  const path = 'universe_content/timeline';
  try {
    await withOnlineTimeout(
      setDoc(doc(db, 'universe_content', 'timeline'), {
        kind: 'timeline',
        items: items.slice(0, 25),
        updatedAt: serverTimestamp(),
      })
    );
    void logUniverseActivity('content', 'Owner updated our love story timeline ✨', 'Owner');
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveDailySurprises(items: DailySurpriseItem[]): Promise<void> {
  const path = 'universe_content/dailySurprises';
  try {
    await withOnlineTimeout(
      setDoc(doc(db, 'universe_content', 'dailySurprises'), {
        kind: 'dailySurprises',
        items: items.slice(0, 60),
        updatedAt: serverTimestamp(),
      })
    );
    void logUniverseActivity('content', 'Owner updated daily surprise messages 🎁', 'Owner');
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCouponsList(items: LoveCouponDef[]): Promise<void> {
  const path = 'universe_content/coupons';
  try {
    await withOnlineTimeout(
      setDoc(doc(db, 'universe_content', 'coupons'), {
        kind: 'coupons',
        items: items.slice(0, 30),
        updatedAt: serverTimestamp(),
      })
    );
    void logUniverseActivity('content', 'Owner updated digital love coupons 🎟️', 'Owner');
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------------------------------------------------------------------------
// Make A Wish, CUTU! (permanent Firestore save + author/admin scoped reads)
// ---------------------------------------------------------------------------
const STAR_TONES: Array<'lavender' | 'blush' | 'ivory'> = [
  'lavender',
  'blush',
  'ivory',
];

function mapWishDoc(id: string, data: Record<string, unknown>): WishRecord {
  const cat = String(data.category ?? 'dream') as WishCategory;
  const tone = data.starTone;
  return {
    id,
    text: String(data.text ?? ''),
    category: ['love', 'future', 'date', 'dream', 'self', 'surprise'].includes(cat)
      ? cat
      : 'dream',
    starTone:
      tone === 'lavender' || tone === 'blush' || tone === 'ivory'
        ? tone
        : 'lavender',
    status: data.status === 'granted' ? 'granted' : 'received',
    authorUid: String(data.authorUid ?? 'guest'),
    authorName: String(data.authorName ?? 'Zarnish'),
    createdAt: toIso(data.createdAt),
  };
}

export async function submitPublicWish(params: {
  text: string;
  category: WishCategory;
  user?: User | null;
}): Promise<WishRecord> {
  const path = 'public_wishes';
  const cleanText = params.text.trim().slice(0, 500);
  if (!cleanText) {
    throw new Error('Please write a wish first.');
  }
  const starTone =
    STAR_TONES[Math.floor(Math.random() * STAR_TONES.length)] ?? 'lavender';
  const actor = getActorInfo(params.user, 'Zarnish');

  try {
    const ref = await withOnlineTimeout(
      addDoc(collection(db, path), {
        text: cleanText,
        category: params.category,
        starTone,
        status: 'received',
        authorUid: actor.uid,
        authorName: actor.name,
        createdAt: serverTimestamp(),
      })
    );
    void logUniverseActivity(
      'wish',
      `${actor.name} submitted a new wish 🌙`,
      actor.name
    );
    return {
      id: ref.id,
      text: cleanText,
      category: params.category,
      starTone,
      status: 'received',
      authorUid: actor.uid,
      authorName: actor.name,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribePublicWishes(
  onData: (wishes: WishRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'public_wishes';
  const q = query(collection(db, path), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) =>
        mapWishDoc(d.id, d.data() as Record<string, unknown>)
      );
      onData(sortDesc(items));
    },
    (error) => {
      onError?.(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeMyWishes(
  uid: string,
  onData: (wishes: WishRecord[]) => void
): Unsubscribe {
  const path = 'public_wishes';
  const q = query(
    collection(db, path),
    where('authorUid', '==', uid),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) =>
        mapWishDoc(d.id, d.data() as Record<string, unknown>)
      );
      onData(sortDesc(items));
    },
    (error) => {
      console.warn('Could not load user wishes:', error);
    }
  );
}

export async function updateWishStatus(
  wishId: string,
  status: 'received' | 'granted'
): Promise<void> {
  const path = `public_wishes/${wishId}`;
  try {
    await withOnlineTimeout(updateDoc(doc(db, 'public_wishes', wishId), { status }));
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePublicWish(wishId: string): Promise<void> {
  const path = `public_wishes/${wishId}`;
  try {
    await withOnlineTimeout(deleteDoc(doc(db, 'public_wishes', wishId)));
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// Love Coupons Redemption — Atomic Transaction (NO duplicate redemption!)
// Document ID === couponId guarantees Firestore enforces single-use forever.
// ---------------------------------------------------------------------------
export async function redeemLoveCoupon(params: {
  couponId: string;
  couponTitle: string;
  note: string;
  user?: User | null;
}): Promise<void> {
  const cleanId = sanitizeId(params.couponId, 64);
  const cleanTitle = params.couponTitle.trim().slice(0, 120) || 'Love Coupon';
  const cleanNote = params.note.trim().slice(0, 300);
  const actor = getActorInfo(params.user, 'Zarnish');
  const path = `coupon_redemptions/${cleanId}`;
  const ref = doc(db, 'coupon_redemptions', cleanId);

  try {
    await withOnlineTimeout(
      runTransaction(db, async (tx) => {
        const existingSnap = await tx.get(ref);
        if (existingSnap.exists()) {
          throw new Error('ALREADY_REDEEMED');
        }
        tx.set(ref, {
          couponId: cleanId,
          couponTitle: cleanTitle,
          note: cleanNote,
          status: 'redeemed',
          redeemedByUid: actor.uid,
          redeemedByName: actor.name,
          createdAt: serverTimestamp(),
        });
      })
    );
    void logUniverseActivity(
      'coupon',
      `${actor.name} redeemed ${cleanTitle} 💜`,
      actor.name
    );
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    if (error instanceof Error && error.message === 'ALREADY_REDEEMED') {
      throw new Error('Already Redeemed 💜 This coupon has already been claimed.');
    }
    // If another device wrote it between get and commit, rules deny overwrite with permission-denied
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      const check = await getDoc(ref).catch(() => null);
      if (check?.exists()) {
        throw new Error('Already Redeemed 💜 This coupon has already been claimed.');
      }
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeCouponRedemptions(
  onData: (records: CouponRedemptionRecord[]) => void,
  onReady?: () => void
): Unsubscribe {
  const path = 'coupon_redemptions';
  const q = query(collection(db, path), limit(100));
  let firstDone = false;
  return onSnapshot(
    q,
    (snapshot) => {
      const items: CouponRedemptionRecord[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          couponId: String(data.couponId ?? d.id),
          couponTitle: String(data.couponTitle ?? ''),
          note: String(data.note ?? ''),
          status: data.status === 'fulfilled' ? 'fulfilled' : 'redeemed',
          redeemedByUid: String(data.redeemedByUid ?? 'guest'),
          redeemedByName: String(data.redeemedByName ?? 'Zarnish'),
          createdAt: toIso(data.createdAt),
        };
      });
      onData(sortDesc(items));
      if (!firstDone) {
        firstDone = true;
        onReady?.();
      }
    },
    (error) => {
      console.warn('Coupon redemptions read skipped:', error);
      if (!firstDone) {
        firstDone = true;
        onReady?.();
      }
    }
  );
}

export async function updateCouponRedemptionStatus(
  id: string,
  status: 'redeemed' | 'fulfilled'
): Promise<void> {
  const path = `coupon_redemptions/${id}`;
  try {
    await withOnlineTimeout(updateDoc(doc(db, 'coupon_redemptions', id), { status }));
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCouponRedemption(id: string, title = 'coupon'): Promise<void> {
  const path = `coupon_redemptions/${id}`;
  try {
    await withOnlineTimeout(deleteDoc(doc(db, 'coupon_redemptions', id)));
    void logUniverseActivity('coupon', `Owner restored ${title}`, 'Owner');
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// Shared Dream Bucket List (permanent completion timestamp + real-time sync)
// ---------------------------------------------------------------------------
export function subscribeBucketList(
  onData: (items: BucketListItem[]) => void,
  onReady?: () => void
): Unsubscribe {
  const path = 'bucket_list';
  const q = query(collection(db, path), limit(100));
  let firstDone = false;
  return onSnapshot(
    q,
    (snapshot) => {
      const items: BucketListItem[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const cat = String(data.category ?? 'romance') as BucketCategory;
        return {
          id: d.id,
          title: String(data.title ?? ''),
          category: ['romance', 'travel', 'memories', 'milestone', 'everyday'].includes(cat)
            ? cat
            : 'romance',
          completed: Boolean(data.completed),
          addedBy: data.addedBy === 'owner' ? 'owner' : 'zarnish',
          completedAt: toNullableIso(data.completedAt),
          createdAt: toIso(data.createdAt),
          updatedAt: toIso(data.updatedAt),
        };
      });
      onData(sortDesc(items));
      if (!firstDone) {
        firstDone = true;
        onReady?.();
      }
    },
    (error) => {
      console.warn('Bucket list subscription skipped:', error);
      if (!firstDone) {
        firstDone = true;
        onReady?.();
      }
    }
  );
}

export async function addBucketListItem(params: {
  title: string;
  category: BucketCategory;
  addedBy: 'zarnish' | 'owner';
}): Promise<string> {
  const path = 'bucket_list';
  const cleanTitle = params.title.trim().slice(0, 140);
  if (!cleanTitle) throw new Error('Please enter a dream first.');
  try {
    const ref = await withOnlineTimeout(
      addDoc(collection(db, path), {
        title: cleanTitle,
        category: params.category,
        completed: false,
        completedAt: null,
        addedBy: params.addedBy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    const actorName = params.addedBy === 'owner' ? 'Owner' : 'Zarnish';
    void logUniverseActivity(
      'bucket',
      `${actorName} added dream: ${cleanTitle}`,
      actorName
    );
    return ref.id;
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleBucketListItem(
  id: string,
  completed: boolean,
  title: string,
  actorName = 'Zarnish'
): Promise<void> {
  const path = `bucket_list/${id}`;
  try {
    await withOnlineTimeout(
      updateDoc(doc(db, 'bucket_list', id), {
        completed,
        completedAt: completed ? serverTimestamp() : null,
        updatedAt: serverTimestamp(),
      })
    );
    void logUniverseActivity(
      'bucket',
      completed
        ? `${actorName} completed ${title.slice(0, 120)} ✨`
        : `${actorName} reopened ${title.slice(0, 120)}`,
      actorName
    );
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBucketListItem(id: string): Promise<void> {
  const path = `bucket_list/${id}`;
  try {
    await withOnlineTimeout(deleteDoc(doc(db, 'bucket_list', id)));
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// Daily Love Surprise — Locked per Asia/Kolkata YYYY-MM-DD in Firestore
// ---------------------------------------------------------------------------
export async function ensureDailyPickInFirestore(
  items: DailySurpriseItem[]
): Promise<DailyPickRecord | null> {
  if (items.length === 0) return null;
  const dateKey = getKolkataDateKey();
  const ref = doc(db, 'daily_picks', dateKey);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const data = existingSnap.data() as Record<string, unknown>;
      return {
        dateKey,
        surpriseId: String(data.surpriseId ?? items[0].id),
        opened: Boolean(data.opened),
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    }

    // Look at recent picks so we avoid repeating yesterday's note when possible
    const recentSnap = await getDocs(query(collection(db, 'daily_picks'), limit(30)));
    const recentIds = new Set(
      recentSnap.docs.map((d) => String((d.data() as Record<string, unknown>).surpriseId ?? ''))
    );
    const unseen = items.filter((it) => !recentIds.has(it.id));
    const pool = unseen.length > 0 ? unseen : items;
    const hash = Array.from(dateKey).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
    const chosen = pool[Math.abs(hash) % pool.length] ?? items[0];
    const cleanSurpriseId = sanitizeId(chosen.id, 64);

    await withOnlineTimeout(
      runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (snap.exists()) return;
        tx.set(ref, {
          dateKey,
          surpriseId: cleanSurpriseId,
          opened: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      })
    );

    const saved = await getDoc(ref);
    if (saved.exists()) {
      const data = saved.data() as Record<string, unknown>;
      return {
        dateKey,
        surpriseId: String(data.surpriseId ?? cleanSurpriseId),
        opened: Boolean(data.opened),
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    }
  } catch (error) {
    console.warn('Daily pick fallback to deterministic IST selection:', error);
  }

  // Deterministic read-only fallback if offline before first save
  const hash = Array.from(dateKey).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const chosen = items[Math.abs(hash) % items.length] ?? items[0];
  return {
    dateKey,
    surpriseId: chosen.id,
    opened: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function markDailyPickOpened(dateKey: string, surpriseTitle: string): Promise<void> {
  const path = `daily_picks/${dateKey}`;
  try {
    await withOnlineTimeout(
      updateDoc(doc(db, 'daily_picks', dateKey), {
        opened: true,
        updatedAt: serverTimestamp(),
      })
    );
    void logUniverseActivity(
      'surprise',
      `Zarnish opened daily surprise: ${surpriseTitle.slice(0, 100)} 🎁`,
      'Zarnish'
    );
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    console.warn(`Could not mark ${path} opened:`, error);
  }
}

export function subscribeDailyFavourites(
  onData: (items: SurpriseFavouriteRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'surprise_favourites'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: SurpriseFavouriteRecord[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          surpriseId: String(data.surpriseId ?? d.id),
          title: String(data.title ?? ''),
          message: String(data.message ?? ''),
          createdAt: toIso(data.createdAt),
        };
      });
      onData(sortDesc(items));
    },
    (error) => {
      console.warn('Daily favourites read skipped:', error);
    }
  );
}

export async function saveDailyFavourite(item: DailySurpriseItem): Promise<void> {
  const id = sanitizeId(item.id, 64);
  const path = `surprise_favourites/${id}`;
  try {
    await withOnlineTimeout(
      setDoc(doc(db, 'surprise_favourites', id), {
        surpriseId: id,
        title: item.title.trim().slice(0, 120) || 'Sweet Note',
        message: item.message.trim().slice(0, 500),
        createdAt: serverTimestamp(),
      })
    );
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeDailyFavourite(surpriseId: string): Promise<void> {
  const id = sanitizeId(surpriseId, 64);
  const path = `surprise_favourites/${id}`;
  try {
    await withOnlineTimeout(deleteDoc(doc(db, 'surprise_favourites', id)));
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// Memory Gallery — Firebase Storage (with server fallback) + Firestore Metadata
// ---------------------------------------------------------------------------
export function subscribeMemories(
  onData: (photos: PhotoItem[]) => void,
  onReady?: () => void
): Unsubscribe {
  const q = query(collection(db, 'memories'), limit(120));
  let firstDone = false;
  return onSnapshot(
    q,
    (snapshot) => {
      const photos: PhotoItem[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const sp = data.storageProvider;
        return {
          id: d.id,
          url: String(data.url ?? ''),
          title: String(data.title ?? 'Sweet Memory'),
          caption: String(data.caption ?? ''),
          description: String(data.description ?? ''),
          dateLabel: data.dateLabel ? String(data.dateLabel) : undefined,
          storagePath: data.storagePath ? String(data.storagePath) : undefined,
          storageProvider:
            sp === 'firebase' || sp === 'server' || sp === 'seed' ? sp : 'firebase',
          uploadedByUid: String(data.uploadedByUid ?? 'guest'),
          createdAt: toIso(data.createdAt),
        };
      });
      photos.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
      onData(photos);
      if (!firstDone) {
        firstDone = true;
        onReady?.();
      }
    },
    (error) => {
      console.warn('Memories subscription skipped:', error);
      if (!firstDone) {
        firstDone = true;
        onReady?.();
      }
    }
  );
}

export async function uploadMemoryPhoto(params: {
  file: File;
  title: string;
  caption: string;
  dateLabel?: string;
  user?: User | null;
}): Promise<PhotoItem> {
  assertOnline();
  const extMatch = params.file.type.toLowerCase();
  const ext = extMatch.includes('png') ? 'png' : extMatch.includes('webp') ? 'webp' : 'jpg';
  const memoryId = `mem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const actor = getActorInfo(params.user, 'Zarnish');
  const cleanTitle = params.title.trim().slice(0, 80) || 'Sweet Memory';
  const cleanCaption = params.caption.trim().slice(0, 180);
  const cleanDate =
    params.dateLabel?.trim().slice(0, 40) ||
    new Date().toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  let finalUrl = '';
  let finalStoragePath = '';
  let provider: 'firebase' | 'server' = 'firebase';

  // 1. Try Firebase Storage first
  try {
    const objectPath = `memories/${actor.uid}/${memoryId}.${ext}`;
    const fileRef = storageRef(storage, objectPath);
    const snap = await withOnlineTimeout(
      uploadBytes(fileRef, params.file, { contentType: params.file.type }),
      25000
    );
    finalUrl = await withOnlineTimeout(getDownloadURL(snap.ref), 10000);
    finalStoragePath = objectPath;
    provider = 'firebase';
  } catch (storageError) {
    if (storageError instanceof OfflineError) throw storageError;
    console.warn('Firebase Storage unavailable, falling back to server upload:', storageError);
    // 2. Fallback to persistent disk-backed server upload + Firestore metadata sync
    const formData = new FormData();
    formData.append('photos', params.file);
    formData.append('title', cleanTitle);
    formData.append('caption', cleanCaption);
    formData.append('dateLabel', cleanDate);
    const res = await withOnlineTimeout(
      fetch('/api/memories/upload', { method: 'POST', body: formData }),
      25000
    );
    const data = (await res.json()) as {
      added?: PhotoItem[];
      error?: string;
    };
    if (!res.ok || !data.added || data.added.length === 0) {
      throw new Error(data.error || 'Could not upload photo. Please check your connection.');
    }
    finalUrl = data.added[0].url;
    finalStoragePath = '';
    provider = 'server';
  }

  // 3. Save permanent metadata record in Firestore for cross-device live sync
  const path = `memories/${memoryId}`;
  try {
    await withOnlineTimeout(
      setDoc(doc(db, 'memories', memoryId), {
        url: finalUrl,
        title: cleanTitle,
        caption: cleanCaption,
        description: 'Added directly to Our Little Collection of Forever.',
        dateLabel: cleanDate,
        storagePath: finalStoragePath,
        storageProvider: provider,
        uploadedByUid: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    void logUniverseActivity(
      'memory',
      `${actor.name} uploaded a new photo: ${cleanTitle} 📸`,
      actor.name
    );
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: memoryId,
    url: finalUrl,
    title: cleanTitle,
    caption: cleanCaption,
    description: 'Added directly to Our Little Collection of Forever.',
    dateLabel: cleanDate,
    storagePath: finalStoragePath,
    storageProvider: provider,
    uploadedByUid: actor.uid,
    createdAt: new Date().toISOString(),
  };
}

export async function updateMemoryMetadata(params: {
  id: string;
  title: string;
  caption: string;
}): Promise<void> {
  const path = `memories/${params.id}`;
  try {
    await withOnlineTimeout(
      updateDoc(doc(db, 'memories', params.id), {
        title: params.title.trim().slice(0, 80) || 'Sweet Memory',
        caption: params.caption.trim().slice(0, 180),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMemoryPhoto(photo: PhotoItem): Promise<void> {
  const path = `memories/${photo.id}`;
  try {
    await withOnlineTimeout(deleteDoc(doc(db, 'memories', photo.id)));
    if (photo.storageProvider === 'firebase' && photo.storagePath) {
      await deleteObject(storageRef(storage, photo.storagePath)).catch(() => {});
    }
    void logUniverseActivity('memory', `Removed memory photo: ${photo.title}`, 'Owner');
  } catch (error) {
    if (error instanceof OfflineError) throw error;
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
