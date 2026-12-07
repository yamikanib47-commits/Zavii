import {
  AccountType,
  AgentConnection,
  AgentOffer,
  AuthSession,
  BusinessClassification,
  BusinessVerificationBadges,
  BusinessVerificationBadgeDetail,
  OpportunityRequest,
  PeoplesExperienceFeedbackItem,
  PeoplesExperienceSummary,
  PerformanceRatingLabel,
  ProfileStateData,
  PublicBusinessOfferItem,
  PublicBusinessProfileData,
  PublicVerificationBadgeState,
  VerificationStatus,
  ZaviiPerformanceSummary,
  ZaviiRank,
} from '../types/leads';
import { classificationDisplayLabel } from '../components/auth/mockAuthStore';
import { CITY_TO_PROVINCE } from '../components/profile/profileDefaults';

export const BUSINESS_REPUTATION_MIN_ACTIONS = 3;

export const PROFILE_COMPLETENESS_DISCLOSURE =
  'Profile completeness tracks how filled out your profile is. It does not verify your identity or business.';

export const VERIFICATION_SCOPE_DISCLOSURE =
  'Verification confirms the account checks Zavii has completed. It does not guarantee vehicle ownership, mechanical condition, or deal outcome.';

export const REPUTATION_FAIRNESS_DISCLOSURE =
  'Reputation reflects verified platform actions only. Unavailable cars, normal cancellations, and open disputes under review do not auto-penalise scores.';

export function isPublicProfileEligible(accountType?: AccountType): boolean {
  return accountType === 'BUSINESS';
}

export function deriveZaviiRank(
  confirmedTransactions: number,
  successfulOffers: number
): ZaviiRank {
  if (confirmedTransactions >= 10 && successfulOffers >= 12) return 'Platinum';
  if (confirmedTransactions >= 6 && successfulOffers >= 8) return 'Gold';
  if (confirmedTransactions >= 3 && successfulOffers >= 4) return 'Silver';
  if (confirmedTransactions >= 1 || successfulOffers >= 2) return 'Bronze';
  return 'Newcomer';
}

export function buildPeoplesExperienceFromItems(
  feedbackItems: PeoplesExperienceFeedbackItem[],
  overrides?: Partial<PeoplesExperienceSummary['scores']>
): PeoplesExperienceSummary {
  // Disputed or ineligible feedback never contributes to public scores or list
  const eligibleItems = feedbackItems.filter((item) => item.eligible);
  const hasSufficientData = eligibleItems.length >= BUSINESS_REPUTATION_MIN_ACTIONS;

  if (!hasSufficientData) {
    return {
      hasSufficientData: false,
      contributingCount: eligibleItems.length,
      scores: null,
      recentFeedback: eligibleItems,
    };
  }

  const avg =
    Math.round(
      (eligibleItems.reduce((acc, item) => acc + item.rating, 0) /
        eligibleItems.length) *
        10
    ) / 10;

  return {
    hasSufficientData: true,
    contributingCount: eligibleItems.length,
    scores: {
      honestyTransparency: overrides?.honestyTransparency ?? avg,
      professionalism: overrides?.professionalism ?? Math.min(5, Math.round((avg + 0.1) * 10) / 10),
      reliability: overrides?.reliability ?? avg,
      fairness: overrides?.fairness ?? avg,
      overallExperience: overrides?.overallExperience ?? avg,
    },
    recentFeedback: eligibleItems,
  };
}

export function buildZaviiPerformanceSummary(params: {
  hasSufficientData: boolean;
  responsiveness?: PerformanceRatingLabel | null;
  activity?: PerformanceRatingLabel | null;
  offerAccuracy?: PerformanceRatingLabel | null;
  connectionReliability?: PerformanceRatingLabel | null;
  platformConduct?: PerformanceRatingLabel | null;
  activeLabel?: string;
}): ZaviiPerformanceSummary {
  const {
    hasSufficientData,
    responsiveness = null,
    activity = null,
    offerAccuracy = null,
    connectionReliability = null,
    platformConduct = null,
    activeLabel = 'Active recently',
  } = params;

  return {
    hasSufficientData,
    responsiveness: {
      id: 'responsiveness',
      label: 'Responsiveness',
      rating: hasSufficientData ? responsiveness : null,
      hasData: Boolean(hasSufficientData && responsiveness),
      summaryText:
        hasSufficientData && responsiveness
          ? 'Consistent follow-up on inquiries'
          : 'Building record',
    },
    activity: {
      id: 'activity',
      label: 'Activity',
      rating: activity,
      hasData: Boolean(activity),
      summaryText: activity ? activeLabel : 'New account activity',
    },
    offerAccuracy: {
      id: 'offerAccuracy',
      label: 'Offer Accuracy',
      rating: hasSufficientData ? offerAccuracy : null,
      hasData: Boolean(hasSufficientData && offerAccuracy),
      summaryText:
        hasSufficientData && offerAccuracy
          ? 'Specs & fees matched agreed terms'
          : 'Measured after 3 settled offers',
    },
    connectionReliability: {
      id: 'connectionReliability',
      label: 'Connection Reliability',
      rating: hasSufficientData ? connectionReliability : null,
      hasData: Boolean(hasSufficientData && connectionReliability),
      summaryText:
        hasSufficientData && connectionReliability
          ? 'Keeps scheduled viewings'
          : 'Measured after 3 connections',
    },
    platformConduct: {
      id: 'platformConduct',
      label: 'Platform Conduct',
      rating: platformConduct,
      hasData: Boolean(platformConduct),
      summaryText: platformConduct
        ? 'Clear communication & no upheld violations'
        : 'Standard standing',
    },
  };
}

export function getPublicRequestsForBusiness(
  businessName: string,
  opportunities: OpportunityRequest[]
): OpportunityRequest[] {
  const normalized = businessName.trim().toLowerCase();
  if (!normalized) return [];
  return opportunities
    .filter(
      (op) =>
        op.requesterAccountType === 'BUSINESS' &&
        (op.requesterBusinessName || op.requesterName || '')
          .trim()
          .toLowerCase() === normalized &&
        op.status !== 'Closed' &&
        op.status !== 'Expired'
    )
    .map((op) => ({
      ...op,
      requesterPhone: undefined,
    }));
}

export function mapVerificationStatusToBadgeState(
  status: VerificationStatus
): PublicVerificationBadgeState {
  switch (status) {
    case 'Verified':
      return 'verified';
    case 'Submitted':
    case 'Under review':
      return 'pending';
    default:
      return 'unverified';
  }
}

