import {
  AuthSession,
  BusinessAccountProfile,
  BusinessClassification,
  PersonalParticipationRecord,
  PersonalSubmissionType,
  ZambianCity,
} from '../../types/leads';
import {
  formatZambianLocalDigits,
  normalizeZambianMobileDigits,
} from '../../utils/phoneValidation';

export type MockBusinessLoginScenario =
  | 'returning-business-agent'
  | 'returning-business-dealership'
  | 'returning-personal-buyer'
  | 'returning-personal-seller'
  | 'pending-business'
  | 'unverified-phone'
  | 'suspended-business';

export const EXISTING_BUSINESS_GOOGLE_EMAILS = new Set<string>([
  'mwansa.auto@gmail.com',
  'lusaka.motors@gmail.com',
  'pending.agent@gmail.com',
]);

export function formatNormalizedZambianPhone(rawInput: string): {
  e164: string;
  display: string;
  localDigits: string;
} {
  const localDigits = normalizeZambianMobileDigits(rawInput);
  const formattedLocal = formatZambianLocalDigits(localDigits);
  return {
    e164: localDigits ? `+260${localDigits}` : '',
    display: localDigits ? `+260 ${formattedLocal}` : '',
    localDigits,
  };
}

export function canPersonalAccountSubmitNew(
  session: AuthSession | null,
  participationLedger: PersonalParticipationRecord | null
): boolean {
  if (session?.accountType === 'BUSINESS') return true;
  if (session?.accountType === 'PERSONAL' && session.personalParticipation) {
    return session.personalParticipation.usedCount < session.personalParticipation.initialAllowance;
  }
  if (participationLedger) {
    return participationLedger.usedCount < participationLedger.initialAllowance;
  }
  return true;
}

export function createPersonalParticipationRecord(params: {
  submissionId: string;
  submissionType: PersonalSubmissionType;
  city: Exclude<ZambianCity, 'All Zambia'>;
}): PersonalParticipationRecord {
  const rand = Math.floor(1000 + Math.random() * 8999);
  const personalRand = Math.floor(10000 + Math.random() * 89999);
  return {
    personalAccountId: `per-${Date.now()}`,
    referenceCode: `PER-${params.city.slice(0, 3).toUpperCase()}-${rand}`,
    initialAllowance: 1,
    usedCount: 1,
    status: 'ACTIVE',
    associatedSubmissionId: params.submissionId,
    associatedSubmissionType: params.submissionType,
    createdAt: 'Just now',
    deletedOrExpiredCount: 0,
  };
}

export function buildPersonalSession(params: {
  fullName: string;
  phoneDisplay: string;
  city: Exclude<ZambianCity, 'All Zambia'>;
  country?: string;
  province?: string;
  preferredContact: 'WhatsApp' | 'Phone call';
  participation: PersonalParticipationRecord;
}): AuthSession {
  const isSell = params.participation.associatedSubmissionType === 'SELL';
  return {
    isAuthenticated: true,
    accountType: 'PERSONAL',
    role: isSell ? 'seller' : 'buyer',
    interests: [isSell ? 'seller' : 'buyer'],
    emailVerified: false,
    isNewUser: true,
    fullName: params.fullName.trim() || (isSell ? 'Vehicle Seller' : 'Vehicle Buyer'),
    phone: params.phoneDisplay,
    phoneVerificationStatus: 'not_added',
    phoneUpdatedAt: 'Just now',
    city: params.city,
    country: params.country || 'Zambia',
    province: params.province || 'Lusaka Province',
    preferredContact: params.preferredContact,
    agentStatus: 'none',
    accountStatus: 'active',
    profileCompleted: true,
    personalParticipation: params.participation,
  };
}

export function buildBusinessSession(params: {
  fullName: string;
  email: string;
  phoneDisplay: string;
  city: Exclude<ZambianCity, 'All Zambia'>;
  country: string;
  province: string;
  preferredContact?: 'WhatsApp' | 'Phone call';
  businessName: string;
  businessProfile: BusinessAccountProfile;
  agentStatus?: 'approved' | 'pending';
  upgradeClaimPending?: AuthSession['upgradeClaimPending'];
}): AuthSession {
  const prefs = params.businessProfile.activityPreferences;
  const interests: ('buyer' | 'seller' | 'agent')[] = ['agent'];
  if (prefs.includes('BUY') || prefs.includes('BOTH')) interests.push('buyer');
  if (prefs.includes('SELL') || prefs.includes('BOTH')) interests.push('seller');

  return {
    isAuthenticated: true,
    accountType: 'BUSINESS',
    role: 'agent',
    interests,
    authProvider: 'google',
    emailVerified: true,
    isNewUser: true,
    fullName: params.fullName.trim(),
    email: params.email.trim().toLowerCase(),
    phone: params.phoneDisplay,
    phoneVerificationStatus: params.phoneDisplay ? 'pending_verification' : 'not_added',
    phoneUpdatedAt: 'Just now',
    city: params.city,
    country: params.country,
    province: params.province,
    preferredContact: params.preferredContact || 'WhatsApp',
    businessName: params.businessName.trim() || params.fullName.trim(),
    agentStatus: params.agentStatus || 'approved',
    accountStatus: 'active',
    profileCompleted: true,
    businessProfile: params.businessProfile,
    ...(params.upgradeClaimPending
      ? { upgradeClaimPending: params.upgradeClaimPending }
      : {}),
  };
}

