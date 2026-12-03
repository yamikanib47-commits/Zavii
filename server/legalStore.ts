import crypto from 'crypto';
import fs from 'fs';
import { INITIAL_LEGAL_DOCUMENTS } from '../src/data/legalDocuments';
import {
  CommissionPayer,
  ConsentRecord,
  ConsentType,
  LegalAuditEntry,
  LegalDocumentId,
  LegalDocumentRecord,
  LegalDocumentVersion,
  PendingLegalUpdate,
  RegisteredPlatformUser,
  UserComplianceRow,
} from '../src/types/legal';

export interface GuestRequestRecord {
  id: string;
  refCode: string;
  guestRef: string;
  fullName: string;
  phone: string;
  phoneKey: string;
  direction: 'buyer' | 'seller';
  vehicleTitle: string;
  location: string;
  amount: string;
  otpVerifiedAt: string;
  createdAt: string;
  consentIds: string[];
}

export interface StoredOfferAgreement {
  agreementId: string;
  referenceId: string;
  offerId: string;
  vehicleTitle: string;
  requestDetails: string;
  location: string;
  proposedPrice: string;
  agreedCommission: string;
  commissionPayer: CommissionPayer;
  commissionPayableWhen: string;
  requesterName: string;
  requesterPhone?: string;
  agentName: string;
  agentPhone?: string;
  requesterAcceptedAt?: string;
  requesterConsentId?: string;
  agentAcceptedAt?: string;
  agentConsentId?: string;
  updatedAt: string;
}

export interface AdminCredential {
  hash: string;
  salt: string;
  configuredAt: string;
}

export interface LegalStoreState {
  documents: LegalDocumentRecord[];
  consentRecords: ConsentRecord[];
  users: RegisteredPlatformUser[];
  guestRequests: GuestRequestRecord[];
  offerAgreements: StoredOfferAgreement[];
  auditLog: LegalAuditEntry[];
  adminCredential: AdminCredential | null;
}

export function normalizePhoneDigits(phone: string): {
  valid: boolean;
  digits: string;
  key: string;
} {
  const rawDigits = phone.replace(/\D/g, '');
  if (rawDigits.length < 9 || rawDigits.length > 15) {
    return { valid: false, digits: '', key: '' };
  }
  const normalizedDigits =
    rawDigits.startsWith('0') && rawDigits.length === 10
      ? `260${rawDigits.slice(1)}`
      : rawDigits.length === 9 && rawDigits.startsWith('9')
      ? `260${rawDigits}`
      : rawDigits;
  return {
    valid: true,
    digits: normalizedDigits,
    key: `phone:${normalizedDigits}`,
  };
}

