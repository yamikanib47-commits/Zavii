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

  const bp = session.businessProfile;
  const derivedClassification = bp?.classification || 'INDEPENDENT_AGENT';
  const mappedLegacyBusinessType: ProfileStateData['businessType'] =
    derivedClassification === 'DEALERSHIP'
      ? 'Dealership'
      : derivedClassification === 'OTHER'
      ? 'Vehicle supplier'
      : 'Independent agent';

  const derivedBusinessName =
    session.businessName ||
    bp?.dealershipDetails?.dealershipName ||
    bp?.independentAgentDetails?.tradingName ||
    bp?.otherBusinessDetails?.businessName ||
    (session.accountType === 'BUSINESS' ? session.fullName : 'Mwansa Auto Connect');

  const derivedServiceAreas =
    bp?.independentAgentDetails?.locationsServed?.length
      ? bp.independentAgentDetails.locationsServed
      : bp?.dealershipDetails?.locationsServed?.length
      ? bp.dealershipDetails.locationsServed
      : bp?.otherBusinessDetails?.operatingLocations?.length
      ? bp.otherBusinessDetails.operatingLocations
      : [session.city];

  const isMockReturningDemo =
    session.isAuthenticated &&
    session.isNewUser === false &&
    session.email === 'mwansa.auto@gmail.com';

  const derivedAboutBio =
    bp?.otherBusinessDetails?.description ||
    (isMockReturningDemo
      ? 'Independent Zambian vehicle sourcing specialist helping buyers inspect duty-paid vehicles with clean ZRA and RTSA documentation.'
      : '');

  return {
    displayName: session.fullName.split(' ')[0] || session.fullName,
    avatarUrl: null,
    province: session.province || CITY_TO_PROVINCE[session.city] || 'Lusaka Province',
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
    createdAt: session.isNewUser ? 'Just joined' : 'November 2026',
    // Buyer preferences
    buyerBrands: ['Toyota', 'Honda', 'Mazda'],
    buyerTypes: ['Saloon', 'SUV / 4x4'],
    buyerLocations: [session.city],
    buyerBudgetRange: 'K100k – K200k',
    // Seller info
    sellerType: 'owner',
    // Agent / Business professional info
    businessName: derivedBusinessName,
    businessType: mappedLegacyBusinessType,
    businessClassification: derivedClassification,
    aboutBio: derivedAboutBio,
    yearsExperience:
      bp?.independentAgentDetails?.experienceDuration || '3–5 years',
    professionalBio: derivedAboutBio,
    dealershipInfo:
      bp?.dealershipDetails?.dealershipLocation ||
      (isMockReturningDemo
        ? 'Viewing appointments across Kabulonga & Woodlands, Lusaka.'
        : ''),
    agentOperatingMode:
      bp?.independentAgentDetails?.operatingMode || 'independent',
    agentTradingName:
      bp?.independentAgentDetails?.tradingName || derivedBusinessName,
    dealershipLocation:
      bp?.dealershipDetails?.dealershipLocation ||
      (derivedClassification === 'DEALERSHIP' ? `${session.city}, Zambia` : ''),
    dealershipKind: bp?.dealershipDetails?.dealershipKind || 'independent',
    dealershipVehicleTypes:
      bp?.dealershipDetails?.vehicleTypes?.length
        ? bp.dealershipDetails.vehicleTypes
        : ['Saloons', 'SUVs', 'Pickup Trucks'],
    otherBusinessDescription: bp?.otherBusinessDetails?.description || '',
    otherBusinessServices:
      derivedClassification === 'OTHER'
        ? ['Vehicle sourcing', 'Import inspection']
        : [],
    availabilityDays:
      bp?.availability?.daysAvailable?.length
        ? bp.availability.daysAvailable
        : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    availabilityWindow:
      bp?.availability?.generalAvailability || 'Business hours (08:00–17:00)',
    agentBrands: ['Toyota', 'Honda', 'Mazda', 'Nissan'],
    agentCategories:
      bp?.dealershipDetails?.vehicleTypes?.length
        ? bp.dealershipDetails.vehicleTypes
        : ['Saloons', 'SUVs', 'Hatchbacks'],
    agentVehicleTypes: ['Personal vehicles', '4x4 & Bakkies', 'Hybrid / Electric'],
    serviceAreas: derivedServiceAreas,
    publicFields: {
      showBusinessName: true,
      showDescription: true,
      showExperience: true,
      showServiceAreas: true,
      showDirectPhone: false,
    },
    // Verification statuses — Phase 1 prototype never fabricates KYC checks for newly onboarded users
    idVerificationStatus: isMockReturningDemo ? 'Verified' : 'Not started',
    idDocumentLabel: isMockReturningDemo ? 'NRC-DEMO-101 · Verified' : '',
    businessVerificationStatus: isMockReturningDemo
      ? 'Under review'
      : 'Not started',
    businessDocumentLabel: isMockReturningDemo
      ? 'PACRA submission pending Phase 2 review'
      : '',
    dealershipVerificationStatus:
      derivedClassification === 'DEALERSHIP' ? 'Not started' : 'Not started',
    dealershipDocumentLabel: '',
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
  // Completeness tracks ONLY profile setup fields — NEVER verification status
  if (session.accountType === 'BUSINESS' || session.role === 'agent') {
    const hasDetails =
      profile.businessClassification === 'DEALERSHIP'
        ? Boolean(profile.dealershipLocation.trim())
        : profile.businessClassification === 'OTHER'
        ? Boolean(profile.otherBusinessDescription.trim())
        : Boolean(profile.agentOperatingMode);

    const checks: boolean[] = [
      Boolean(profile.avatarUrl),
      Boolean(profile.displayName.trim() || session.fullName.trim()) &&
        Boolean(profile.businessName.trim()),
      Boolean((profile.aboutBio || profile.professionalBio).trim()),
      Boolean(session.city) && profile.serviceAreas.length > 0,
      hasDetails &&
        profile.availabilityDays.length > 0 &&
        Boolean(profile.availabilityWindow.trim()),
      profile.agentCategories.length > 0 && profile.agentBrands.length > 0,
    ];
    const completed = checks.filter(Boolean).length;
    return Math.round((completed / checks.length) * 100);
  }

  const checks: boolean[] = [
    Boolean(session.fullName.trim()),
    Boolean(session.phone.trim()),
    Boolean(session.city),
    Boolean(profile.avatarUrl),
  ];

  if (session.role === 'buyer') {
    checks.push(profile.buyerBrands.length > 0);
    checks.push(profile.buyerLocations.length > 0);
  } else if (session.role === 'seller') {
    checks.push(Boolean(profile.sellerType));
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
    a: 'Your phone stays hidden until you accept an offer and confirm terms.',
  },
  {
    q: 'Does changing my Buyer Preferences modify my active requests?',
    a: 'No — it only tailors alerts. Open requests keep their original specs and budget.',
  },
  {
    q: 'Does Seller Profile verification prove ownership of every vehicle?',
    a: 'No. Account verification checks your profile; car ownership is verified per listing.',
  },
  {
    q: 'What happens to my records if I request account deletion?',
    a: 'Open requests close and your profile is hidden. Completed deals stay archived for legal compliance.',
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
