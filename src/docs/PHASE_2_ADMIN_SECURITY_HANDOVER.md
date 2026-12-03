# Zavii Phase 2 Handover: Admin Security, Authentication & Data Protection

## Purpose
In Phase 1, the Zavii Admin Dashboard is intentionally open via the landing page footer (`Admin Dashboard`) so stakeholders and developers can inspect and test marketplace operations and Content & Pages workflows without friction.

**Before public production launch, Zo must replace all Phase 1 open/preview access with production-grade backend authentication, authorization, and data protection.** Do not rely on client-side passcodes, hidden routes, or frontend role flags for security.

---

## 1. Admin Route & Access Control
- **Dedicated Protected Route**: Serve administration under `/admin` (or a separate admin host/subdomain) protected by server-validated authentication before rendering admin data.
- **Remove Public Footer Entry**: Remove the `Admin Dashboard` and `Legal & Compliance Admin` dev links from `LandingPage.tsx` before public launch (or render them only when an authenticated administrator session is confirmed server-side).
- **Zero Client-Side Secrets**: Never store admin passcodes, JWT secrets, or service credentials in React components, Vite env vars (`VITE_*`), or `src/data/*`.

## 2. Administrator Authentication & Provisioning
- **Multi-Factor Auth (MFA)**: Require verified email/password or identity-provider login plus MFA (TOTP or hardware/passkey) for every administrator.
- **Initial Admin Provisioning**: Bootstrap the first super-admin via CLI script, deployment environment secret, or identity provider invite—never via an unauthenticated `POST /api/setup` endpoint in production (`server.ts` `/api/legal/admin/setup` must be removed or locked once seeded).
- **Session Lifecycle**:
  - Issue `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict`) short-lived session cookies/tokens.
  - Implement sliding idle timeouts (e.g. 30 minutes for admin) and absolute max lifetimes (e.g. 8 hours).
  - Support server-side session revocation (`Sign out`, password reset, compromised device revocation).

## 3. Server-Side RBAC & API Protection
- **Every Admin API Endpoint**: Enforce authenticated admin middleware + explicit permission checks (e.g. `super_admin`, `ops_moderator`, `finance_admin`, `content_editor`) on every route:
  - User KYC approval / suspension
  - Request / Offer moderation and removal
  - Wallet adjustments, refunds, and Lipila webhook reconciliation
  - Content & Pages draft saving, publishing, and Launch Mode toggles (`PublicContentContext`)
  - Legal document publishing & consent ledger exports
- **Rate Limiting & Brute-Force Protection**: Apply IP + account rate limiting and exponential backoff on `/api/admin/*` and `/api/auth/*`.

## 4. Immutable Admin Audit Logging
Record an append-only, tamper-evident audit entry (`actorAdminId`, `action`, `targetType`, `targetId`, `before/after` diff or summary, `ipAddress`, `userAgent`, `timestamp`) for all sensitive operations:
- Verifying or suspending users / viewing NRC or PACRA documents
- Publishing Content & Pages updates or toggling `waitlist` / `live` launch mode
- Issuing wallet refunds, manual credit adjustments, or membership overrides
- Publishing new Legal & Compliance document versions

## 5. Marketplace User Authentication & Real OTP Verification
- **Real SMS / WhatsApp OTP**: Replace Phase 1 simulated OTP inputs (`ContextualAuthModal.tsx`, `AgentOnboardingFlow.tsx`, `BuyerRequestFlow.tsx`, `SellerRequestFlow.tsx`) with a real provider (e.g. Twilio / Africa's Talking / Meta WhatsApp).
- **OTP Security Controls**:
  - Store only cryptographic hashes of OTP codes with strict TTL (5 minutes max).
  - Limit verification attempts (max 5 wrong guesses before invalidation) and resend cooldowns per phone number and IP.
  - Validate and normalize Zambian MSISDN numbers (`+260 9X / 7X`) server-side (`src/utils/phoneValidation.ts` parity).

## 6. Personal Data & Verification Document Protection
- **Minimise PII Exposure**:
  - Never expose requester or agent phone numbers/emails in public `GET /api/opportunities` payloads before an offer is mutually accepted and connected.
  - Mask or omit NRC numbers (`nrcNumber`) and PACRA registration IDs from general marketplace endpoints; serve them only to authorized KYC reviewers.
- **Encrypted Storage & Signed URLs**:
  - Store NRC/Passport photos and PACRA certificates in private object storage (encrypted at rest) and grant access exclusively via short-lived signed URLs after logging the admin view event.
- **Database Migration**:
  - Replace local JSON files (`waitlist-submissions.json`, `legal-store.json`, currently listed in `.gitignore`) with encrypted relational/Cloud SQL or Firestore storage with strict row-level access rules and automated backups.