export function buildVerificationBadges(params: {
  classification: BusinessClassification;
  identityState: PublicVerificationBadgeState;
  businessState: PublicVerificationBadgeState;
  dealershipState?: PublicVerificationBadgeState;
}): BusinessVerificationBadges {
  const { classification, identityState, businessState } = params;
  const dealershipState: PublicVerificationBadgeState =
    classification === 'DEALERSHIP'
      ? params.dealershipState || 'unverified'
      : 'not_applicable';

  const identity: BusinessVerificationBadgeDetail = {
    key: 'identity',
    label: 'Identity Verified',
    state: identityState,
    scopeSummary: 'Account holder identity check (NRC or Passport)',
    detailNote:
      identityState === 'verified'
        ? 'The primary account holder passed Zavii identity checks. Does not verify car ownership.'
        : identityState === 'pending'
        ? 'Identity documents have been submitted and are under review (Phase 2 KYC check).'
        : 'Identity check not completed yet.',
  };

  const business: BusinessVerificationBadgeDetail = {
    key: 'business',
    label: 'Business Verified',
    state: businessState,
    scopeSummary: 'Business or trading registration check (e.g. PACRA)',
    detailNote:
      businessState === 'verified'
        ? 'Trading name and registration details checked by Zavii. Does not certify vehicle history.'
        : businessState === 'pending'
        ? 'Business registration details submitted and awaiting confirmation.'
        : 'Business registration not yet verified.',
  };

  const dealership: BusinessVerificationBadgeDetail = {
    key: 'dealership',
    label: 'Dealership Verified',
    state: dealershipState,
    scopeSummary: 'Showroom / physical yard & dealership check',
    detailNote:
      dealershipState === 'verified'
        ? 'Dealership yard address and operating presence confirmed by Zavii.'
        : dealershipState === 'pending'
        ? 'Dealership showroom details submitted and awaiting confirmation.'
        : dealershipState === 'not_applicable'
        ? 'Applies only to Dealership accounts.'
        : 'Dealership yard check not yet completed.',
  };

  return { identity, business, dealership };
}

export interface ProfileCompletenessItem {
  id: string;
  label: string;
  completed: boolean;
}

export function calculateBusinessProfileCompleteness(
  session: AuthSession,
  profile: ProfileStateData
): {
  percent: number;
  items: ProfileCompletenessItem[];
} {
  const classification =
    profile.businessClassification ||
    session.businessProfile?.classification ||
    'INDEPENDENT_AGENT';

  const hasClassificationDetail =
    classification === 'DEALERSHIP'
      ? Boolean(profile.dealershipLocation.trim())
      : classification === 'OTHER'
      ? Boolean(profile.otherBusinessDescription.trim())
      : Boolean(profile.agentOperatingMode);

  const items: ProfileCompletenessItem[] = [
    {
      id: 'photo',
      label: 'Profile photo or business logo',
      completed: Boolean(profile.avatarUrl),
    },
    {
      id: 'names',
      label: 'Display name & business name',
      completed:
        Boolean(profile.displayName.trim() || session.fullName.trim()) &&
        Boolean(profile.businessName.trim()),
    },
    {
      id: 'about',
      label: 'Short About summary',
      completed: Boolean((profile.aboutBio || profile.professionalBio).trim()),
    },
    {
      id: 'location',
      label: 'Primary location & areas served',
      completed: Boolean(session.city) && profile.serviceAreas.length > 0,
    },
    {
      id: 'details',
      label: 'Business details & operating availability',
      completed:
        hasClassificationDetail &&
        profile.availabilityDays.length > 0 &&
        Boolean(profile.availabilityWindow.trim()),
    },
    {
      id: 'specialisations',
      label: 'Vehicle categories & makes',
      completed:
        profile.agentCategories.length > 0 && profile.agentBrands.length > 0,
    },
  ];

  const doneCount = items.filter((item) => item.completed).length;
  return {
    percent: Math.round((doneCount / items.length) * 100),
    items,
  };
}

