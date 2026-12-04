import { AuthSession, UserInterest, UserRole } from '../../types/leads';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function validatePasswordStrength(password: string): string | null {
  if (!password) return 'Enter a password to continue.';
  if (password.length < 8) {
    return 'Use at least 8 characters for your password.';
  }
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumberOrSymbol = /[\d\W_]/.test(password);
  if (!hasLetter || !hasNumberOrSymbol) {
    return 'Include at least one letter and one number or symbol.';
  }
  return null;
}

export function deriveDisplayNameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'Zavii Member';
  const parts = local
    .replace(/[._-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'Zavii Member';
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export function resolvePrimaryRoleFromInterests(
  interests: UserInterest[]
): UserRole {
  if (interests.includes('agent') && interests.length === 1) return 'agent';
  if (interests.includes('seller') && !interests.includes('buyer')) {
    return 'seller';
  }
  return 'buyer';
}

export type MockLoginScenario =
  | 'returning-buyer'
  | 'returning-seller'
  | 'returning-agent'
  | 'pending-agent'
  | 'incomplete-profile'
  | 'unverified-phone'
  | 'suspended-agent';

export const EXISTING_REGISTERED_EMAILS = new Set<string>([
  'chanda.mwansa@gmail.com',
  'mwansa.auto@gmail.com',
  'mutale.seller@gmail.com',
  'pending.agent@gmail.com',
  'incomplete.user@gmail.com',
]);

export function buildMockSession(
  scenario: MockLoginScenario,
  overrides?: Partial<AuthSession>
): AuthSession {
  switch (scenario) {
    case 'returning-buyer':
      return {
        isAuthenticated: true,
        role: 'buyer',
        interests: ['buyer'],
        authProvider: 'email',
        emailVerified: true,
        isNewUser: false,
        fullName: 'Chanda Mwansa',
        email: 'chanda.mwansa@gmail.com',
        phone: '+260 97 123 4567',
        phoneVerificationStatus: 'verified',
        phoneUpdatedAt: 'November 2026',
        city: 'Lusaka',
        preferredContact: 'WhatsApp',
        agentStatus: 'none',
        accountStatus: 'active',
        profileCompleted: true,
        ...overrides,
      };
    case 'returning-seller':
      return {
        isAuthenticated: true,
        role: 'seller',
        interests: ['seller'],
        authProvider: 'google',
        emailVerified: true,
        isNewUser: false,
        fullName: 'Mutale Banda',
        email: 'mutale.seller@gmail.com',
        phone: '+260 96 555 0142',
        phoneVerificationStatus: 'verified',
        phoneUpdatedAt: 'November 2026',
        city: 'Ndola',
        preferredContact: 'WhatsApp',
        agentStatus: 'none',
        accountStatus: 'active',
        profileCompleted: true,
        ...overrides,
      };
    case 'returning-agent':
      return {
        isAuthenticated: true,
        role: 'agent',
        interests: ['agent'],
        authProvider: 'google',
        emailVerified: true,
        isNewUser: false,
        fullName: 'Chanda Mwansa',
        email: 'mwansa.auto@gmail.com',
        phone: '+260 97 555 0148',
        phoneVerificationStatus: 'verified',
        phoneUpdatedAt: 'November 2026',
        city: 'Lusaka',
        preferredContact: 'WhatsApp',
        businessName: 'Mwansa Auto Connect',
        agentStatus: 'approved',
        accountStatus: 'active',
        profileCompleted: true,
        ...overrides,
      };
    case 'pending-agent':
      return {
        isAuthenticated: true,
        role: 'agent',
        interests: ['agent'],
        authProvider: 'email',
        emailVerified: true,
        isNewUser: false,
        fullName: 'Lombe Phiri',
        email: 'pending.agent@gmail.com',
        phone: '+260 97 555 0190',
        phoneVerificationStatus: 'pending_verification',
        phoneUpdatedAt: 'Today',
        city: 'Kitwe',
        preferredContact: 'WhatsApp',
        businessName: 'Copperbelt Direct Motors',
        agentStatus: 'pending',
        accountStatus: 'active',
        profileCompleted: true,
        ...overrides,
      };
    case 'incomplete-profile':
      return {
        isAuthenticated: true,
        role: 'buyer',
        interests: ['buyer'],
        authProvider: 'email',
        emailVerified: true,
        isNewUser: false,
        fullName: 'Kabwe Mulenga',
        email: 'incomplete.user@gmail.com',
        phone: '',
        phoneVerificationStatus: 'not_added',
        city: 'Lusaka',
        preferredContact: 'WhatsApp',
        agentStatus: 'none',
        accountStatus: 'active',
        profileCompleted: false,
        ...overrides,
      };
    case 'unverified-phone':
      return {
        isAuthenticated: true,
        role: 'buyer',
        interests: ['buyer'],
        authProvider: 'google',
        emailVerified: true,
        isNewUser: false,
        fullName: 'Chanda Mwansa',
        email: 'chanda.mwansa@gmail.com',
        phone: '+260 97 123 4567',
        phoneVerificationStatus: 'pending_verification',
        city: 'Lusaka',
        preferredContact: 'WhatsApp',
        agentStatus: 'none',
        accountStatus: 'unverified',
        profileCompleted: false,
        ...overrides,
      };
    case 'suspended-agent':
      return {
        isAuthenticated: true,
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
        restrictionReason: 'Temporary account verification check required.',
        profileCompleted: true,
        ...overrides,
      };
  }
}

export function lookupMockScenarioByEmail(
  rawEmail: string
): MockLoginScenario | null {
  const email = rawEmail.trim().toLowerCase();
  if (email === 'mwansa.auto@gmail.com' || email.includes('agent')) {
    if (email.includes('pending')) return 'pending-agent';
    return 'returning-agent';
  }
  if (email === 'mutale.seller@gmail.com' || email.includes('seller')) {
    return 'returning-seller';
  }
  if (email === 'incomplete.user@gmail.com' || email.includes('incomplete')) {
    return 'incomplete-profile';
  }
  if (email === 'chanda.mwansa@gmail.com') {
    return 'returning-buyer';
  }
  return null;
}

export function buildNewUserSession(params: {
  email: string;
  authProvider: 'email' | 'google';
  interests: UserInterest[];
  fullName?: string;
}): AuthSession {
  const cleanEmail = params.email.trim().toLowerCase();
  const interests: UserInterest[] =
    params.interests.length > 0 ? params.interests : ['buyer'];
  const role = resolvePrimaryRoleFromInterests(interests);

  return {
    isAuthenticated: true,
    role,
    interests,
    authProvider: params.authProvider,
    emailVerified: true,
    isNewUser: true,
    fullName: params.fullName?.trim() || deriveDisplayNameFromEmail(cleanEmail),
    email: cleanEmail,
    phone: '',
    phoneVerificationStatus: 'not_added',
    city: 'Lusaka',
    preferredContact: 'WhatsApp',
    agentStatus: 'none',
    accountStatus: 'active',
    profileCompleted: false,
  };
}
