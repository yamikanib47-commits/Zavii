# Zavii — Visual Context & Screen Index

> **Purpose:** Complete visual reference of Zavii's UI across public marketing, Personal and Business authentication/onboarding, buyer/seller dashboards, agent workflows, 3-stage public business profiles, demo wallet, and admin tools.  
> **Screenshots:** All 24 rendered captures live in [`./screenshots/`](./screenshots/) (captured from the running app at `1440×900` desktop, `390×844` mobile, and `fullPage` where scrollable forms/cards extend beyond the fold).

---

## Quick Architecture & Code Map

| Area | Primary Entry / Components | Related Screenshots |
| --- | --- | --- |
| **App Shell & Routing** | `src/App.tsx` | `01`–`04`, `13`–`21` |
| **Landing & Waitlist** | `src/components/landing/LandingPage.tsx`, `HeroShowcase.tsx`, `WaitlistSection.tsx`, `LandingModals.tsx` | `01`, `02`, `03` |
| **Public Browse** | `src/App.tsx`, `src/components/LeadCard.tsx`, `src/components/opportunities/OpportunitiesFilterPage.tsx` | `04` |
| **Personal Flow (No-Auth)** | `src/components/personal/PersonalAccountFlow.tsx`, `src/components/common/OpportunityTermsFields.tsx` | `05`, `06`, `07` |
| **Business Auth & Onboarding** | `src/components/auth/AuthExperience.tsx`, `src/components/GoogleSignInButton.tsx`, `src/components/business/BusinessAccountOnboarding.tsx` | `08`, `09` |
| **Consumer Dashboard** | `src/components/ConsumerDashboard.tsx`, `src/components/requests/RequestDetailAndEdit.tsx`, `src/components/offers/OfferDetailsAndNegotiation.tsx` | `10`, `11`, `12`, `12b`, `12c` |
| **Agent / Business Workspace** | `src/App.tsx`, `src/components/opportunities/OpportunityJourney.tsx`, `src/components/opportunities/OfferAndConnectionViews.tsx` | `13`, `14`, `15`, `16`, `17` |
| **3-Stage Public Business Profile** | `src/components/business/ExpandableBusinessProfile.tsx`, `src/components/business/PublicBusinessProfilePage.tsx`, `PublicBusinessProfileModal.tsx` | `11` (Stage 1), `18b` (Stage 2), `18` (Stage 3) |
| **Demo Wallet & Plans** | `src/components/wallet/WalletWorkspace.tsx`, `SubscriptionViews.tsx`, `BuyCreditsFlow.tsx`, `TransactionAndLedgerViews.tsx` | `19` |
| **Profile Hub** | `src/components/profile/ProfileHub.tsx`, `ProfileSectionsPrimary.tsx`, `ProfileSectionsAgent.tsx`, `ProfileSectionsAccount.tsx` | `12c`, `20` |
| **Admin Console** | `src/components/admin/AdminDashboard.tsx`, `AdminOverviewView.tsx`, `AdminMarketplaceViews.tsx`, `AdminOperationsViews.tsx` | `21` |
| **Phase 2 Handover Specs** | `src/docs/PHASE_2_*.md` | Architecture & backend integration notes |

---

## Design System & UX Guardrails

### Color Tokens (`src/index.css` & Tailwind classes)
- **Canvas Background:** `#F3F5F8` / `#F5F6FA`
- **Card Surface:** `#FFFFFF` with `1px` border `#E7EAF2` or `#DCE0EE`
- **Primary Ink / Dark Surfaces:** `#0F1633` (headings, dark search bar, dark sidebar tiles, active pill states)
- **Muted / Secondary Ink:** `#6E758A` / `#5C647A`
- **Mint Primary CTA:** `#66F7C2` (hover `#52ebb2`) with `#0F1633` text
- **Emerald Trust / Verified Accent:** `#118C5B` / `#0E7A50` (soft tint `#E8FAF3` / `#F4FBF8`)
- **Market Summary Card:** `#D8DCEC`

