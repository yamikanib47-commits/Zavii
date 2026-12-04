import { LegalDocumentRecord } from '../types/legal';

export const DRAFT_LEGAL_NOTICE =
  'DRAFT FOR LEGAL REVIEW — Prepared for review by a qualified Zambian legal practitioner. Not yet legally approved for final commercial reliance without formal Zambian legal sign-off.';

export const INITIAL_LEGAL_DOCUMENTS: LegalDocumentRecord[] = [
  {
    id: 'terms',
    title: 'Terms & Conditions',
    shortTitle: 'Terms & Conditions',
    audience: 'All Zavii Users (Buyers, Sellers, Dealers & Agents)',
    activeVersion: '1.0',
    updatedAt: '2026-11-01T08:00:00.000Z',
    versions: [
      {
        version: '1.0',
        publishedAt: '2026-11-01T08:00:00.000Z',
        publishedBy: 'Zavii Legal Draft Team',
        requiresReacceptance: true,
        changeNote: 'Initial draft Terms & Conditions for Zambia vehicle coordination marketplace.',
        draftDisclaimer: DRAFT_LEGAL_NOTICE,
        summaryPoints: [
          'Zavii connects car buyers, sellers, dealers, and independent agents — it is not a dealership, bank, or vehicle owner.',
          'All vehicle details, budgets, asking prices, and offers must be honest, accurate, and authorised.',
          'Phone numbers remain private until both parties confirm an offer and agree commission terms.',
          'Purchase funds and user commissions are settled directly between the relevant parties, not guaranteed by Zavii.',
          'Governed by the laws of the Republic of Zambia.',
        ],
        sections: [
          {
            heading: '1. About Zavii and How It Operates',
            body: 'Zavii is a vehicle transaction coordination platform operating in the Republic of Zambia. Zavii enables car buyers to post vehicles they are looking for, vehicle owners and authorised sellers to list vehicles for sale, and verified dealers or independent agents to submit offers and sourcing proposals. Zavii follows a structured three-stage process: Request, Offer, and Connection. Zavii does not own, inspect, store, buy, or sell vehicles, and is not a party to any vehicle sale agreement between users.',
          },
          {
            heading: '2. Eligibility and Account Registration',
            body: 'To use Zavii you must be at least 18 years old and legally capable of entering agreements under Zambian law. Buyers and sellers sign in using Google and provide a valid Zambian contact phone number for agreed connections. Dealers and independent agents must sign in with Google, provide a contact phone number and identity documentation (such as NRC, Passport, or PACRA certificate where applicable), and receive Zavii approval before accessing active marketplace requests.',
          },
          {
            heading: '3. User Responsibilities & Accuracy of Information',
            body: 'Every user must provide truthful, complete, and up-to-date information. Buyers must submit genuine budgets and requirements. Sellers must accurately state mileage, year, condition, duty/registration status, and confirm they own or hold written authority to sell the vehicle. Dealers and agents must only submit genuine offers for vehicles they can legitimately source or supply.',
          },
          {
            heading: '4. Buyer, Seller, Dealer & Agent Duties',
            body: 'Buyers and sellers remain responsible for physically inspecting vehicles, verifying Zambia Revenue Authority (ZRA) duty clearance and Road Transport and Safety Agency (RTSA) registration documents, and conducting safe viewings. Dealers and independent agents must act honestly, honour quoted vehicle prices and timelines, and disclose whether they hold direct stock or are sourcing through a third party.',
          },
          {
            heading: '5. Offers, Acceptance & Connections',
            body: 'Submitting an offer does not create a binding sale contract. A Zavii Connection is only established when an offer and its accompanying Offer Acceptance Agreement (including proposed vehicle price, agreed commission, payer, and timing) are reviewed and confirmed. Only upon establishing a Connection are direct contact details unlocked between the matched parties.',
          },
          {
            heading: '6. Commission Arrangements',
            body: 'Commission terms proposed on Zavii serve as transparent commercial arrangements agreed between the relevant parties before a Connection is opened. Any change to an agreed commission after a Connection is created must be mutually agreed by the relevant parties. See the Zavii Commission Policy for full details.',
          },
          {
            heading: '7. Platform Subscriptions & Connection Credits',
            body: 'Zavii may offer agent membership plans (such as Zavii Pro) and pay-as-you-go connection credits in Zambian Kwacha (ZMW). Browsing opportunities and submitting offers do not consume connection credits unless explicitly stated. Connection credits are applied when establishing or unlocking eligible Connections according to your plan terms.',
          },
          {
            heading: '8. Payments & Refunds',
            body: 'Fees paid to Zavii for subscriptions or connection credit bundles grant access to platform coordination features. Subscription payments are generally non-refundable once the billing period begins, except where required by Zambian law or where a technical error or verified invalid request justifies a credit reversal under Zavii review.',
          },
          {
            heading: '9. Prohibited Conduct, Fraud & Impersonation',
            body: 'Users must not post fake requests, inflate prices deceitfully, impersonate another buyer, seller, or dealership, submit spam offers, harass other users, or attempt to bypass Zavii connection rules to harvest user contacts. Violations are governed by our Acceptable Use Policy.',
          },
          {
            heading: '10. Disputes Between Users',
            body: 'Zavii provides milestone tracking and a dispute support channel to record reported issues and review recorded Offer Acceptance Agreements. However, Zavii is not an arbitrator of vehicle defects, title claims, or unpaid private commissions, and strongly advises parties to verify original documents and sign written vehicle sale agreements at handover.',
          },
          {
            heading: '11. Suspension & Termination',
            body: 'Zavii may suspend, restrict, or terminate any account or block phone numbers suspected of fraud, false vehicle claims, abusive behaviour, or breach of these Terms. Completed connection and consent records may be retained for compliance and dispute reference.',
          },
          {
            heading: '12. Limitation of Liability & Platform Availability',
            body: 'To the fullest extent permitted by Zambian law, Zavii provides the platform on an "as-is" and "as-available" basis and does not guarantee uninterrupted access, successful vehicle sales, buyer financing, or payment of commissions between users. Zavii is not liable for indirect losses, vehicle defects, or private financial disputes between users.',
          },
          {
            heading: '13. Amendments, Governing Law & Jurisdiction',
            body: 'Zavii may update these Terms from time to time. When material updates are published, users will be notified and asked to re-confirm acceptance before continuing affected platform actions. These Terms are governed by the laws of the Republic of Zambia, and any disputes relating to Zavii shall be subject to the courts of Zambia.',
          },
        ],
      },
    ],
  },
  {
    id: 'commission',
    title: 'Commission Policy',
    shortTitle: 'Commission Policy',
    audience: 'Buyers, Sellers, Dealers & Independent Agents',
    activeVersion: '1.0',
    updatedAt: '2026-11-01T08:00:00.000Z',
    versions: [
      {
        version: '1.0',
        publishedAt: '2026-11-01T08:00:00.000Z',
        publishedBy: 'Zavii Legal Draft Team',
        requiresReacceptance: true,
        changeNote: 'Initial draft Commission Policy defining transparent fee agreements and disclaimers.',
        draftDisclaimer: DRAFT_LEGAL_NOTICE,
        summaryPoints: [
          'Indicative commission figures on requests are starting guidance only — final commission is negotiated via offers.',
          'Both parties confirm the exact commission amount, who pays it, and when it is payable before connecting.',
          'Agreed commissions can only be changed later by mutual agreement between the relevant parties.',
          'Zavii records the agreed commission terms for transparency, but does not collect, hold, or guarantee commissions between users.',
        ],
        sections: [
          {
            heading: '1. Indicative Guidance vs. Agreed Commission',
            body: 'Vehicle requests on Zavii may display an indicative commission figure or percentage (for example, K6,500 or 3%). Indicative amounts help agents assess an opportunity, but they are not binding until an agent submits a specific offer and the requester accepts the Offer Acceptance Agreement.',
          },
          {
            heading: '2. Proposals & Negotiation',
            body: 'Agents and dealers state their proposed commission (fixed Kwacha amount or percentage of the agreed vehicle price) alongside their proposed vehicle price or sourcing plan. Buyers and sellers may compare multiple offers before accepting one.',
          },
          {
            heading: '3. Mutual Acceptance & Recording',
            body: 'Before a Zavii Connection opens, the Offer Acceptance Agreement displays: (a) the vehicle/request details, (b) the proposed vehicle price, (c) the agreed commission, (d) who is responsible for paying the commission (Buyer, Seller, or shared), and (e) when commission becomes payable. Zavii records separate dated consent confirmations for the requester and the agent.',
          },
          {
            heading: '4. Changes to Agreed Commission',
            body: 'Once recorded, neither party may unilaterally alter the agreed commission rate or amount. If vehicle pricing changes materially during inspection or negotiation, any adjustment to the agent commission must be mutually agreed in writing between the relevant parties.',
          },
          {
            heading: '5. Responsibility for Payment & Timing',
            body: 'Commission is normally payable only upon successful completion of the vehicle transaction (such as payment and physical handover/transfer of registration documents), unless another milestone is clearly stated in the Offer Acceptance Agreement. The party identified as the Commission Payer is solely responsible for paying the agent directly.',
          },
          {
            heading: '6. Zavii’s Role & Commission Disclaimer',
            body: 'Zavii provides the digital record of what the parties agreed at the time of connection. IMPORTANT: Zavii does not hold vehicle purchase funds in escrow, does not invoice or collect commissions on behalf of agents, and does not guarantee or pay commissions between buyers, sellers, dealers, or agents.',
          },
          {
            heading: '7. Handling Commission Disputes',
            body: 'If a disagreement arises regarding an agreed commission or completed transaction, either party may report the issue from the Connection Details page. Zavii support may provide timestamped records of the Offer Acceptance Agreement and milestone history to assist both parties, and may restrict accounts engaged in bad-faith commission avoidance.',
          },
        ],
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    shortTitle: 'Privacy Policy',
    audience: 'All Visitors, Guests & Registered Users in Zambia',
    activeVersion: '1.0',
    updatedAt: '2026-11-01T08:00:00.000Z',
    versions: [
      {
        version: '1.0',
        publishedAt: '2026-11-01T08:00:00.000Z',
        publishedBy: 'Zavii Legal Draft Team',
        requiresReacceptance: true,
        changeNote: 'Initial draft Privacy Policy for review under the Zambia Data Protection Act.',
        draftDisclaimer: DRAFT_LEGAL_NOTICE,
        summaryPoints: [
          'We collect only personal, contact, and vehicle data needed to verify users and coordinate matches.',
          'Your phone number and email are hidden on public and agent discovery cards until you confirm a Connection.',
          'Verification records (e.g., NRC/Passport/PACRA) are used strictly for trust, safety, and fraud prevention.',
          'You may request access, correction, or deletion of personal profile data, subject to mandatory legal/connection record retention.',
          'Draft prepared for legal review against the Zambian Data Protection Act No. 3 of 2021.',
        ],
        sections: [
          {
            heading: '1. Zambian Data Protection Review Notice',
            body: 'This Privacy Policy is a draft prepared for review by a qualified Zambian legal practitioner against applicable Zambian privacy requirements, including the Data Protection Act No. 3 of 2021 and related guidelines issued by the Office of the Data Protection Commissioner.',
          },
          {
            heading: '2. Personal Information We Collect',
            body: 'Depending on how you use Zavii, we collect: (a) full name, Zambian phone/WhatsApp number, city/province, and optional email address; (b) vehicle buying requirements or selling vehicle specifications, photos, and location area; (c) dealer/agent business details, experience, and identity/business verification documents (NRC, Passport, or PACRA certificate); and (d) immutable legal consent and offer agreement records.',
          },
          {
            heading: '3. How Contact Details Are Protected & Shared',
            body: 'Buyer and seller phone numbers are never publicly displayed on opportunity cards or browsing lists. Contact details are only shared with a specific matched counter-party once an Offer Acceptance Agreement has been confirmed and a Connection is established.',
          },
          {
            heading: '4. Storage, Security & Service Providers',
            body: 'Zavii uses Google sign-in authentication, contact phone ownership verification, access controls, and role-based restrictions to protect personal records. Where Zavii uses trusted third-party infrastructure providers (for authentication, verification messaging, hosting, or payments), data is shared only to the extent required to deliver the service safely.',
          },
          {
            heading: '5. Data Retention',
            body: 'Active profile and request data are kept while your account or request remains active. Accepted consent logs, offer acceptance agreements, and connection dispute records are retained on an immutable append-only basis as reasonably necessary for legal compliance, fraud prevention, and dispute resolution.',
          },
          {
            heading: '6. Your Privacy Rights & Contact',
            body: 'Subject to Zambian law, you may request access to your personal information, ask us to correct inaccurate details, or request account deletion. For privacy enquiries or data requests, contact our Lusaka Privacy Desk at privacy@zavii.zm or through Profile → Help & Support.',
          },
        ],
      },
    ],
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable Use Policy',
    shortTitle: 'Acceptable Use',
    audience: 'Buyers, Sellers, Dealers & Agents',
    activeVersion: '1.0',
    updatedAt: '2026-11-01T08:00:00.000Z',
    versions: [
      {
        version: '1.0',
        publishedAt: '2026-11-01T08:00:00.000Z',
        publishedBy: 'Zavii Legal Draft Team',
        requiresReacceptance: false,
        changeNote: 'Initial draft Acceptable Use Policy prohibiting fraud, fake listings, and circumvention.',
        draftDisclaimer: DRAFT_LEGAL_NOTICE,
        summaryPoints: [
          'Do not post fake buying/selling requests or misrepresent mileage, year, duty status, or ownership.',
          'Never impersonate another dealer, agent, buyer, or vehicle owner.',
          'Do not submit bait-and-switch offers or deceive users about agreed commission.',
          'Respect privacy: never misuse, resell, or spam phone numbers shared after a Connection.',
        ],
        sections: [
          {
            heading: '1. Fake Requests & False Vehicle Information',
            body: 'Users must not submit fictional buying requests to test prices or harvest market data, nor list vehicles with falsified odometer readings, altered registration books, undisclosed write-offs, or uncleared ZRA duty misrepresented as duty-paid.',
          },
          {
            heading: '2. Impersonation & Unauthorised Selling',
            body: 'You must never pretend to represent a dealership, fleet owner, or private seller without genuine authorisation. Agents submitting a "potential seller" sourcing offer must actually have access to that seller.',
          },
          {
            heading: '3. Fraudulent Offers & Misleading Commission Terms',
            body: 'Agents must not quote artificially low prices merely to unlock a buyer’s phone number, nor demand undisclosed side fees or alter agreed commission terms without mutual consent.',
          },
          {
            heading: '4. Harassment, Abuse & Circumvention',
            body: 'Abusive language, threats, discrimination, or unwanted persistent messaging after a connection is declined or cancelled are strictly prohibited. Users must not bypass Zavii safeguards, automate scraping of opportunities, or share restricted opportunity details with unverified third parties.',
          },
          {
            heading: '5. Misuse of Personal Information',
            body: 'Contact details unlocked via a Zavii Connection may only be used to coordinate the specific vehicle transaction agreed. Adding Zavii users to unrelated marketing lists or sharing their numbers externally violates this policy and Zambian data protection law.',
          },
        ],
      },
    ],
  },
  {
    id: 'user-agreement',
    title: 'User Agreement',
    shortTitle: 'User Agreement',
    audience: 'Role-Specific Responsibilities (Buyers, Sellers, Dealers, Agents)',
    activeVersion: '1.0',
    updatedAt: '2026-11-01T08:00:00.000Z',
    versions: [
      {
        version: '1.0',
        publishedAt: '2026-11-01T08:00:00.000Z',
        publishedBy: 'Zavii Legal Draft Team',
        requiresReacceptance: false,
        changeNote: 'Initial draft role-by-role User Agreement for Zambia.',
        draftDisclaimer: DRAFT_LEGAL_NOTICE,
        summaryPoints: [
          'Buyers: state realistic budgets, attend agreed viewings in good faith, and verify documents before paying.',
          'Sellers: retain full vehicle control, disclose true condition, and confirm ownership or authority.',
          'Dealers: represent genuine stock, honour advertised dealership pricing, and keep PACRA/trading info accurate.',
          'Independent Agents: disclose sourcing scope clearly, uphold agreed commission, and act transparently.',
        ],
        sections: [
          {
            heading: '1. Buyer Responsibilities',
            body: 'As a Buyer, you agree to: (a) describe the vehicle you genuinely intend to purchase along with a realistic Zambian Kwacha budget; (b) review offers honestly and only establish a Connection when prepared to proceed in good faith; (c) independently inspect the vehicle’s mechanical condition, chassis/engine numbers, ZRA customs documents, and RTSA white book before making payment; and (d) honour any buyer-paid commission agreed in an Offer Acceptance Agreement upon successful completion.',
          },
          {
            heading: '2. Seller Responsibilities',
            body: 'As a Seller, you agree to: (a) confirm that you legally own the vehicle or hold genuine authorisation from the owner; (b) provide accurate details, photos, mileage, and asking price; (c) understand that posting a selling request keeps control of the vehicle with you until you agree otherwise; and (d) honour any seller-paid commission confirmed in an Offer Acceptance Agreement when a Zavii-connected buyer completes the purchase.',
          },
          {
            heading: '3. Car Dealer Responsibilities',
            body: 'As a Car Dealer, you agree to: (a) provide truthful dealership trading credentials and PACRA/business documentation where requested; (b) distinguish clearly between vehicles currently on your showroom floor and vehicles to be imported or sourced; and (c) ensure showroom staff honour prices, viewing schedules, and commission arrangements confirmed on Zavii.',
          },
          {
            heading: '4. Independent Agent Responsibilities',
            body: 'As an Independent Agent or Vehicle Sourcer, you agree to: (a) maintain accurate NRC/identity verification; (b) never claim exclusive authority over a vehicle you have not been authorised to market; (c) state clear, total proposed vehicle prices and commission expectations before connecting; and (d) protect buyer and seller contact information shared with you solely for completing the agreed transaction.',
          },
        ],
      },
    ],
  },
];
