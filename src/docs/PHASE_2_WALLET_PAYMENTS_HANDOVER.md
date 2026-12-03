# Zavii Phase 2 Handover — Wallet, Credits & Membership Payments

**Target Owner:** Zo (Backend, Billing & Lipila Integration)  
**Scope:** Replacing simulated Phase 1 wallet previews and provisional pricing with live Mobile Money billing, verified credit ledgers, and persistent transaction records.

---

## 1. Current Phase 1 Behaviour (Simulated Preview)

- All Wallet & Membership components reside in `src/components/wallet/`:
  - `walletTypes.ts` — provisional plans (`free`, `weekly`, `biweekly`, `monthly`), credit packs (`K5` per credit provisional), and mock ledger/transaction seeds.
  - `WalletWorkspace.tsx` — main wallet container with local React state for `plans`, `subscription`, `transactions`, `ledger`, and `credits` synced with `App.tsx`.
  - `BuyCreditsFlow.tsx` — multi-step simulated checkout (`select` -> `summary` -> `method` -> `processing` -> `result`) with explicit Demo Preview indicators, demonstration-only phone input, and test buttons for `Confirm`, `Pending`, and `Timeout / Failed`.
  - `SubscriptionViews.tsx` — upgraded 4-tier comparison cards (`PlansComparisonView`) with `Edit plan rates` prototype override and `ManageSubscriptionView` (`current`, `change`, `cancel`, `cancelled`).
  - `TransactionAndLedgerViews.tsx` — preview transaction filters, sample receipts, and credit ledger table.
- All prices (`K5/credit`, `K25/7d`, `K45/14d`, `K85/30d`) are explicitly marked as **provisional** until final rates are confirmed.

---

## 2. Phase 2 Backend Replacement Checklist (Pin & Pass)

1. **Final Subscription Prices & Billing Rules**
   - Replace hardcoded `INITIAL_SUBSCRIPTION_PLANS` and `CREDIT_PACKAGES` with server-configured pricing tables (ZMW).
   - Remove the Phase 1 `Edit plan rates` (`editingSamples`) prototype control and `Demo Preview` indicators once live billing is active.
   - Define exact billing rules: prorating or next-cycle switching for upgrades/downgrades, grace windows for `Expiring Soon` -> `Expired`, and daily connection unlock reset schedules (`CAT` / `Africa/Lusaka` midnight).

2. **Real Mobile Money Payment Integration through Lipila**
   - Connect `BuyCreditsFlow.tsx` and subscription checkout actions (`Renew`, `Switch Plan`) to server-side endpoints that initiate **Lipila Mobile Money collections** for `MTN MoMo`, `Airtel Money`, and `Zamtel Kwacha`.
   - Validate and normalize Zambian MSISDN numbers (`+260 9X / 7X ...`) server-side before dispatching Lipila collection requests; remove the Phase 1 demonstration phone input notice.
   - Keep vehicle payments strictly off-platform; Zavii only processes platform credit purchases and agent memberships.

3. **Server-Side Payment Confirmation**
   - Replace the manual Phase 1 simulation buttons (`Check payment status`, `Simulate pending delay`, `Simulate failure / timeout`) with:
     - Verified **Lipila webhook handler** (signature/secret validation + idempotency key per external reference).
     - Authenticated status-polling endpoint (`GET /api/wallet/payments/:ref/status`) for the `processing` and `pending` screens.
   - Enforce duplicate-purchase guards while a transaction remains `Pending`.

4. **Actual Credit Allocation & Deduction**
   - Store an **append-only credit ledger** (`credit_ledger`) backed by database transactions (`SELECT ... FOR UPDATE` or atomic increment/decrement).
   - Grant purchased + promotional credits **only** after server-verified Lipila `Successful` confirmation.
   - Deduct 1 credit atomically when unlocking a connection, enforce promotional credit expiry windows, and record automated reversals (`Refund / Reversal`) when eligible.

5. **Subscription Activation, Renewal & Expiry**
   - Persist `subscription` state (`planId`, `status`, `startDate`, `nextRenewalDate`, `usedToday`, `autoRenew`, `cancelReason`) per agent account.
   - Drive `Active` -> `Expiring Soon` -> `Expired` / `Cancelled` transitions server-side via scheduled jobs and Lipila renewal charges.
   - Enforce `dailyAllowance` limits server-side when agents unlock buyer/seller contacts.

6. **Persistent Transaction History & Receipts**
   - Persist `WalletTx` records with real Lipila provider references (`externalRef`), Zavii receipt numbers (`RCT-...`), and timestamps.
   - Serve `TransactionHistoryView` and `TransactionDetailView` from paginated API queries scoped to the authenticated agent, and generate authoritative downloadable PDF/text receipts server-side.
