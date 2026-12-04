# Zavii Phase 2 Handover — System-Wide UI States & Feedback ("Pin & Pass")

This document maps all Phase 1 client-side UI states, validation guards, account restrictions, and recovery paths to the real backend endpoints and webhooks Zo will implement in Phase 2.

All temporary client simulations are marked inline with `// PHASE 2 (Zo): ...`.

---

## 1. Shared UI State Primitives
**File:** `src/components/feedback/StatePrimitives.tsx`

- **Skeleton Loaders:** `CardListSkeleton`, `WalletSkeleton`, `AdminTableSkeleton`
  - **Phase 2 wiring:** Bind `isLoading` booleans to async query states (React Query / fetch hooks) for opportunity feeds, consumer requests/offers, wallet balances, and admin data tables.
- **Empty States:** `EmptyStateCard`
  - Explicitly distinguishes **zero items** (e.g., `"No requests yet"`, `"No offers yet"`, `"No saved opportunities yet"`, `"No transactions yet"`, `"No credit activity yet"`) from **empty filtered results** (e.g., `"No opportunities match your filters"`, `"No matching transactions"`) with one-click filter reset or primary creation CTAs.
- **Error & Retry States:** `InlineErrorAlert`, `ErrorStateCard`
  - **Phase 2 wiring:** Map HTTP `4xx/5xx` responses and network timeouts to plain-language messages and pass the re-fetch function to `onRetry`. Never expose stack traces or raw status codes.
- **Account Restriction & Access Banners:** `AccessRestrictionBanner`, `AccessRestrictedCard`
  - Kinds supported: `'unverified' | 'restricted' | 'suspended' | 'pending-agent' | 'zero-credits' | 'inactive-membership'`.
- **Unavailable / Deleted Record Recovery:** `UnavailableContentCard`
  - Rendered whenever deep links (notifications, stale selection IDs, deleted/archived records) point to a missing request, offer, connection, or wallet receipt.
- **Dev / Preview State Controls:** `DevStatePreviewMenu` (`isStatePreviewEnabled`)
  - Only rendered when `import.meta.env.DEV` is true or `?previewStates` is present in the URL (never shown in normal production UI). Allows demonstrating `Loading`, `Load error`, and `Retry / Reset` in `App.tsx`, `ConsumerDashboard.tsx`, and `AdminDashboard.tsx`.
  - **Phase 2 wiring:** Remove `DevStatePreviewMenu` once real API loading/error states are connected.

---

## 2. Authentication, Contact Phone Status & Account Status
**Files:**
- `src/types/leads.ts` (`AccountRestrictionStatus`, `PhoneVerificationStatus`, `PhoneTransferStatus`, `AuthSession`)
- `src/components/GoogleSignInButton.tsx`, `src/components/ContextualAuthModal.tsx`, `src/components/Modals.tsx` (`SignInModal`)
- `src/components/BuyerRequestFlow.tsx`, `src/components/SellerRequestFlow.tsx`, `src/components/AgentOnboardingFlow.tsx`
- **Dedicated Auth Handover:** See `src/docs/PHASE_2_AUTH_PHONE_HANDOVER.md` for full Clerk + Google OAuth, contact phone verification state machine, duplicate protection, ownership transfer, and recovery specifications.

- **Validation implemented:**
  - Zambian 9-digit mobile normalization and validation (`src/utils/phoneValidation.ts` strips optional `+260`/`260` country code and trunk `0` before validating a strict 9-digit Zambian mobile prefix for contact phone fields), email format validation, required business/NRC fields, and `noValidate` forms with `InlineErrorAlert`.
- **Phase 2 wiring (`// PHASE 2 (Zo)`):**
  - `ContextualAuthModal.tsx` / `Modals.tsx`: Replace simulated `Continue with Google` triggers with Clerk + Google OAuth session handling.
  - Return authoritative `accountStatus` (`'active' | 'unverified' | 'restricted' | 'suspended'`) and `phoneVerificationStatus` (`'not_added' | 'pending_verification' | 'verified'`) from the backend session endpoint.
  - Remove the Phase 1 preview quick-sign-in shortcuts in `ContextualAuthModal.tsx` and error-preview button in `Modals.tsx`.

---

## 3. Opportunities, Saved Shortlist & Filter States
**Files:** `src/App.tsx`, `src/components/LeadCard.tsx`, `src/components/opportunities/OpportunityJourney.tsx`, `src/components/opportunities/OpportunitiesFilterPage.tsx`

- **Saved Opportunities:** `savedOpportunityIds` toggled via bookmark button on `LeadCard` and `OpportunityJourney`, filterable via `"Saved (N)"` on both public explorer (`browse-opportunities`) and Agent Workspace (`agent-dashboard`).
  - **Phase 2 wiring:** Persist bookmarks via `POST /api/opportunities/:id/save` and `DELETE /api/opportunities/:id/save`.
- **Opportunity Feed Refresh & Errors:** `isLoadingOpportunities`, `opportunitiesLoadError`, `handleRefreshOpportunities` — shared across both Public Explorer (`browse-opportunities`, using 2-column `CardListSkeleton` + `ErrorStateCard`) and Agent Workspace (`agent-dashboard`).
  - **Phase 2 wiring:** Replace the `setTimeout` refresh simulation and `DevStatePreviewMenu` in `App.tsx` with the live opportunity feed endpoint.