function seedInitialStore(): LegalStoreState {
  const initialDocs = JSON.parse(
    JSON.stringify(INITIAL_LEGAL_DOCUMENTS)
  ) as LegalDocumentRecord[];

  const seededUsers: RegisteredPlatformUser[] = [
    {
      subjectKey: 'phone:260975550148',
      userId: 'usr-agent-chanda',
      fullName: 'Chanda Mwansa',
      phone: '+260 97 555 0148',
      role: 'agent',
      city: 'Lusaka',
      registeredAt: '2026-11-05T09:15:00.000Z',
    },
    {
      subjectKey: 'phone:260975550101',
      userId: 'usr-buyer-mulenga',
      fullName: 'Mulenga Banda',
      phone: '+260 97 555 0101',
      role: 'buyer',
      city: 'Lusaka',
      registeredAt: '2026-11-10T11:30:00.000Z',
    },
    {
      subjectKey: 'phone:260965550102',
      userId: 'usr-seller-mutale',
      fullName: 'Mutale Phiri',
      phone: '+260 96 555 0102',
      role: 'seller',
      city: 'Kitwe',
      registeredAt: '2026-11-12T14:20:00.000Z',
    },
  ];

  const seededConsents: ConsentRecord[] = [
    {
      id: 'con-seed-1',
      subjectKey: 'phone:260975550148',
      subjectName: 'Chanda Mwansa',
      subjectPhone: '+260 97 555 0148',
      subjectRole: 'agent',
      documentId: 'terms',
      documentName: 'Terms & Conditions',
      documentVersion: '1.0',
      acceptedAt: '2026-11-05T09:15:00.000Z',
      consentType: 'registration',
      referenceId: 'REG-AGT-1042',
      status: 'Accepted',
      statement: "I have read and agree to Zavii's Terms & Conditions.",
    },
    {
      id: 'con-seed-2',
      subjectKey: 'phone:260975550148',
      subjectName: 'Chanda Mwansa',
      subjectPhone: '+260 97 555 0148',
      subjectRole: 'agent',
      documentId: 'privacy',
      documentName: 'Privacy Policy',
      documentVersion: '1.0',
      acceptedAt: '2026-11-05T09:15:00.000Z',
      consentType: 'registration',
      referenceId: 'REG-AGT-1042',
      status: 'Accepted',
      statement:
        "I acknowledge Zavii's Privacy Policy and understand how my information is used.",
    },
    {
      id: 'con-seed-3',
      subjectKey: 'phone:260975550148',
      subjectName: 'Chanda Mwansa',
      subjectPhone: '+260 97 555 0148',
      subjectRole: 'agent',
      documentId: 'commission',
      documentName: 'Commission Policy',
      documentVersion: '1.0',
      acceptedAt: '2026-11-05T09:15:00.000Z',
      consentType: 'registration',
      referenceId: 'REG-AGT-1042',
      status: 'Accepted',
      statement:
        "I understand Zavii's Commission Policy and the responsibilities associated with offers and connections.",
    },
    {
      id: 'con-seed-4',
      subjectKey: 'phone:260975550101',
      subjectName: 'Mulenga Banda',
      subjectPhone: '+260 97 555 0101',
      subjectRole: 'buyer',
      documentId: 'terms',
      documentName: 'Terms & Conditions',
      documentVersion: '1.0',
      acceptedAt: '2026-11-10T11:30:00.000Z',
      consentType: 'guest-request',
      referenceId: 'REQ-LSK-2041',
      status: 'Accepted',
      statement: "I agree to Zavii's Terms & Conditions and acknowledge its Privacy Policy.",
    },
    {
      id: 'con-seed-5',
      subjectKey: 'phone:260975550101',
      subjectName: 'Mulenga Banda',
      subjectPhone: '+260 97 555 0101',
      subjectRole: 'buyer',
      documentId: 'privacy',
      documentName: 'Privacy Policy',
      documentVersion: '1.0',
      acceptedAt: '2026-11-10T11:30:00.000Z',
      consentType: 'guest-request',
      referenceId: 'REQ-LSK-2041',
      status: 'Accepted',
      statement: "I agree to Zavii's Terms & Conditions and acknowledge its Privacy Policy.",
    },
    {
      id: 'con-seed-6',
      subjectKey: 'phone:260965550102',
      subjectName: 'Mutale Phiri',
      subjectPhone: '+260 96 555 0102',
      subjectRole: 'seller',
      documentId: 'terms',
      documentName: 'Terms & Conditions',
      documentVersion: '1.0',
      acceptedAt: '2026-11-12T14:20:00.000Z',
      consentType: 'guest-request',
      referenceId: 'REQ-KIT-8812',
      status: 'Accepted',
      statement: "I agree to Zavii's Terms & Conditions and acknowledge its Privacy Policy.",
    },
    {
      id: 'con-seed-7',
      subjectKey: 'phone:260965550102',
      subjectName: 'Mutale Phiri',
      subjectPhone: '+260 96 555 0102',
      subjectRole: 'seller',
      documentId: 'privacy',
      documentName: 'Privacy Policy',
      documentVersion: '1.0',
      acceptedAt: '2026-11-12T14:20:00.000Z',
      consentType: 'guest-request',
      referenceId: 'REQ-KIT-8812',
      status: 'Accepted',
      statement: "I agree to Zavii's Terms & Conditions and acknowledge its Privacy Policy.",
    },
  ];

  const seededAudit: LegalAuditEntry[] = [
    {
      id: 'aud-seed-1',
      timestamp: '2026-11-01T08:00:00.000Z',
      actor: 'Zavii Legal Draft Team',
      action: 'DOCUMENT_PUBLISHED',
      summary:
        'Initialized draft v1.0 legal framework (Terms & Conditions, Commission Policy, Privacy Policy, Acceptable Use Policy, User Agreement) pending Zambian legal practitioner review.',
      version: '1.0',
    },
    {
      id: 'aud-seed-2',
      timestamp: '2026-11-05T09:15:00.000Z',
      actor: 'Chanda Mwansa (+260 97 555 0148)',
      action: 'CONSENT_RECORDED',
      summary: 'Recorded agent registration consent (Terms v1.0, Privacy v1.0, Commission v1.0).',
    },
  ];

  return {
    documents: initialDocs,
    consentRecords: seededConsents,
    users: seededUsers,
    guestRequests: [],
    offerAgreements: [],
    auditLog: seededAudit,
    adminCredential: null,
  };
}

