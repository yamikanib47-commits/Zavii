# Zavii Phase 2 Handover — Personal & Business Accounts, Google OAuth & Contact Phone Identity

**Target Engineer:** Zo (Phase 2 Backend & Database Implementation)  
**Scope:** Two-account backend architecture (**Personal Account** vs **Business Account**), Clerk Google OAuth for Business Accounts, server-enforced Personal single-submission allowance, anonymous Personal session cookies, Business Account 9-step profile storage, Neon PostgreSQL schema, anti-abuse controls, and independent contact phone identity.  
**Phase 1 Status:** Completed on the `ui-ux` frontend branch with local state and clearly isolated mock preview helpers documented below for removal/replacement.

---

## 1. Two-Account Architecture & Core Boundary

Zavii supports **only two account types**. Email/password registration, password recovery, phone-number login, SMS login OTPs, and the legacy 3-role intent picker are **retired**.

1. **Personal Account (`accountType: 'PERSONAL'`):**
   - **Purpose:** Occasional buyers and sellers submitting a single vehicle request or vehicle sale listing.
   - **Zero-Auth Entry:** Users complete `PersonalAccountFlow` (`BUY` or `SELL`) without Google OAuth, email/password, or Business onboarding.
   - **Strict Single-Submission Allowance (`initial_allowance = 1`, `used_count = 0 | 1`):**
     - Submitting 1 qualifying Buy or Sell request creates the Personal Account record + anonymous HTTP-only session and increments `used_count = 1`.
     - Users can edit, pause, reactivate, renew, close, review/counter/accept offers, and manage connections for that submission inside `ConsumerDashboard`.
     - **Non-Restoring Allowance:** Deleting, cancelling, closing, or letting the submission expire **must never** reset `used_count` back to `0`.
     - Attempting a second independent submission returns a structured limit code (`PERSONAL_ALLOWANCE_EXHAUSTED`) so the client opens `BusinessUpgradeModal` (`"Ready to do more on Zavii?"`).
   - **Abuse & Rate-Limiting:** Server-side rate limiting across IP, browser/device fingerprint, normalized phone number, and optional Cloudflare Turnstile verification when suspicious/repeat activity is detected.

2. **Business Account (`accountType: 'BUSINESS'`):**
   - **Purpose:** Independent agents, dealerships, other vehicle businesses, and frequent traders managing multiple requests, offers, and connections.
   - **Google OAuth Only (Clerk):** Every Business Account begins with **Continue with Google** (`clerk` `oauth_google`) on Step 1 of `BusinessAccountOnboarding` or on `AuthExperience` (`Welcome back.`).
   - **Returning vs New Business User:**
     - Returning `clerk_user_id` (or verified primary email) signs straight into the Business Dashboard without repeating onboarding.
     - New Google sign-ins proceed through Steps 2–9 (`Activity Direction` -> `Personal Info` -> `Location` -> `Business Classification` -> `Conditional Details` -> `Availability & Coverage` -> `Discovery Source` -> `Review & Terms`).
   - **Business Classifications (`INDEPENDENT_AGENT` | `DEALERSHIP` | `OTHER`):**
     - `INDEPENDENT_AGENT`: optional license/registration number, specialization, years active, bio.
     - `DEALERSHIP`: business/dealership name, business registration number, physical address, primary contact, inventory type/size, website/social links.
     - `OTHER`: custom description (e.g. fleet broker, importer, finance/logistics partner), optional company name & notes.
   - **Never Auto-Merge Personal & Business Accounts by Phone:** If a user upgrades from a Personal Account (`upgradeClaimPending` / `upgrade_claim_tokens`), carry an explicit authenticated upgrade claim token rather than silently merging accounts based on matching `+260` phone digits.

3. **Contact Phone Identity (Contact Only, Never Auth):**
   - Zambian mobile numbers are normalized server-side to E.164 (`+260XXXXXXXXX` from 9 local digits via the same rules as `src/utils/phoneValidation.ts`).
   - Phone numbers are **never** used to sign in, reset access, or trigger auth OTPs, and stay hidden from agents/dealers until an offer is accepted and a connection opens.

