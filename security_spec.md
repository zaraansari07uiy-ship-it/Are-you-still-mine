# Security Specification — A Little Universe for My CUTU

## 1. Data Invariants
1. **Owner Privilege Isolation**: Only verified Google account `zaraansari07uiy@gmail.com` (with `email_verified == true`) or an explicit UID in `/admins/{uid}` satisfies `isAdmin()`.
2. **User Profile Isolation (`/users/{userId}`)**: Authenticated users can read only their own profile; only `isAdmin()` may list profiles or assign `role: 'owner'`.
3. **Permanent Single-Use Coupon Redemption (`/coupon_redemptions/{redemptionId}`)**: Document ID MUST equal `incoming().couponId`. Creation requires `status == 'redeemed'` and `createdAt == request.time`. Non-admins cannot `update` or `delete` a redemption — preventing duplicate redemptions or client resets. Only `isAdmin()` can mark `fulfilled` or restore (`delete`) a coupon.
4. **Private Wishes (`/public_wishes/{wishId}`)**: Creating a wish enforces `status == 'received'`, `createdAt == request.time`, and `authorUid == request.auth.uid` (when signed in) or `'guest'` (when signed out). Only `isAdmin()` or the authenticated author (`authorUid == request.auth.uid`) can read/list wishes. Guests cannot read other guests' wishes.
5. **Bucket List Persistence (`/bucket_list/{itemId}`)**: Items require server timestamps (`createdAt`, `updatedAt`), bounded strings, and immutable `createdAt`. Non-admins may only toggle `completed`, `completedAt`, and `updatedAt`; only `isAdmin()` may delete dreams.
6. **Daily Surprise Lock (`/daily_picks/{dateKey}`)**: Document ID strictly matches `YYYY-MM-DD` (Asia/Kolkata). Creation locks the day's `surpriseId`; subsequent updates may only set `opened: true` and `updatedAt == request.time`. `surpriseId` is immutable for non-admins.
7. **Memory Gallery (`/memories/{memoryId}`)**: Image URLs strictly allow `https://` or safe relative `/uploads/...` / `/src/assets/images/...` paths (no `blob:`, `data:`, or `javascript:`). Only `isAdmin()` or the authenticated uploader can delete a memory.
8. **Activity History (`/activity_logs/{logId}`)**: Append-only event stream (`update: if false`); strictly `isAdmin()` for `get`, `list`, and `delete`.
9. **Editable Site Content (`/universe_content/{docId}`)**: Read allowed only for fixed keys `config`, `letter`, `timeline`, `dailySurprises`, `coupons`; writes strictly `isAdmin()`.

## 2. Adversarial "Dirty Dozen" Payloads
1. **Duplicate / Overwrite Coupon Reset**: Non-admin tries `update` on `/coupon_redemptions/coupon-hug` with `{ status: 'available' }` → **DENIED** (`allow update` requires `isAdmin()`).
2. **Mismatched Coupon ID**: Client creates `/coupon_redemptions/fake-id` with `{ couponId: 'coupon-hug', ... }` → **DENIED** (`redemptionId == incoming().couponId`).
3. **Shadow Field Injection**: Wish create includes extra field `{ isGranted: true }` → **DENIED** (`hasOnly`).
4. **Role Self-Escalation**: Non-admin creates `/users/abc` with `{ role: 'owner' }` → **DENIED**.
5. **Forged Wish Author UID**: Signed-in user A creates wish with `authorUid: 'userB'` → **DENIED**.
6. **Cross-User Wish Read**: Signed-in user A runs `list` on `/public_wishes` without `where('authorUid', '==', 'userA')` → **DENIED**.
7. **Guest Wish Scraping**: Unauthenticated client runs `get` or `list` on `/public_wishes` → **DENIED**.
8. **Forged Server Timestamp**: Client writes wish with `createdAt: new Date('2020-01-01')` → **DENIED** (`== request.time`).
9. **Daily Surprise Tampering**: Non-admin updates `/daily_picks/2026-12-19` to swap `surpriseId` → **DENIED** (`affectedKeys().hasOnly(['opened', 'updatedAt'])`).
10. **Blob/XSS Memory URL**: Client creates `/memories/m1` with `url: 'javascript:alert(1)'` or `'blob:http://...'` → **DENIED**.
11. **Unverified Admin Email Spoof**: Auth token has `email: 'zaraansari07uiy@gmail.com'` and `email_verified: false` → **DENIED**.
12. **Activity Log Tampering**: Client updates `/activity_logs/log1` → **DENIED** (`allow update: if false`).