export class LegalStore {
  private readonly filePath: string;
  private state: LegalStoreState;
  private adminSessions = new Map<string, { expiresAt: number; actor: string }>();

  constructor(filePath: string) {
    this.filePath = filePath;
    this.state = this.load();
  }

  private load(): LegalStoreState {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<LegalStoreState>;
        if (
          parsed &&
          Array.isArray(parsed.documents) &&
          parsed.documents.length >= 5 &&
          Array.isArray(parsed.consentRecords)
        ) {
          return {
            documents: parsed.documents,
            consentRecords: parsed.consentRecords,
            users: Array.isArray(parsed.users) ? parsed.users : [],
            guestRequests: Array.isArray(parsed.guestRequests)
              ? parsed.guestRequests
              : [],
            offerAgreements: Array.isArray(parsed.offerAgreements)
              ? parsed.offerAgreements
              : [],
            auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog : [],
            adminCredential: parsed.adminCredential || null,
          };
        }
      }
    } catch {
      // Fallback to fresh seed
    }
    const fresh = seedInitialStore();
    this.persistState(fresh);
    return fresh;
  }

  private persistState(nextState: LegalStoreState) {
    fs.writeFileSync(this.filePath, JSON.stringify(nextState, null, 2), 'utf-8');
  }

  private save() {
    this.persistState(this.state);
  }

  getDocuments(): LegalDocumentRecord[] {
    return this.state.documents;
  }

  getDocument(id: LegalDocumentId): LegalDocumentRecord | undefined {
    return this.state.documents.find((d) => d.id === id);
  }

  getLatestAcceptedVersion(
    subjectKey: string,
    documentId: LegalDocumentId
  ): string | null {
    const matches = this.state.consentRecords.filter(
      (r) =>
        r.subjectKey === subjectKey &&
        r.documentId === documentId &&
        r.status === 'Accepted'
    );
    if (matches.length === 0) return null;
    // Append-only chronological list: latest by timestamp
    const sorted = [...matches].sort((a, b) =>
      b.acceptedAt.localeCompare(a.acceptedAt)
    );
    return sorted[0].documentVersion;
  }

  getPendingUpdatesForSubject(
    subjectKey: string,
    role: 'buyer' | 'seller' | 'agent' | 'guest'
  ): PendingLegalUpdate[] {
    if (!subjectKey) return [];
    const requiredDocs: LegalDocumentId[] =
      role === 'agent'
        ? ['terms', 'privacy', 'commission']
        : ['terms', 'privacy'];

    const pending: PendingLegalUpdate[] = [];
    for (const doc of this.state.documents) {
      const activeVer = doc.versions.find((v) => v.version === doc.activeVersion);
      if (!activeVer) continue;
      const isBaselineRequired = requiredDocs.includes(doc.id);
      const isMandatoryUpdate = activeVer.requiresReacceptance;
      if (!isBaselineRequired && !isMandatoryUpdate) continue;

      const acceptedVersion = this.getLatestAcceptedVersion(subjectKey, doc.id);
      if (acceptedVersion === doc.activeVersion) continue;

      // Only force re-acceptance for optional policies (acceptable-use/user-agreement)
      // when a newly published version explicitly marks requiresReacceptance AND user previously registered or version > 1.0
      if (
        !isBaselineRequired &&
        doc.activeVersion === '1.0' &&
        acceptedVersion === null
      ) {
        continue;
      }

      pending.push({
        documentId: doc.id,
        title: doc.title,
        activeVersion: doc.activeVersion,
        changeNote: activeVer.changeNote,
        publishedAt: activeVer.publishedAt,
        previousAcceptedVersion: acceptedVersion,
      });
    }
    return pending;
  }

  getSubjectConsents(subjectKey: string): ConsentRecord[] {
    return this.state.consentRecords
      .filter((r) => r.subjectKey === subjectKey)
      .sort((a, b) => b.acceptedAt.localeCompare(a.acceptedAt));
  }

  appendConsentRecords(
    entries: Array<{
      subjectKey: string;
      subjectName: string;
      subjectPhone: string;
      subjectRole: 'buyer' | 'seller' | 'agent' | 'guest';
      documentId: LegalDocumentId;
      documentVersion: string;
      consentType: ConsentType;
      referenceId: string;
      statement: string;
      acceptedAt?: string;
    }>
  ): { ok: true; records: ConsentRecord[] } | { ok: false; error: string } {
    const now = new Date().toISOString();
    const created: ConsentRecord[] = [];

    for (const entry of entries) {
      const doc = this.getDocument(entry.documentId);
      if (!doc) {
        return { ok: false, error: `Unknown legal document: ${entry.documentId}` };
      }
      if (entry.documentVersion !== doc.activeVersion) {
        return {
          ok: false,
          error: `${doc.title} has updated to version ${doc.activeVersion}. Please review and accept the latest version before proceeding.`,
        };
      }
      created.push({
        id: `con-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        subjectKey: entry.subjectKey,
        subjectName: entry.subjectName,
        subjectPhone: entry.subjectPhone,
        subjectRole: entry.subjectRole,
        documentId: doc.id,
        documentName: doc.title,
        documentVersion: doc.activeVersion,
        acceptedAt: entry.acceptedAt || now,
        consentType: entry.consentType,
        referenceId: entry.referenceId,
        status: 'Accepted',
        statement: entry.statement,
      });
    }

    // Append-only: never overwrite existing consent records
    this.state.consentRecords.push(...created);
    this.state.auditLog.unshift({
      id: `aud-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      timestamp: now,
      actor: `${entries[0]?.subjectName || 'User'} (${entries[0]?.subjectPhone || ''})`,
      action: 'CONSENT_RECORDED',
      summary: `Recorded ${created.length} immutable ${entries[0]?.consentType} consent record(s) for ref ${entries[0]?.referenceId}.`,
    });
    this.save();
    return { ok: true, records: created };
  }

  upsertPlatformUser(user: {
    subjectKey: string;
    fullName: string;
    phone: string;
    role: 'buyer' | 'seller' | 'agent';
    city: string;
  }): RegisteredPlatformUser {
    const existing = this.state.users.find(
      (u) => u.subjectKey === user.subjectKey
    );
    if (existing) {
      existing.fullName = user.fullName;
      existing.phone = user.phone;
      existing.role = user.role;
      existing.city = user.city;
      this.save();
      return existing;
    }
    const created: RegisteredPlatformUser = {
      subjectKey: user.subjectKey,
      userId: `usr-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      city: user.city,
      registeredAt: new Date().toISOString(),
    };
    this.state.users.unshift(created);
    this.save();
    return created;
  }

  recordGuestRequest(reqData: GuestRequestRecord) {
    this.state.guestRequests.unshift(reqData);
    this.save();
  }

  recordOfferAgreement(params: {
    agreementId?: string;
    referenceId: string;
    offerId: string;
    vehicleTitle: string;
    requestDetails: string;
    location: string;
    proposedPrice: string;
    agreedCommission: string;
    commissionPayer: CommissionPayer;
    commissionPayableWhen: string;
    requesterName: string;
    requesterPhone?: string;
    agentName: string;
    agentPhone?: string;
    actorRole: 'requester' | 'agent';
    consentId: string;
    acceptedAt: string;
  }): StoredOfferAgreement {
    let existing = this.state.offerAgreements.find(
      (a) => a.referenceId === params.referenceId || a.offerId === params.offerId
    );
    if (!existing) {
      existing = {
        agreementId:
          params.agreementId ||
          `agr-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        referenceId: params.referenceId,
        offerId: params.offerId,
        vehicleTitle: params.vehicleTitle,
        requestDetails: params.requestDetails,
        location: params.location,
        proposedPrice: params.proposedPrice,
        agreedCommission: params.agreedCommission,
        commissionPayer: params.commissionPayer,
        commissionPayableWhen: params.commissionPayableWhen,
        requesterName: params.requesterName,
        requesterPhone: params.requesterPhone,
        agentName: params.agentName,
        agentPhone: params.agentPhone,
        updatedAt: params.acceptedAt,
      };
      this.state.offerAgreements.unshift(existing);
    }

    if (params.actorRole === 'requester') {
      existing.requesterAcceptedAt = params.acceptedAt;
      existing.requesterConsentId = params.consentId;
    } else {
      existing.agentAcceptedAt = params.acceptedAt;
      existing.agentConsentId = params.consentId;
    }
    existing.updatedAt = params.acceptedAt;

    this.state.auditLog.unshift({
      id: `aud-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      timestamp: params.acceptedAt,
      actor:
        params.actorRole === 'requester'
          ? params.requesterName
          : params.agentName,
      action: 'OFFER_AGREEMENT_RECORDED',
      summary: `Recorded ${params.actorRole} acceptance on Offer Acceptance Agreement ${existing.referenceId} (${existing.agreedCommission}, payable by ${existing.commissionPayer}).`,
    });
    this.save();
    return existing;
  }

  getOfferAgreements(): StoredOfferAgreement[] {
    return this.state.offerAgreements;
  }

  /* ------------------------------------------------------------------------ */
  /* Admin Auth (ENV passcode OR first-run scrypt passcode setup)             */
  /* ------------------------------------------------------------------------ */
  getAdminAuthStatus(): { configured: boolean; mode: 'env' | 'local' | 'unconfigured' } {
    const envCode = process.env.ZAVII_ADMIN_PASSCODE?.trim();
    if (envCode) return { configured: true, mode: 'env' };
    if (this.state.adminCredential) return { configured: true, mode: 'local' };
    return { configured: false, mode: 'unconfigured' };
  }

  private hashPasscode(passcode: string, saltHex: string): string {
    return crypto.scryptSync(passcode, saltHex, 64).toString('hex');
  }

  private safeEqualHexOrUtf8(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  }

  setupAdminPasscode(passcode: string): { ok: true; token: string } | { ok: false; error: string } {
    const status = this.getAdminAuthStatus();
    if (status.configured) {
      return { ok: false, error: 'Admin passcode is already configured. Please sign in.' };
    }
    if (passcode.trim().length < 6) {
      return { ok: false, error: 'Passcode must be at least 6 characters.' };
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = this.hashPasscode(passcode.trim(), salt);
    this.state.adminCredential = {
      hash,
      salt,
      configuredAt: new Date().toISOString(),
    };
    const token = this.issueAdminToken('Legal Administrator');
    this.state.auditLog.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'Legal Administrator',
      action: 'ADMIN_AUTHENTICATED',
      summary: 'Configured administrative legal management passcode and opened admin session.',
    });
    this.save();
    return { ok: true, token };
  }

  loginAdmin(passcode: string): { ok: true; token: string } | { ok: false; error: string } {
    const trimmed = passcode.trim();
    const envCode = process.env.ZAVII_ADMIN_PASSCODE?.trim();
    if (envCode) {
      if (!this.safeEqualHexOrUtf8(trimmed, envCode)) {
        return { ok: false, error: 'Invalid administrator passcode.' };
      }
      const token = this.issueAdminToken('Legal Administrator');
      this.state.auditLog.unshift({
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'Legal Administrator',
        action: 'ADMIN_AUTHENTICATED',
        summary: 'Administrator signed in to Legal Management console.',
      });
      this.save();
      return { ok: true, token };
    }

    if (!this.state.adminCredential) {
      return { ok: false, error: 'Admin passcode has not been configured yet.' };
    }
    const candidateHash = this.hashPasscode(trimmed, this.state.adminCredential.salt);
    if (!this.safeEqualHexOrUtf8(candidateHash, this.state.adminCredential.hash)) {
      return { ok: false, error: 'Invalid administrator passcode.' };
    }
    const token = this.issueAdminToken('Legal Administrator');
    this.state.auditLog.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'Legal Administrator',
      action: 'ADMIN_AUTHENTICATED',
      summary: 'Administrator signed in to Legal Management console.',
    });
    this.save();
    return { ok: true, token };
  }

  private issueAdminToken(actor: string): string {
    const token = crypto.randomBytes(32).toString('hex');
    const now = Date.now();
    this.adminSessions.set(token, {
      actor,
      expiresAt: now + 8 * 60 * 60 * 1000,
    });
    return token;
  }

  verifyAdminToken(authHeader: string | undefined): { valid: boolean; actor: string } {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { valid: false, actor: '' };
    }
    const token = authHeader.slice('Bearer '.length).trim();
    const session = this.adminSessions.get(token);
    if (!session) return { valid: false, actor: '' };
    if (Date.now() > session.expiresAt) {
      this.adminSessions.delete(token);
      return { valid: false, actor: '' };
    }
    return { valid: true, actor: session.actor };
  }

  /* ------------------------------------------------------------------------ */
  /* Admin Operations                                                         */
  /* ------------------------------------------------------------------------ */
  publishNewDocumentVersion(params: {
    documentId: LegalDocumentId;
    nextVersion?: string;
    requiresReacceptance: boolean;
    changeNote: string;
    summaryPoints: string[];
    sections: Array<{ heading: string; body: string }>;
    actor: string;
  }): { ok: true; document: LegalDocumentRecord } | { ok: false; error: string } {
    const doc = this.getDocument(params.documentId);
    if (!doc) {
      return { ok: false, error: 'Legal document not found.' };
    }
    if (!params.changeNote.trim()) {
      return { ok: false, error: 'Please include a short change summary for the audit trail.' };
    }
    if (!Array.isArray(params.sections) || params.sections.length === 0) {
      return { ok: false, error: 'Document must contain at least one section.' };
    }

    const parts = doc.activeVersion.split('.').map((n) => parseInt(n, 10) || 0);
    const autoVersion = params.requiresReacceptance
      ? `${(parts[0] || 1) + 1}.0`
      : `${parts[0] || 1}.${(parts[1] || 0) + 1}`;
    const versionString = params.nextVersion?.trim() || autoVersion;

    if (doc.versions.some((v) => v.version === versionString)) {
      return { ok: false, error: `Version ${versionString} already exists. Historical versions cannot be overwritten.` };
    }

    const now = new Date().toISOString();
    const latestCurrent = doc.versions[0];
    const newVersion: LegalDocumentVersion = {
      version: versionString,
      publishedAt: now,
      publishedBy: params.actor,
      requiresReacceptance: params.requiresReacceptance,
      changeNote: params.changeNote.trim(),
      draftDisclaimer:
        latestCurrent?.draftDisclaimer ||
        'DRAFT FOR LEGAL REVIEW — Prepared for review by a qualified Zambian legal practitioner. Not yet legally approved for final commercial reliance without formal Zambian legal sign-off.',
      summaryPoints: params.summaryPoints.filter((s) => s.trim().length > 0),
      sections: params.sections
        .filter((s) => s.heading.trim() && s.body.trim())
        .map((s) => ({ heading: s.heading.trim(), body: s.body.trim() })),
    };

    // Prepend new version while preserving every previous version untouched
    doc.versions.unshift(newVersion);
    doc.activeVersion = versionString;
    doc.updatedAt = now;

    this.state.auditLog.unshift({
      id: `aud-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      timestamp: now,
      actor: params.actor,
      action: 'DOCUMENT_PUBLISHED',
      documentId: doc.id,
      version: versionString,
      summary: `Published ${doc.title} v${versionString} (${params.requiresReacceptance ? 'Major update — re-acceptance required' : 'Minor update'}). Note: ${params.changeNote.trim()}`,
    });

    this.save();
    return { ok: true, document: doc };
  }

  getUserComplianceMatrix(): UserComplianceRow[] {
    return this.state.users.map((user) => {
      const pending = this.getPendingUpdatesForSubject(user.subjectKey, user.role);
      return {
        subjectKey: user.subjectKey,
        userId: user.userId,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        acceptedLatestAll: pending.length === 0,
        missingDocuments: pending.map((p) => ({
          documentId: p.documentId,
          documentTitle: p.title,
          requiredVersion: p.activeVersion,
          acceptedVersion: p.previousAcceptedVersion,
        })),
      };
    });
  }

  getAdminOverview() {
    const consents = [...this.state.consentRecords].sort((a, b) =>
      b.acceptedAt.localeCompare(a.acceptedAt)
    );
    return {
      documents: this.state.documents,
      consentRecords: consents,
      complianceMatrix: this.getUserComplianceMatrix(),
      offerAgreements: this.state.offerAgreements,
      auditLog: this.state.auditLog,
      guestRequestsCount: this.state.guestRequests.length,
    };
  }

  recordExportAudit(actor: string, format: string, count: number) {
    this.state.auditLog.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor,
      action: 'CONSENT_EXPORTED',
      summary: `Exported ${count} consent record(s) as ${format.toUpperCase()}.`,
    });
    this.save();
  }

  toCsvExport(): string {
    const escapeCsv = (val: string): string => {
      const str = String(val ?? '');
      // Prevent CSV formula injection in spreadsheet tools
      const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
      return `"${safe.replace(/"/g, '""')}"`;
    };

    const headers = [
      'Consent ID',
      'User / Guest Reference',
      'Name',
      'Phone',
      'Role',
      'Document Name',
      'Document Version',
      'Consent Type',
      'Reference ID',
      'Status',
      'Accepted At (UTC)',
      'Confirmed Statement',
    ];

    const rows = [...this.state.consentRecords]
      .sort((a, b) => b.acceptedAt.localeCompare(a.acceptedAt))
      .map((r) => [
        escapeCsv(r.id),
        escapeCsv(r.subjectKey),
        escapeCsv(r.subjectName),
        escapeCsv(r.subjectPhone),
        escapeCsv(r.subjectRole),
        escapeCsv(r.documentName),
        escapeCsv(r.documentVersion),
        escapeCsv(r.consentType),
        escapeCsv(r.referenceId),
        escapeCsv(r.status),
        escapeCsv(r.acceptedAt),
        escapeCsv(r.statement),
      ]);

    return [headers.map(escapeCsv).join(','), ...rows.map((r) => r.join(','))].join(
      '\n'
    );
  }
}