export function buildOwnPublicBusinessProfile(
  session: AuthSession,
  profile: ProfileStateData,
  offers: AgentOffer[] = [],
  connections: AgentConnection[] = []
): PublicBusinessProfileData | null {
  if (session.accountType !== 'BUSINESS' && session.role !== 'agent') {
    return null;
  }

  const classification: BusinessClassification =
    profile.businessClassification ||
    session.businessProfile?.classification ||
    (profile.businessType === 'Dealership'
      ? 'DEALERSHIP'
      : profile.businessType === 'Vehicle supplier'
      ? 'OTHER'
      : 'INDEPENDENT_AGENT');

  const displayName =
    profile.displayName.trim() || session.fullName.trim() || 'Business Partner';
  const businessName =
    profile.businessName.trim() ||
    session.businessName?.trim() ||
    displayName;

  const nonCancelledConnections = connections.filter((c) => !c.cancelled);
  const completedConnections = nonCancelledConnections.filter(
    (c) =>
      c.milestone === 'Completed' ||
      c.vehicleStatus === 'Vehicle transaction completed'
  );
  const mutuallyConfirmed = completedConnections.filter(
    (c) => c.confirmationState === 'Mutually confirmed'
  );
  const meetingsArrangedCount = nonCancelledConnections.filter((c) =>
    ['Meeting Arranged', 'Negotiation', 'Completed'].includes(c.milestone)
  ).length;
  const contactedCount = nonCancelledConnections.filter((c) =>
    ['Contacted', 'Meeting Arranged', 'Negotiation', 'Completed'].includes(
      c.milestone
    )
  ).length;

  const settledOffersCount = offers.filter(
    (o) => o.status !== 'Withdrawn' && o.status !== 'Expired'
  ).length;
  const acceptedOffersCount = offers.filter(
    (o) => o.status === 'Accepted'
  ).length;
  const successfulOffersCount = Math.max(
    acceptedOffersCount + completedConnections.length,
    settledOffersCount > 0 ? acceptedOffersCount : 0
  );
  const meaningfulActionsCount =
    settledOffersCount + nonCancelledConnections.length;
  const hasSufficientData =
    meaningfulActionsCount >= BUSINESS_REPUTATION_MIN_ACTIONS;

  const about = profile.publicFields.showDescription
    ? (profile.aboutBio || profile.professionalBio || '').trim().slice(0, 240)
    : '';

  const memberSinceLabel = profile.createdAt || 'November 2026';
  const yearMatch = memberSinceLabel.match(/\b(20\d{2})\b/);
  const memberSinceYear = yearMatch ? yearMatch[1] : '2026';

  const ownSeedFeedback: PeoplesExperienceFeedbackItem[] =
    mutuallyConfirmed.length >= 3
      ? [
          {
            id: 'own-fb-1',
            authorLabel: 'Verified Buyer · Lusaka',
            contextLabel: 'Confirmed vehicle handover',
            dateLabel: 'Recent',
            rating: 4.8,
            comment: 'Transparent inspection notes and smooth handover.',
            eligible: true,
          },
          {
            id: 'own-fb-2',
            authorLabel: 'Verified Seller · Kabwe',
            contextLabel: 'Confirmed vehicle sale',
            dateLabel: 'Recent',
            rating: 4.9,
            comment: 'Prompt replies and clear commission agreement.',
            eligible: true,
          },
          {
            id: 'own-fb-3',
            authorLabel: 'Verified Buyer · Lusaka',
            contextLabel: 'Confirmed vehicle handover',
            dateLabel: 'Recent',
            rating: 4.7,
            comment: 'Arrived on time and paperwork matched expectations.',
            eligible: true,
          },
        ]
      : [];

  const ownRank = deriveZaviiRank(
    mutuallyConfirmed.length,
    successfulOffersCount
  );

  return {
    id: 'own-business-profile',
    accountType: 'BUSINESS',
    displayName,
    businessName: profile.publicFields.showBusinessName
      ? businessName
      : displayName,
    classification,
    classificationLabel: classificationDisplayLabel(classification),
    avatarUrl: profile.avatarUrl,
    primaryCity: session.city,
    primaryProvince:
      profile.province || CITY_TO_PROVINCE[session.city] || 'Lusaka Province',
    about,
    operatingMode:
      classification === 'INDEPENDENT_AGENT'
        ? profile.agentOperatingMode
        : undefined,
    tradingName:
      classification === 'INDEPENDENT_AGENT'
        ? profile.agentTradingName.trim() || businessName
        : undefined,
    dealershipName:
      classification === 'DEALERSHIP' ? businessName : undefined,
    dealershipLocation:
      classification === 'DEALERSHIP'
        ? profile.dealershipLocation.trim() || `${session.city}, Zambia`
        : undefined,
    dealershipKind:
      classification === 'DEALERSHIP' ? profile.dealershipKind : undefined,
    otherBusinessDescription:
      classification === 'OTHER'
        ? profile.otherBusinessDescription.trim()
        : undefined,
    otherServices:
      classification === 'OTHER' ? profile.otherBusinessServices : undefined,
    areasServed: profile.publicFields.showServiceAreas
      ? profile.serviceAreas
      : [],
    experienceDuration:
      classification === 'INDEPENDENT_AGENT' &&
      profile.publicFields.showExperience
        ? profile.yearsExperience
        : undefined,
    availabilityDays: profile.availabilityDays,
    availabilityWindow: profile.availabilityWindow,
    vehicleCategories:
      classification === 'DEALERSHIP' &&
      profile.dealershipVehicleTypes.length > 0
        ? profile.dealershipVehicleTypes
        : profile.agentCategories,
    vehicleMakes: profile.agentBrands,
    rank: ownRank,
    successfulOffersCount,
    memberSinceYear,
    verificationBadges: buildVerificationBadges({
      classification,
      identityState: mapVerificationStatusToBadgeState(
        profile.idVerificationStatus
      ),
      businessState: mapVerificationStatusToBadgeState(
        profile.businessVerificationStatus
      ),
      dealershipState: mapVerificationStatusToBadgeState(
        profile.dealershipVerificationStatus
      ),
    }),
    peoplesExperience: buildPeoplesExperienceFromItems(ownSeedFeedback),
    zaviiPerformance: buildZaviiPerformanceSummary({
      hasSufficientData,
      responsiveness: hasSufficientData ? 'Good' : null,
      activity: offers.length > 0 || connections.length > 0 ? 'Good' : null,
      offerAccuracy: hasSufficientData ? 'Good' : null,
      connectionReliability:
        meetingsArrangedCount > 0 && hasSufficientData ? 'Good' : null,
      platformConduct:
        session.accountStatus === 'restricted' ||
        session.accountStatus === 'suspended'
          ? 'Needs Improvement'
          : hasSufficientData
          ? 'Excellent'
          : null,
      activeLabel:
        offers.length > 0 || connections.length > 0
          ? 'Active this week'
          : 'New business profile',
    }),
    reputation: {
      hasSufficientData,
      summaryHeadline: hasSufficientData
        ? 'Reliable platform activity'
        : 'Building reputation',
      summarySubline: hasSufficientData
        ? `${mutuallyConfirmed.length} mutually confirmed transaction${
            mutuallyConfirmed.length === 1 ? '' : 's'
          } · ${nonCancelledConnections.length} active or completed connection${
            nonCancelledConnections.length === 1 ? '' : 's'
          }`
        : `Building reputation · ${meaningfulActionsCount} of ${BUSINESS_REPUTATION_MIN_ACTIONS} settled actions recorded`,
      responseReliability: hasSufficientData
        ? {
            id: 'response',
            label: 'Response reliability',
            statusText: 'Prompt replies',
            detailText: `${contactedCount} of ${Math.max(
              nonCancelledConnections.length,
              1
            )} connections followed up on schedule`,
            percentage:
              nonCancelledConnections.length > 0
                ? Math.min(
                    100,
                    Math.round(
                      (contactedCount / nonCancelledConnections.length) * 100
                    )
                  )
                : 90,
            hasData: nonCancelledConnections.length > 0,
          }
        : {
            id: 'response',
            label: 'Response reliability',
            statusText: 'Building reputation',
            detailText: 'Measured after at least 3 offers or connections.',
            hasData: false,
          },
      meetingReliability:
        meetingsArrangedCount > 0
          ? {
              id: 'meeting',
              label: 'Meeting reliability',
              statusText: hasSufficientData
                ? 'On-time viewings'
                : 'Early record',
              detailText: `${meetingsArrangedCount} arranged viewing${
                meetingsArrangedCount === 1 ? '' : 's'
              } with confirmed attendance`,
              percentage: 92,
              hasData: true,
            }
          : null,
      offerAccuracy: hasSufficientData
        ? {
            id: 'accuracy',
            label: 'Offer accuracy',
            statusText: 'Matches specs & terms',
            detailText: 'Vehicle specs and commission matched agreed terms.',
            percentage: 94,
            hasData: true,
          }
        : {
            id: 'accuracy',
            label: 'Offer accuracy',
            statusText: 'Building reputation',
            detailText: 'Measured from confirmed offers and handovers.',
            hasData: false,
          },
      connectionProgression: {
        hasData: nonCancelledConnections.length > 0,
        summaryText:
          nonCancelledConnections.length > 0
            ? `${completedConnections.length} completed out of ${nonCancelledConnections.length} tracked connections`
            : 'Progression appears after first connection.',
        stages: [
          {
            stage: 'Connected',
            count: nonCancelledConnections.length,
          },
          {
            stage: 'Contacted',
            count: contactedCount,
          },
          {
            stage: 'Meeting Arranged',
            count: meetingsArrangedCount,
          },
          {
            stage: 'Completed',
            count: completedConnections.length,
          },
        ],
      },
      confirmedTransactionsCount: mutuallyConfirmed.length,
      noteOnFairness: REPUTATION_FAIRNESS_DISCLOSURE,
    },
    platformActivity: {
      completedConnectionsCount: completedConnections.length,
      confirmedTransactionsCount: mutuallyConfirmed.length,
      activeSinceLabel: memberSinceLabel,
      recentActivityLabel:
        offers.length > 0 || connections.length > 0
          ? 'Active this week'
          : 'New business profile',
    },
    publicOffers: offers
      .filter((o) => o.status === 'Pending' || o.status === 'Counteroffer Sent')
      .slice(0, 3)
      .map((o) => ({
        id: o.id,
        title: o.proposedVehicleOrPlan || o.requestTitle,
        yearLabel: o.sourcingMethod || 'Available offer',
        askingPriceDisplay: o.proposedPrice || 'On request',
        location: o.location,
        status: 'Accepting inquiries' as const,
        feeSummary: o.proposedFee,
        vehicleSpecsSummary: o.message || 'Ready for buyer inspection',
        postedLabel: o.submittedAt,
      })),
    isRestricted:
      session.accountStatus === 'restricted' ||
      session.accountStatus === 'suspended',
    restrictionReason: session.restrictionReason,
  };
}

export const PUBLIC_BUSINESS_DIRECTORY: Record<
  string,
  PublicBusinessProfileData
