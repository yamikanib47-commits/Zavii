import {
  AuthSession,
  ProfileSectionId,
  ProfileStateData,
  UserRole,
  WalletTransaction,
  ZambianCity,
} from '../../types/leads';

export const CITY_TO_PROVINCE: Record<Exclude<ZambianCity, 'All Zambia'>, string> = {
  Lusaka: 'Lusaka Province',
  Kitwe: 'Copperbelt Province',
  Ndola: 'Copperbelt Province',
  Kabwe: 'Central Province',
  Livingstone: 'Southern Province',
};

export const ZAMBIAN_PROVINCES = [
  'Lusaka Province',
  'Copperbelt Province',
  'Central Province',
  'Southern Province',
  'Eastern Province',
  'North-Western Province',
];

export const SIMULATED_CLAIMED_ZAMBIAN_PHONES: string[] = [
  '975550199',
  '965550188',
  '955550177',
];

export const createInitialProfileState = (session: AuthSession): ProfileStateData => {
  const hasPhone = Boolean(session.phone.trim());
  const derivedPhoneVerificationStatus =
    session.phoneVerificationStatus || (hasPhone ? 'verified' : 'not_added');
  const mappedPhoneStatus =
    derivedPhoneVerificationStatus === 'verified'
      ? 'Verified'
      : derivedPhoneVerificationStatus === 'pending_verification'
      ? 'Under review'
      : 'Not started';

  return {
    displayName: session.fullName.split(' ')[0] || session.fullName,
    avatarUrl: null,
    province: CITY_TO_PROVINCE[session.city] || 'Lusaka Province',
    language: 'English',
    altPhone: '',
    phoneStatus: mappedPhoneStatus,
    phoneVerificationStatus: derivedPhoneVerificationStatus,
    phoneUpdatedAt:
      session.phoneUpdatedAt || (hasPhone ? 'November 2026' : undefined),
    phoneTransferStatus: session.phoneTransferStatus || 'none',
    pendingPhoneCandidate: session.pendingPhoneCandidate,
    incomingTransferPhone: hasPhone ? session.phone : undefined,
    incomingTransferRequestedAt: undefined,
    emailStatus: session.email || session.emailVerified ? 'Verified' : 'Not started',
    preferredContact: session.preferredContact,
    createdAt: 'November 2026',
    // Buyer preferences
    buyerBrands: ['Toyota', 'Honda', 'Mazda'],
    buyerTypes: ['Saloon', 'SUV / 4x4'],
    buyerLocations: [session.city],
    buyerBudgetRange: 'K100k – K200k',
    // Seller info
    sellerType: 'owner',
    // Agent professional info
    businessName: session.businessName || 'Mwansa Auto Connect',
    businessType: 'Independent agent',
    yearsExperience: '3–5 years',
    professionalBio:
      'Independent Zambian vehicle sourcing and sales specialist helping buyers inspect duty-paid vehicles with clean ZRA and RTSA documentation.',
    dealershipInfo: 'Showroom viewing appointments in Kabulonga & Woodlands, Lusaka.',
    agentBrands: ['Toyota', 'Honda', 'Mazda', 'Nissan'],
    agentCategories: ['Saloons', 'SUVs', 'Hatchbacks'],
    agentVehicleTypes: ['Personal vehicles', '4x4 & Bakkies', 'Hybrid / Electric'],
    serviceAreas: ['Lusaka', 'Kitwe', 'Ndola'],
    publicFields: {
      showBusinessName: true,
      showDescription: true,
      showExperience: true,
      showServiceAreas: true,
      showDirectPhone: false,
    },
    // Verification statuses
    idVerificationStatus: session.role === 'agent' ? 'Verified' : 'Not started',
    idDocumentLabel: session.role === 'agent' ? 'NRC-DEMO-101 · Verified' : '',
    businessVerificationStatus:
      session.role === 'agent' ? 'Action required' : 'Not started',
    businessDocumentLabel:
      session.role === 'agent'
        ? 'PACRA printout missing stamp — please resubmit'
        : '',
    // Security & Privacy
    biometricLogin: true,
    profileVisibility: 'Visible to verified matches',
    notifications: {
      marketplace: {
        newOffers: true,
        offerAcceptance: true,
        offerRejection: true,
        requestUpdates: true,
        connectionUpdates: true,
      },
      connections: {
        contactReminders: true,
        meetingReminders: true,
        progressConfirmations: true,
        disputeUpdates: true,
      },
      account: {
        loginAlerts: true,
        verificationUpdates: true,
        subscriptionRenewals: true,
        paymentConfirmations: true,
        promotionalUpdates: false,
      },
      channels: {
        inApp: true,
        email: Boolean(session.email),
        whatsappSms: true,
      },
    },
  };
};