---

## 2. Phase 1 UI Files & Components

- `src/types/leads.ts` — `AccountType` (`PERSONAL | BUSINESS`), `PersonalSubmissionType`, `BusinessClassification`, `BusinessActivityPreference`, `PersonalParticipationRecord`, `BusinessAccountProfile`, `AuthSession`.
- `src/components/personal/PersonalAccountFlow.tsx` — Zero-auth Buy (`BUY`) and Sell (`SELL`) submission flow, single question-group per screen, editable review, mock CAPTCHA/abuse preview, and confirmation card.
- `src/components/business/BusinessAccountOnboarding.tsx` — 9-step Business onboarding starting with Google OAuth on Step 1 and ending with editable Review & Terms on Step 9.
- `src/components/auth/AuthExperience.tsx` — Unified Business Login screen (`Welcome back.`, `Continue with Google`, `Create Business Account`, `Start without an account`).
- `src/components/auth/BusinessUpgradeModal.tsx` — Prompt displayed whenever a Personal Account attempts a second submission.
- `src/components/ContextualAuthModal.tsx` — Contextual Google OAuth modal for Business actions (`Continue with Google`, `Create Business Account`, `Find or sell a single car`).
- `src/components/Modals.tsx` (`SignInModal`) — In-workspace Google sign-in modal.
- `src/components/auth/InlineAccountConnector.tsx` — Google OAuth connector helper.
- `src/components/auth/mockAuthStore.ts` — Phase 1 mock session builders, `canPersonalAccountSubmitNew`, and `checkMockPersonalSubmissionAbuse` (replace with real backend APIs in Phase 2).
- `src/components/landing/LandingPage.tsx` — Two-account entry section (`Find or Sell a Vehicle` vs `Business Account`), guest browsing, and Phase 1 footer Admin access.
- `src/components/ConsumerDashboard.tsx` & `src/App.tsx` — Personal single-submission ledger enforcement across active/paused/closed/deleted states.

---

## 3. Phase 2 Backend & Database Requirements (Zo)

### 3.1 Clerk Google OAuth & Business Session Management
- Wire `GoogleSignInButton` (`AuthExperience.tsx`, `BusinessAccountOnboarding.tsx`, `ContextualAuthModal.tsx`, `Modals.tsx`) to Clerk `oauth_google` (`auth/sso-callback`).
- Handle user-cancelled OAuth popups and network errors gracefully with retry state while preserving onboarding step data.
- Validate Clerk `HttpOnly`, `SameSite=Lax` session JWTs via server middleware on all protected Business `/api/*` endpoints.
- Look up Business Accounts by `clerk_user_id`:
  - Existing completed Business Account -> restore full `business_accounts` + `business_activity_preferences` and route to Business Dashboard.
  - Incomplete Business onboarding -> resume or complete `POST /api/business/onboarding`.

### 3.2 Recommended Neon PostgreSQL Schema
```sql
CREATE TABLE personal_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  session_token_hash TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone_e164 TEXT NOT NULL,
  preferred_contact TEXT NOT NULL CHECK (preferred_contact IN ('WhatsApp', 'Phone call')),
  country TEXT NOT NULL DEFAULT 'Zambia',
  province TEXT NOT NULL,
  city TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE personal_participation_ledger (
  personal_account_id UUID PRIMARY KEY REFERENCES personal_accounts(id) ON DELETE CASCADE,
  initial_allowance INTEGER NOT NULL DEFAULT 1 CHECK (initial_allowance = 1),
  used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0 AND used_count <= 1),
  associated_submission_id UUID,
  associated_submission_type TEXT CHECK (associated_submission_type IN ('BUY', 'SELL')),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED', 'CLOSED', 'EXPIRED')),
  deleted_or_expired_count INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE business_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT NOT NULL UNIQUE,
  google_email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone_e164 TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Zambia',
  province TEXT NOT NULL,
  city TEXT NOT NULL,
  classification TEXT NOT NULL CHECK (classification IN ('INDEPENDENT_AGENT', 'DEALERSHIP', 'OTHER')),
  business_name TEXT,
  classification_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  availability_schedule TEXT NOT NULL,
  operating_locations TEXT[] NOT NULL DEFAULT '{}',
  discovery_source TEXT NOT NULL,
  discovery_source_other TEXT,
  account_status TEXT NOT NULL DEFAULT 'active',
  terms_accepted_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE business_activity_preferences (
  business_account_id UUID PRIMARY KEY REFERENCES business_accounts(id) ON DELETE CASCADE,
  activity_direction TEXT NOT NULL CHECK (activity_direction IN ('BUY', 'SELL', 'BOTH')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE upgrade_claim_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  personal_account_id UUID NOT NULL REFERENCES personal_accounts(id),
  token_hash TEXT NOT NULL UNIQUE,
  claimed_by_business_id UUID REFERENCES business_accounts(id),
  expires_at TIMESTAMPTZ NOT NULL,
  claimed_at TIMESTAMPTZ
);
```

