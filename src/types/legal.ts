export type LegalDocumentId =
  | 'terms'
  | 'commission'
  | 'privacy'
  | 'acceptable-use'
  | 'user-agreement';

export type ConsentType =
  | 'registration'
  | 'guest-request'
  | 'offer-acceptance'
  | 'policy-update'
  | 'waitlist';

export type ConsentStatus = 'Accepted';

export type CommissionPayer =
  | 'Buyer'
  | 'Seller'
  | 'Shared / As agreed'
  | (string & {});

export interface LegalSectionContent {
  heading: string;
  body: string;
}

export interface LegalDocumentVersion {
  version: string;
  publishedAt: string;
  publishedBy: string;
  requiresReacceptance: boolean;
  changeNote: string;
  draftDisclaimer: string;
  summaryPoints: string[];
  sections: LegalSectionContent[];
}

export interface LegalDocumentRecord {
  id: LegalDocumentId;
  title: string;
  shortTitle: string;
  audience: string;
  activeVersion: string;
  updatedAt: string;
  versions: LegalDocumentVersion[];
}

export interface ConsentRecord {
  id: string;
  subjectKey: string;
  subjectName: string;
  subjectPhone: string;
  subjectRole: 'buyer' | 'seller' | 'agent' | 'guest';
  documentId: LegalDocumentId;
  documentName: string;
  documentVersion: string;
  acceptedAt: string;
  consentType: ConsentType;
  referenceId: string;
  status: ConsentStatus;
  statement: string;
}

export interface LegalAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action:
    | 'DOCUMENT_PUBLISHED'
    | 'CONSENT_RECORDED'
    | 'OFFER_AGREEMENT_RECORDED'
    | 'CONSENT_EXPORTED'
    | 'ADMIN_AUTHENTICATED';
  summary: string;
  documentId?: LegalDocumentId;
  version?: string;
}

export interface RegisteredPlatformUser {
  subjectKey: string;
  userId: string;
  fullName: string;
  phone: string;
  role: 'buyer' | 'seller' | 'agent';
  city: string;
  registeredAt: string;
}

export interface UserComplianceRow {
  subjectKey: string;
  userId: string;
  fullName: string;
  phone: string;
  role: 'buyer' | 'seller' | 'agent';
  acceptedLatestAll: boolean;
  missingDocuments: Array<{
    documentId: LegalDocumentId;
    documentTitle: string;
    requiredVersion: string;
    acceptedVersion: string | null;
  }>;
}

export interface PendingLegalUpdate {
  documentId: LegalDocumentId;
  title: string;
  activeVersion: string;
  changeNote: string;
  publishedAt: string;
  previousAcceptedVersion: string | null;
}

export interface OfferAgreementContext {
  offerId: string;
  requestId?: string;
  referenceId: string;
  vehicleTitle: string;
  requestDetails: string;
  location: string;
  agentName: string;
  agentPhone?: string;
  requesterName: string;
  requesterPhone?: string;
  proposedPrice: string;
  agreedCommission: string;
  commissionPayer: CommissionPayer;
  commissionPayableWhen: string;
  direction: 'buyer' | 'seller';
  actorRole: 'requester' | 'agent';
}

export interface OfferAgreementAcceptanceResponse {
  agreementId: string;
  referenceId: string;
  requesterAcceptedAt?: string;
  agentAcceptedAt?: string;
  consents: ConsentRecord[];
}
