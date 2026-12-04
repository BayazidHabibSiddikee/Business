# SwordCLI Community Forum — Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: All unmatched paths in Firestore deny read and write by default.
2. **Verified Auth for Writes**: Creating, updating, or deleting forum posts, comments, or upvotes requires an authenticated user with `request.auth.token.email_verified == true`.
3. **Zero PII Storage**: Forum posts, comments, and upvotes store only `authorId`, `authorName`, and optional `authorPhoto` — never emails, phone numbers, or addresses.
4. **Master Gate & Referential Integrity**: Every comment and upvote must reference an existing parent `/forumPosts/{postId}` whose `visibility == 'public'`, and `incoming().postId` must equal the path `postId`.
5. **Identity Integrity**: `authorId` (or `userId` on upvotes) must strictly match `request.auth.uid` on create and remain immutable on update.
6. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt` is immutable on update and `updatedAt` must equal `request.time`.
7. **Volumetric & Key Guarding**: Every string field has strict `.size()` bounds synchronized with `firebase-blueprint.json`; every write enforces exact key sets (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update).
8. **Secure List Queries**: Every `allow list` checks `resource.data.visibility == 'public'` directly with zero `get()`/`exists()` calls.

## 2. The Dirty Dozen Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Create**: Unauthenticated user attempts to create `/forumPosts/post1`.
2. **Unverified Email Create**: User with `email_verified: false` attempts to create `/forumPosts/post2`.
3. **Identity Spoofing**: Authenticated user `uid_a` creates `/forumPosts/post3` with `authorId: "uid_b"`.
4. **Shadow Field Injection**: User creates `/forumPosts/post4` with extra ghost field `isAdmin: true` or `pinned: true`.
5. **Resource Exhaustion (1MB String)**: User creates `/forumPosts/post5` with `body` exceeding 4,000 characters.
6. **ID Poisoning**: User attempts to write to `/forumPosts/invalid..id$$$with spaces` or an ID > 128 chars.
7. **Timestamp Forgery**: User creates `/forumPosts/post6` with a backdated client `createdAt` instead of `request.time`.
8. **Orphaned Comment**: User creates `/forumPosts/nonexistent_post/comments/c1`.
9. **Cross-Thread Comment Injection**: User creates `/forumPosts/post1/comments/c2` with `postId: "post999"`.
10. **Immutable Field Tampering**: Author updates `/forumPosts/post1` attempting to alter `authorId` or `createdAt`.
11. **Non-Owner Edit/Delete**: User `uid_b` attempts to update or delete `uid_a`'s post or comment.
12. **Upvote Spoofing / Self-Admin**: User `uid_a` creates `/forumPosts/post1/upvotes/uid_b` or writes to `/admins/uid_a`.
