# Craftlane Security Specification (Single-Admin Zero-Trust Firestore)

## Data Invariants
1. Default-deny catch-all at root (`/{document=**}`).
2. Exactly ONE authorized administrator UID (`adminUid()` inside `firestore.rules`). When `adminUid()` is empty (`''`), **all** admin reads (unpublished items, enquiries, adminMeta) and **all** content writes are denied.
3. No client-writable `admins` collection exists; privileges cannot be granted from the browser.
4. `isAdmin()` requires `request.auth != null`, `request.auth.token.email_verified == true`, `adminUid() != ''`, and `request.auth.uid == adminUid()`.
5. Public visitors may only read `projects` where `published == true`, `services` where `visible == true`, `pricing` where `visible == true`, and `settings/public`.
6. Public visitors may only `create` valid `enquiries` with exact keys, length bounds, email regex, and server timestamp (`createdAt == request.time`). They can never `get`, `list`, `update`, or `delete` enquiries.
7. Every string field has explicit `.size()` bounds; every array has explicit `.size() <= MAX` and first-element type validation when non-empty; every document ID matches `isValidId()`.
8. `createdAt` is immutable on update and must equal `request.time` on create; `updatedAt` must equal `request.time` on create and update.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated `create` on `/projects/p1` -> **DENIED**
2. Normal signed-in Google user (UID != `adminUid()`) `create`/`update`/`delete` on `/projects/p1` -> **DENIED**
3. Unverified email matching `adminUid()` attempting admin write -> **DENIED**
4. Shadow field injection (`isAdmin: true`) on `/enquiries/e1` -> **DENIED**
5. Client-forged timestamp (`createdAt: "2020-01-01"`) on `/enquiries/e1` -> **DENIED**
6. Public `list` query on `/enquiries` -> **DENIED**
7. Public `list` query on `/projects` without `where('published', '==', true)` -> **DENIED**
8. Public `get` on unpublished `/projects/draft-1` -> **DENIED**
9. Oversized message (> 2000 chars) on `/enquiries/e2` -> **DENIED**
10. Invalid document ID (`../../bad id`) on `/projects/{id}` -> **DENIED**
11. Unauthenticated/non-admin write to `/settings/public` or `/admins/me` -> **DENIED**
12. `project` update attempting to modify immutable `createdAt` or inject shadow key -> **DENIED**