export function calculateProfileCompletion(
  session: AuthSession,
  profile: ProfileStateData
): number {
  const checks: boolean[] = [
    Boolean(session.fullName.trim()),
    Boolean(session.phone.trim()) &&
      profile.phoneVerificationStatus === 'verified',
    Boolean(session.city),
    Boolean(session.email?.trim() || session.emailVerified),
    Boolean(profile.avatarUrl),
  ];

  if (session.role === 'buyer') {
    checks.push(profile.buyerBrands.length > 0);
    checks.push(profile.buyerLocations.length > 0);
  } else if (session.role === 'seller') {
    checks.push(Boolean(profile.sellerType));
  } else if (session.role === 'agent') {
    checks.push(Boolean(profile.businessName.trim()));
    checks.push(Boolean(profile.professionalBio.trim()));
    checks.push(profile.agentBrands.length > 0);
    checks.push(profile.serviceAreas.length > 0);
    checks.push(profile.idVerificationStatus === 'Verified');
    checks.push(profile.businessVerificationStatus === 'Verified');
  }

  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}

export const INITIAL_WALLET_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'tx-1',
    date: '22 Nov 2026',
    description: '15 connection credits bundle',
    amount: 'K390',
    status: 'Completed',
  },
  {
    id: 'tx-2',
    date: '14 Nov 2026',
    description: 'Connection unlock · Toyota Harrier (Roma)',
    amount: '-1 credit',
    status: 'Completed',
  },
  {
    id: 'tx-3',
    date: '02 Nov 2026',
    description: 'ZAVII Pro monthly plan',
    amount: 'K450',
    status: 'Active',
  },
];

export const PROFILE_FAQS = [
  {
    q: 'When are my phone number and contact details shared?',
    a: 'Your phone number is kept private while browsing and while submitting a request. It is only shared with the other party after an offer is accepted and terms are agreed.',
  },
  {
    q: 'Does changing my Buyer Preferences modify my active requests?',
    a: 'No. Preferences guide which alerts and suggestions ZAVII shows you, while existing active requests keep the exact vehicle details and budget you submitted.',
  },
  {
    q: 'Does Seller Profile verification prove ownership of every vehicle?',
    a: 'No. Profile verification confirms who holds the account, whereas vehicle ownership or authority to sell is checked separately for each individual vehicle request.',
  },
  {
    q: 'What happens to my records if I request account deletion?',
    a: 'Pending requests are closed and your public profile is removed. Completed connections or payment records are retained only where required by Zambian financial or legal compliance.',
  },
];

export interface ProfileNavItem {
  id: ProfileSectionId;
  label: string;
  subtitle?: string;
  group: 'account' | 'role' | 'trust' | 'support';
  roles: UserRole[];
}

export const PROFILE_NAV_ITEMS: ProfileNavItem[] = [
  {
    id: 'overview',
    label: 'My Profile',
    subtitle: 'Summary & status',
    group: 'account',
    roles: ['buyer', 'seller', 'agent'],
  },
  {
    id: 'personal',
    label: 'Personal Information',
    subtitle: 'Name, photo & location',
    group: 'account',
    roles: ['buyer', 'seller', 'agent'],
  },
  {
    id: 'contact',
    label: 'Contact Information',
    subtitle: 'Phone & email verification',
    group: 'account',
    roles: ['buyer', 'seller', 'agent'],
  },
  {
    id: 'buyer-preferences',
    label: 'Buyer Preferences',
    subtitle: 'Brands, body types & budget',
    group: 'role',
    roles: ['buyer'],
  },
  {
    id: 'seller-profile',
    label: 'Seller Profile',
    subtitle: 'Role & seller guidelines',
    group: 'role',
    roles: ['seller'],
  },
  {
    id: 'agent-professional',
    label: 'Professional Profile',
    subtitle: 'Business details & preview',
    group: 'role',
    roles: ['agent'],
  },
  {
    id: 'agent-specialisations',
    label: 'Specialisations & Areas',
    subtitle: 'Brands & Zambian cities',
    group: 'role',
    roles: ['agent'],
  },
  {
    id: 'verification',
    label: 'Verification Centre',
    subtitle: 'Phone, NRC & business checks',
    group: 'trust',
    roles: ['buyer', 'seller', 'agent'],
  },
  {
    id: 'wallet',
    label: 'Wallet',
    subtitle: 'Plan, credits & receipts',
    group: 'trust',
    roles: ['agent'],
  },
  {
    id: 'notifications',
    label: 'Notifications',
    subtitle: 'Marketplace & channels',
    group: 'trust',
    roles: ['buyer', 'seller', 'agent'],
  },
  {
    id: 'security',
    label: 'Security & Privacy',
    subtitle: 'Sessions & visibility',
    group: 'trust',
    roles: ['buyer', 'seller', 'agent'],
  },
  {
    id: 'help',
    label: 'Help & Support',
    subtitle: 'FAQs, disputes & safety',
    group: 'support',
    roles: ['buyer', 'seller', 'agent'],
  },
  {
    id: 'legal',
    label: 'Legal & Consents',
    subtitle: 'Policies, history & admin',
    group: 'support',
    roles: ['buyer', 'seller', 'agent'],
  },
  {
    id: 'account',
    label: 'Account Management',
    subtitle: 'Data export, deactivate, delete',
    group: 'support',
    roles: ['buyer', 'seller', 'agent'],
  },
];
