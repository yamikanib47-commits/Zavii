# Zavii Phase 2 Handover — Authentication, Onboarding & Contact Phone Identity

**Target Engineer:** Zo (Phase 2 Backend & Database Implementation)  
**Scope:** Real Clerk authentication (Email/Password + Google OAuth), session management, account creation & existing-account recognition, password recovery, user interest persistence, role & permission assignment, and independent contact phone storage, verification & duplicate protection.  
**Phase 1 Status:** Completed as frontend UI/UX with mock accounts and local state on the `ui-ux` branch structure. Temporary Phase 1 preview controls and mock email/phone lists are documented below for replacement.

---

## 1. Mental Model & Core Boundary

Zavii separates **authentication identity** from **profile contact channels** and **marketplace roles**:

1. **Email & Password or Google OAuth authenticates the user** (`Clerk`):
   - **Sign-Up Journey (`auth-signup` -> `auth-onboarding`):**
     1. Screen 1 (`Welcome / Intent Selection`): user selects one or more interests (`buyer`, `seller`, `agent`) or skips.
     2. Screen 2 (`Create Account`): user creates an account via **Email + Password** or **Continue with Google**.
     3. Screen 3 (`First-Time User Onboarding`): user sees their carried-over interests and chooses where to start without being forced through phone or lengthy profile forms first.
   - **Dedicated Login Journey (`auth-login` + `auth-forgot`):**
     - Returning users sign in directly via Email + Password or Google OAuth and route straight to their existing dashboard (`consumer-dashboard` or `agent-dashboard`) or preserved contextual destination — never through registration/intent selection.
   - **No Phone Login / No Auth OTP:** Phone numbers must **never** be used to sign in, look up an auth session, reset account access, or trigger login OTPs.

2. **Phone numbers are contact information only**:
   - Used strictly for agreed vehicle connections (`WhatsApp` / `Phone call`) after offer acceptance.
   - Never returned on public endpoints or pre-acceptance cards/offers.

---

## 2. Phase 1 UI Files & Components

- `src/components/auth/AuthExperience.tsx` — Dedicated 3-screen Sign-Up flow (`signup-intent`, `signup-account`, `onboarding`), independent Login (`login`), and Password Recovery (`forgot-password`).
- `src/components/auth/mockAuthStore.ts` — Phase 1 mock email directory, validation rules, and scenario builders (replace with Clerk APIs in Phase 2).
- `src/components/auth/InlineAccountConnector.tsx` — Shared inline Email/Password + Google OAuth connector used inside request/onboarding wizards.
- `src/components/ContextualAuthModal.tsx` — Contextual mid-journey auth modal (accept offer, view offers, agent opportunity gate).
- `src/components/Modals.tsx` (`SignInModal`) — Agent workspace modal login.
- `src/components/GoogleSignInButton.tsx` — Reusable Google OAuth button.
- `src/components/BuyerRequestFlow.tsx`, `src/components/SellerRequestFlow.tsx`, `src/components/AgentOnboardingFlow.tsx` — Multi-step request & agent application wizards.
- `src/components/profile/ProfileSectionsAccount.tsx` (`SecurityPrivacySection`) — Displays connected Email/Password or Google OAuth method independently from contact phone status.

---

## 3. Phase 2 Implementation Requirements (Zo)

### 3.1 Clerk Email & Password Authentication
- Wire `Create Account` (`AuthExperience.tsx`, `InlineAccountConnector.tsx`) to Clerk `signUp.create({ emailAddress, password })` and email verification if configured.
- Wire `Log In` (`AuthExperience.tsx`, `ContextualAuthModal.tsx`, `Modals.tsx`) to Clerk `signIn.create({ identifier: email, password })`.
- Enforce server-side password policy (minimum 8 characters, mixed character types) and surface clear validation messages for weak passwords and incorrect credentials.

### 3.2 Google OAuth Integration
- Connect `Continue with Google` (`GoogleSignInButton`) to Clerk's Google OAuth strategy (`oauth_google`) with proper redirect/callback URLs (`auth/sso-callback`).
- Handle OAuth cancellation (`oauth-error` / user closed popup) and transient network failures gracefully with retry UI and intact form state.

### 3.3 Session Management
- Rely on Clerk session tokens (`HttpOnly`, `SameSite=Lax`, short-lived JWT + rotating refresh session).
- Validate Clerk JWT / session server-side via middleware on all protected `/api/*` routes.
- Reject unauthenticated or expired sessions cleanly (`401`) so the client restores login without losing intended destination context (e.g., pending offer acceptance).

