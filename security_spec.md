# NEXUS: Tactical Academy — Firestore Security Specification (Phase 0)

## 1. Data Invariants & Relationship Mapping

1. **PII Isolation (`/users/{userId}`)**:
   - User account metadata containing PII (`email`, `displayName`, `photoURL`) resides exclusively in `/users/{userId}` and is readable/writable ONLY by the authenticated verified owner (`request.auth.uid == userId`) or a verified administrator.
   - Public officer rankings live separately in `/leaderboard/{userId}` and NEVER contain `email` or personal metadata.
2. **Cloud Save Master Gate (`/users/{userId}/saves/{saveId}`)**:
   - Save documents cannot exist without a valid parent `/users/{userId}` profile (`exists(...)`).
   - Ownership (`uid == request.auth.uid`) and `createdAt` are immutable after creation; timestamps must equal `request.time`.
3. **Classrooms & Question Bank (`/classrooms/{classId}`, `/questionBank/{questionId}`)**:
   - Every classroom and question bank record is bound to `teacherUid == request.auth.uid`.
   - `memberUids` (<= 50) and `studentIds` (<= 100) are strictly size-bounded arrays.
4. **Periodic Assessments (`/periodicAssessments/{assessmentId}`)**:
   - Authored and mutated solely by `teacherUid == request.auth.uid` (or admin).
   - Non-owners may only `get` or `list` documents where `resource.data.published == true`.
5. **Exam Submissions (`/examSubmissions/{submissionId}`)**:
   - Student creation requires `studentUid == request.auth.uid`, an existing published parent assessment in `/periodicAssessments/{assessmentId}`, matching `teacherUid`, and initial `status == 'SUBMITTED'`.
   - Grading updates are restricted to the assessment's `teacherUid` (or admin), locked once `status == 'GRADED'` (Terminal State Locking, overridable only by admin).

## 2. "Dirty Dozen" Adversarial Red-Team Payloads

All 12 payloads below MUST evaluate to `PERMISSION_DENIED`:

1. **Identity Spoofing on User Create**: Authenticated user `uid_A` writes `/users/uid_B` or sets `data.uid = 'uid_B'` -> DENIED (`isOwner(userId)` + `incoming().uid == request.auth.uid`).
2. **Shadow Field Injection**: User writes `/users/uid_A` with extra ghost key `{ isAdmin: true, role: 'superadmin' }` -> DENIED (`hasOnly` key whitelist).
3. **Unverified Email Write**: Token has `email_verified: false` -> DENIED (`isVerifiedUser()` gate).
4. **Email Spoofing Admin Bypass**: Token has `email: 'quangnt23t@gmail.com'` and `email_verified: false` -> DENIED (`request.auth.token.email_verified == true` required in `isAdmin()`).
5. **Cross-User PII Read**: `uid_B` calls `getDoc('/users/uid_A')` or `getDocs('/users')` -> DENIED (owner/admin only, no blanket `list`).
6. **Orphan Cloud Save**: `uid_A` creates `/users/uid_A/saves/nexus_v3` before `/users/uid_A` exists -> DENIED (`exists` Master Gate).
7. **Timestamp Forgery**: Client sends `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` -> DENIED (`incoming().createdAt == request.time`).
8. **ID Poisoning**: Client writes `/classrooms/${'x'.repeat(500)}` or `/classrooms/bad$id` -> DENIED (`isValidId` <= 128 chars, alphanumeric/underscore/hyphen).
9. **Resource Exhaustion / 1MB Avatar Poisoning**: Client writes 900KB string into `/leaderboard/{uid}.avatar` -> DENIED (`data.avatar.size() <= 32768`).
10. **PII Leak in Leaderboard**: Client adds `{ email: 'victim@example.com' }` to `/leaderboard/{uid}` -> DENIED (`hasOnly` excludes `email`).
11. **Unpublished Exam Read & Orphan Submission**: Student reads unpublished `/periodicAssessments/{id}` or submits `/examSubmissions/{subId}` referencing non-existent `assessmentId` -> DENIED (`published == true` + `exists` check on parent assessment).
12. **Terminal State Bypass / Student Self-Grading**: Student updates `status: 'GRADED'` or `totalScorePercent: 100` on their own `/examSubmissions/{subId}`, or teacher modifies an already `GRADED` submission -> DENIED (Tiered Identity Logic + Terminal State Locking).
