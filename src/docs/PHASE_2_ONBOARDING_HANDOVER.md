# Zavii Phase 2 Handover — Plain Language & Guided Onboarding

**Target Owner:** Zo (Backend & Persistence Integration)  
**Scope:** Persisting user onboarding state, role-isolated tours, and contextual help tracking.

---

## 1. Current Phase 1 Behaviour (`localStorage` + React State)

- Guided tutorial definitions and role scopes live in:
  - `src/components/tutorial/tourTypes.ts`
  - `src/components/tutorial/tourDefinitions.ts`
  - `src/components/tutorial/GuidedTutorial.tsx`
- Currently, completion and skip states are persisted client-side under `localStorage` key **`zavii_onboarding_tours_v1`** keyed by `TourRole` (`'buyer' | 'seller' | 'agent'`), with an in-memory session guard (`dismissedSessionRolesRef` in `src/App.tsx`).
- First-time authenticated users automatically trigger their role-specific walkthrough:
  - `buyer` -> `buyer-dashboard` (5 steps)
  - `seller` -> `seller-dashboard` (5 steps)
  - Approved `agent` -> `agent-dashboard` (5 steps)
- Users can replay their walkthrough anytime from **Profile -> Help & Support -> Take a quick guided tour**, or launch section-level spotlight guides / contextual help panels using any `?` Help button.

---

## 2. Phase 2 Backend Replacement Checklist (Pin & Pass)

1. **Persist Onboarding Flags per Account**
   - Add an `onboardingCompleted` map (or per-role columns: `buyerTourCompletedAt`, `sellerTourCompletedAt`, `agentTourCompletedAt`) on the authenticated user profile record in the database.
   - Replace `hasCompletedRoleTour(role)`, `markRoleTourCompleted(role)`, and `resetRoleTour(role)` in `src/components/tutorial/tourTypes.ts` with API reads/writes synced with `AuthSession`.
2. **Cross-Device Sync**
   - Hydrate `AuthSession` onboarding completion flags at sign-in so users who complete or skip the walkthrough on mobile do not see it again on desktop (and vice versa).
3. **Analytics Events (Optional)**
   - Emit events on tour start, step completion, skip (`tourId`, `stepIndex`, `role`), and Help replay triggers to measure activation and drop-off points.
4. **Role Isolation Guard**
   - Preserve strict role isolation on backend-driven onboarding flags: buyers must only receive `buyer` tour status, sellers only `seller`, and agents only `agent` once `agentStatus === 'approved'`.
