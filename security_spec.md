# KwachaDesk Security Specification

## 1. Data Invariants
1. **Shop Ownership**: Every `/shops/{shopId}` document must have `ownerId == request.auth.uid`, verified email (`request.auth.token.email_verified == true`), and `createdAt == request.time` on creation.
2. **Master Gate Subcollection Isolation**: Every subcollection under `/shops/{shopId}` (`products`, `customers`, `sales`, `creditEntries`, `expenses`, `cashups`) requires `resource.data.ownerId == request.auth.uid` on reads/lists and checks `get(/databases/$(database)/documents/shops/$(shopId)).data.ownerId == request.auth.uid` on writes.
3. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` can never be mutated on any update.
4. **Terminal Sale Locking**: Once a `Sale` reaches `status == 'voided'`, no further updates are permitted.
5. **PII Protection**: Customer phone numbers (`+265...`) and shop phone/TPIN are strictly restricted to the owning shop merchant (`isShopOwner`), never exposed via blanket `isSignedIn()` reads.
6. **Strict Schema Enforcement**: Every write requires `hasAll` + `hasOnly` key allowlists and explicit type/size bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Shop Create**: `{ ownerId: "victim-uid", shopName: "Evil Shop", ... }` -> `PERMISSION_DENIED` (ownerId != request.auth.uid).
2. **Shadow Field Injection on Product Create**: `{ ..., isAdminDiscount: true }` -> `PERMISSION_DENIED` (blocked by `keys().hasOnly(...)`).
3. **Unverified Email Write**: Authenticated user with `email_verified: false` attempting `create` on `/shops/{shopId}` -> `PERMISSION_DENIED`.
4. **Cross-Tenant Subcollection Read**: User B attempting `get` or `list` on `/shops/shop_userA/customers` -> `PERMISSION_DENIED`.
5. **Resource Poisoning via Oversized ID**: Creating `/shops/aaaa...(200 chars)` -> `PERMISSION_DENIED` (`isValidId` max 128 chars).
6. **Resource Poisoning via Oversized String**: Creating product with `name` of 500 chars -> `PERMISSION_DENIED` (`name.size() <= 80`).
7. **Timestamp Forgery**: Creating a sale with client-backdated `createdAt` != `request.time` -> `PERMISSION_DENIED`.
8. **Ownership Hijack via Update**: Updating a shop to change `ownerId` to another UID -> `PERMISSION_DENIED` (`incoming().ownerId == existing().ownerId` and `affectedKeys().hasOnly(...)`).
9. **Terminal State Un-Voiding**: Updating a sale where `existing().status == 'voided'` back to `'completed'` -> `PERMISSION_DENIED`.
10. **Negative Price / Stock Manipulation**: Updating product `sellPriceMwk: -500` or `stockQty: -10` -> `PERMISSION_DENIED`.
11. **Orphaned Credit Entry**: Creating a `creditEntries` doc referencing a non-existent `customerId` -> `PERMISSION_DENIED` (`exists(...)` check on customer).
12. **Blanket List Scraping**: Listing `/shops` without `where('ownerId', '==', uid)` -> `PERMISSION_DENIED` (`allow list: if isSignedIn() && resource.data.ownerId == request.auth.uid`).