- **Inactive & Restricted Guardrails:**
  - Opportunities marked `Paused`, `Expired`, or `Closed` disable offer creation and display status-aware recovery (`"Back to opportunities"`).
  - Unverified/restricted/suspended agents or agents with inactive/expired memberships see `AccessRestrictionBanner` and actionable navigation (`Verify account`, `Renew plan`, `Contact support`).

---

## 4. Consumer & Agent Request / Offer / Connection Lifecycles
**Files:** `src/components/ConsumerDashboard.tsx`, `src/components/requests/RequestDetailAndEdit.tsx`, `src/components/offers/OfferDetailsAndNegotiation.tsx`, `src/components/opportunities/OfferAndConnectionViews.tsx`

- **Request Lifecycle:**
  - Create, inspect, edit (`RequestEditForm` with `isSaving` + `InlineErrorAlert`), pause, reactivate, renew, close, and delete.
  - Missing `selectedRequestId` resolves cleanly to `UnavailableContentCard` (`"Return to requests"`).
- **Offer & Negotiation Lifecycle:**
  - Counteroffer form validates numeric vehicle price/commission and guards acceptance/countering when `accountStatus !== 'active'`, `credits <= 0` (agents), or `membershipStatus` is `Expired`/`Cancelled`.
  - Terminal offer states (`Declined`, `Withdrawn`, `Expired`, `Accepted`) replace dead action bars with recovery actions (`"Browse Opportunities"`, `"Back to Offers"`).
- **Connection Lifecycle:**
  - Missing `selectedConnectionId` renders `UnavailableContentCard`.
  - Milestone transitions show inline processing feedback (`updatingStage` + `"Stage updated..."` banner).
  - Cancelled connections display recovery banners (`"Review offers"`, `"Browse opportunities"`).
  - `Report an Issue` modal validates non-empty details and shows `Loader2` + `ActionFeedback` confirmation.
  - **Phase 2 wiring:** Enforce credit deduction (`1 credit` per accepted connection) server-side in a DB transaction when an offer transitions to a Connection; reject with `402/409` if credits are `0` or membership is inactive.

---

## 5. Wallet, Subscriptions & Receipts
**Files:** `src/components/wallet/WalletWorkspace.tsx`, `src/components/wallet/BuyCreditsFlow.tsx`, `src/components/wallet/TransactionAndLedgerViews.tsx`

- **Loading & Retry:** Uses `WalletSkeleton` during refresh and `ErrorStateCard` (`"Retry"` / `"Contact support"`) on load failures.
- **Unavailable Receipt:** Navigating to `tx-detail` for a non-existent `txId` shows `UnavailableContentCard` instead of silently failing.
- **Empty & Filtered Lists:** `TransactionHistoryView` and `CreditLedgerView` distinguish empty ledgers from filtered empty views via `EmptyStateCard`.
- **Membership Sync:** `onSubscriptionStatusChange` propagates `Active / Expired / Cancelled` back to `App.tsx` so marketplace restrictions update immediately.
- **Phase 2 wiring:** Replace `Preview states` triggers (`Loading skeleton`, `Load failure (Retry)`) and simulated MTN/Airtel mobile-money webhooks with real payment gateway polling/webhooks.

---

## 6. Profile Hub & Verification Centre
**Files:** `src/components/profile/ProfileHub.tsx`, `src/components/profile/ProfileSectionsPrimary.tsx`, `src/components/profile/ProfileSectionsAgent.tsx`

- **Overview Restriction Notice:** Displays `AccessRestrictionBanner` at the top of `ProfileOverviewSection` when `session.accountStatus !== 'active'`.
- **Form Validation & Saving Indicators:** `PersonalInfoSection`, `ContactInfoSection`, `BuyerPreferencesSection`, `SellerProfileSection`, `AgentProfessionalSection`, and `AgentSpecialisationsSection` validate inputs inline (`InlineErrorAlert`) and disable submit controls with `Loader2` during save.
- **Verification Uploads:** `VerificationCentreSection` validates file size (`<= 10 MB`), provides retryable error feedback (`InlineErrorAlert`), and includes a Phase 1 `"Mark verified (Preview)"` helper.
  - **Phase 2 wiring:** Upload NRC/PACRA files to signed cloud storage and remove the `"Mark verified (Preview)"` button once admin KYC approval webhooks update `accountStatus`.

---

## 7. Admin Console
**Files:** `src/components/admin/AdminDashboard.tsx`, `src/components/admin/AdminPrimitives.tsx`

- **Section Refresh & Table Loading:** Header refresh button triggers `AdminTableSkeleton`; `DevStatePreviewMenu` triggers simulated loading/error states in dev/preview; `DataTable` supports `isLoading`, `error`, and `onRetry` props.
- **Phase 2 wiring:** Connect `handleRefreshSection` and table queries to paginated admin endpoints and remove simulated `setTimeout` delays and `DevStatePreviewMenu`.
