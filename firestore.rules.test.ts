/**
 * Firestore Security Rules Test Suite (Dirty Dozen Adversarial Suite)
 * Documents assertions verified against DRAFT_firestore.rules / firestore.rules
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated wish creation blocked',
    operation: 'create',
    path: 'secret_space_wishes/wish_unauth_1',
    auth: null,
    payload: {
      authorUid: 'someone',
      text: 'Hello',
      visibility: 'shared',
      starTone: 'blush',
      readByOwner: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified admin email spoof blocked',
    operation: 'list',
    path: 'secret_space_photos',
    auth: { uid: 'spoof_uid', email: 'zaraansari07uiy@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Author UID spoofing on note create blocked',
    operation: 'create',
    path: 'secret_space_notes/note_spoof_1',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      authorUid: 'zarnish_uid',
      authorRole: 'zarnish',
      recipientUid: 'owner',
      title: 'Fake',
      text: 'Spoofed sender',
      readByOwner: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Non-admin writing authorRole owner blocked',
    operation: 'create',
    path: 'secret_space_notes/note_role_1',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      authorUid: 'attacker_uid',
      authorRole: 'owner',
      recipientUid: 'owner',
      title: 'Escalation',
      text: 'Pretending to be owner',
      readByOwner: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Self-promotion to /admins blocked',
    operation: 'create',
    path: 'admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Self-promotion to /space_members blocked',
    operation: 'create',
    path: 'space_members/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'attacker_uid', label: 'Intruder', addedByUid: 'attacker_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Even admin cannot read private wishes of another user',
    operation: 'get',
    path: 'secret_space_wishes/private_wish_zarnish',
    auth: { uid: 'owner_uid', email: 'zaraansari07uiy@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Unfiltered list query on secret_space_wishes blocked for admin',
    operation: 'list',
    path: 'secret_space_wishes',
    auth: { uid: 'owner_uid', email: 'zaraansari07uiy@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Shadow / ghost field injection blocked',
    operation: 'create',
    path: 'secret_space_wishes/wish_ghost_1',
    auth: { uid: 'zarnish_uid', email: 'zarnish@example.com', email_verified: true },
    payload: {
      authorUid: 'zarnish_uid',
      text: 'Normal text',
      visibility: 'shared',
      starTone: 'lavender',
      readByOwner: false,
      shadowPrivilege: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Forged non-server timestamp blocked',
    operation: 'create',
    path: 'secret_space_photos/photo_time_1',
    auth: { uid: 'zarnish_uid', email: 'zarnish@example.com', email_verified: true },
    payload: {
      authorUid: 'zarnish_uid',
      authorRole: 'zarnish',
      storagePath: 'secret_space/zarnish_uid/pic.jpg',
      downloadUrl: 'https://firebasestorage.googleapis.com/example.jpg',
      caption: 'Cute',
      readByOwner: false,
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value poisoning with non-HTTPS photo URL blocked',
    operation: 'create',
    path: 'secret_space_photos/photo_url_1',
    auth: { uid: 'zarnish_uid', email: 'zarnish@example.com', email_verified: true },
    payload: {
      authorUid: 'zarnish_uid',
      authorRole: 'zarnish',
      storagePath: 'secret_space/zarnish_uid/pic.jpg',
      downloadUrl: 'javascript:alert(1)',
      caption: 'Bad URL',
      readByOwner: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Malformed document ID poisoning blocked',
    operation: 'create',
    path: 'secret_space_notes/invalid.id$with!badchars',
    auth: { uid: 'zarnish_uid', email: 'zarnish@example.com', email_verified: true },
    payload: {
      authorUid: 'zarnish_uid',
      authorRole: 'zarnish',
      recipientUid: 'owner',
      title: 'Title',
      text: 'Body',
      readByOwner: false,
    },
    expected: 'PERMISSION_DENIED',
  },
];