> = {
  'mwansa auto connect': {
    id: 'biz-mwansa-auto',
    accountType: 'BUSINESS',
    displayName: 'Chanda Mwansa',
    businessName: 'Mwansa Auto Connect',
    classification: 'INDEPENDENT_AGENT',
    classificationLabel: 'Independent Agent',
    avatarUrl: null,
    primaryCity: 'Lusaka',
    primaryProvince: 'Lusaka Province',
    about:
      'Independent Lusaka vehicle sourcing specialist helping buyers inspect duty-paid vehicles with clean ZRA and RTSA paperwork.',
    operatingMode: 'independent',
    tradingName: 'Mwansa Auto Connect',
    areasServed: ['Lusaka', 'Kitwe', 'Ndola'],
    experienceDuration: '3–5 years',
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    availabilityWindow: 'Extended hours (07:00–20:00)',
    vehicleCategories: ['Saloons', 'SUVs', 'Hatchbacks'],
    vehicleMakes: ['Toyota', 'Honda', 'Mazda', 'Nissan'],
    rank: 'Gold',
    successfulOffersCount: 9,
    memberSinceYear: '2026',
    verificationBadges: buildVerificationBadges({
      classification: 'INDEPENDENT_AGENT',
      identityState: 'verified',
      businessState: 'pending',
    }),
    peoplesExperience: buildPeoplesExperienceFromItems(
      [
        {
          id: 'mw-fb-1',
          authorLabel: 'Verified Buyer · Lusaka',
          contextLabel: '2015 Toyota Mark X 250G',
          dateLabel: 'Oct 2026',
          rating: 4.9,
          comment:
            'Brought clean ZRA and white book paperwork to Kabulonga as promised.',
          eligible: true,
        },
        {
          id: 'mw-fb-2',
          authorLabel: 'Verified Seller · Lusaka',
          contextLabel: '2016 Honda Fit handover',
          dateLabel: 'Sep 2026',
          rating: 4.8,
          comment:
            'Only brought serious cash buyers and stayed transparent on commission.',
          eligible: true,
        },
        {
          id: 'mw-fb-3',
          authorLabel: 'Verified Buyer · Kitwe',
          contextLabel: '2017 Toyota Harrier',
          dateLabel: 'Aug 2026',
          rating: 4.7,
          comment:
            'Updated promptly throughout inspection and handover.',
          eligible: true,
        },
        {
          id: 'mw-fb-4',
          authorLabel: 'Verified Buyer · Lusaka',
          contextLabel: '2014 Toyota Axio',
          dateLabel: 'Jul 2026',
          rating: 4.8,
          comment: 'Clear breakdown of fees before we met.',
          eligible: true,
        },
        {
          id: 'mw-fb-disputed',
          authorLabel: 'Verified Buyer · Lusaka',
          contextLabel: 'Pending review',
          dateLabel: 'Oct 2026',
          rating: 2.0,
          comment: 'Under review — excluded until resolved.',
          eligible: false,
        },
      ],
      {
        honestyTransparency: 4.8,
        professionalism: 4.9,
        reliability: 4.7,
        fairness: 4.8,
        overallExperience: 4.8,
      }
    ),
    zaviiPerformance: buildZaviiPerformanceSummary({
      hasSufficientData: true,
      responsiveness: 'Excellent',
      activity: 'Good',
      offerAccuracy: 'Excellent',
      connectionReliability: 'Excellent',
      platformConduct: 'Excellent',
      activeLabel: 'Active today · Quick responses',
    }),
    reputation: {
      hasSufficientData: true,
      summaryHeadline: 'Consistent follow-through',
      summarySubline:
        '6 mutually confirmed handovers · 94% on-time response rate',
      responseReliability: {
        id: 'response',
        label: 'Response reliability',
        statusText: '94% prompt follow-up',
        detailText: 'Replied within 2 hours across recent connections.',
        percentage: 94,
        hasData: true,
      },
      meetingReliability: {
        id: 'meeting',
        label: 'Meeting reliability',
        statusText: '91% kept viewings',
        detailText: '10 of 11 arranged inspections went ahead as scheduled.',
        percentage: 91,
        hasData: true,
      },
      offerAccuracy: {
        id: 'accuracy',
        label: 'Offer accuracy',
        statusText: '96% matched terms',
        detailText: 'Agreed price and paperwork matched submitted offers.',
        percentage: 96,
        hasData: true,
      },
      connectionProgression: {
        hasData: true,
        summaryText: '6 of 9 accepted connections progressed to completion.',
        stages: [
          { stage: 'Connected', count: 9 },
          { stage: 'Contacted', count: 9 },
          { stage: 'Meeting Arranged', count: 7 },
          { stage: 'Completed', count: 6 },
        ],
      },
      confirmedTransactionsCount: 6,
      noteOnFairness: REPUTATION_FAIRNESS_DISCLOSURE,
    },
    platformActivity: {
      completedConnectionsCount: 6,
      confirmedTransactionsCount: 6,
      activeSinceLabel: 'July 2026',
      recentActivityLabel: 'Active today',
    },
    publicOffers: [
      {
        id: 'pub-off-mw-1',
        title: '2015 Toyota Mark X 250G · Pearl White',
        yearLabel: '2015 · 78,500 km',
        askingPriceDisplay: 'K141,000',
        location: 'Kabulonga, Lusaka',
        status: 'Available',
        feeSummary: 'K4,500 fee',
        vehicleSpecsSummary: 'Automatic · Petrol · Duty paid & white book ready',
        postedLabel: 'Active today',
      },
      {
        id: 'pub-off-mw-2',
        title: '2017 Toyota Harrier Elegance · Black',
        yearLabel: '2017 · 69,000 km',
        askingPriceDisplay: 'K232,000',
        location: 'Roma, Lusaka',
        status: 'Accepting inquiries',
        feeSummary: 'K6,500 fee',
        vehicleSpecsSummary: 'Automatic · Petrol · Inspected ZRA clearance',
        postedLabel: '2 days ago',
      },
    ],
  },
  'kafue road imports': {
    id: 'biz-kafue-imports',
    accountType: 'BUSINESS',
    displayName: 'Mutale Sichone',
    businessName: 'Kafue Road Imports',
    classification: 'DEALERSHIP',
    classificationLabel: 'Dealership',
    avatarUrl: null,
    primaryCity: 'Lusaka',
    primaryProvince: 'Lusaka Province',
    about:
      'Independent yard on Kafue Road supplying inspected Japanese and South African imports with verified border clearance.',
    dealershipName: 'Kafue Road Imports',
    dealershipLocation: 'Plot 412, Kafue Road, Lusaka',
    dealershipKind: 'independent',
    areasServed: ['Lusaka', 'Kabwe', 'Livingstone'],
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    availabilityWindow: 'Business hours (08:00–17:00)',
    vehicleCategories: ['Saloons', 'SUVs', 'Pickup Trucks'],
    vehicleMakes: ['Toyota', 'Honda', 'Isuzu', 'Mitsubishi'],
    rank: 'Platinum',
    successfulOffersCount: 14,
    memberSinceYear: '2026',
    verificationBadges: buildVerificationBadges({
      classification: 'DEALERSHIP',
      identityState: 'verified',
      businessState: 'verified',
      dealershipState: 'verified',
    }),
    peoplesExperience: buildPeoplesExperienceFromItems(
      [
        {
          id: 'kr-fb-1',
          authorLabel: 'Verified Buyer · Lusaka',
          contextLabel: '2014 Toyota Mark X S Package',
          dateLabel: 'Oct 2026',
          rating: 4.8,
          comment:
            'Showroom staff had the ZRA documents and inspection sheet ready on arrival.',
          eligible: true,
        },
        {
          id: 'kr-fb-2',
          authorLabel: 'Verified Buyer · Kabwe',
          contextLabel: '2018 Toyota Hilux GD-6',
          dateLabel: 'Sep 2026',
          rating: 4.9,
          comment:
            'Honest about tyre wear and gave a fair price without hidden yard fees.',
          eligible: true,
        },
        {
          id: 'kr-fb-3',
          authorLabel: 'Verified Seller · Lusaka',
          contextLabel: '2017 Isuzu KB250',
          dateLabel: 'Aug 2026',
          rating: 4.7,
          comment:
            'Handled showroom viewings professionally and settled as agreed.',
          eligible: true,
        },
      ],
      {
        honestyTransparency: 4.7,
        professionalism: 4.8,
        reliability: 4.9,
        fairness: 4.7,
        overallExperience: 4.8,
      }
    ),
    zaviiPerformance: buildZaviiPerformanceSummary({
      hasSufficientData: true,
      responsiveness: 'Excellent',
      activity: 'Excellent',
      offerAccuracy: 'Excellent',
      connectionReliability: 'Excellent',
      platformConduct: 'Excellent',
      activeLabel: 'Active daily · Showroom verified',
    }),
    reputation: {
      hasSufficientData: true,
      summaryHeadline: 'Established dealership record',
      summarySubline:
        '11 mutually confirmed handovers · Verified yard viewings',
      responseReliability: {
        id: 'response',
        label: 'Response reliability',
        statusText: '92% prompt follow-up',
        detailText: 'Showroom desk responds same day to buyer inquiries.',
        percentage: 92,
        hasData: true,
      },
      meetingReliability: {
        id: 'meeting',
        label: 'Meeting reliability',
        statusText: '95% kept viewings',
        detailText: 'Vehicles were on-site for 18 of 19 scheduled viewings.',
        percentage: 95,
        hasData: true,
      },
      offerAccuracy: {
        id: 'accuracy',
        label: 'Offer accuracy',
        statusText: '93% matched terms',
        detailText: 'Pricing and ZRA clearance records matched offer notes.',
        percentage: 93,
        hasData: true,
      },
      connectionProgression: {
        hasData: true,
        summaryText: '11 of 14 showroom connections reached handover.',
        stages: [
          { stage: 'Connected', count: 14 },
          { stage: 'Contacted', count: 14 },
          { stage: 'Meeting Arranged', count: 13 },
          { stage: 'Completed', count: 11 },
        ],
      },
      confirmedTransactionsCount: 11,
      noteOnFairness: REPUTATION_FAIRNESS_DISCLOSURE,
    },
    platformActivity: {
      completedConnectionsCount: 11,
      confirmedTransactionsCount: 11,
      activeSinceLabel: 'May 2026',
      recentActivityLabel: 'Active today',
    },
    publicOffers: [
      {
        id: 'pub-off-kr-1',
        title: '2014 Toyota Mark X S Package · Black',
        yearLabel: '2014 · 91,000 km',
        askingPriceDisplay: 'K134,000',
        location: 'Kafue Road, Lusaka',
        status: 'Viewing scheduled',
        feeSummary: 'K3,800 fee',
        vehicleSpecsSummary: 'Automatic · Petrol · Fresh fitness & road tax',
        postedLabel: 'Active today',
      },
      {
        id: 'pub-off-kr-2',
        title: '2018 Toyota Hilux 2.4 GD-6 · White',
        yearLabel: '2018 · 84,000 km',
        askingPriceDisplay: 'K345,000',
        location: 'Kafue Road, Lusaka',
        status: 'Available',
        feeSummary: 'K8,500 fee',
        vehicleSpecsSummary: 'Manual · Diesel · ZRA duty cleared',
        postedLabel: '3 days ago',
      },
    ],
  },
  'great east sourcing': {
    id: 'biz-great-east',
    accountType: 'BUSINESS',
    displayName: 'Kelvin Tembo',
    businessName: 'Great East Sourcing',
    classification: 'INDEPENDENT_AGENT',
    classificationLabel: 'Independent Agent',
    avatarUrl: null,
    primaryCity: 'Lusaka',
    primaryProvince: 'Lusaka Province',
    about:
      'Focused on direct private-owner sourcing across Woodlands, Kabulonga, and Great East Road.',
    operatingMode: 'independent',
    tradingName: 'Great East Sourcing',
    areasServed: ['Lusaka'],
    experienceDuration: '1–2 years',
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    availabilityWindow: 'Flexible / By appointment',
    vehicleCategories: ['Saloons', 'Hatchbacks'],
    vehicleMakes: ['Toyota', 'Honda', 'Volkswagen'],
    rank: 'Newcomer',
    successfulOffersCount: 2,
    memberSinceYear: '2026',
    verificationBadges: buildVerificationBadges({
      classification: 'INDEPENDENT_AGENT',
      identityState: 'verified',
      businessState: 'unverified',
    }),
    peoplesExperience: buildPeoplesExperienceFromItems([
      {
        id: 'ge-fb-1',
        authorLabel: 'Verified Buyer · Lusaka',
        contextLabel: '2016 Toyota Mark X Premium',
        dateLabel: 'Oct 2026',
        rating: 4.6,
        comment: 'Polite follow-up and punctual at East Park.',
        eligible: true,
      },
    ]),
    zaviiPerformance: buildZaviiPerformanceSummary({
      hasSufficientData: false,
      activity: 'Good',
      platformConduct: 'Good',
      activeLabel: 'Active this week',
    }),
    reputation: {
      hasSufficientData: false,
      summaryHeadline: 'Building reputation',
      summarySubline:
        'Newer agent profile · 2 completed actions recorded so far',
      responseReliability: {
        id: 'response',
        label: 'Response reliability',
        statusText: 'Building reputation',
        detailText: 'Shown once at least 3 connections are tracked.',
        hasData: false,
      },
      meetingReliability: null,
      offerAccuracy: {
        id: 'accuracy',
        label: 'Offer accuracy',
        statusText: 'Building reputation',
        detailText: 'Shown after 3 settled offers or handovers.',
        hasData: false,
      },
      connectionProgression: {
        hasData: false,
        summaryText: 'Too early for progression percentages yet.',
        stages: [
          { stage: 'Connected', count: 2 },
          { stage: 'Contacted', count: 2 },
          { stage: 'Meeting Arranged', count: 1 },
          { stage: 'Completed', count: 1 },
        ],
      },
      confirmedTransactionsCount: 1,
      noteOnFairness: REPUTATION_FAIRNESS_DISCLOSURE,
    },
    platformActivity: {
      completedConnectionsCount: 1,
      confirmedTransactionsCount: 1,
      activeSinceLabel: 'October 2026',
      recentActivityLabel: 'Active this week',
    },
    publicOffers: [
      {
        id: 'pub-off-ge-1',
        title: '2016 Toyota Mark X Premium · Silver',
        yearLabel: '2016 · 72,000 km',
        askingPriceDisplay: 'K138,000',
        location: 'Great East Road, Lusaka',
        status: 'Accepting inquiries',
        feeSummary: 'K4,000 fee',
        vehicleSpecsSummary: 'Automatic · Petrol · Push-to-start, valid road tax',
        postedLabel: 'Active this week',
      },
    ],
  },
  'lusaka verified motors': {
    id: 'biz-lusaka-verified',
    accountType: 'BUSINESS',
    displayName: 'Bwalya Katongo',
    businessName: 'Lusaka Verified Motors',
    classification: 'DEALERSHIP',
    classificationLabel: 'Dealership',
    avatarUrl: null,
    primaryCity: 'Lusaka',
    primaryProvince: 'Lusaka Province',
    about:
      'Authorised pre-owned showroom in Roma handling vetted hatchbacks, family SUVs, and trade-in handovers.',
    dealershipName: 'Lusaka Verified Motors',
    dealershipLocation: 'Zambezi Road, Roma, Lusaka',
    dealershipKind: 'authorised',
    areasServed: ['Lusaka', 'Kabwe', 'Ndola'],
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    availabilityWindow: 'Business hours (08:00–17:00)',
    vehicleCategories: ['Hatchbacks', 'Saloons', 'SUVs'],
    vehicleMakes: ['Honda', 'Toyota', 'Mazda', 'Subaru'],
    rank: 'Gold',
    successfulOffersCount: 11,
    memberSinceYear: '2026',
    verificationBadges: buildVerificationBadges({
      classification: 'DEALERSHIP',
      identityState: 'verified',
      businessState: 'verified',
      dealershipState: 'verified',
    }),
    peoplesExperience: buildPeoplesExperienceFromItems(
      [
        {
          id: 'lv-fb-1',
          authorLabel: 'Verified Buyer · Lusaka',
          contextLabel: '2016 Toyota Corolla Fielder',
          dateLabel: 'Oct 2026',
          rating: 4.9,
          comment:
            'Showroom inspection was straightforward and service logs were accurate.',
          eligible: true,
        },
        {
          id: 'lv-fb-2',
          authorLabel: 'Verified Buyer · Lusaka',
          contextLabel: '2017 Honda Vezel',
          dateLabel: 'Sep 2026',
          rating: 4.8,
          comment: 'Helpful team in Roma and fast paperwork handover.',
          eligible: true,
        },
        {
          id: 'lv-fb-3',
          authorLabel: 'Verified Seller · Ndola',
          contextLabel: '2015 Subaru Impreza',
          dateLabel: 'Aug 2026',
          rating: 4.7,
          comment: 'Clear communication throughout buyer test drives.',
          eligible: true,
        },
      ],
      {
        honestyTransparency: 4.8,
        professionalism: 4.9,
        reliability: 4.8,
        fairness: 4.8,
        overallExperience: 4.8,
      }
    ),
    zaviiPerformance: buildZaviiPerformanceSummary({
      hasSufficientData: true,
      responsiveness: 'Excellent',
      activity: 'Excellent',
      offerAccuracy: 'Excellent',
      connectionReliability: 'Excellent',
      platformConduct: 'Excellent',
      activeLabel: 'Active today · Roma showroom',
    }),
    reputation: {
      hasSufficientData: true,
      summaryHeadline: 'High completion consistency',
      summarySubline:
        '9 mutually confirmed transactions · Verified Roma showroom',
      responseReliability: {
        id: 'response',
        label: 'Response reliability',
        statusText: '96% prompt follow-up',
        detailText: 'Consistent initial contact within 1 hour of acceptance.',
        percentage: 96,
        hasData: true,
      },
      meetingReliability: {
        id: 'meeting',
        label: 'Meeting reliability',
        statusText: '94% kept viewings',
        detailText: '15 of 16 scheduled viewings completed without no-shows.',
        percentage: 94,
        hasData: true,
      },
      offerAccuracy: {
        id: 'accuracy',
        label: 'Offer accuracy',
        statusText: '95% matched terms',
        detailText: 'Vehicle service logs and agreed fees matched offers.',
        percentage: 95,
        hasData: true,
      },
      connectionProgression: {
        hasData: true,
        summaryText: '9 of 12 connected buyers & sellers reached completion.',
        stages: [
          { stage: 'Connected', count: 12 },
          { stage: 'Contacted', count: 12 },
          { stage: 'Meeting Arranged', count: 11 },
          { stage: 'Completed', count: 9 },
        ],
      },
      confirmedTransactionsCount: 9,
      noteOnFairness: REPUTATION_FAIRNESS_DISCLOSURE,
    },
    platformActivity: {
      completedConnectionsCount: 9,
      confirmedTransactionsCount: 9,
      activeSinceLabel: 'April 2026',
      recentActivityLabel: 'Active today',
    },
    publicOffers: [
      {
        id: 'pub-off-lv-1',
        title: '2016 Toyota Corolla Fielder · Silver',
        yearLabel: '2016 · 76,000 km',
        askingPriceDisplay: 'K124,000',
        location: 'Roma, Lusaka',
        status: 'Available',
        feeSummary: 'K3,500 fee',
        vehicleSpecsSummary: 'Automatic · Petrol · ZRA cleared & inspected',
        postedLabel: 'Yesterday',
      },
    ],
  },
  'copperbelt motors network': {
    id: 'biz-copperbelt-motors',
    accountType: 'BUSINESS',
    displayName: 'Lombe Mulenga',
    businessName: 'Copperbelt Motors Network',
    classification: 'DEALERSHIP',
    classificationLabel: 'Dealership',
    avatarUrl: null,
    primaryCity: 'Kitwe',
    primaryProvince: 'Copperbelt Province',
    about:
      'Copperbelt dealership group assisting sellers and buyers across Kitwe, Ndola, and Lusaka with pre-vetted cash buyers.',
    dealershipName: 'Copperbelt Motors Network',
    dealershipLocation: 'Independence Avenue, Kitwe',
    dealershipKind: 'independent',
    areasServed: ['Kitwe', 'Ndola', 'Lusaka'],
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    availabilityWindow: 'Extended hours (07:00–20:00)',
    vehicleCategories: ['Hatchbacks', 'SUVs', 'Pickup Trucks'],
    vehicleMakes: ['Honda', 'Toyota', 'Isuzu', 'Nissan'],
    rank: 'Silver',
    successfulOffersCount: 7,
    memberSinceYear: '2026',
    verificationBadges: buildVerificationBadges({
      classification: 'DEALERSHIP',
      identityState: 'verified',
      businessState: 'verified',
      dealershipState: 'pending',
    }),
    peoplesExperience: buildPeoplesExperienceFromItems(
      [
        {
          id: 'cb-fb-1',
          authorLabel: 'Verified Seller · Lusaka',
          contextLabel: '2016 Honda Fit handover',
          dateLabel: 'Oct 2026',
          rating: 4.5,
          comment: 'Brought pre-qualified buyers and coordinated viewings well.',
          eligible: true,
        },
        {
          id: 'cb-fb-2',
          authorLabel: 'Verified Buyer · Kitwe',
          contextLabel: '2017 Nissan X-Trail',
          dateLabel: 'Sep 2026',
          rating: 4.6,
          comment: 'Accurate mileage description and reliable follow-up.',
          eligible: true,
        },
        {
          id: 'cb-fb-3',
          authorLabel: 'Verified Buyer · Ndola',
          contextLabel: '2016 Isuzu KB',
          dateLabel: 'Aug 2026',
          rating: 4.4,
          comment: 'Fair negotiation and clear paperwork.',
          eligible: true,
        },
      ],
      {
        honestyTransparency: 4.5,
        professionalism: 4.6,
        reliability: 4.5,
        fairness: 4.5,
        overallExperience: 4.5,
      }
    ),
    zaviiPerformance: buildZaviiPerformanceSummary({
      hasSufficientData: true,
      responsiveness: 'Good',
      activity: 'Good',
      offerAccuracy: 'Excellent',
      connectionReliability: 'Good',
      platformConduct: 'Excellent',
      activeLabel: 'Active across Kitwe & Ndola',
    }),
    reputation: {
      hasSufficientData: true,
      summaryHeadline: 'Reliable regional partner',
      summarySubline:
        '5 mutually confirmed transactions · Kitwe & Lusaka coverage',
      responseReliability: {
        id: 'response',
        label: 'Response reliability',
        statusText: '89% prompt follow-up',
        detailText: 'Reaches out the same day on most accepted offers.',
        percentage: 89,
        hasData: true,
      },
      meetingReliability: {
        id: 'meeting',
        label: 'Meeting reliability',
        statusText: '88% kept viewings',
        detailText: '7 of 8 inter-city viewings occurred as planned.',
        percentage: 88,
        hasData: true,
      },
      offerAccuracy: {
        id: 'accuracy',
        label: 'Offer accuracy',
        statusText: '91% matched terms',
        detailText: 'Buyer budgets and commission splits held at handover.',
        percentage: 91,
        hasData: true,
      },
      connectionProgression: {
        hasData: true,
        summaryText: '5 of 7 accepted connections progressed to completion.',
        stages: [
          { stage: 'Connected', count: 7 },
          { stage: 'Contacted', count: 7 },
          { stage: 'Meeting Arranged', count: 6 },
          { stage: 'Completed', count: 5 },
        ],
      },
      confirmedTransactionsCount: 5,
      noteOnFairness: REPUTATION_FAIRNESS_DISCLOSURE,
    },
    platformActivity: {
      completedConnectionsCount: 5,
      confirmedTransactionsCount: 5,
      activeSinceLabel: 'June 2026',
      recentActivityLabel: 'Active this week',
    },
    publicOffers: [
      {
        id: 'pub-off-cb-1',
        title: '2016 Honda Fit · Pearl White',
        yearLabel: '2016 · 64,000 km',
        askingPriceDisplay: 'K94,000',
        location: 'Kitwe',
        status: 'Accepting inquiries',
        feeSummary: '3.2% fee',
        vehicleSpecsSummary: 'Automatic · Petrol · Clean Copperbelt plates',
        postedLabel: '2 days ago',
      },
    ],
  },
  'roma trade fleet': {
    id: 'biz-roma-fleet',
    accountType: 'BUSINESS',
    displayName: 'Mwila Musonda',
    businessName: 'Roma Trade Fleet',
    classification: 'OTHER',
    classificationLabel: 'Other vehicle business',
    avatarUrl: null,
    primaryCity: 'Lusaka',
    primaryProvince: 'Lusaka Province',
    about:
      'Corporate fleet disposals and import clearance partner connecting vetted cash buyers to company-maintained vehicles.',
    otherBusinessDescription: 'Fleet disposal & import advisory partner',
    otherServices: [
      'Fleet trade disposals',
      'ZRA clearance checks',
      'Pre-purchase inspections',
    ],
    areasServed: ['Lusaka', 'Kabwe'],
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    availabilityWindow: 'Business hours (08:00–17:00)',
    vehicleCategories: ['Saloons', 'Commercial', 'Pickup Trucks'],
    vehicleMakes: ['Toyota', 'Isuzu', 'Ford'],
    rank: 'Bronze',
    successfulOffersCount: 2,
    memberSinceYear: '2026',
    verificationBadges: buildVerificationBadges({
      classification: 'OTHER',
      identityState: 'verified',
      businessState: 'verified',
    }),
    peoplesExperience: buildPeoplesExperienceFromItems([
      {
        id: 'rf-fb-1',
        authorLabel: 'Verified Buyer · Lusaka',
        contextLabel: '2017 Toyota Hilux fleet unit',
        dateLabel: 'Oct 2026',
        rating: 4.5,
        comment: 'Fleet maintenance records were complete.',
        eligible: true,
      },
    ]),
    zaviiPerformance: buildZaviiPerformanceSummary({
      hasSufficientData: false,
      activity: 'Good',
      platformConduct: 'Good',
      activeLabel: 'Active this week',
    }),
    reputation: {
      hasSufficientData: false,
      summaryHeadline: 'Building reputation',
      summarySubline:
        'Early platform history · 2 completed actions recorded so far',
      responseReliability: {
        id: 'response',
        label: 'Response reliability',
        statusText: 'Building reputation',
        detailText: 'Measured once 3 connections or offers settle.',
        hasData: false,
      },
      meetingReliability: null,
      offerAccuracy: {
        id: 'accuracy',
        label: 'Offer accuracy',
        statusText: 'Building reputation',
        detailText: 'Measured from mutually confirmed vehicle handovers.',
        hasData: false,
      },
      connectionProgression: {
        hasData: false,
        summaryText: 'Progression metrics appear after 3 tracked connections.',
        stages: [
          { stage: 'Connected', count: 2 },
          { stage: 'Contacted', count: 2 },
          { stage: 'Meeting Arranged', count: 1 },
          { stage: 'Completed', count: 1 },
        ],
      },
      confirmedTransactionsCount: 1,
      noteOnFairness: REPUTATION_FAIRNESS_DISCLOSURE,
    },
    platformActivity: {
      completedConnectionsCount: 1,
      confirmedTransactionsCount: 1,
      activeSinceLabel: 'September 2026',
      recentActivityLabel: 'Active this week',
    },
    publicOffers: [],
  },
  'central car brokers': {
    id: 'biz-central-brokers',
    accountType: 'BUSINESS',
    displayName: 'Daka Banda',
    businessName: 'Central Car Brokers',
    classification: 'INDEPENDENT_AGENT',
    classificationLabel: 'Independent Agent',
    avatarUrl: null,
    primaryCity: 'Kabwe',
    primaryProvince: 'Central Province',
    about:
      'Independent broker covering Kabwe and Lusaka corridor requests for budget saloons and commuter hatchbacks.',
    operatingMode: 'independent',
    tradingName: 'Central Car Brokers',
    areasServed: ['Kabwe', 'Lusaka'],
    experienceDuration: '1–2 years',
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    availabilityWindow: 'Flexible / By appointment',
    vehicleCategories: ['Saloons', 'Hatchbacks'],
    vehicleMakes: ['Toyota', 'Nissan', 'Mazda'],
    rank: 'Newcomer',
    successfulOffersCount: 0,
    memberSinceYear: '2026',
    verificationBadges: buildVerificationBadges({
      classification: 'INDEPENDENT_AGENT',
      identityState: 'unverified',
      businessState: 'unverified',
    }),
    peoplesExperience: buildPeoplesExperienceFromItems([]),
    zaviiPerformance: buildZaviiPerformanceSummary({
      hasSufficientData: false,
      activity: 'Average',
      platformConduct: 'Good',
      activeLabel: 'New account · Kabwe & Lusaka',
    }),
    reputation: {
      hasSufficientData: false,
      summaryHeadline: 'Building reputation',
      summarySubline: 'New account · Verification & platform history in progress',
      responseReliability: {
        id: 'response',
        label: 'Response reliability',
        statusText: 'Building reputation',
        detailText: 'Insufficient tracked activity yet.',
        hasData: false,
      },
      meetingReliability: null,
      offerAccuracy: {
        id: 'accuracy',
        label: 'Offer accuracy',
        statusText: 'Building reputation',
        detailText: 'Insufficient settled offers yet.',
        hasData: false,
      },
      connectionProgression: {
        hasData: false,
        summaryText: 'No completed connections recorded yet.',
        stages: [
          { stage: 'Connected', count: 1 },
          { stage: 'Contacted', count: 1 },
          { stage: 'Meeting Arranged', count: 0 },
          { stage: 'Completed', count: 0 },
        ],
      },
      confirmedTransactionsCount: 0,
      noteOnFairness: REPUTATION_FAIRNESS_DISCLOSURE,
    },
    platformActivity: {
      completedConnectionsCount: 0,
      confirmedTransactionsCount: 0,
      activeSinceLabel: 'November 2026',
      recentActivityLabel: 'Active this week',
    },
    publicOffers: [],
  },
  'verified lusaka sourcing agent': {
    id: 'biz-example-lusaka',
    accountType: 'BUSINESS',
    displayName: 'Chanda Mwansa',
    businessName: 'Mwansa Auto Connect',
    classification: 'INDEPENDENT_AGENT',
    classificationLabel: 'Independent Agent',
    avatarUrl: null,
    primaryCity: 'Lusaka',
    primaryProvince: 'Lusaka Province',
    about:
      'Example verified Lusaka sourcing partner connecting buyers to vetted, duty-paid vehicles with clear RTSA paperwork.',
    operatingMode: 'independent',
    tradingName: 'Mwansa Auto Connect',
    areasServed: ['Lusaka', 'Kitwe', 'Ndola'],
    experienceDuration: '3–5 years',
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    availabilityWindow: 'Extended hours (07:00–20:00)',
    vehicleCategories: ['Saloons', 'SUVs', 'Hatchbacks'],
    vehicleMakes: ['Toyota', 'Honda', 'Mazda', 'Nissan'],
    rank: 'Gold',
    successfulOffersCount: 9,
    memberSinceYear: '2026',
    verificationBadges: buildVerificationBadges({
      classification: 'INDEPENDENT_AGENT',
      identityState: 'verified',
      businessState: 'verified',
    }),
    peoplesExperience: buildPeoplesExperienceFromItems(
      [
        {
          id: 'ex-fb-1',
          authorLabel: 'Verified Buyer · Lusaka',
          contextLabel: '2015 Toyota Mark X 250G',
          dateLabel: 'Oct 2026',
          rating: 4.9,
          comment: 'Clean inspection in Kabulonga and straightforward fee terms.',
          eligible: true,
        },
        {
          id: 'ex-fb-2',
          authorLabel: 'Verified Seller · Lusaka',
          contextLabel: '2016 Honda Fit',
          dateLabel: 'Sep 2026',
          rating: 4.8,
          comment: 'Prompt viewing schedule with vetted cash buyers.',
          eligible: true,
        },
        {
          id: 'ex-fb-3',
          authorLabel: 'Verified Buyer · Kitwe',
          contextLabel: '2017 Toyota Harrier',
          dateLabel: 'Aug 2026',
          rating: 4.8,
          comment: 'Paperwork matched offer details accurately.',
          eligible: true,
        },
      ],
      {
        honestyTransparency: 4.8,
        professionalism: 4.9,
        reliability: 4.8,
        fairness: 4.8,
        overallExperience: 4.8,
      }
    ),
    zaviiPerformance: buildZaviiPerformanceSummary({
      hasSufficientData: true,
      responsiveness: 'Excellent',
      activity: 'Good',
      offerAccuracy: 'Excellent',
      connectionReliability: 'Excellent',
      platformConduct: 'Excellent',
      activeLabel: 'Active today · Quick responses',
    }),
    reputation: {
      hasSufficientData: true,
      summaryHeadline: 'Consistent follow-through',
      summarySubline: '6 mutually confirmed handovers · 94% prompt responses',
      responseReliability: {
        id: 'response',
        label: 'Response reliability',
        statusText: '94% prompt follow-up',
        detailText: 'Replies promptly once offers are accepted.',
        percentage: 94,
        hasData: true,
      },
      meetingReliability: {
        id: 'meeting',
        label: 'Meeting reliability',
        statusText: '91% kept viewings',
        detailText: 'Consistent viewing attendance in Kabulonga and Roma.',
        percentage: 91,
        hasData: true,
      },
      offerAccuracy: {
        id: 'accuracy',
        label: 'Offer accuracy',
        statusText: '96% matched terms',
        detailText: 'Vehicle condition and registration matched offer details.',
        percentage: 96,
        hasData: true,
      },
      connectionProgression: {
        hasData: true,
        summaryText: '6 of 9 accepted connections reached completion.',
        stages: [
          { stage: 'Connected', count: 9 },
          { stage: 'Contacted', count: 9 },
          { stage: 'Meeting Arranged', count: 7 },
          { stage: 'Completed', count: 6 },
        ],
      },
      confirmedTransactionsCount: 6,
      noteOnFairness: REPUTATION_FAIRNESS_DISCLOSURE,
    },
    platformActivity: {
      completedConnectionsCount: 6,
      confirmedTransactionsCount: 6,
      activeSinceLabel: 'July 2026',
      recentActivityLabel: 'Active today',
    },
    publicOffers: [
      {
        id: 'pub-off-ex-1',
        title: '2015 Toyota Mark X 250G · Pearl White',
        yearLabel: '2015 · 79,000 km',
        askingPriceDisplay: 'K142,000',
        location: 'Kabulonga, Lusaka',
        status: 'Available',
        feeSummary: 'K4,500 fee',
        vehicleSpecsSummary: 'Automatic · Petrol · Duty paid & registration ready',
        postedLabel: 'Today',
      },
    ],
  },
};

export function resolvePublicBusinessProfileByName(
  businessName?: string | null,
  session?: AuthSession | null,
  ownProfile?: ProfileStateData | null,
  offers: AgentOffer[] = [],
  connections: AgentConnection[] = []
): PublicBusinessProfileData | null {
  if (!businessName) return null;
  const key = businessName.trim().toLowerCase();
  if (!key) return null;

  // Match signed-in Business Account dynamically so live edits appear immediately
  if (
    session &&
    ownProfile &&
    isPublicProfileEligible(session.accountType) &&
    [
      ownProfile.businessName,
      session.businessName,
      ownProfile.displayName,
      session.fullName,
    ]
      .filter(Boolean)
      .some((candidate) => candidate!.trim().toLowerCase() === key)
  ) {
    return buildOwnPublicBusinessProfile(session, ownProfile, offers, connections);
  }

  return (
    PUBLIC_BUSINESS_DIRECTORY[key] ||
    Object.values(PUBLIC_BUSINESS_DIRECTORY).find(
      (entry) =>
        entry.businessName.trim().toLowerCase() === key ||
        entry.displayName.trim().toLowerCase() === key
    ) ||
    null
  );
}