### 3.4 Account Creation & Existing Account Recognition
- **Duplicate Email on Sign-Up:** When registering with an email already belonging to an existing account (via Email/Password or Google), return a conflict (`409` / Clerk `form_identifier_exists`) and offer direct switching to **Log in**.
- **Google Account Already Linked:** When a user selects `Continue with Google` on the Sign-Up screen using a Google identity that already has a Zavii account, recognise the existing account and sign them straight into their returning experience (or guide them cleanly into Login without creating a duplicate account).
- **Returning vs New User Branching:**
  - Look up user by `clerk_user_id` (and verified primary `email`).
  - Returning user: restore authoritative `role`, `interests`, `agent_status`, `account_status`, and `phone_verification_status`, bypassing first-time intent/onboarding screens.
  - New user: create database user record (`email_verified`, `phone_verification_status = 'not_added'`), persist initial `interests[]`, and transition to onboarding completion.

### 3.5 Password Recovery
- Connect `Forgot password?` (`auth-forgot` in `AuthExperience.tsx` and `ContextualAuthModal.tsx`) to Clerk's reset-password email flow (`strategy: 'reset_password_email_code'` or magic link).
- Ensure reset confirmation copy never leaks whether an arbitrary email exists beyond standard anti-enumeration security guidance.

### 3.6 User Interest Persistence
- Persist `interests` selected on Sign-Up Screen 1 (`buyer`, `seller`, `agent`, multi-select) in the `users` table (e.g. `interests text[] NOT NULL DEFAULT '{buyer}'`).
- Sync updates made on Screen 3 (`You're in` onboarding adjustment pills) via `PATCH /api/users/me/interests` so returning sessions remember multi-intent preferences without locking users into a single role permanently.

### 3.7 Role & Permission Assignment
- **Server-authoritative roles (`role`: `'buyer' | 'seller' | 'agent'`):**
  - Never allow client requests to self-promote `agent_status` to `'approved'` or `role` to `'admin'`.
  - Selecting `'agent'` interest during sign-up only indicates intent; sending offers and accessing the private agent workspace remain gated until an administrator sets `agent_status = 'approved'` after reviewing `AgentOnboardingFlow` verification details.
  - Buyers and sellers can switch between buying/selling flows freely while preserving their respective requests, offers, and connections.

### 3.8 Independent Contact Phone Storage
- Store contact phone numbers in `users.phone_number` (normalized E.164 `+260XXXXXXXXX`), completely decoupled from `clerk_user_id` and `email`.
- Validate Zambian mobile numbers server-side using the same rules as `src/utils/phoneValidation.ts`.
- Never require a phone number during account registration (`auth-signup`) — users can enter Zavii with Email/Password or Google alone and add a phone number later when submitting a request, applying as an agent, or editing Profile.
- Update `/api/requests/guest` in `server.ts` to verify the authenticated Clerk session rather than legacy unauthenticated guest OTP checks, while keeping server-side legal consent logging linked to `user_id`.

### 3.9 Phone Verification & Duplicate Protection
- **Never auto-verify:** Newly added or edited phone numbers always start with `phone_verified = false` and `phone_verification_status = 'pending_verification'`. Transition to `'verified'` only after a completed SMS/WhatsApp verification challenge.
- **Unique Active Verified Phone Index:**
  ```sql
  CREATE UNIQUE INDEX uniq_active_verified_phone
  ON users (phone_number)
  WHERE phone_verified = true AND phone_verification_status = 'verified' AND phone_number IS NOT NULL;
  ```
- **Duplicate Phone Protection & Transfer Privacy:**
  - When `POST /api/profile/phone` detects an already-verified number on another account, return `409 Conflict` (`{ code: 'PHONE_ALREADY_CLAIMED', transferEligible: true }`) **without** exposing owner PII.
  - Support `phone_transfer_requests` (`transfer` and `lost_access_recovery`) where only the original authenticated owner (`current_owner_user_id`) or Trust & Safety admin can release/transfer the number transactionally.

---

## 4. Phase 1 Mock Helpers to Remove in Phase 2

1. `src/components/auth/mockAuthStore.ts` (`EXISTING_REGISTERED_EMAILS`, `buildMockSession`, `lookupMockScenarioByEmail`, simulated password checks).
2. Collapsible `Preview auth edge cases` and `Preview account scenarios` sections in `AuthExperience.tsx`, `ContextualAuthModal.tsx`, and `Modals.tsx` (`SignInModal`).
3. `SIMULATED_CLAIMED_ZAMBIAN_PHONES` and `Test duplicate (+260 97 555 0199)` in `src/components/profile/profileDefaults.ts` and `src/components/profile/ProfileSectionsPrimary.tsx`.
4. Simulated `setTimeout` triggers inside `InlineAccountConnector.tsx`.