### 3.3 Personal Account Session & Allowance Enforcement
- `POST /api/personal/submissions`:
  - Validate normalized `+260` mobile number and submission fields.
  - Check existing anonymous HTTP-only `zavii_personal_session` cookie (and IP/device/phone abuse heuristics).
  - Run transactional check on `personal_participation_ledger`: if `used_count >= initial_allowance`, return `403 { code: 'PERSONAL_ALLOWANCE_EXHAUSTED' }` regardless of whether the previous submission is `ACTIVE`, `CLOSED`, `EXPIRED`, or deleted.
  - Require verified Cloudflare Turnstile token whenever repeat-phone/IP/device risk threshold is crossed; reject excessive bursts with `429`.
  - Issue `HttpOnly; SameSite=Lax; Secure` anonymous Personal session token so the user can return to edit/manage their single submission, review offers, and manage connections.
- `DELETE /api/personal/submissions/:id` & `PATCH /api/personal/submissions/:id/close`:
  - Mark submission closed/deleted and increment `deleted_or_expired_count`, **never decrementing `used_count`**.

### 3.4 Explicit Personal-to-Business Upgrade Linking
- When a Personal user clicks **Create Business Account** in `BusinessUpgradeModal`, `ConsumerDashboard`, or `ProfileOverviewSection`:
  - Issue a short-lived signed `upgrade_claim_token` tied to their active `zavii_personal_session`.
  - After Google OAuth completes in `BusinessAccountOnboarding`, submit the `upgrade_claim_token` explicitly to `POST /api/business/onboarding` to offer linking their existing Personal submission to their new Business Account.
  - **Never** match or merge Personal and Business records solely by `phone_e164`.

### 3.5 Unique Verified Contact Phone Rules (Business & Verified Profiles)
- Newly added phone numbers default to `phone_verified = false` (`pending_verification`) until confirmed via WhatsApp/SMS contact verification (distinct from login!).
- Maintain unique verified phone protection and `phone_transfer_requests` without leaking existing owner PII.

---

## 4. Phase 1 Mock Helpers to Remove in Phase 2

1. `src/components/auth/mockAuthStore.ts` (`EXISTING_BUSINESS_GOOGLE_EMAILS`, `buildMockSession`, `buildPersonalSession`, `buildBusinessSession`, `checkMockPersonalSubmissionAbuse`).
2. `Preview security check trigger` toggle and simulated CAPTCHA checkbox in `src/components/personal/PersonalAccountFlow.tsx`.
3. `Preview account scenarios` / `Preview Google OAuth outcomes` collapsible controls in `src/components/auth/AuthExperience.tsx`, `src/components/business/BusinessAccountOnboarding.tsx`, `src/components/ContextualAuthModal.tsx`, and `src/components/Modals.tsx` (`SignInModal`).
4. `SIMULATED_CLAIMED_ZAMBIAN_PHONES` and duplicate test helpers in `src/components/profile/profileDefaults.ts` and `src/components/profile/ProfileSectionsPrimary.tsx`.
5. Simulated `setTimeout` delays inside `src/components/auth/InlineAccountConnector.tsx`.
