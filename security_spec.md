# Security Specification — Yuvashakti Industry Limited Dynamic Portal

## 1. Data Invariants
1. **Strict Public vs. PII Separation**: Public catalog collections (`projects`, `jobs`, `siteConfig`) are read-only for visitors and writable strictly by verified administrators (`isAdmin()`). PII-bearing collections (`inquiries`, `applications`) allow validated public `create` submissions only, while `get`, `list`, `update`, and `delete` are strictly restricted to `isAdmin()`.
2. **No Self-Assigned Admin Roles**: `admins/{adminId}` cannot be read or written by non-admins. The bootstrapped admin email (`pratibhatripathi919@gmail.com`) requires `request.auth.token.email_verified == true`.
3. **Strict Schema & Volumetric Caps**: Every document creation enforces `hasAll` + `hasOnly` key allowlists, mandatory `.size()` caps on every string and array, allowlisted enums, and regex guards on document IDs (`isValidId`) and reference IDs (`^YIL-[0-9]{4}-[0-9]{4}$`).
4. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on creation and remain immutable on updates; `updatedAt` must equal `request.time` on every mutation.
5. **Initial State Integrity**: Publicly created `inquiries` must start with `status == 'New'`; publicly created `applications` must start with `status == 'Received'`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Inquiry Create**: Public creates an inquiry with an extra ghost field `{ isApproved: true }`. Rejected by `hasOnly`.
2. **State Shortcutting on Inquiry Create**: Public creates an inquiry with `status: 'Closed'`. Rejected by `incoming().status == 'New'`.
3. **PII Read Leak on Inquiries**: Signed-in non-admin tries `get` or `list` on `/inquiries`. Rejected by `isAdmin()`.
4. **PII Read Leak on Applications**: Signed-in non-admin tries `get` or `list` on `/applications`. Rejected by `isAdmin()`.
5. **Email Spoofing Attack**: Attacker with `email: 'pratibhatripathi919@gmail.com'` and `email_verified: false` tries to create a project. Rejected by `email_verified == true`.
6. **Self-Privilege Escalation**: Non-admin attempts to create `/admins/{theirUid}` with `role: 'admin'`. Rejected by `isAdmin()`.
7. **Unauthorized Project Mutation**: Non-admin attempts to create, update, or delete `/projects/{id}`. Rejected by `isAdmin()`.
8. **Resource Exhaustion (1MB String)**: Public submits an inquiry with a 5,000-char `message` or 500-char `name`. Rejected by `.size()` bounds.
9. **ID Poisoning**: Creating `/inquiries/../../evil$id` or 200-char doc ID. Rejected by `isValidId(inquiryId)`.
10. **Client Timestamp Forgery**: Creating an inquiry with a backdated `createdAt` instead of `request.time`. Rejected by `incoming().createdAt == request.time`.
11. **Immortal Field Tampering**: Admin attempts to modify `createdAt` on an existing project. Rejected by `incoming().createdAt == existing().createdAt`.
12. **Array Type/Size Poisoning**: Admin attempts to save a project with 15 highlights or non-string first element. Rejected by `highlights.size() <= 6 && highlights[0] is string`.
