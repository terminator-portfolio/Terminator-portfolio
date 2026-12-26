# Security Specification — Portfolio Admin Media Manager

## 1. Data Invariants
1. Public visitors (unauthenticated or authenticated) may ONLY read (`get`, `list`) documents in `media_folders`, `media_videos`, and `media_audio` where `resource.data.isPublic == true`.
2. Non-admin users can NEVER create, update, or delete any document in `media_folders`, `media_videos`, `media_audio`, or `admins`.
3. Admin status is verified exclusively via `request.auth.token.email_verified == true` combined with either the bootstrapped owner email (`lofi.warm.lamp@gmail.com`) or an existing `/admins/{request.auth.uid}` document. Unverified emails are always rejected.
4. Every write enforces strict schema validation (`hasAll`, `hasOnly`, string `.size()` bounds, regex ID/URL checks, enum validation, `createdBy == request.auth.uid`, and `request.time` timestamp integrity).
5. On updates, `createdAt` and `createdBy` are immutable and only allowlisted mutable fields may change via `affectedKeys().hasOnly(...)`.
6. `/admins/{adminUid}` contains no PII; only the bootstrap admin can write to it, and only the admin themselves or the bootstrap admin can read their own record.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Write**: Anonymous user attempts `create` on `/media_videos/v1` with valid payload -> DENIED.
2. **Non-Admin Signed-In Write**: Authenticated verified user (`attacker@example.com`) attempts `create` on `/media_folders/f1` -> DENIED.
3. **Email Spoofing (Unverified Admin Email)**: Token has `email: "lofi.warm.lamp@gmail.com"` but `email_verified: false` -> DENIED.
4. **Self-Assigned Admin Escalation**: Regular user attempts `setDoc('/admins/' + uid, { role: 'admin', ... })` -> DENIED.
5. **Shadow / Ghost Field Injection**: Admin creates `/media_videos/v2` with extra field `isFeatured: true` -> DENIED (`hasOnly` rejects).
6. **ID Poisoning**: Admin attempts `create` at `/media_folders/invalid..id!@#` or 200-char ID -> DENIED (`isValidId` rejects).
7. **Oversized String DoW Attack**: Admin sends `titleRu` with 5000 chars (`> 120`) -> DENIED.
8. **XSS / Non-HTTPS URL Injection**: Admin submits `videoUrl: "javascript:alert(1)"` -> DENIED (`^https://` regex rejects).
9. **Invalid Aspect Ratio Enum**: Admin submits `aspectRatio: "4:3"` -> DENIED.
10. **Forged Identity (`createdBy` Spoofing)**: Admin creates doc with `createdBy: "other_uid"` != `request.auth.uid` -> DENIED.
11. **Forged Timestamp**: Admin creates doc with client timestamp instead of `request.time` -> DENIED.
12. **Immutable Field Mutation**: Admin updates `/media_audio/a1` attempting to alter `createdAt` or `createdBy` -> DENIED.
