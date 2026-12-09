# PharmaSignal Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Every document in `/subscribers/{subscriberId}` must have `subscriberId == request.auth.uid` and `data.uid == request.auth.uid`.
2. Users may only read, create, update, or delete their own subscriber document (or be verified platform admin). No cross-user PII reads or blanket collection listing.
3. `email` stored in `/subscribers/{subscriberId}` must match `request.auth.token.email` with `request.auth.token.email_verified == true`.
4. `createdAt` and `uid` are immutable after document creation; `createdAt` and `updatedAt` must equal `request.time`.

## 2. Adversarial Payloads Blocked ("Dirty Dozen")
1. Unauthenticated `get` / `create` on `/subscribers/uid1` -> `PERMISSION_DENIED`.
2. Unverified email token (`email_verified == false`) attempting write -> `PERMISSION_DENIED`.
3. Cross-user `get` on `/subscribers/otherUid` -> `PERMISSION_DENIED`.
4. Blanket `list` query on `/subscribers` by non-admin -> `PERMISSION_DENIED`.
5. Identity spoofing (`uid: "otherUid"` inside `/subscribers/myUid`) -> `PERMISSION_DENIED`.
6. Email spoofing (`email: "someoneelse@pharma.com"` != token email) -> `PERMISSION_DENIED`.
7. Shadow update injecting extra key `isAdmin: true` or `role: "admin"` -> `PERMISSION_DENIED`.
8. Missing required field (`fortnightlyBrief` omitted) -> `PERMISSION_DENIED`.
9. Oversized string (`displayName` > 120 chars or `photoURL` > 500 chars) -> `PERMISSION_DENIED`.
10. Invalid `authProvider` value (not `"google"` or `"individual"`) -> `PERMISSION_DENIED`.
11. Attempting to mutate `createdAt` or `email` on `update` -> `PERMISSION_DENIED`.
12. Client-forged `createdAt` or `updatedAt` != `request.time` -> `PERMISSION_DENIED`.