### Typography & Layout Patterns
- **Font:** `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- **Numeric Alignment:** Use `.tabular-nums` for ZMW (`K`) prices, reference codes (`REQ-*`, `OFF-*`, `ZAV-*`), counts, and timestamps.
- **Visual Rhythm:** `rounded-[20px]`–`rounded-[24px]` cards, `rounded-full` primary action buttons and compact filter/tab controls, crisp hairline borders, generous whitespace.
- **Copy Discipline:** Short, scannable labels and progressive disclosure (`Representing`, `Vehicle belongs to`, `Compensation` stay collapsed/minimal until selected). Avoid long paragraphs or instructional "word salad".

### Critical Domain & Privacy Boundaries
1. **Two Account Types Only (`Personal` vs `Business`):**
   - **Personal Accounts** are for occasional buyers/sellers (`PersonalAccountFlow` -> `ConsumerDashboard`). They must **not** require Google OAuth, email, or passwords. Phone numbers are private contact info only (never auth credentials, never shown publicly) and stay locked until an offer is accepted.
   - **Business Accounts** are for independent agents and dealerships (`AuthExperience` Google OAuth -> `BusinessAccountOnboarding` -> Agent Dashboard). They receive searchable public profiles and reputation records.
2. **3-Stage Public Business Profile (`ExpandableBusinessProfile` -> `PublicBusinessProfilePage`):**
   - **Stage 1 (Collapsed Bar):** Compact white row inside Request/Offer Details (`11`).
   - **Stage 2 (Expanded Green Card):** Green gradient card with rounded corners, monogram/avatar, Zavii Rank, stats, and `View Full Profile` CTA (`18b`). **Preserve this green gradient visual design.**
   - **Stage 3 (Full Public Profile Page):** Header summary card + `Overview`, `Requests`, and `Offers` tabs (`18`).
3. **Representation, Ownership & Open Compensation (`OpportunityTermsFields.tsx`):**
   - `Representing`: `Me` | `Someone else` (name, capacity, permission) | `Business` (name, capacity, permission).
   - `Vehicle belongs to` + `Vehicle source`: Shown on sell listings and agent offers (`Me` / `Someone else` / `Business / Dealership`; source `Owner` / `Dealership` / `Another agent` / `Other`).
   - `Compensation`: Optional/collapsible (`Commission %`, `Fixed fee`, `Negotiable`, `None`) with payer & trigger timing; negotiable via Counteroffer Composer (`11`) and updatable inside Connections (`17`).
4. **Preview / Demo Boundaries:**
   - Landing supports `Waitlist` vs `Live` launch mode toggle in the footer (`01` vs `02`).
   - Wallet & Membership (`19`) is explicitly labeled `DEMO PREVIEW` (simulated Mobile Money & provisional ZMW pricing).

---

## Screen Catalog

### 1. Public Marketing & Browse

| # | Screen | Viewport | Source Component(s) |
| --- | --- | --- | --- |
| `01` | [Landing — Waitlist Mode](#01-landing--waitlist-mode) | Desktop `1440×900` | `LandingPage.tsx`, `HeroShowcase.tsx`, `WaitlistSection.tsx` |
| `02` | [Landing — Live Mode](#02-landing--live-mode) | Desktop `1440×900` | `LandingPage.tsx`, `HeroShowcase.tsx` |
| `03` | [Landing — Live Mode (Mobile)](#03-landing--live-mode-mobile) | Mobile `390×844` | `LandingPage.tsx` |
| `04` | [Public Browse Open Requests](#04-public-browse-open-requests) | Desktop `1440×900` | `App.tsx`, `LeadCard.tsx` |

#### 01. Landing — Waitlist Mode
Default pre-launch landing view with `Waitlist` toggle active in the footer, hero value proposition, live preview collage, and inline early-access capture.  
![Landing Waitlist Desktop](./screenshots/01-landing-waitlist-desktop.png)

#### 02. Landing — Live Mode
Post-launch landing entry revealing direct CTAs: **Post a car wanted**, **Put a car up for sale**, **Create Business Account**, and **Log in**.  
![Landing Live Desktop](./screenshots/02-landing-live-desktop.png)

#### 03. Landing — Live Mode (Mobile)
Responsive mobile layout (`390×844`) preserving stacked hero hierarchy and full-width touch CTAs.  
![Landing Live Mobile](./screenshots/03-landing-live-mobile.png)

#### 04. Public Browse Open Requests
Unauthenticated browse view with dark location/vehicle/budget filter bar, body-type icon chips, request cards (`LeadCard`), and right market sidebar.  
![Public Browse Opportunities Desktop](./screenshots/04-browse-opportunities-desktop.png)

---

### 2. Personal Account & Business Auth / Onboarding

| # | Screen | Viewport | Source Component(s) |
| --- | --- | --- | --- |
| `05` | [Personal Buy — Step 2 & Representing](#05-personal-buy--step-2--representing) | Desktop `fullPage` | `PersonalAccountFlow.tsx`, `OpportunityTermsFields.tsx` |
| `06` | [Personal Sell — Step 2 & Ownership/Source](#06-personal-sell--step-2--ownershipsource) | Desktop `fullPage` | `PersonalAccountFlow.tsx`, `OpportunityTermsFields.tsx` |
| `07` | [Personal Buy — Step 3 Budget & Compensation](#07-personal-buy--step-3-budget--compensation) | Desktop `fullPage` | `PersonalAccountFlow.tsx`, `OpportunityTermsFields.tsx` |
| `08` | [Business Login (Google OAuth)](#08-business-login-google-oauth) | Desktop `1440×900` | `AuthExperience.tsx`, `GoogleSignInButton.tsx` |
| `09` | [Business Account Onboarding](#09-business-account-onboarding) | Desktop `1440×900` | `BusinessAccountOnboarding.tsx` |

#### 05. Personal Buy — Step 2 & Representing
No-signup split-card wizard with left dark context panel and `Representing` (`Someone else` expanded: person's name, capacity, permission).  
![Personal Buy Representing Desktop](./screenshots/05-personal-buy-representing-desktop.png)

#### 06. Personal Sell — Step 2 & Ownership/Source
Seller vehicle details plus progressive `Representing` and `Vehicle ownership & source` disclosures.  
![Personal Sell Ownership Desktop](./screenshots/06-personal-sell-ownership-desktop.png)

#### 07. Personal Buy — Step 3 Budget & Compensation
Budget input paired with collapsible `Compensation` selector (`Commission` expanded with rate/amount, payer, and trigger).  
![Personal Compensation Desktop](./screenshots/07-personal-compensation-desktop.png)

#### 08. Business Login (Google OAuth)
Minimalist Business sign-in experience centered on **Continue with Google** (with demo returning/new-user presets).  
![Business Login Desktop](./screenshots/08-business-login-desktop.png)

#### 09. Business Account Onboarding
Step 1 of Business setup choosing between Independent Agent and Car Dealership alongside profile details.  
![Business Onboarding Desktop](./screenshots/09-business-onboarding-desktop.png)

---

### 3. Personal Account Consumer Dashboard

| # | Screen | Viewport | Source Component(s) |
| --- | --- | --- | --- |
| `12` | [Consumer Dashboard — My Requests](#12-consumer-dashboard--my-requests) | Desktop `1440×900` | `ConsumerDashboard.tsx` |
| `12b` | [Consumer Dashboard — Edit Request](#12b-consumer-dashboard--edit-request) | Desktop `fullPage` | `RequestDetailAndEdit.tsx` |
| `10` | [Consumer Dashboard — Personalised Offers](#10-consumer-dashboard--personalised-offers) | Desktop `1440×900` | `ConsumerDashboard.tsx` |
| `11` | [Offer Details, Collapsed Profile Bar & Counteroffer](#11-offer-details-collapsed-profile-bar--counteroffer) | Desktop `fullPage` | `OfferDetailsAndNegotiation.tsx`, `ExpandableBusinessProfile.tsx` |
| `12c` | [Consumer Profile Hub (Private Personal Boundary)](#12c-consumer-profile-hub-private-personal-boundary) | Desktop `1440×900` | `ProfileHub.tsx`, `ProfileSectionsPrimary.tsx` |

#### 12. Consumer Dashboard — My Requests
Personal reference banner (`PER-*`, `Upgrade to Business Account →`), status filter pills, and single/active submission management cards.  
![Consumer My Requests Desktop](./screenshots/12-consumer-requests-desktop.png)

#### 12b. Consumer Dashboard — Edit Request
Full edit form preserving vehicle specs, validity window, `Representing`, and `Compensation` controls.  
![Consumer Edit Request Desktop](./screenshots/12b-consumer-request-edit-desktop.png)

#### 10. Consumer Dashboard — Personalised Offers
Incoming offers list with status filters (`All`, `Action needed`, `Counteroffer Sent`, `Accepted`, `Declined`, `Withdrawn`) and `+ Compare` / `Review offer` actions.  
![Consumer Offers Desktop](./screenshots/10-consumer-offers-desktop.png)

#### 11. Offer Details, Collapsed Profile Bar & Counteroffer
Shows key offer terms, **Stage 1 Collapsed Profile Bar** (`Chanda Mwansa · Mwansa Auto Connect`), locked contact indicator, and expanded **Suggest different terms** Counteroffer Composer with Compensation toggle and live comparison summary.  
![Consumer Offer Negotiation Desktop](./screenshots/11-consumer-offer-negotiation-desktop.png)

#### 12c. Consumer Profile Hub (Private Personal Boundary)
Personal profile management clearly marking `"Private Personal Account — no public profile or public phone number"` with upgrade prompt to Business Account.  
![Consumer Profile Desktop](./screenshots/12c-consumer-profile-desktop.png)

---

### 4. Business / Agent Workspace

| # | Screen | Viewport | Source Component(s) |
| --- | --- | --- | --- |
| `13` | [Agent Opportunities Feed (Desktop)](#13-agent-opportunities-feed-desktop) | Desktop `1440×900` | `App.tsx`, `LeadCard.tsx`, `ZaviiProCard.tsx` |
| `14` | [Agent Opportunities Feed (Mobile)](#14-agent-opportunities-feed-mobile) | Mobile `390×844` | `App.tsx`, `LeadCard.tsx` |
| `15` | [Submit Offer Form (Representation, Ownership, Compensation)](#15-submit-offer-form-representation-ownership-compensation) | Desktop `fullPage` | `OpportunityJourney.tsx`, `OpportunityTermsFields.tsx` |
| `16` | [Agent My Offers](#16-agent-my-offers) | Desktop `1440×900` | `OfferAndConnectionViews.tsx` |
| `17` | [Agent Connection Details & Agreement](#17-agent-connection-details--agreement) | Desktop `fullPage` | `OfferAndConnectionViews.tsx` |

#### 13. Agent Opportunities Feed (Desktop)
Top navigation (`Requests`, `My Offers`, `Connections`, `Wallet`, `Profile`), dark search bar, sort/category strip, request alerts toggle, opportunity cards, and sticky `Your market` + `ZAVII Pro` sidebar.  
![Agent Opportunities Desktop](./screenshots/13-agent-opportunities-desktop.png)

#### 14. Agent Opportunities Feed (Mobile)
Mobile workspace layout (`390×844`) with compact dark search summary, horizontal category scroller, inline `ZAVII Pro` card, and fixed 5-tab bottom navigation bar.  
![Agent Opportunities Mobile](./screenshots/14-agent-opportunities-mobile.png)

#### 15. Submit Offer Form (Representation, Ownership, Compensation)
Stage 2 offer submission showing request summary header, sender profile bar, `Representing` (`Business` selected), `How you can help`, `Vehicle belongs to` (`Someone else`), `Vehicle source` (`Owner`), proposed price, and collapsible `Compensation`.  
![Agent Opportunity Offer Desktop](./screenshots/15-agent-opportunity-offer-desktop.png)

#### 16. Agent My Offers
Agent-side offers list with status filters, negotiation round counts, and quick `Respond` / `Review offer` / `View details` CTAs.  
![Agent My Offers Desktop](./screenshots/16-agent-my-offers-desktop.png)

#### 17. Agent Connection Details & Agreement
Active connection workspace displaying unlocked counterparty contact buttons (`WhatsApp` + phone), `Representing` / `Vehicle belongs to` / `Vehicle source` metadata, interactive `Compensation agreement` (`Propose change` / `Leave unspecified` + activity log), 5-stage `Connection Progress` tracker, and completion/dispute actions.  
![Agent Connections Detail Desktop](./screenshots/17-agent-connections-detail-desktop.png)

---

### 5. 3-Stage Public Business Profile, Wallet & Admin

| # | Screen | Viewport | Source Component(s) |
| --- | --- | --- | --- |
| `18b` | [Expanded Green Profile Card (Stage 2 Anchor)](#18b-expanded-green-profile-card-stage-2-anchor) | Desktop `fullPage` | `ExpandableBusinessProfile.tsx` |
| `18` | [Full Public Business Profile Page (Stage 3)](#18-full-public-business-profile-page-stage-3) | Desktop `fullPage` | `PublicBusinessProfilePage.tsx` |
| `19` | [Agent Wallet & Membership (Demo Preview)](#19-agent-wallet--membership-demo-preview) | Desktop `fullPage` | `WalletWorkspace.tsx`, `SubscriptionViews.tsx` |
| `20` | [Agent Profile Hub](#20-agent-profile-hub) | Desktop `1440×900` | `ProfileHub.tsx`, `ProfileSectionsPrimary.tsx`, `ProfileSectionsAgent.tsx` |
| `21` | [Admin Dashboard](#21-admin-dashboard) | Desktop `1440×900` | `AdminDashboard.tsx`, `AdminOverviewView.tsx` |

#### 18b. Expanded Green Profile Card (Stage 2 Anchor)
The preserved green gradient expandable card showing business monogram, verified shield, classification & city, `Zavii Rank`, `Successful Offers`, `Confirmed Deals`, `Member Since`, experience rating, and `View Full Profile` CTA.  
![Expanded Green Profile Card Desktop](./screenshots/18b-expanded-green-profile-card-desktop.png)

#### 18. Full Public Business Profile Page (Stage 3)
Dedicated public profile page (`Overview`, `Requests`, `Offers` tabs) with top summary card, verification badges (`Identity Verified`, `Business Verified`), `People's Experience`, `Zavii Performance` metrics, and `Business Details`.  
![Public Business Profile Desktop](./screenshots/18-public-business-profile-desktop.png)

#### 19. Agent Wallet & Membership (Demo Preview)
`DEMO PREVIEW` header, dark balance/allowance card (`Weekly Agent Plan`, connection credits, daily limit), quick action bar, membership overview, and recent ZMW/credit ledger entries.  
![Agent Wallet Desktop](./screenshots/19-agent-wallet-desktop.png)

#### 20. Agent Profile Hub
Left categorized navigation (`My Profile`, `Professional Profile`, `Verification Centre`, `Wallet`, `Notifications`, `Security & Privacy`, `Help & Support`, `Legal & Consents`, `Account Management`) paired with business profile overview, completeness meter, public business identity summary, and setup checklist.  
![Agent Profile Hub Desktop](./screenshots/20-agent-profile-hub-desktop.png)

#### 21. Admin Dashboard
Operational overview with marketplace KPIs, requests/offers/connections charts, verification queues, and moderation/legal controls.  
![Admin Dashboard Desktop](./screenshots/21-admin-dashboard-desktop.png)
