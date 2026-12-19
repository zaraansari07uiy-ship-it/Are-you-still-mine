export type WishCategory =
  | 'love'
  | 'future'
  | 'date'
  | 'dream'
  | 'self'
  | 'surprise';

export type BucketCategory =
  | 'romance'
  | 'travel'
  | 'memories'
  | 'milestone'
  | 'everyday';

export interface TimelineEntry {
  id: string;
  chapter: string;
  title: string;
  dateLabel: string;
  description: string;
  quote: string;
  icon: 'sparkles' | 'message' | 'heart' | 'camera' | 'calendar' | 'moon';
  tone: 'lavender' | 'rose' | 'violet';
}

export interface LoveLetterContent {
  heading: string;
  salutation: string;
  body: string;
  signature: string;
  postscript: string;
}

export interface DailySurpriseItem {
  id: string;
  title: string;
  message: string;
  compliment: string;
  category: string;
}

export interface DailyPickRecord {
  dateKey: string; // Asia/Kolkata YYYY-MM-DD
  surpriseId: string;
  opened: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SurpriseFavouriteRecord {
  surpriseId: string;
  title: string;
  message: string;
  createdAt: string;
}

export interface LoveCouponDef {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  validity: string;
  tone: 'lavender' | 'rose' | 'violet';
  icon: 'hug' | 'date' | 'chat' | 'gift' | 'star' | 'kiss';
}

export interface CouponRedemptionRecord {
  id: string;
  couponId: string;
  couponTitle: string;
  note: string;
  status: 'redeemed' | 'fulfilled';
  redeemedByUid: string;
  redeemedByName: string;
  createdAt: string;
}

export interface WishRecord {
  id: string;
  text: string;
  category: WishCategory;
  starTone: 'lavender' | 'blush' | 'ivory';
  status: 'received' | 'granted';
  authorUid: string;
  authorName: string;
  createdAt: string;
}

export interface BucketListItem {
  id: string;
  title: string;
  category: BucketCategory;
  completed: boolean;
  addedBy: 'zarnish' | 'owner';
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLogRecord {
  id: string;
  type: 'wish' | 'coupon' | 'bucket' | 'memory' | 'surprise' | 'content';
  summary: string;
  actorName: string;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: Array<{
    label: string;
    points: 'a' | 'b' | 'both' | 'tie';
    reaction: string;
  }>;
}

export interface PhotoItem {
  id: string;
  url: string;
  title: string;
  caption: string;
  description: string;
  dateLabel?: string;
  storagePath?: string;
  storageProvider?: 'firebase' | 'server' | 'seed';
  uploadedByUid?: string;
  createdAt?: string;
}

export interface GalleryConfig {
  layout: 'grid' | 'scrapbook' | 'polaroid';
  columns: 2 | 3 | 4;
  sectionTitle: string;
  sectionSubtitle: string;
  photos: PhotoItem[];
  updatedAt: string;
}

export interface SecretCornerUnlockPayload {
  unlocked: boolean;
  title: string;
  salutation: string;
  paragraphs: string[];
  signature: string;
  promiseDate: string;
  privateNotes: Array<{
    id: string;
    title: string;
    text: string;
    tag: string;
  }>;
  secretSurprises: Array<{
    id: string;
    title: string;
    message: string;
  }>;
  specialPhotos: Array<{
    id: string;
    url: string;
    caption: string;
    dateLabel: string;
  }>;
}

export interface SiteConfig {
  girlfriendName: string;
  nickname: string;
  anniversaryIso: string; // e.g., 2026-10-25T00:00:00
  anniversaryDisplay: string;
  musicUrl: string; // optional external audio URL; falls back to dreamy Web Audio melody
  musicTitle: string;
  heroHeading: string;
  heroSubtitle: string;
}

export interface UniverseContentBundle {
  config: SiteConfig;
  letter: LoveLetterContent;
  timeline: TimelineEntry[];
  dailySurprises: DailySurpriseItem[];
  coupons: LoveCouponDef[];
}

export type UserRole = 'owner' | 'zarnish';

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
  lastLoginAt: string;
}

export interface VerifiedSession {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface PartnerLockStatus {
  uid: string;
  displayName: string;
  allowedEmail: string;
  status: 'joined' | 'invited';
  joinedAt: string;
  lastLoginAt: string;
}

export interface SecretSpacePhoto {
  id: string;
  authorUid: string;
  authorRole: 'zarnish' | 'owner';
  storagePath: string;
  downloadUrl: string;
  caption: string;
  createdAt: string;
  readByOwner: boolean;
}

export interface SecretSpaceWish {
  id: string;
  authorUid: string;
  text: string;
  visibility: 'private' | 'shared';
  starTone: 'lavender' | 'blush' | 'ivory';
  createdAt: string;
  readByOwner: boolean;
}

export interface SecretSpaceNote {
  id: string;
  authorUid: string;
  authorRole: 'zarnish' | 'owner';
  recipientUid: string;
  title: string;
  text: string;
  createdAt: string;
  readByOwner: boolean;
}