export function buildMockSession(
  scenario: MockBusinessLoginScenario,
  overrides?: Partial<AuthSession>
): AuthSession {
  switch (scenario) {
    case 'returning-business-agent':
      return {
        isAuthenticated: true,
        accountType: 'BUSINESS',
        role: 'agent',
        interests: ['agent', 'buyer', 'seller'],
        authProvider: 'google',
        emailVerified: true,
        isNewUser: false,
        fullName: 'Chanda Mwansa',
        email: 'mwansa.auto@gmail.com',
        phone: '+260 97 555 0148',
        phoneVerificationStatus: 'verified',
        phoneUpdatedAt: 'November 2026',
        city: 'Lusaka',
        country: 'Zambia',
        province: 'Lusaka Province',
        preferredContact: 'WhatsApp',
        businessName: 'Mwansa Auto Connect',
        agentStatus: 'approved',
        accountStatus: 'active',
        profileCompleted: true,
        businessProfile: {
          clerkUserId: 'clerk_mock_agent_01',
          classification: 'INDEPENDENT_AGENT',
          activityPreferences: ['BOTH'],
          country: 'Zambia',
          province: 'Lusaka Province',
          city: 'Lusaka',
          independentAgentDetails: {
            operatingMode: 'independent',
            tradingName: 'Mwansa Auto Connect',
            experienceDuration: '3–5 years',
            locationsServed: ['Lusaka', 'Kitwe', 'Ndola'],
          },
          availability: {
            daysAvailable: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            generalAvailability: 'Extended hours (07:00–20:00)',
            responseAreas: ['Lusaka', 'Kitwe', 'Ndola'],
          },
          discoverySource: { source: 'Another agent', otherDetail: 'Lusaka dealer network' },
        },
        ...overrides,
      };
    case 'returning-business-dealership':
      return {
        isAuthenticated: true,
        accountType: 'BUSINESS',
        role: 'agent',
        interests: ['agent', 'seller'],
        authProvider: 'google',
        emailVerified: true,
        isNewUser: false,
        fullName: 'Bwalya Katongo',
        email: 'lusaka.motors@gmail.com',
        phone: '+260 96 555 0133',
        phoneVerificationStatus: 'verified',
        phoneUpdatedAt: 'November 2026',
        city: 'Lusaka',
        country: 'Zambia',
        province: 'Lusaka Province',
        preferredContact: 'WhatsApp',
        businessName: 'Katongo Executive Motors',
        agentStatus: 'approved',
        accountStatus: 'active',
        profileCompleted: true,
        businessProfile: {
          clerkUserId: 'clerk_mock_dealer_02',
          classification: 'DEALERSHIP',
          activityPreferences: ['SELL', 'BUY'],
          country: 'Zambia',
          province: 'Lusaka Province',
          city: 'Lusaka',
          dealershipDetails: {
            dealershipName: 'Katongo Executive Motors',
            dealershipLocation: 'Great East Road, Lusaka',
            dealershipKind: 'independent',
            vehicleTypes: ['SUVs', 'Saloons', 'Pickup Trucks'],
            locationsServed: ['Lusaka', 'Kabwe'],
          },
          availability: {
            daysAvailable: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            generalAvailability: 'Business hours (08:00–17:00)',
            responseAreas: ['Lusaka', 'Kabwe'],
          },
          discoverySource: { source: 'Google Search' },
        },
        ...overrides,
      };
    case 'returning-personal-buyer':
      return {
        isAuthenticated: true,
        accountType: 'PERSONAL',
        role: 'buyer',
        interests: ['buyer'],
        emailVerified: false,
        isNewUser: false,
        fullName: 'Chanda Mwansa',
        phone: '+260 97 123 4567',
        phoneVerificationStatus: 'not_added',
        phoneUpdatedAt: 'November 2026',
        city: 'Lusaka',
        country: 'Zambia',
        province: 'Lusaka Province',
        preferredContact: 'WhatsApp',
        agentStatus: 'none',
        accountStatus: 'active',
        profileCompleted: true,
        personalParticipation: {
          personalAccountId: 'per-demo-buyer-01',
          referenceCode: 'PER-LSK-4120',
          initialAllowance: 1,
          usedCount: 1,
          status: 'ACTIVE',
          associatedSubmissionId: 'creq-1',
          associatedSubmissionType: 'BUY',
          createdAt: '2 days ago',
          deletedOrExpiredCount: 0,
        },
        ...overrides,
      };
    case 'returning-personal-seller':
      return {
        isAuthenticated: true,
        accountType: 'PERSONAL',
        role: 'seller',
        interests: ['seller'],
        emailVerified: false,
        isNewUser: false,
        fullName: 'Mutale Banda',
        phone: '+260 96 555 0142',
        phoneVerificationStatus: 'not_added',
        phoneUpdatedAt: 'November 2026',
        city: 'Ndola',
        country: 'Zambia',
        province: 'Copperbelt Province',
        preferredContact: 'WhatsApp',
        agentStatus: 'none',
        accountStatus: 'active',
        profileCompleted: true,
        personalParticipation: {
          personalAccountId: 'per-demo-seller-02',
          referenceCode: 'PER-NDL-7842',
          initialAllowance: 1,
          usedCount: 1,
          status: 'ACTIVE',
          associatedSubmissionId: 'creq-2',
          associatedSubmissionType: 'SELL',
          createdAt: '3 days ago',
          deletedOrExpiredCount: 0,
        },
        ...overrides,
      };
    case 'pending-business':
      return {
        isAuthenticated: true,
        accountType: 'BUSINESS',
        role: 'agent',
        interests: ['agent'],
        authProvider: 'google',
        emailVerified: true,
        isNewUser: false,
        fullName: 'Lombe Phiri',
        email: 'pending.agent@gmail.com',
        phone: '+260 97 555 0190',
        phoneVerificationStatus: 'pending_verification',
        phoneUpdatedAt: 'Today',
        city: 'Kitwe',
        country: 'Zambia',
        province: 'Copperbelt Province',
        preferredContact: 'WhatsApp',
        businessName: 'Copperbelt Direct Motors',
        agentStatus: 'pending',
        accountStatus: 'active',
        profileCompleted: true,
        ...overrides,
      };
    case 'unverified-phone':
      return {
        isAuthenticated: true,
        accountType: 'BUSINESS',
        role: 'agent',
        interests: ['agent'],
        authProvider: 'google',
        emailVerified: true,
        isNewUser: false,
        fullName: 'Chanda Mwansa',
        email: 'mwansa.auto@gmail.com',
        phone: '+260 97 123 4567',
        phoneVerificationStatus: 'pending_verification',
        city: 'Lusaka',
        preferredContact: 'WhatsApp',
        businessName: 'Mwansa Auto Connect',
        agentStatus: 'approved',
        accountStatus: 'unverified',
        profileCompleted: false,
        ...overrides,
      };
    case 'suspended-business':
      return {
        isAuthenticated: true,
        accountType: 'BUSINESS',
        role: 'agent',
        interests: ['agent'],
        authProvider: 'google',
        emailVerified: true,
        isNewUser: false,
        fullName: 'Chanda Mwansa',
        email: 'mwansa.auto@gmail.com',
        phone: '+260 97 555 0148',
        phoneVerificationStatus: 'verified',
        city: 'Lusaka',
        preferredContact: 'WhatsApp',
        businessName: 'Mwansa Auto Connect',
        agentStatus: 'approved',
        accountStatus: 'suspended',
        restrictionReason: 'Temporary business account verification check required.',
        profileCompleted: true,
        ...overrides,
      };
  }
}

export function classificationDisplayLabel(
  classification?: BusinessClassification
): string {
  switch (classification) {
    case 'INDEPENDENT_AGENT':
      return 'Independent Agent';
    case 'DEALERSHIP':
      return 'Dealership';
    case 'OTHER':
      return 'Other vehicle business';
    default:
      return 'Business Account';
  }
}

/**
 * PHASE 1 SIMULATION ONLY: Client-side tracker of phone numbers used for Personal submissions
 * so we can preview rate-limit / CAPTCHA triggers when a repeated submission attempt is simulated.
 * Phase 2 (Zo) enforces server-side IP + device + phone rate limiting and Turnstile verification.
 */
export function checkMockPersonalSubmissionAbuse(
  normalizedLocalDigits: string,
  submittedPhonesHistory: string[]
): {
  requiresCaptcha: boolean;
  rateLimited: boolean;
  repeatCount: number;
} {
  const repeatCount = submittedPhonesHistory.filter(
    (d) => d === normalizedLocalDigits
  ).length;
  return {
    requiresCaptcha: repeatCount >= 1,
    rateLimited: repeatCount >= 3,
    repeatCount,
  };
}
