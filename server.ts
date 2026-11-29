import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { LegalStore, normalizePhoneDigits } from './server/legalStore';
import { CommissionPayer, LegalDocumentId } from './src/types/legal';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const WAITLIST_FILE = path.join(__dirname, 'waitlist-submissions.json');
const LEGAL_STORE_FILE = path.join(__dirname, 'legal-store.json');

interface WaitlistRecord {
  id: string;
  refCode: string;
  name: string;
  phone: string;
  phoneKey: string;
  email?: string;
  emailKey?: string;
  userType: 'buyer' | 'seller' | 'agent';
  location: string;
  agentType?: 'Dealer' | 'Independent agent' | 'Vehicle sourcer';
  vehicleAccess?: string;
  createdAt: string;
}

function readWaitlist(): WaitlistRecord[] {
  try {
    if (!fs.existsSync(WAITLIST_FILE)) return [];
    const raw = fs.readFileSync(WAITLIST_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeWaitlist(records: WaitlistRecord[]) {
  fs.writeFileSync(WAITLIST_FILE, JSON.stringify(records, null, 2), 'utf-8');
}

function normalizePhoneKey(phone: string): { valid: boolean; key: string } {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 9 || digits.length > 15) {
    return { valid: false, key: '' };
  }
  const normalizedDigits =
    digits.startsWith('0') && digits.length === 10
      ? `260${digits.slice(1)}`
      : digits;
  return { valid: true, key: `phone:${normalizedDigits}` };
}

function normalizeEmailKey(email: string): { valid: boolean; key: string } {
  const trimmed = email.trim();
  if (!trimmed) return { valid: true, key: '' };
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
  return { valid: emailOk, key: emailOk ? `email:${trimmed.toLowerCase()}` : '' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  const legalStore = new LegalStore(LEGAL_STORE_FILE);

  /* ---------------------------------------------------------------------- */
  /* Public Legal Documents & Subject Compliance Status                     */
  /* ---------------------------------------------------------------------- */
  app.get('/api/legal/documents', (_req, res) => {
    res.json({ documents: legalStore.getDocuments() });
  });

  app.get('/api/legal/status', (req, res) => {
    const rawPhone = String(req.query.phone ?? '').trim();
    const rawKey = String(req.query.subjectKey ?? '').trim();
    const roleRaw = String(req.query.role ?? 'buyer').trim().toLowerCase();
    const role =
      roleRaw === 'agent' || roleRaw === 'seller' || roleRaw === 'guest'
        ? roleRaw
        : 'buyer';

    let subjectKey = rawKey;
    if (!subjectKey && rawPhone) {
      const phoneNorm = normalizePhoneDigits(rawPhone);
      if (phoneNorm.valid) subjectKey = phoneNorm.key;
    }

    if (!subjectKey) {
      res.json({
        subjectKey: '',
        pendingUpdates: [],
        consents: [],
        documents: legalStore.getDocuments(),
      });
      return;
    }

    res.json({
      subjectKey,
      pendingUpdates: legalStore.getPendingUpdatesForSubject(subjectKey, role),
      consents: legalStore.getSubjectConsents(subjectKey),
      documents: legalStore.getDocuments(),
    });
  });

  /* ---------------------------------------------------------------------- */
  /* Standalone / Policy Re-acceptance Consent Endpoint                     */
  /* ---------------------------------------------------------------------- */
  app.post('/api/legal/consent', (req, res) => {
    const fullName = String(req.body?.fullName ?? '').trim() || 'Zavii User';
    const phone = String(req.body?.phone ?? '').trim();
    const roleRaw = String(req.body?.role ?? 'buyer').trim().toLowerCase();
    const role =
      roleRaw === 'agent' || roleRaw === 'seller' || roleRaw === 'guest'
        ? roleRaw
        : 'buyer';
    const consentType = String(req.body?.consentType ?? 'policy-update').trim();
    const referenceId =
      String(req.body?.referenceId ?? '').trim() || `POL-${Date.now()}`;
    const items = Array.isArray(req.body?.consents) ? req.body.consents : [];

    const phoneNorm = normalizePhoneDigits(phone);
    const subjectKey =
      String(req.body?.subjectKey ?? '').trim() ||
      (phoneNorm.valid ? phoneNorm.key : '');

    if (!subjectKey) {
      res.status(400).json({ error: 'Valid phone or subject reference is required.' });
      return;
    }

    if (items.length === 0) {
      res.status(400).json({ error: 'At least one accepted legal document confirmation is required.' });
      return;
    }

    const toAppend: Array<{
      subjectKey: string;
      subjectName: string;
      subjectPhone: string;
      subjectRole: 'buyer' | 'seller' | 'agent' | 'guest';
      documentId: LegalDocumentId;
      documentVersion: string;
      consentType: 'policy-update' | 'registration' | 'guest-request' | 'offer-acceptance' | 'waitlist';
      referenceId: string;
      statement: string;
    }> = [];

    for (const item of items) {
      if (item?.accepted !== true) {
        res.status(400).json({
          error: 'All required terms must be explicitly accepted before continuing.',
        });
        return;
      }
      toAppend.push({
        subjectKey,
        subjectName: fullName,
        subjectPhone: phone || subjectKey,
        subjectRole: role,
        documentId: item.documentId as LegalDocumentId,
        documentVersion: String(item.version ?? ''),
        consentType:
          consentType === 'registration'
            ? 'registration'
            : 'policy-update',
        referenceId,
        statement:
          String(item.statement ?? '').trim() ||
          `Accepted updated ${item.documentId} v${item.version}`,
      });
    }

    const result = legalStore.appendConsentRecords(toAppend);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }

    res.status(201).json({
      records: result.records,
      pendingUpdates: legalStore.getPendingUpdatesForSubject(subjectKey, role),
    });
  });

  /* ---------------------------------------------------------------------- */
  /* Account / Agent Registration With Mandatory Consent Enforcement        */
  /* ---------------------------------------------------------------------- */
  app.post('/api/auth/register', (req, res) => {
    const fullName = String(req.body?.fullName ?? '').trim();
    const phone = String(req.body?.phone ?? '').trim();
    const city = String(req.body?.city ?? 'Lusaka').trim();
    const roleRaw = String(req.body?.role ?? 'agent').trim().toLowerCase();
    const role: 'buyer' | 'seller' | 'agent' =
      roleRaw === 'buyer' || roleRaw === 'seller' ? roleRaw : 'agent';
    const consents = Array.isArray(req.body?.consents) ? req.body.consents : [];

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }

    const phoneNorm = normalizePhoneDigits(phone);
    if (!phoneNorm.valid) {
      res.status(400).json({
        error: 'A valid Zambian phone number (e.g. +260 97 123 4567) is required.',
      });
      return;
    }

    const requiredDocs: LegalDocumentId[] =
      role === 'agent'
        ? ['terms', 'privacy', 'commission']
        : ['terms', 'privacy'];

    for (const reqDocId of requiredDocs) {
      const match = consents.find(
        (c: { documentId?: string; accepted?: boolean }) =>
          c?.documentId === reqDocId && c?.accepted === true
      );
      if (!match) {
        res.status(400).json({
          error:
            role === 'agent'
              ? 'You must explicitly agree to Terms & Conditions, acknowledge the Privacy Policy, and confirm understanding of the Commission Policy before registering.'
              : 'You must explicitly agree to Terms & Conditions and acknowledge the Privacy Policy before registering.',
        });
        return;
      }
    }

    const referenceId = `REG-${role.toUpperCase().slice(0, 3)}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const appendRes = legalStore.appendConsentRecords(
      requiredDocs.map((docId) => {
        const submitted = consents.find(
          (c: { documentId?: string }) => c?.documentId === docId
        );
        const defaultStatements: Record<LegalDocumentId, string> = {
          terms: "I have read and agree to Zavii's Terms & Conditions.",
          privacy:
            "I acknowledge Zavii's Privacy Policy and understand how my information is used.",
          commission:
            "I understand Zavii's Commission Policy and the responsibilities associated with offers and connections.",
          'acceptable-use': "I agree to Zavii's Acceptable Use Policy.",
          'user-agreement': "I agree to Zavii's User Agreement.",
        };
        return {
          subjectKey: phoneNorm.key,
          subjectName: fullName,
          subjectPhone: phone,
          subjectRole: role,
          documentId: docId,
          documentVersion: String(submitted?.version ?? ''),
          consentType: 'registration',
          referenceId,
          statement:
            String(submitted?.statement ?? '').trim() || defaultStatements[docId],
        };
      })
    );

    if (!appendRes.ok) {
      res.status(400).json({ error: appendRes.error });
      return;
    }

    const user = legalStore.upsertPlatformUser({
      subjectKey: phoneNorm.key,
      fullName,
      phone,
      role,
      city,
    });

    res.status(201).json({
      user,
      referenceId,
      consents: appendRes.records,
    });
  });

  /* ---------------------------------------------------------------------- */
  /* Guest Vehicle Request Submission (OTP + Mandatory 3-Item Consent Gate) */
  /* ---------------------------------------------------------------------- */
  app.post('/api/requests/guest', (req, res) => {
    const fullName = String(req.body?.fullName ?? '').trim() || 'Guest User';
    const phone = String(req.body?.phone ?? '').trim();
    const otpCode = String(req.body?.otpCode ?? '').trim();
    const direction =
      req.body?.direction === 'seller' ? 'seller' : 'buyer';
    const vehicleTitle = String(req.body?.vehicleTitle ?? '').trim();
    const location = String(req.body?.location ?? 'Lusaka').trim();
    const amount = String(req.body?.amount ?? '').trim();
    const isRegisteredSession = Boolean(req.body?.isRegisteredSession);

    const accuracyConfirmed = req.body?.accuracyConfirmed === true;
    const termsAndPrivacyAccepted = req.body?.termsAndPrivacyAccepted === true;
    const platformRoleUnderstood = req.body?.platformRoleUnderstood === true;
    const acceptedVersions = req.body?.acceptedVersions || {};

    const phoneNorm = normalizePhoneDigits(phone);
    if (!phoneNorm.valid) {
      res.status(400).json({
        error: 'Please enter a valid Zambian phone number (e.g. +260 97 123 4567).',
      });
      return;
    }

    if (!isRegisteredSession && !/^\d{6}$/.test(otpCode)) {
      res.status(400).json({
        error: 'Please enter the 6-digit phone verification code before submitting your request.',
      });
      return;
    }

    if (!vehicleTitle) {
      res.status(400).json({ error: 'Vehicle details are required.' });
      return;
    }

    if (!accuracyConfirmed || !termsAndPrivacyAccepted || !platformRoleUnderstood) {
      res.status(400).json({
        error:
          'All three confirmation checkboxes under "Before you submit" must be selected before your request can be submitted.',
      });
      return;
    }

    const refCode = `REQ-${location.slice(0, 3).toUpperCase()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    const guestSubjectKey = isRegisteredSession
      ? phoneNorm.key
      : `guest:${phoneNorm.digits}:${refCode}`;

    const termsDoc = legalStore.getDocument('terms');
    const privacyDoc = legalStore.getDocument('privacy');
    const submittedTermsVer = String(
      acceptedVersions.terms || termsDoc?.activeVersion || ''
    );
    const submittedPrivacyVer = String(
      acceptedVersions.privacy || privacyDoc?.activeVersion || ''
    );

    const consentRes = legalStore.appendConsentRecords([
      {
        subjectKey: guestSubjectKey,
        subjectName: fullName,
        subjectPhone: phone,
        subjectRole: isRegisteredSession ? direction : 'guest',
        documentId: 'terms',
        documentVersion: submittedTermsVer,
        consentType: 'guest-request',
        referenceId: refCode,
        statement:
          "I confirm that the information I've provided is accurate and that I am authorised to submit this request; I agree to Zavii's Terms & Conditions; and I understand Zavii facilitates connections without guaranteeing vehicle transaction completion.",
      },
      {
        subjectKey: guestSubjectKey,
        subjectName: fullName,
        subjectPhone: phone,
        subjectRole: isRegisteredSession ? direction : 'guest',
        documentId: 'privacy',
        documentVersion: submittedPrivacyVer,
        consentType: 'guest-request',
        referenceId: refCode,
        statement:
          "I agree to Zavii's Terms & Conditions and acknowledge its Privacy Policy.",
      },
    ]);

    if (!consentRes.ok) {
      res.status(400).json({ error: consentRes.error });
      return;
    }

    legalStore.upsertPlatformUser({
      subjectKey: phoneNorm.key,
      fullName,
      phone,
      role: direction,
      city: location,
    });

    const guestReq = {
      id: `greq-${Date.now()}`,
      refCode,
      guestRef: guestSubjectKey,
      fullName,
      phone,
      phoneKey: phoneNorm.key,
      direction: direction as 'buyer' | 'seller',
      vehicleTitle,
      location,
      amount,
      otpVerifiedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      consentIds: consentRes.records.map((r) => r.id),
    };
    legalStore.recordGuestRequest(guestReq);

    res.status(201).json({
      request: guestReq,
      consents: consentRes.records,
    });
  });

  /* ---------------------------------------------------------------------- */
  /* Contextual Offer Acceptance Agreement (Requester & Agent Separately)   */
  /* ---------------------------------------------------------------------- */
  app.get('/api/connections/agreements', (_req, res) => {
    res.json({ agreements: legalStore.getOfferAgreements() });
  });

  app.post('/api/connections/accept-offer', (req, res) => {
    const offerId = String(req.body?.offerId ?? '').trim();
    const referenceId = String(req.body?.referenceId ?? '').trim();
    const vehicleTitle = String(req.body?.vehicleTitle ?? '').trim();
    const requestDetails = String(req.body?.requestDetails ?? '').trim();
    const location = String(req.body?.location ?? 'Lusaka').trim();
    const proposedPrice = String(req.body?.proposedPrice ?? '').trim();
    const agreedCommission = String(req.body?.agreedCommission ?? '').trim();
    const commissionPayerRaw = String(req.body?.commissionPayer ?? 'Buyer').trim();
    const commissionPayer: CommissionPayer =
      commissionPayerRaw === 'Seller' || commissionPayerRaw === 'Shared / As agreed'
        ? commissionPayerRaw
        : 'Buyer';
    const commissionPayableWhen =
      String(req.body?.commissionPayableWhen ?? '').trim() ||
      'Upon completion of vehicle sale and handover';
    const requesterName = String(req.body?.requesterName ?? '').trim() || 'Zavii Requester';
    const requesterPhone = String(req.body?.requesterPhone ?? '').trim();
    const agentName = String(req.body?.agentName ?? '').trim() || 'Zavii Agent';
    const agentPhone = String(req.body?.agentPhone ?? '').trim();
    const actorRole = req.body?.actorRole === 'agent' ? 'agent' : 'requester';
    const direction = req.body?.direction === 'seller' ? 'seller' : 'buyer';
    const confirmed = req.body?.confirmed === true;
    const acceptedVersions = req.body?.acceptedVersions || {};

    if (!offerId || !referenceId || !vehicleTitle || !agreedCommission) {
      res.status(400).json({
        error: 'Incomplete offer agreement details. Vehicle, reference, and commission are required.',
      });
      return;
    }

    if (!confirmed) {
      res.status(400).json({
        error:
          'You must confirm the Offer Acceptance Agreement checkbox before establishing a connection.',
      });
      return;
    }

    const commissionDoc = legalStore.getDocument('commission');
    const termsDoc = legalStore.getDocument('terms');
    const submittedCommVer = String(
      acceptedVersions.commission || commissionDoc?.activeVersion || ''
    );
    const submittedTermsVer = String(
      acceptedVersions.terms || termsDoc?.activeVersion || ''
    );

    const actorName = actorRole === 'agent' ? agentName : requesterName;
    const actorPhoneRaw = actorRole === 'agent' ? agentPhone : requesterPhone;
    const actorNorm = normalizePhoneDigits(actorPhoneRaw || '+260 97 000 0000');
    const actorSubjectKey = actorNorm.valid
      ? actorNorm.key
      : `${actorRole}:${actorName.toLowerCase().replace(/\s+/g, '-')}`;
    const subjectRole = actorRole === 'agent' ? 'agent' : direction;

    const statement =
      'I have reviewed the offer and agree to the commission and conditions displayed. I understand that any subsequent changes must be mutually agreed upon by the relevant parties.';

    const consentRes = legalStore.appendConsentRecords([
      {
        subjectKey: actorSubjectKey,
        subjectName: actorName,
        subjectPhone: actorPhoneRaw || 'Verified Account',
        subjectRole,
        documentId: 'commission',
        documentVersion: submittedCommVer,
        consentType: 'offer-acceptance',
        referenceId,
        statement: `${statement} [Agreed Price: ${proposedPrice || 'As quoted'}; Commission: ${agreedCommission}; Payer: ${commissionPayer}; Payable: ${commissionPayableWhen}]`,
      },
      {
        subjectKey: actorSubjectKey,
        subjectName: actorName,
        subjectPhone: actorPhoneRaw || 'Verified Account',
        subjectRole,
        documentId: 'terms',
        documentVersion: submittedTermsVer,
        consentType: 'offer-acceptance',
        referenceId,
        statement,
      },
    ]);

    if (!consentRes.ok) {
      res.status(400).json({ error: consentRes.error });
      return;
    }

    const now = consentRes.records[0].acceptedAt;
    const agreement = legalStore.recordOfferAgreement({
      referenceId,
      offerId,
      vehicleTitle,
      requestDetails,
      location,
      proposedPrice: proposedPrice || 'Agreed budget',
      agreedCommission,
      commissionPayer,
      commissionPayableWhen,
      requesterName,
      requesterPhone,
      agentName,
      agentPhone,
      actorRole,
      consentId: consentRes.records[0].id,
      acceptedAt: now,
    });

    res.status(201).json({
      agreement,
      consents: consentRes.records,
    });
  });

  /* ---------------------------------------------------------------------- */
  /* Administrative Legal Management Routes                                 */
  /* ---------------------------------------------------------------------- */
  app.get('/api/legal/admin/auth-status', (_req, res) => {
    res.json(legalStore.getAdminAuthStatus());
  });

  app.post('/api/legal/admin/setup', (req, res) => {
    const passcode = String(req.body?.passcode ?? '');
    const result = legalStore.setupAdminPasscode(passcode);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.status(201).json({ token: result.token });
  });

  app.post('/api/legal/admin/login', (req, res) => {
    const passcode = String(req.body?.passcode ?? '');
    const result = legalStore.loginAdmin(passcode);
    if (!result.ok) {
      res.status(401).json({ error: result.error });
      return;
    }
    res.json({ token: result.token });
  });

  app.get('/api/legal/admin/overview', (req, res) => {
    const auth = legalStore.verifyAdminToken(req.headers.authorization);
    if (!auth.valid) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    res.json(legalStore.getAdminOverview());
  });

  app.post('/api/legal/admin/documents/:id/publish', (req, res) => {
    const auth = legalStore.verifyAdminToken(req.headers.authorization);
    if (!auth.valid) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }

    const documentId = req.params.id as LegalDocumentId;
    const nextVersion = String(req.body?.nextVersion ?? '').trim();
    const requiresReacceptance = req.body?.requiresReacceptance === true;
    const changeNote = String(req.body?.changeNote ?? '').trim();
    const summaryPoints = Array.isArray(req.body?.summaryPoints)
      ? req.body.summaryPoints.map((p: unknown) => String(p))
      : [];
    const sections = Array.isArray(req.body?.sections)
      ? req.body.sections.map((s: { heading?: unknown; body?: unknown }) => ({
          heading: String(s?.heading ?? ''),
          body: String(s?.body ?? ''),
        }))
      : [];

    const result = legalStore.publishNewDocumentVersion({
      documentId,
      nextVersion: nextVersion || undefined,
      requiresReacceptance,
      changeNote,
      summaryPoints,
      sections,
      actor: auth.actor,
    });

    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }

    res.status(201).json({
      document: result.document,
      overview: legalStore.getAdminOverview(),
    });
  });

  app.get('/api/legal/admin/consents/export', (req, res) => {
    const auth = legalStore.verifyAdminToken(req.headers.authorization);
    if (!auth.valid) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }
    const format = String(req.query.format ?? 'csv').toLowerCase();
    const overview = legalStore.getAdminOverview();
    legalStore.recordExportAudit(
      auth.actor,
      format,
      overview.consentRecords.length
    );

    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="zavii-consent-records.json"'
      );
      res.send(JSON.stringify(overview.consentRecords, null, 2));
      return;
    }

    const csv = legalStore.toCsvExport();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="zavii-consent-records.csv"'
    );
    res.send(csv);
  });

  /* ---------------------------------------------------------------------- */
  /* Waitlist API (existing)                                                */
  /* ---------------------------------------------------------------------- */
  app.get('/api/waitlist', (_req, res) => {
    const records = readWaitlist();
    res.json({ count: records.length });
  });

  app.post('/api/waitlist', (req, res) => {
    const name = String(req.body?.name ?? '').trim();
    const phone = String(req.body?.phone ?? req.body?.contact ?? '').trim();
    const email = String(req.body?.email ?? '').trim();
    const userType = String(req.body?.userType ?? '').trim().toLowerCase();
    const location = String(req.body?.location ?? '').trim();
    const agentType = String(req.body?.agentType ?? '').trim();
    const vehicleAccess = String(req.body?.vehicleAccess ?? '').trim();

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }

    const phoneNorm = normalizePhoneKey(phone);
    if (!phoneNorm.valid) {
      res.status(400).json({
        error: 'Please enter a valid phone or WhatsApp number (e.g. +260 97 123 4567).',
      });
      return;
    }

    const emailNorm = normalizeEmailKey(email);
    if (!emailNorm.valid) {
      res.status(400).json({
        error: 'Please enter a valid email address, or leave it blank.',
      });
      return;
    }

    if (userType !== 'buyer' && userType !== 'seller' && userType !== 'agent') {
      res.status(400).json({ error: 'Please choose whether you are a buyer, seller, or dealer/agent.' });
      return;
    }

    if (!location) {
      res.status(400).json({ error: 'Please select your location in Zambia.' });
      return;
    }

    if (userType === 'agent' && (!agentType || !vehicleAccess)) {
      res.status(400).json({
        error: 'Please specify your dealer/agent role and whether you currently have access to vehicles or source on request.',
      });
      return;
    }

    const existing = readWaitlist();
    const duplicate = existing.find(
      (item) =>
        item.phoneKey === phoneNorm.key ||
        (emailNorm.key && item.emailKey === emailNorm.key)
    );
    if (duplicate) {
      res.status(409).json({
        error: 'This phone number or email is already on the Zavii waitlist.',
      });
      return;
    }

    const record: WaitlistRecord = {
      id: `wl-${Date.now()}`,
      refCode: `ZAV-WL-${Math.floor(1000 + Math.random() * 9000)}`,
      name,
      phone,
      phoneKey: phoneNorm.key,
      ...(email ? { email, emailKey: emailNorm.key } : {}),
      userType,
      location,
      ...(userType === 'agent'
        ? {
            agentType: agentType as WaitlistRecord['agentType'],
            vehicleAccess,
          }
        : {}),
      createdAt: new Date().toISOString(),
    };

    writeWaitlist([record, ...existing]);
    res.status(201).json({
      submission: {
        id: record.id,
        refCode: record.refCode,
        name: record.name,
        phone: record.phone,
        email: record.email,
        userType: record.userType,
        location: record.location,
        agentType: record.agentType,
        vehicleAccess: record.vehicleAccess,
        createdAt: record.createdAt,
      },
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Zavii server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
