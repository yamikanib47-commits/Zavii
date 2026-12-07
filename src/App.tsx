import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Bell,
  Bookmark,
  Car,
  ChevronLeft,
  FileText,
  Filter,
  HelpCircle,
  Link2,
  RefreshCw,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { ZaviiLogo } from './components/ZaviiLogo';
import { LeadCard } from './components/LeadCard';
import { ZaviiProCard } from './components/ZaviiProCard';
import { CategoryIllustration } from './components/CategoryIllustration';
import {
  SignInModal,
  ZaviiProModal,
} from './components/Modals';
import {
  ContextualHelpPanel,
  GuidedTutorial,
} from './components/tutorial/GuidedTutorial';
import {
  ContextualHelpTopicId,
  hasCompletedRoleTour,
  markRoleTourCompleted,
  resetRoleTour,
  TourId,
  TourRole,
} from './components/tutorial/tourTypes';
import { LandingPage } from './components/landing/LandingPage';
import { LaunchMode, resolveInitialLaunchMode } from './config/launchConfig';
import {
  PersonalAccountFlow,
  PersonalSubmissionResult,
} from './components/personal/PersonalAccountFlow';
import { BusinessAccountOnboarding } from './components/business/BusinessAccountOnboarding';
import { BusinessUpgradeModal } from './components/auth/BusinessUpgradeModal';
import {
  buildMockSession,
  buildPersonalSession,
  canPersonalAccountSubmitNew,
  classificationDisplayLabel,
} from './components/auth/mockAuthStore';
import { ConsumerDashboard } from './components/ConsumerDashboard';
import { ContextualAuthModal } from './components/ContextualAuthModal';
import { AuthExperience } from './components/auth/AuthExperience';
import { ProfileHub } from './components/profile/ProfileHub';
import { WalletView, WalletWorkspace } from './components/wallet/WalletWorkspace';
import { OpportunityJourney } from './components/opportunities/OpportunityJourney';
import { OpportunitiesFilterPage } from './components/opportunities/OpportunitiesFilterPage';
import {
  ConnectionCompensationAction,
  ConnectionsWorkspace,
  MyOffersWorkspace,
} from './components/opportunities/OfferAndConnectionViews';
import {
  formatCompensationCompact,
  formatCompensationValue,
  mapPaidByToLegacyPayer,
} from './components/common/OpportunityTermsFields';
import {
  DEFAULT_OPPORTUNITY_FILTERS,
  INITIAL_CONNECTIONS,
  INITIAL_CONSUMER_CONNECTIONS,
  INITIAL_CONSUMER_OFFERS,
  INITIAL_CONSUMER_REQUESTS,
  INITIAL_OFFERS,
  INITIAL_OPPORTUNITIES,
  ZAMBIAN_CITIES,
} from './data/leads';
import { INITIAL_ZAVII_NOTIFICATIONS } from './data/notifications';
import {
  AgentConnection,
  AgentOffer,
  AuthSession,
  CarCategory,
  CompensationAgreementStatus,
  CompensationProposal,
  ConnectionCompensationRecord,
  ConnectionMilestone,
  ConsumerOffer,
  ConsumerRequest,
  ContextualAuthReason,
  NegotiationEntry,
  OpportunityFilters,
  OpportunityRequest,
  PersonalParticipationRecord,
  PersonalSubmissionType,
  ProfileReportSubmission,
  ProfileSectionId,
  ProfileStateData,
  PublicBusinessProfileData,
  RepresentationDetails,
  RequestDirection,
  SortOption,
  SourcingMethod,
  VehicleOwnershipDetails,
  WorkspaceTab,
  ZaviiNotification,
} from './types/leads';
import { CounterofferPayload } from './components/offers/OfferDetailsAndNegotiation';
import {
  countActiveFilters,
  filterOpportunities,
  formatShortKwacha,
  getActiveFilterChips,
} from './utils/opportunityFilters';
import { normalizeZambianMobileDigits } from './utils/phoneValidation';
import { LegalProvider } from './context/LegalContext';
import { PublicContentProvider } from './context/PublicContentContext';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminModerationReport, AdminSectionId } from './types/admin';
import { PublicBusinessProfilePage } from './components/business/PublicBusinessProfilePage';
import { createInitialProfileState } from './components/profile/profileDefaults';
import {
  buildOwnPublicBusinessProfile,
  isPublicProfileEligible,
  resolvePublicBusinessProfileByName,
} from './data/businessProfiles';
import {
  NotificationCentre,
  UnavailableDestinationNotice,
} from './components/notifications/NotificationCentre';
import {
  AccessRestrictionBanner,
  CardListSkeleton,
  DevStatePreviewMenu,
  EmptyStateCard,
  ErrorStateCard,
} from './components/feedback/StatePrimitives';
import { SubscriptionStatus } from './components/wallet/walletTypes';

type AppView =
  | 'guest-home'
  | 'auth-login'
  | 'personal-flow'
  | 'business-onboarding'
  | 'browse-opportunities'
  | 'consumer-dashboard'
  | 'agent-dashboard'
  | 'public-business-profile'
  | 'admin-dashboard';

const REQUEST_TYPE_LABELS: Record<RequestDirection, string> = {
  all: 'All requests',
  buyer: 'Buyer requests',
  seller: 'Seller requests',
};

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [signedInContact, setSignedInContact] = useState<string | null>(null);
  const [view, setView] = useState<AppView>('guest-home');

  const handleLogout = () => {
    setSession(null);
    setSignedInContact(null);
    setView('guest-home');
  };

  return (
    <LegalProvider session={session} onLogout={handleLogout}>
      <PublicContentProvider>
        <ZaviiWorkspace
          session={session}
          setSession={setSession}
          signedInContact={signedInContact}
          setSignedInContact={setSignedInContact}
          view={view}
          setView={setView}
          onLogout={handleLogout}
        />
      </PublicContentProvider>
    </LegalProvider>
  );
}

interface ZaviiWorkspaceProps {
  session: AuthSession | null;
  setSession: React.Dispatch<React.SetStateAction<AuthSession | null>>;
  signedInContact: string | null;
  setSignedInContact: React.Dispatch<React.SetStateAction<string | null>>;
  view: AppView;
  setView: React.Dispatch<React.SetStateAction<AppView>>;
  onLogout: () => void;
}

function ZaviiWorkspace({
  session,
  setSession,
  signedInContact,
  setSignedInContact,
  view,
  setView,
  onLogout,
}: ZaviiWorkspaceProps) {
  const [opportunities, setOpportunities] = useState<OpportunityRequest[]>(
    INITIAL_OPPORTUNITIES
  );
  const [offers, setOffers] = useState<AgentOffer[]>(INITIAL_OFFERS);
  const [connections, setConnections] = useState<AgentConnection[]>(INITIAL_CONNECTIONS);
  const [credits, setCredits] = useState<number>(8);
  const [membershipStatus, setMembershipStatus] =
    useState<SubscriptionStatus>('Active');
  const [savedOpportunityIds, setSavedOpportunityIds] = useState<string[]>([]);
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);
  const [isLoadingOpportunities, setIsLoadingOpportunities] = useState<boolean>(false);
  const [opportunitiesLoadError, setOpportunitiesLoadError] = useState<string | null>(
    null
  );

  const [filters, setFilters] = useState<OpportunityFilters>(
    DEFAULT_OPPORTUNITY_FILTERS
  );
  const [sortBy, setSortBy] = useState<SortOption>('top-fees');
  const [selectedCategory, setSelectedCategory] = useState<CarCategory>('all');
  const [requestAlerts, setRequestAlerts] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('opportunities');
  const [launchMode, setLaunchMode] = useState<LaunchMode>(() =>
    resolveInitialLaunchMode()
  );
  const [adminInitialSection, setAdminInitialSection] =
    useState<AdminSectionId>('dashboard');
  const [personalLedger, setPersonalLedger] =
    useState<PersonalParticipationRecord | null>(null);
  const [personalFlowInitialDirection, setPersonalFlowInitialDirection] =
    useState<PersonalSubmissionType | undefined>(undefined);
  const [submittedPhonesHistory, setSubmittedPhonesHistory] = useState<string[]>([]);
  const [showBusinessUpgradeModal, setShowBusinessUpgradeModal] = useState(false);

  // Lifted Business Profile state, Public Business Profile modal & private moderation reports
  const [businessProfileState, setBusinessProfileState] =
    useState<ProfileStateData | null>(null);
  const [submittedProfileReports, setSubmittedProfileReports] = useState<
    AdminModerationReport[]
  >([]);
  const [publicProfilePageState, setPublicProfilePageState] = useState<{
    profile: PublicBusinessProfileData;
    offerContext?: ConsumerOffer | null;
    isOwnPreview?: boolean;
    returnView: AppView;
  } | null>(null);

  const sessionProfileSyncKey = session?.isAuthenticated
    ? `${session.accountType}:${session.email || ''}:${session.fullName}`
    : 'guest';

  useEffect(() => {
    if (session?.isAuthenticated && isPublicProfileEligible(session.accountType)) {
      setBusinessProfileState(createInitialProfileState(session));
    } else {
      setBusinessProfileState(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionProfileSyncKey]);

  // Consumer dashboard state (requests, personalised offers, connections)
  const [consumerRequests, setConsumerRequests] = useState<ConsumerRequest[]>(
    INITIAL_CONSUMER_REQUESTS
  );
  const [consumerOffers, setConsumerOffers] = useState<ConsumerOffer[]>(
    INITIAL_CONSUMER_OFFERS
  );
  const [consumerConnections, setConsumerConnections] = useState<AgentConnection[]>(
    INITIAL_CONSUMER_CONNECTIONS
  );

  // Modal & Guided Onboarding states
  const [showFiltersPage, setShowFiltersPage] = useState(false);
  const [activeOpportunity, setActiveOpportunity] = useState<OpportunityRequest | null>(null);
  const [showProModal, setShowProModal] = useState(false);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [activeTourId, setActiveTourId] = useState<TourId | null>(null);
  const [tourStepIndex, setTourStepIndex] = useState<number>(0);
  const [contextualHelpId, setContextualHelpId] =
    useState<ContextualHelpTopicId | null>(null);
  const dismissedSessionRolesRef = useRef<Set<TourRole>>(new Set());
  const [requestedConsumerTab, setRequestedConsumerTab] = useState<{
    tab: 'requests' | 'offers' | 'connections' | 'profile';
    clearDetails?: boolean;
    nonce: number;
  } | null>(null);
  const [consumerViewContext, setConsumerViewContext] = useState<{
    tab: 'requests' | 'offers' | 'connections' | 'profile';
    activeRequestId: string | null;
    activeOfferId: string | null;
    activeConnectionId: string | null;
    showNotifications: boolean;
  }>({
    tab: 'offers',
    activeRequestId: null,
    activeOfferId: null,
    activeConnectionId: null,
    showNotifications: false,
  });
  const [authPrompt, setAuthPrompt] = useState<{
    reason: ContextualAuthReason;
    targetOffer?: ConsumerOffer | null;
  } | null>(null);
  const [authReturnView, setAuthReturnView] = useState<AppView>('guest-home');

  // Shared Notifications & detail selections
  const [notifications, setNotifications] = useState<ZaviiNotification[]>(
    INITIAL_ZAVII_NOTIFICATIONS
  );
  const [showAgentNotificationCentre, setShowAgentNotificationCentre] =
    useState(false);
  const [agentUnavailableNotice, setAgentUnavailableNotice] =
    useState<UnavailableDestinationNotice | null>(null);
  const [selectedAgentOfferId, setSelectedAgentOfferId] = useState<string | null>(
    null
  );
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(
    null
  );
  const [requestedWalletView, setRequestedWalletView] = useState<{
    subView: WalletView;
    txId?: string;
    nonce: number;
  } | null>(null);
  const [requestedAgentProfileSection, setRequestedAgentProfileSection] =
    useState<{
      section: ProfileSectionId;
      nonce: number;
    } | null>(null);

  const consumerNotifications = useMemo(
    () =>
      notifications.filter(
        (n) => n.roles.includes('buyer') || n.roles.includes('seller')
      ),
    [notifications]
  );

  const agentNotifications = useMemo(
    () => notifications.filter((n) => n.roles.includes('agent')),
    [notifications]
  );

  const activeAgentNotifications = useMemo(
    () => agentNotifications.filter((n) => !n.dismissed),
    [agentNotifications]
  );

  const totalUnreadAgentNotifications = useMemo(
    () => activeAgentNotifications.filter((n) => !n.isRead).length,
    [activeAgentNotifications]
  );

  const unreadAgentOffersCount = useMemo(
    () =>
      activeAgentNotifications.filter(
        (n) => !n.isRead && n.category === 'offers'
      ).length,
    [activeAgentNotifications]
  );

  const unreadAgentConnectionsCount = useMemo(
    () =>
      activeAgentNotifications.filter(
        (n) => !n.isRead && n.category === 'connections'
      ).length,
    [activeAgentNotifications]
  );

  const unreadAgentWalletCount = useMemo(
    () =>
      activeAgentNotifications.filter(
        (n) => !n.isRead && n.category === 'wallet'
      ).length,
    [activeAgentNotifications]
  );

  const hasAnyAgentUnread = totalUnreadAgentNotifications > 0;

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllNotificationsReadForScope = (
    scope: 'consumer' | 'agent'
  ) => {
    setNotifications((prev) =>
      prev.map((n) => {
        const matches =
          scope === 'agent'
            ? n.roles.includes('agent')
            : n.roles.includes('buyer') || n.roles.includes('seller');
        return matches && !n.dismissed ? { ...n, isRead: true } : n;
      })
    );
  };

  const handleDismissNotification = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, dismissed: true, isRead: true } : n))
    );
  };

  const handleUndoDismissNotification = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, dismissed: false } : n))
    );
  };

  const handleRestoreDismissedNotifications = (scope: 'consumer' | 'agent') => {
    setNotifications((prev) =>
      prev.map((n) => {
        const matches =
          scope === 'agent'
            ? n.roles.includes('agent')
            : n.roles.includes('buyer') || n.roles.includes('seller');
        return matches ? { ...n, dismissed: false } : n;
      })
    );
  };

  const handleAgentTabSelect = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    setShowAgentNotificationCentre(false);
    setAgentUnavailableNotice(null);
    if (tab !== 'opportunities') {
      setActiveOpportunity(null);
    }
    if (tab !== 'my-offers') {
      setSelectedAgentOfferId(null);
    }
    if (tab !== 'connections') {
      setSelectedConnectionId(null);
    }
    if (tab !== 'wallet') {
      setRequestedWalletView(null);
    }
    if (tab !== 'profile') {
      setRequestedAgentProfileSection(null);
    }
  };

  const handleOpenAgentNotification = (notif: ZaviiNotification) => {
    handleMarkNotificationRead(notif.id);
    setAgentUnavailableNotice(null);

    const dest = notif.destination;
    if (!dest) {
      setShowAgentNotificationCentre(false);
      return;
    }

    if (dest.targetTab === 'opportunities') {
      if (dest.targetId) {
        const opp = opportunities.find((o) => o.id === dest.targetId);
        if (!opp) {
          setAgentUnavailableNotice({
            notificationId: notif.id,
            title: 'Opportunity unavailable',
            reason:
              dest.unavailableReason ||
              'This opportunity was removed or is no longer available.',
            fallbackLabel: 'Browse opportunities',
            onFallback: () => {
              setShowAgentNotificationCentre(false);
              setActiveTab('opportunities');
              setActiveOpportunity(null);
            },
          });
          return;
        }
        setShowAgentNotificationCentre(false);
        setActiveTab('opportunities');
        setActiveOpportunity(opp);
        return;
      }
      setShowAgentNotificationCentre(false);
      setActiveTab('opportunities');
      setActiveOpportunity(null);
      return;
    }

    if (dest.targetTab === 'my-offers') {
      if (dest.targetId) {
        const off = offers.find((o) => o.id === dest.targetId);
        if (!off) {
          setAgentUnavailableNotice({
            notificationId: notif.id,
            title: 'Offer unavailable',
            reason:
              dest.unavailableReason ||
              'This offer was removed or is no longer active.',
            fallbackLabel: 'Go to My Offers',
            onFallback: () => {
              setShowAgentNotificationCentre(false);
              setActiveTab('my-offers');
              setSelectedAgentOfferId(null);
            },
          });
          return;
        }
        setShowAgentNotificationCentre(false);
        setActiveTab('my-offers');
        setSelectedAgentOfferId(off.id);
        return;
      }
      setShowAgentNotificationCentre(false);
      setActiveTab('my-offers');
      setSelectedAgentOfferId(null);
      return;
    }

    if (dest.targetTab === 'connections') {
      if (dest.targetId) {
        const conn = connections.find((c) => c.id === dest.targetId);
        if (!conn) {
          setAgentUnavailableNotice({
            notificationId: notif.id,
            title: 'Connection unavailable',
            reason:
              dest.unavailableReason ||
              'This connection was archived and is no longer in your active Connections list.',
            fallbackLabel: 'View Connections',
            onFallback: () => {
              setShowAgentNotificationCentre(false);
              setActiveTab('connections');
              setSelectedConnectionId(null);
            },
          });
          return;
        }
        setShowAgentNotificationCentre(false);
        setActiveTab('connections');
        setSelectedConnectionId(conn.id);
        return;
      }
      setShowAgentNotificationCentre(false);
      setActiveTab('connections');
      setSelectedConnectionId(null);
      return;
    }

    if (dest.targetTab === 'wallet') {
      setShowAgentNotificationCentre(false);
      setActiveTab('wallet');
      setRequestedWalletView({
        subView: dest.walletSubView || 'overview',
        txId: dest.targetId,
        nonce: Date.now(),
      });
      return;
    }

    if (dest.targetTab === 'profile') {
      setShowAgentNotificationCentre(false);
      setActiveTab('profile');
      if (dest.profileSection) {
        setRequestedAgentProfileSection({
          section: dest.profileSection,
          nonce: Date.now(),
        });
      }
    }
  };

  const handleAttemptPersonalFlow = (initialDirection?: PersonalSubmissionType) => {
    if (!canPersonalAccountSubmitNew(session, personalLedger)) {
      setShowBusinessUpgradeModal(true);
      return;
    }
    setPersonalFlowInitialDirection(initialDirection);
    setView('personal-flow');
  };

  const handlePersonalSubmissionComplete = (result: PersonalSubmissionResult) => {
    const normalizedDigits = normalizeZambianMobileDigits(result.normalizedPhoneE164);
    if (normalizedDigits) {
      setSubmittedPhonesHistory((prev) => [...prev, normalizedDigits]);
    }

    const formatAmount = (amount: string, currency: 'ZMW' | 'USD') => {
      const clean = amount.replace(/[^0-9]/g, '');
      if (!clean) return currency === 'ZMW' ? 'K0' : '$0';
      const formatted = Number(clean).toLocaleString('en-US');
      return currency === 'ZMW' ? `K${formatted}` : `$${formatted}`;
    };

    if (result.submissionType === 'BUY' && result.buyDraft) {
      const draft = result.buyDraft;
      const makeModelLabel = draft.unsureExactModel
        ? draft.generalDescription.trim().slice(0, 48)
        : `${draft.make.trim()} ${draft.model.trim()}`;
      const reqTitle = `${makeModelLabel} wanted`;
      const maxBudgetText = formatAmount(draft.maxBudget, draft.currency);
      const minClean = draft.minBudget.replace(/[^0-9]/g, '');
      const budgetDisplay = minClean
        ? `${formatAmount(draft.minBudget, draft.currency)} – ${maxBudgetText}`
        : maxBudgetText;
      const yearLabel = draft.yearRange.trim() || 'Any year';

      const newReq: ConsumerRequest = {
        id: result.submissionId,
        refCode: result.submissionRefCode,
        direction: 'buyer',
        title: reqTitle,
        summary: `${yearLabel} · ${draft.category.toUpperCase()} · ${draft.city}`,
        budgetOrPrice: budgetDisplay,
        location: draft.city,
        status: 'Active',
        statusSubLabel: 'Offers received',
        createdAt: 'Just now',
        makeModel: makeModelLabel,
        category: draft.category,
        yearFrom: yearLabel,
        transmission: 'Either',
        fuel: 'Any',
        mileage: 'Any',
        colour: 'Any',
        area: draft.cityOrTownNote.trim() || draft.city,
        timeframeDays: 7,
        remainingHours: 168,
        expiresAtLabel: '7 days left',
        approachingExpiry: false,
        representation: draft.representation,
        compensation: draft.compensation,
        notes:
          draft.generalDescription.trim() ||
          'Looking for a clean unit with verified documentation.',
      };
      const hasBuyComp = Boolean(
        draft.compensation && draft.compensation.type !== 'none'
      );
      const matchedOffer: ConsumerOffer = {
        id: `coff-${Date.now()}`,
        refCode: `OFF-${Math.floor(9100 + Math.random() * 899)}`,
        requestId: result.submissionId,
        requestTitle: reqTitle,
        agentName: 'Mwansa Auto Connect',
        agentBadge: 'Verified Business Account',
        location: draft.city,
        title: `${makeModelLabel} sourcing match`,
        summary: `Clean unit matching your specs in ${draft.city}. Available for viewing this week.`,
        vehicleOrPlanPrice: budgetDisplay,
        proposedFee: hasBuyComp
          ? formatCompensationValue(draft.compensation)
          : 'Not specified',
        commissionPayer:
          hasBuyComp && draft.compensation?.paidBy
            ? mapPaidByToLegacyPayer(draft.compensation.paidBy, 'buyer')
            : undefined,
        compensation: hasBuyComp ? draft.compensation : undefined,
        compensationStatus: hasBuyComp ? 'Proposed' : 'Not specified',
        terms: hasBuyComp
          ? formatCompensationCompact(draft.compensation)
          : 'Compensation open / to be agreed',
        timeline: 'Ready in 3–5 days',
        submittedAt: 'Just now',
        sourcingMethod: 'I already have a matching vehicle',
        direction: 'buyer',
        status: 'New',
        awaitingActionFrom: 'requester',
        agentPhone: '+260 97 555 0101',
        negotiationHistory: [],
      };

      if (session?.accountType === 'BUSINESS') {
        setConsumerRequests((prev) => [newReq, ...prev]);
        setConsumerOffers((prev) => [matchedOffer, ...prev]);
      } else {
        const nextSession = buildPersonalSession({
          fullName: draft.fullName,
          phoneDisplay: result.normalizedPhoneDisplay,
          city: draft.city,
          country: draft.country,
          province: draft.province,
          preferredContact: draft.preferredContact,
          participation: result.participation,
        });
        setPersonalLedger(result.participation);
        setConsumerRequests([newReq]);
        setConsumerOffers([matchedOffer]);
        setConsumerConnections([]);
        setSession(nextSession);
      }
      return;
    }

    if (result.submissionType === 'SELL' && result.sellDraft) {
      const draft = result.sellDraft;
      const makeModelLabel = `${draft.make.trim()} ${draft.model.trim()}`;
      const reqTitle = `${draft.year} ${makeModelLabel} — Sell request`;
      const askingDisplay = formatAmount(draft.askingPrice, draft.currency);

      const newReq: ConsumerRequest = {
        id: result.submissionId,
        refCode: result.submissionRefCode,
        direction: 'seller',
        title: reqTitle,
        summary: `${draft.mileage} · ${draft.transmission} · ${draft.area || draft.city}, ${draft.city}`,
        budgetOrPrice: askingDisplay,
        location: draft.city,
        status: 'Active',
        statusSubLabel: 'Offers received',
        createdAt: 'Just now',
        makeModel: makeModelLabel,
        category: 'sedan',
        yearFrom: draft.year,
        transmission: draft.transmission,
        fuel: draft.fuel,
        mileage: draft.mileage,
        colour: 'As pictured',
        area: draft.area || draft.city,
        priceFlexibility: draft.priceFlexibility,
        condition: draft.condition,
        timeframeDays: 7,
        remainingHours: 168,
        expiresAtLabel: '7 days left',
        representation: draft.representation,
        vehicleOwnership: draft.vehicleOwnership,
        compensation: draft.compensation,
        notes: draft.notes.trim() || 'Seller available for accompanied viewings.',
      };
      const hasSellComp = Boolean(
        draft.compensation && draft.compensation.type !== 'none'
      );
      const matchedProposal: ConsumerOffer = {
        id: `coff-${Date.now()}`,
        refCode: `OFF-${Math.floor(9100 + Math.random() * 899)}`,
        requestId: result.submissionId,
        requestTitle: reqTitle,
        agentName: 'Copperbelt Motors Network',
        agentBadge: 'Verified Dealership',
        location: draft.city,
        title: `Selling proposal · ${draft.year} ${makeModelLabel}`,
        summary: `Bring vetted buyers in ${draft.area || draft.city}, ${draft.city}. Owner keeps full control of the vehicle.`,
        vehicleOrPlanPrice: askingDisplay,
        proposedFee: hasSellComp
          ? formatCompensationValue(draft.compensation)
          : 'Not specified',
        commissionPayer:
          hasSellComp && draft.compensation?.paidBy
            ? mapPaidByToLegacyPayer(draft.compensation.paidBy, 'seller')
            : undefined,
        compensation: hasSellComp ? draft.compensation : undefined,
        compensationStatus: hasSellComp ? 'Proposed' : 'Not specified',
        terms: hasSellComp
          ? formatCompensationCompact(draft.compensation)
          : 'Compensation open / to be agreed',
        timeline: 'First viewings in 48h',
        submittedAt: 'Just now',
        sourcingMethod: 'I have a potential seller',
        direction: 'seller',
        status: 'New',
        awaitingActionFrom: 'requester',
        agentPhone: '+260 96 555 0102',
        negotiationHistory: [],
      };

      if (session?.accountType === 'BUSINESS') {
        setConsumerRequests((prev) => [newReq, ...prev]);
        setConsumerOffers((prev) => [matchedProposal, ...prev]);
      } else {
        const nextSession = buildPersonalSession({
          fullName: draft.fullName,
          phoneDisplay: result.normalizedPhoneDisplay,
          city: draft.city,
          country: draft.country,
          province: draft.province,
          preferredContact: draft.preferredContact,
          participation: result.participation,
        });
        setPersonalLedger(result.participation);
        setConsumerRequests([newReq]);
        setConsumerOffers([matchedProposal]);
        setConsumerConnections([]);
        setSession(nextSession);
      }
    }
  };

  const syncLinkedOpportunity = (
    linkedId: string | undefined,
    patch: Partial<OpportunityRequest>
  ) => {
    if (!linkedId) return;
    setOpportunities((prev) =>
      prev.map((op) => (op.id === linkedId ? { ...op, ...patch } : op))
    );
  };

  const handleUpdateConsumerRequest = (updated: ConsumerRequest) => {
    setConsumerRequests((prev) =>
      prev.map((r) => (r.id === updated.id ? updated : r))
    );
    syncLinkedOpportunity(updated.linkedOpportunityId, {
      title: updated.title,
      budgetDisplay: updated.budgetOrPrice,
      location: updated.location,
      area: updated.area ? `${updated.area}, ${updated.location}` : updated.location,
      timeframeDays: updated.timeframeDays,
      expiresAtLabel: updated.expiresAtLabel,
      approachingExpiry: updated.approachingExpiry,
      representation: updated.representation,
      vehicleOwnership: updated.vehicleOwnership,
      compensation: updated.compensation,
      feeDisplay: updated.compensation
        ? formatCompensationValue(updated.compensation)
        : 'Not specified',
      termsSummary: updated.compensation
        ? formatCompensationCompact(updated.compensation)
        : 'Open / to be agreed',
      note: updated.notes,
      specs: {
        transmission: updated.transmission,
        fuel: updated.fuel,
        mileage: updated.mileage,
        colour: updated.colour,
      },
    });
  };

  const handlePauseConsumerRequest = (reqId: string) => {
    const target = consumerRequests.find((r) => r.id === reqId);
    setConsumerRequests((prev) =>
      prev.map((r) =>
        r.id === reqId
          ? {
              ...r,
              status: 'Paused',
              approachingExpiry: false,
              expiresAtLabel: `Paused · ${Math.max(1, r.timeframeDays)} days left`,
            }
          : r
      )
    );
    syncLinkedOpportunity(target?.linkedOpportunityId, {
      status: 'Paused',
      approachingExpiry: false,
      expiresAtLabel: `Paused · ${Math.max(1, target?.timeframeDays || 4)} days left`,
    });
  };

  const handleReactivateConsumerRequest = (reqId: string) => {
    const target = consumerRequests.find((r) => r.id === reqId);
    const days = Math.max(1, target?.timeframeDays || 7);
    const hours = days * 24;
    const expiryLabel = days <= 2 ? `Expires in ${hours}h` : `${days} days left`;
    setConsumerRequests((prev) =>
      prev.map((r) =>
        r.id === reqId
          ? {
              ...r,
              status: 'Active',
              timeframeDays: days,
              remainingHours: hours,
              approachingExpiry: hours <= 48,
              expiresAtLabel: expiryLabel,
            }
          : r
      )
    );
    syncLinkedOpportunity(target?.linkedOpportunityId, {
      status: 'Active',
      timeframeDays: days,
      approachingExpiry: hours <= 48,
      expiresAtLabel: expiryLabel,
    });
  };

  const handleRenewConsumerRequest = (reqId: string, days = 7) => {
    const target = consumerRequests.find((r) => r.id === reqId);
    const hours = days * 24;
    const expiryLabel = `${days} days left`;
    setConsumerRequests((prev) =>
      prev.map((r) =>
        r.id === reqId
          ? {
              ...r,
              status: 'Active',
              timeframeDays: days,
              remainingHours: hours,
              approachingExpiry: false,
              expiresAtLabel: expiryLabel,
            }
          : r
      )
    );
    syncLinkedOpportunity(target?.linkedOpportunityId, {
      status: 'Active',
      timeframeDays: days,
      approachingExpiry: false,
      expiresAtLabel: expiryLabel,
    });
  };

  const handleCloseConsumerRequest = (reqId: string) => {
    const target = consumerRequests.find((r) => r.id === reqId);
    setConsumerRequests((prev) =>
      prev.map((r) =>
        r.id === reqId
          ? {
              ...r,
              status: 'Closed',
              approachingExpiry: false,
              expiresAtLabel: 'Closed',
            }
          : r
      )
    );
    // Closing a Personal Account submission never restores the single-submission allowance.
    if (
      session?.accountType !== 'BUSINESS' &&
      personalLedger?.associatedSubmissionId === reqId
    ) {
      const updatedLedger: PersonalParticipationRecord = {
        ...personalLedger,
        status: 'CLOSED',
        deletedOrExpiredCount: (personalLedger.deletedOrExpiredCount || 0) + 1,
      };
      setPersonalLedger(updatedLedger);
      setSession((prev) =>
        prev ? { ...prev, personalParticipation: updatedLedger } : prev
      );
    }
    syncLinkedOpportunity(target?.linkedOpportunityId, {
      status: 'Closed',
      approachingExpiry: false,
      expiresAtLabel: 'Closed by requester',
    });
  };

  const handleDeleteConsumerRequest = (reqId: string) => {
    const target = consumerRequests.find((r) => r.id === reqId);
    setConsumerRequests((prev) => prev.filter((r) => r.id !== reqId));
    // Deleting a Personal Account submission never restores the single-submission allowance.
    if (
      session?.accountType !== 'BUSINESS' &&
      personalLedger?.associatedSubmissionId === reqId
    ) {
      const updatedLedger: PersonalParticipationRecord = {
        ...personalLedger,
        status: 'CLOSED',
        deletedOrExpiredCount: (personalLedger.deletedOrExpiredCount || 0) + 1,
      };
      setPersonalLedger(updatedLedger);
      setSession((prev) =>
        prev ? { ...prev, personalParticipation: updatedLedger } : prev
      );
    }
    syncLinkedOpportunity(target?.linkedOpportunityId, {
      status: 'Closed',
      expiresAtLabel: 'Removed by owner',
    });
  };

  const handleAcceptConsumerOffer = (offer: ConsumerOffer) => {
    setConsumerOffers((prev) =>
      prev.map((o) => {
        if (o.id !== offer.id) return o;
        const existingHistory = o.negotiationHistory || [];
        const updatedHistory: NegotiationEntry[] =
          existingHistory.length > 0
            ? existingHistory.map((entry, idx) =>
                idx === existingHistory.length - 1
                  ? { ...entry, status: 'Accepted' }
                  : entry
              )
            : [
                {
                  id: `neg-${Date.now()}`,
                  round: 1,
                  actor: 'agent',
                  actorName: o.agentName,
                  submittedAt: o.submittedAt || 'Today',
                  proposedPrice: o.vehicleOrPlanPrice,
                  proposedCommission: o.proposedFee,
                  commissionPayer: o.commissionPayer,
                  compensation: o.compensation,
                  message: o.summary,
                  status: 'Accepted',
                },
              ];
        return {
          ...o,
          status: 'Accepted',
          awaitingActionFrom: undefined,
          negotiationHistory: updatedHistory,
        };
      })
    );
    const hasComp = Boolean(
      offer.compensation && offer.compensation.type !== 'none'
    );
    const bothConfirmed = hasComp && offer.awaitingActionFrom !== 'agent';
    const compStatus: CompensationAgreementStatus = !hasComp
      ? 'Not specified'
      : bothConfirmed
      ? 'Agreed'
      : 'Proposed';
    const confirmedBy: ('requester' | 'agent')[] = !hasComp
      ? []
      : bothConfirmed
      ? ['agent', 'requester']
      : ['requester'];

    const newConnection: AgentConnection = {
      id: `cconn-${Date.now()}`,
      refCode: `ZAV-LSK-${Math.floor(1000 + Math.random() * 9000)}`,
      title: offer.title,
      direction: offer.direction,
      partyName: offer.agentName,
      phone: offer.agentPhone,
      location: offer.location,
      agreedPrice: offer.vehicleOrPlanPrice,
      agreedFee: offer.compensation
        ? formatCompensationValue(offer.compensation)
        : offer.proposedFee || 'Not specified',
      representation: offer.representation,
      vehicleOwnership: offer.vehicleOwnership,
      compensation: offer.compensation,
      compensationStatus: compStatus,
      compensationConfirmedBy: confirmedBy,
      milestone: 'Connected',
      confirmationState: 'Mutually confirmed',
      createdAt: 'Just now',
    };
    setConsumerConnections((prev) => [newConnection, ...prev]);
  };

  const handleDeclineConsumerOffer = (offerId: string) => {
    setConsumerOffers((prev) =>
      prev.map((o) => {
        if (o.id !== offerId) return o;
        const existingHistory = o.negotiationHistory || [];
        const updatedHistory: NegotiationEntry[] =
          existingHistory.length > 0
            ? existingHistory.map((entry, idx) =>
                idx === existingHistory.length - 1
                  ? { ...entry, status: 'Declined' }
                  : entry
              )
            : [
                {
                  id: `neg-${Date.now()}`,
                  round: 1,
                  actor: 'agent',
                  actorName: o.agentName,
                  submittedAt: o.submittedAt || 'Today',
                  proposedPrice: o.vehicleOrPlanPrice,
                  proposedCommission: o.proposedFee,
                  commissionPayer: o.commissionPayer,
                  status: 'Declined',
                },
              ];
        return {
          ...o,
          status: 'Declined',
          awaitingActionFrom: undefined,
          negotiationHistory: updatedHistory,
        };
      })
    );
  };

  const handleWithdrawConsumerOffer = (offerId: string) => {
    setConsumerOffers((prev) =>
      prev.map((o) => {
        if (o.id !== offerId) return o;
        const existingHistory = o.negotiationHistory || [];
        const updatedHistory: NegotiationEntry[] = existingHistory.map(
          (entry, idx) =>
            idx === existingHistory.length - 1
              ? { ...entry, status: 'Withdrawn' }
              : entry
        );
        return {
          ...o,
          status: 'Withdrawn',
          awaitingActionFrom: undefined,
          negotiationHistory: updatedHistory,
        };
      })
    );
  };

  const handleCounterConsumerOffer = (
    offerId: string,
    payload: CounterofferPayload
  ) => {
    setConsumerOffers((prev) =>
      prev.map((o) => {
        if (o.id !== offerId) return o;
        const baseHistory: NegotiationEntry[] =
          o.negotiationHistory && o.negotiationHistory.length > 0
            ? o.negotiationHistory.map((e) =>
                e.status === 'Pending' ? { ...e, status: 'Superseded' } : e
              )
            : [
                {
                  id: `neg-init-${Date.now()}`,
                  round: 1,
                  actor: 'agent',
                  actorName: o.agentName,
                  submittedAt: o.submittedAt || 'Earlier',
                  proposedPrice: o.vehicleOrPlanPrice,
                  proposedCommission: o.proposedFee,
                  commissionPayer: o.commissionPayer,
                  compensation: o.compensation,
                  message: o.summary,
                  status: 'Superseded',
                },
              ];
        const nextEntry: NegotiationEntry = {
          id: `neg-${Date.now()}`,
          round: baseHistory.length + 1,
          actor: o.direction === 'seller' ? 'seller' : 'buyer',
          actorName: 'You',
          submittedAt: 'Just now',
          proposedPrice: payload.proposedPrice,
          proposedCommission: payload.proposedCommission,
          commissionPayer: payload.commissionPayer,
          compensation: payload.compensation,
          message: payload.message || undefined,
          status: 'Pending',
        };
        const hasComp = Boolean(
          payload.compensation && payload.compensation.type !== 'none'
        );
        return {
          ...o,
          vehicleOrPlanPrice: payload.proposedPrice,
          proposedFee: payload.proposedCommission,
          commissionPayer: payload.commissionPayer,
          compensation: payload.compensation,
          compensationStatus: hasComp ? 'Negotiating' : 'Not specified',
          submittedAt: 'Just now',
          status: 'Counteroffer Sent',
          awaitingActionFrom: 'agent',
          negotiationHistory: [...baseHistory, nextEntry],
        };
      })
    );
  };

  const handleUpdateConsumerMilestone = (
    connId: string,
    milestone: ConnectionMilestone
  ) => {
    setConsumerConnections((prev) =>
      prev.map((c) =>
        c.id === connId
          ? { ...c, milestone, confirmationState: 'Awaiting confirmation' }
          : c
      )
    );
  };

  const handleCompleteConsumerTransaction = (connId: string) => {
    setConsumerConnections((prev) =>
      prev.map((c) =>
        c.id === connId
          ? {
              ...c,
              milestone: 'Completed',
              vehicleStatus: 'Vehicle transaction completed',
              confirmationState: 'Mutually confirmed',
            }
          : c
      )
    );
  };

  const handleReportConsumerConnectionIssue = (
    connId: string,
    reason: string
  ) => {
    setConsumerConnections((prev) =>
      prev.map((c) => (c.id === connId ? { ...c, issueReported: reason } : c))
    );
  };

  const handleCancelConsumerConnection = (connId: string) => {
    setConsumerConnections((prev) =>
      prev.map((c) =>
        c.id === connId
          ? { ...c, cancelled: true, vehicleStatus: 'Cancelled' }
          : c
      )
    );
  };

  const handleUpdateConnectionCompensation = (
    scope: 'agent' | 'consumer',
    connId: string,
    payload: ConnectionCompensationAction
  ) => {
    const updater =
      scope === 'consumer' ? setConsumerConnections : setConnections;
    const myRoleKey: 'requester' | 'agent' =
      scope === 'consumer' ? 'requester' : 'agent';
    const actorLabel =
      session?.businessName || session?.fullName || (scope === 'consumer' ? 'Requester' : 'Agent');

    updater((prev) =>
      prev.map((c) => {
        if (c.id !== connId) return c;
        const prevHistory = c.compensationHistory || [];

        if (payload.action === 'reset_unspecified') {
          const entry: ConnectionCompensationRecord = {
            id: `comp-${Date.now()}`,
            actorName: actorLabel,
            summary: 'Left compensation unspecified',
            status: 'Not specified',
            timestamp: 'Just now',
          };
          return {
            ...c,
            compensation: undefined,
            agreedFee: 'Not specified',
            compensationStatus: 'Not specified',
            compensationConfirmedBy: [],
            compensationHistory: [...prevHistory, entry],
          };
        }

        if (payload.action === 'agree') {
          const nextConfirmed = Array.from(
            new Set([...(c.compensationConfirmedBy || []), myRoleKey])
          ) as ('requester' | 'agent')[];
          const bothConfirmed =
            nextConfirmed.includes('requester') && nextConfirmed.includes('agent');
          const hasComp = Boolean(
            c.compensation && c.compensation.type !== 'none'
          );
          const nextStatus: CompensationAgreementStatus = !hasComp
            ? 'Not specified'
            : bothConfirmed
            ? 'Agreed'
            : c.compensationStatus === 'Negotiating'
            ? 'Negotiating'
            : 'Proposed';
          const entry: ConnectionCompensationRecord = {
            id: `comp-${Date.now()}`,
            actorName: actorLabel,
            summary: bothConfirmed
              ? `Confirmed ${formatCompensationCompact(c.compensation)} (both parties agreed)`
              : `Confirmed ${formatCompensationCompact(c.compensation)} (awaiting other party)`,
            status: nextStatus,
            timestamp: 'Just now',
          };
          return {
            ...c,
            compensationStatus: nextStatus,
            compensationConfirmedBy: nextConfirmed,
            compensationHistory: [...prevHistory, entry],
          };
        }

        const nextComp = payload.compensation;
        const isNone = !nextComp || nextComp.type === 'none';
        const nextStatus: CompensationAgreementStatus = isNone
          ? 'Not specified'
          : payload.action === 'revise'
          ? 'Negotiating'
          : 'Proposed';
        const nextConfirmed: ('requester' | 'agent')[] = isNone ? [] : [myRoleKey];
        const entry: ConnectionCompensationRecord = {
          id: `comp-${Date.now()}`,
          actorName: actorLabel,
          summary: isNone
            ? 'Selected no compensation (None)'
            : `${
                payload.action === 'revise' ? 'Revised to' : 'Proposed'
              } ${formatCompensationCompact(nextComp)}`,
          status: nextStatus,
          timestamp: 'Just now',
        };
        return {
          ...c,
          compensation: nextComp,
          agreedFee: nextComp ? formatCompensationValue(nextComp) : 'Not specified',
          compensationStatus: nextStatus,
          compensationConfirmedBy: nextConfirmed,
          compensationHistory: [...prevHistory, entry],
        };
      })
    );
  };

  const openBusinessLogin = (returnTo?: AppView) => {
    const safeReturn: AppView =
      returnTo ||
      (view === 'browse-opportunities' || view === 'business-onboarding'
        ? view
        : 'guest-home');
    setAuthReturnView(safeReturn);
    setAuthPrompt(null);
    setView('auth-login');
  };

  const routeAuthenticatedSession = (
    nextSession: AuthSession,
    targetOffer?: ConsumerOffer | null
  ) => {
    setShowBusinessUpgradeModal(false);

    if (nextSession.accountType === 'BUSINESS' || nextSession.role === 'agent') {
      setSignedInContact(nextSession.businessName || nextSession.fullName);
      setActiveTab('opportunities');
      setView('agent-dashboard');
      return;
    }

    if (nextSession.personalParticipation) {
      setPersonalLedger(nextSession.personalParticipation);
    }
    if (targetOffer) {
      handleAcceptConsumerOffer(targetOffer);
    }
    setView('consumer-dashboard');
  };

  const handleLoggedInReturningUser = (nextSession: AuthSession) => {
    setSession(nextSession);
    routeAuthenticatedSession(nextSession);
  };

  const handleContextualAuthenticated = (nextSession: AuthSession) => {
    const targetOffer = authPrompt?.targetOffer;
    setSession(nextSession);
    setAuthPrompt(null);
    routeAuthenticatedSession(nextSession, targetOffer);
  };

  const handleLogout = onLogout;

  const activeFilterChips = useMemo(
    () => getActiveFilterChips(filters),
    [filters]
  );
  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters]
  );

  const locationSummary = useMemo(() => {
    if (filters.city && filters.city !== 'All Cities') return filters.city;
    if (filters.province !== 'All Provinces') return filters.province;
    return 'All Zambia';
  }, [filters.city, filters.province]);

  const vehicleSummary = useMemo(() => {
    if (filters.makes.length > 0) {
      return filters.makes.length === 1
        ? filters.makes[0]
        : `${filters.makes[0]} +${filters.makes.length - 1}`;
    }
    if (filters.categories.length > 0) {
      return filters.categories.length === 1
        ? filters.categories[0]
        : `${filters.categories[0]} +${filters.categories.length - 1}`;
    }
    return 'All cars';
  }, [filters.makes, filters.categories]);

  const budgetSummary = useMemo(() => {
    if (filters.priceMin !== null && filters.priceMax !== null) {
      return `${formatShortKwacha(filters.priceMin)}–${formatShortKwacha(filters.priceMax)}`;
    }
    if (filters.priceMin !== null) {
      return `From ${formatShortKwacha(filters.priceMin)}`;
    }
    if (filters.priceMax !== null) {
      return `Up to ${formatShortKwacha(filters.priceMax)}`;
    }
    return 'Any budget';
  }, [filters.priceMin, filters.priceMax]);

  const displayedOpportunities = useMemo(() => {
    const base = filterOpportunities(opportunities, filters, selectedCategory);
    const scoped = showSavedOnly
      ? base.filter((item) => savedOpportunityIds.includes(item.id))
      : base;

    return [...scoped].sort((a, b) => {
      if (sortBy === 'top-fees') return b.feeAmount - a.feeAmount;
      if (sortBy === 'newest') return a.postedHoursAgo - b.postedHoursAgo;
      return a.distanceKm - b.distanceKm;
    });
  }, [opportunities, filters, selectedCategory, sortBy, showSavedOnly, savedOpportunityIds]);

  const handleClearAllFilters = () => {
    setFilters(DEFAULT_OPPORTUNITY_FILTERS);
    setSelectedCategory('all');
    setShowSavedOnly(false);
  };

  const handleToggleSaveOpportunity = (oppId: string) => {
    setSavedOpportunityIds((prev) =>
      prev.includes(oppId) ? prev.filter((id) => id !== oppId) : [...prev, oppId]
    );
  };

  // PHASE 2 (Zo): Replace timeout with real opportunity feed fetch & error boundary.
  const handleRefreshOpportunities = () => {
    setOpportunitiesLoadError(null);
    setIsLoadingOpportunities(true);
    window.setTimeout(() => {
      setIsLoadingOpportunities(false);
    }, 450);
  };

  // PHASE 2 (Zo): Dev/preview-only state demonstrators (hidden in production builds).
  const handlePreviewOpportunitiesLoading = () => {
    setOpportunitiesLoadError(null);
    setIsLoadingOpportunities(true);
  };

  const handlePreviewOpportunitiesError = () => {
    setIsLoadingOpportunities(false);
    setOpportunitiesLoadError(
      'Could not load requests right now. Check your connection and try again.'
    );
  };

  const handleResolveAgentRestriction = (
    target?: 'verify' | 'support' | 'wallet'
  ) => {
    if (
      target === 'support' ||
      (!target &&
        (session?.accountStatus === 'suspended' ||
          session?.accountStatus === 'restricted'))
    ) {
      handleAgentTabSelect('profile');
      setRequestedAgentProfileSection({
        section: 'help',
        nonce: Date.now(),
      });
      return;
    }
    if (target === 'verify' || (!target && session?.accountStatus === 'unverified')) {
      handleAgentTabSelect('profile');
      setRequestedAgentProfileSection({
        section: 'verification',
        nonce: Date.now(),
      });
      return;
    }
    if (target === 'wallet' || (!target && credits <= 0)) {
      handleAgentTabSelect('wallet');
      setRequestedWalletView({
        subView: credits <= 0 ? 'buy-credits' : 'manage-plan',
        nonce: Date.now(),
      });
      return;
    }
    if (membershipStatus === 'Expired' || membershipStatus === 'Cancelled') {
      handleAgentTabSelect('wallet');
      setRequestedWalletView({
        subView: 'manage-plan',
        nonce: Date.now(),
      });
    }
  };

  const ownPublicBusinessProfile = useMemo(
    () =>
      session?.isAuthenticated &&
      isPublicProfileEligible(session.accountType) &&
      businessProfileState
        ? buildOwnPublicBusinessProfile(
            session,
            businessProfileState,
            offers,
            connections
          )
        : null,
    [session, businessProfileState, offers, connections]
  );

  const submittedRequestIds = useMemo(
    () => new Set(offers.map((o) => o.requestId)),
    [offers]
  );

  const handleCreateAgentOffer = ({
    opportunity,
    sourcingMethod,
    proposedPrice,
    proposedFee,
    representation,
    vehicleOwnership,
    compensation,
    message,
  }: {
    opportunity: OpportunityRequest;
    sourcingMethod: SourcingMethod;
    proposedPrice: string;
    proposedFee: string;
    representation?: RepresentationDetails;
    vehicleOwnership?: VehicleOwnershipDetails;
    compensation?: CompensationProposal;
    message: string;
  }): AgentOffer => {
    const submittingBizName =
      session?.businessName || session?.fullName || 'Mwansa Auto Connect';
    const hasComp = Boolean(compensation && compensation.type !== 'none');
    const newOffer: AgentOffer = {
      id: `off-${Date.now()}`,
      refCode: `OFF-${Math.floor(9100 + Math.random() * 899)}`,
      requestId: opportunity.id,
      requestRefCode: opportunity.refCode,
      requestTitle: opportunity.title,
      direction: opportunity.direction,
      location: opportunity.location,
      sourcingMethod,
      proposedPrice,
      proposedVehicleOrPlan: `${sourcingMethod} · ${proposedPrice}`,
      proposedFee: compensation
        ? formatCompensationValue(compensation)
        : proposedFee || 'Not specified',
      commissionPayer: compensation?.paidBy
        ? mapPaidByToLegacyPayer(compensation.paidBy, opportunity.direction)
        : undefined,
      representation,
      vehicleOwnership,
      compensation,
      compensationStatus: hasComp ? 'Proposed' : 'Not specified',
      message,
      requesterName: opportunity.requesterName || 'Verified Member',
      requesterAccountType: opportunity.requesterAccountType || 'PERSONAL',
      requesterBusinessName: opportunity.requesterBusinessName,
      requesterPhone: opportunity.requesterPhone || '+260 97 555 0148',
      submittingBusinessName: submittingBizName,
      status: 'Pending',
      awaitingActionFrom: 'requester',
      submittedAt: 'Just now',
      negotiationHistory: [],
    };
    setOffers((prev) => [newOffer, ...prev]);
    return newOffer;
  };

  const handleDeclineAgentOffer = (offerId: string) => {
    setOffers((prev) =>
      prev.map((o) => {
        if (o.id !== offerId) return o;
        const history = (o.negotiationHistory || []).map((entry, idx, arr) =>
          idx === arr.length - 1 ? { ...entry, status: 'Declined' as const } : entry
        );
        return {
          ...o,
          status: 'Declined',
          awaitingActionFrom: undefined,
          negotiationHistory: history,
        };
      })
    );
  };

  const handleWithdrawAgentOffer = (offerId: string) => {
    setOffers((prev) =>
      prev.map((o) => {
        if (o.id !== offerId) return o;
        const history = (o.negotiationHistory || []).map((entry, idx, arr) =>
          idx === arr.length - 1 ? { ...entry, status: 'Withdrawn' as const } : entry
        );
        return {
          ...o,
          status: 'Withdrawn',
          awaitingActionFrom: undefined,
          negotiationHistory: history,
        };
      })
    );
  };

  const handleCounterAgentOffer = (
    offerId: string,
    payload: CounterofferPayload
  ) => {
    setOffers((prev) =>
      prev.map((o) => {
        if (o.id !== offerId) return o;
        const baseHistory: NegotiationEntry[] =
          o.negotiationHistory && o.negotiationHistory.length > 0
            ? o.negotiationHistory.map((e) =>
                e.status === 'Pending' ? { ...e, status: 'Superseded' } : e
              )
            : [
                {
                  id: `neg-init-${Date.now()}`,
                  round: 1,
                  actor: 'agent',
                  actorName: `${
                    session?.businessName ||
                    o.submittingBusinessName ||
                    session?.fullName ||
                    'Mwansa Auto Connect'
                  } (You)`,
                  submittedAt: o.submittedAt || 'Earlier',
                  proposedPrice: o.proposedPrice || 'Agreed budget',
                  proposedCommission: o.proposedFee,
                  commissionPayer: o.commissionPayer,
                  compensation: o.compensation,
                  message: o.message,
                  status: 'Superseded',
                },
              ];
        const nextEntry: NegotiationEntry = {
          id: `neg-${Date.now()}`,
          round: baseHistory.length + 1,
          actor: 'agent',
          actorName: `${
            session?.businessName ||
            o.submittingBusinessName ||
            session?.fullName ||
            'Mwansa Auto Connect'
          } (You)`,
          submittedAt: 'Just now',
          proposedPrice: payload.proposedPrice,
          proposedCommission: payload.proposedCommission,
          commissionPayer: payload.commissionPayer,
          compensation: payload.compensation,
          message: payload.message || undefined,
          status: 'Pending',
        };
        const hasComp = Boolean(
          payload.compensation && payload.compensation.type !== 'none'
        );
        return {
          ...o,
          proposedPrice: payload.proposedPrice,
          proposedFee: payload.proposedCommission,
          commissionPayer: payload.commissionPayer,
          compensation: payload.compensation,
          compensationStatus: hasComp ? 'Negotiating' : 'Not specified',
          message: payload.message || o.message,
          submittedAt: 'Just now',
          status: 'Counteroffer Sent',
          awaitingActionFrom: 'requester',
          negotiationHistory: [...baseHistory, nextEntry],
        };
      })
    );
  };

  const handleAcceptOfferToConnection = (offer: AgentOffer): AgentConnection => {
    setOffers((prev) =>
      prev.map((o) => {
        if (o.id !== offer.id) return o;
        const history =
          o.negotiationHistory && o.negotiationHistory.length > 0
            ? o.negotiationHistory.map((entry, idx, arr) =>
                idx === arr.length - 1
                  ? { ...entry, status: 'Accepted' as const }
                  : entry
              )
            : [
                {
                  id: `neg-${Date.now()}`,
                  round: 1,
                  actor: 'agent' as const,
                  actorName: `${
                    session?.businessName ||
                    o.submittingBusinessName ||
                    session?.fullName ||
                    'Mwansa Auto Connect'
                  } (You)`,
                  submittedAt: o.submittedAt,
                  proposedPrice: o.proposedPrice || 'Agreed budget',
                  proposedCommission: o.proposedFee,
                  commissionPayer: o.commissionPayer,
                  compensation: o.compensation,
                  message: o.message,
                  status: 'Accepted' as const,
                },
              ];
        return {
          ...o,
          status: 'Accepted',
          awaitingActionFrom: undefined,
          negotiationHistory: history,
        };
      })
    );
    const hasComp = Boolean(
      offer.compensation && offer.compensation.type !== 'none'
    );
    const bothConfirmed = hasComp && offer.awaitingActionFrom !== 'requester';
    const compStatus: CompensationAgreementStatus = !hasComp
      ? 'Not specified'
      : bothConfirmed
      ? 'Agreed'
      : 'Proposed';
    const confirmedBy: ('requester' | 'agent')[] = !hasComp
      ? []
      : bothConfirmed
      ? ['agent', 'requester']
      : ['agent'];

    const newConn: AgentConnection = {
      id: `conn-${Date.now()}`,
      refCode: `ZAV-LSK-${Math.floor(1100 + Math.random() * 899)}`,
      title: offer.requestTitle,
      direction: offer.direction,
      partyName: offer.requesterName || 'Verified Member',
      partyAccountType: offer.requesterAccountType || 'PERSONAL',
      partyBusinessName: offer.requesterBusinessName,
      partyMemberSince: 'Member since 2025',
      phone: offer.requesterPhone || '+260 97 555 0148',
      location: offer.location,
      agreedPrice: offer.proposedPrice,
      agreedFee: offer.compensation
        ? formatCompensationValue(offer.compensation)
        : offer.proposedFee || 'Not specified',
      representation: offer.representation,
      vehicleOwnership: offer.vehicleOwnership,
      compensation: offer.compensation,
      compensationStatus: compStatus,
      compensationConfirmedBy: confirmedBy,
      vehicleSummary: offer.message || offer.proposedVehicleOrPlan,
      milestone: 'Connected',
      vehicleStatus: 'In progress',
      confirmationState: 'Mutually confirmed',
      createdAt: 'Just now',
    };
    setConnections((prev) => [newConn, ...prev]);
    setCredits((prev) => Math.max(0, prev - 1));
    return newConn;
  };

  const handleCycleLocation = () => {
    const currentCity =
      filters.city && filters.city !== 'All Cities' ? filters.city : 'All Zambia';
    const idx = ZAMBIAN_CITIES.indexOf(currentCity as (typeof ZAMBIAN_CITIES)[number]);
    const nextCity =
      ZAMBIAN_CITIES[(idx >= 0 ? idx + 1 : 0) % ZAMBIAN_CITIES.length];
    setFilters((prev) => ({
      ...prev,
      province: 'All Provinces',
      city: nextCity === 'All Zambia' ? 'All Cities' : nextCity,
    }));
  };

  const handleCycleRequestType = () => {
    const order: RequestDirection[] = ['all', 'buyer', 'seller'];
    const idx = order.indexOf(filters.requestType);
    setFilters((prev) => ({
      ...prev,
      requestType: order[(idx + 1) % order.length],
    }));
  };

  const handleUpdateMilestone = (connId: string, milestone: ConnectionMilestone) => {
    setConnections((prev) =>
      prev.map((c) =>
        c.id === connId
          ? {
              ...c,
              milestone,
              confirmationState:
                milestone === 'Completed'
                  ? 'Mutually confirmed'
                  : 'Awaiting confirmation',
            }
          : c
      )
    );
  };

  const handleMarkVehicleCompleted = (connId: string) => {
    setConnections((prev) =>
      prev.map((c) =>
        c.id === connId
          ? {
              ...c,
              milestone: 'Completed',
              vehicleStatus: 'Vehicle transaction completed',
              confirmationState: 'Mutually confirmed',
            }
          : c
      )
    );
  };

  const handleReportConnectionIssue = (connId: string, reason: string) => {
    setConnections((prev) =>
      prev.map((c) => (c.id === connId ? { ...c, issueReported: reason } : c))
    );
  };

  const handleCancelConnection = (connId: string) => {
    setConnections((prev) =>
      prev.map((c) =>
        c.id === connId
          ? { ...c, cancelled: true, vehicleStatus: 'Cancelled' }
          : c
      )
    );
  };

  const navItems: {
    id: WorkspaceTab;
    label: string;
    mobileLabel: string;
    tourId: string;
    hasUnread?: boolean;
  }[] = [
    {
      id: 'opportunities',
      label: 'Requests',
      mobileLabel: 'Requests',
      tourId: 'agent-nav-opportunities',
    },
    {
      id: 'my-offers',
      label: 'My Offers',
      mobileLabel: 'My Offers',
      tourId: 'agent-nav-offers',
      hasUnread: unreadAgentOffersCount > 0,
    },
    {
      id: 'connections',
      label: 'Connections',
      mobileLabel: 'Connections',
      tourId: 'agent-nav-connections',
      hasUnread: unreadAgentConnectionsCount > 0,
    },
    {
      id: 'wallet',
      label: 'Wallet',
      mobileLabel: 'Wallet',
      tourId: 'agent-nav-wallet',
      hasUnread: unreadAgentWalletCount > 0,
    },
    {
      id: 'profile',
      label: 'Profile',
      mobileLabel: 'Profile',
      tourId: 'agent-nav-profile',
    },
  ];

  const categories: { id: CarCategory; label: string }[] = [
    { id: 'all', label: 'All cars' },
    { id: 'sedan', label: 'Sedan' },
    { id: 'hatchback', label: 'Hatchback' },
    { id: 'suv', label: 'SUV' },
    { id: 'pickup', label: 'Pickup' },
    { id: 'other', label: 'Other' },
  ];

  const sortOptions: { id: SortOption; label: string }[] = [
    { id: 'top-fees', label: 'Top fees' },
    { id: 'newest', label: 'Newest' },
    { id: 'closest', label: 'Closest' },
  ];

  const renderMobileNavIcon = (id: WorkspaceTab) => {
    switch (id) {
      case 'opportunities':
        return <Car className="w-[16px] h-[16px]" strokeWidth={2} />;
      case 'my-offers':
        return <FileText className="w-[16px] h-[16px]" strokeWidth={1.8} />;
      case 'connections':
        return <Link2 className="w-[16px] h-[16px]" strokeWidth={1.8} />;
      case 'wallet':
        return <Wallet className="w-[16px] h-[16px]" strokeWidth={1.8} />;
      case 'profile':
        return <User className="w-[16px] h-[16px]" strokeWidth={1.8} />;
    }
  };

  const handleInspectBusinessProfile = useCallback(
    (businessName: string, offerContext?: ConsumerOffer) => {
      const resolved = resolvePublicBusinessProfileByName(
        businessName,
        session,
        businessProfileState,
        offers,
        connections
      );
      if (!resolved || resolved.accountType !== 'BUSINESS') return;
      const isOwn =
        Boolean(session?.isAuthenticated) &&
        isPublicProfileEligible(session?.accountType) &&
        resolved.id === 'own-business-profile';
      setPublicProfilePageState((prev) => ({
        profile: resolved,
        offerContext: offerContext || null,
        isOwnPreview: isOwn,
        returnView:
          view === 'public-business-profile'
            ? prev?.returnView || 'guest-home'
            : view,
      }));
      setView('public-business-profile');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [session, businessProfileState, offers, connections, view, setView]
  );

  const handleOpenOwnPublicProfilePreview = useCallback(
    (draftProfile?: PublicBusinessProfileData) => {
      if (
        !session?.isAuthenticated ||
        !isPublicProfileEligible(session.accountType)
      ) {
        return;
      }
      const own =
        draftProfile ||
        (businessProfileState
          ? buildOwnPublicBusinessProfile(
              session,
              businessProfileState,
              offers,
              connections
            )
          : null);
      if (!own || own.accountType !== 'BUSINESS') return;
      setPublicProfilePageState((prev) => ({
        profile: own,
        offerContext: null,
        isOwnPreview: true,
        returnView:
          view === 'public-business-profile'
            ? prev?.returnView || 'agent-dashboard'
            : view,
      }));
      setView('public-business-profile');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [session, businessProfileState, offers, connections, view, setView]
  );

  const handleConnectFromPublicProfile = useCallback(
    (targetProfile: PublicBusinessProfileData) => {
      const offerContext = publicProfilePageState?.offerContext || null;
      setPublicProfilePageState(null);

      if (offerContext) {
        if (!session?.isAuthenticated) {
          setAuthPrompt({
            reason: 'accept-offer',
            targetOffer: offerContext,
          });
          setView('guest-home');
          return;
        }
        if (session.accountType === 'PERSONAL') {
          handleAcceptConsumerOffer(offerContext);
          setRequestedConsumerTab({
            tab: 'connections',
            clearDetails: true,
            nonce: Date.now(),
          });
          setView('consumer-dashboard');
          return;
        }
      }

      if (!session?.isAuthenticated) {
        setPersonalFlowInitialDirection('BUY');
        setView('personal-flow');
        return;
      }

      if (session.accountType === 'PERSONAL') {
        if (canPersonalAccountSubmitNew(session, personalLedger)) {
          setPersonalFlowInitialDirection('BUY');
          setView('personal-flow');
        } else {
          setView('consumer-dashboard');
          setShowBusinessUpgradeModal(true);
        }
        return;
      }

      // Business user browsing another Business profile stays in workspace
      if (targetProfile.id !== 'own-business-profile') {
        setActiveTab('opportunities');
        setView('agent-dashboard');
      } else {
        setActiveTab('profile');
        setView('agent-dashboard');
      }
    },
    [publicProfilePageState, session, personalLedger, setView]
  );

  const handleSubmitProfileReport = useCallback(
    (submission: ProfileReportSubmission) => {
      const refNum = Math.floor(100 + Math.random() * 899);
      const report: AdminModerationReport = {
        id: `rep-biz-${Date.now()}`,
        refCode: `MOD-${refNum}`,
        targetType: 'User',
        targetId: submission.targetBusinessId,
        targetName: submission.targetBusinessName,
        reportedBy: session?.isAuthenticated
          ? session.fullName
          : 'Platform Visitor',
        reason: submission.category,
        severity:
          submission.triggerSource === 'suspicious_activity' ? 'High' : 'Medium',
        submittedAt: 'Just now',
        status: 'Open',
        details:
          submission.details ||
          `Private report submitted from Public Business Profile (${
            submission.triggerSource === 'suspicious_activity'
              ? 'Suspicious activity flag'
              : 'Profile report'
          }).`,
      };
      setSubmittedProfileReports((prev) => [report, ...prev]);
    },
    [session]
  );

  // Clear active tutorial, help overlays, or own preview on logout
  useEffect(() => {
    if (!session?.isAuthenticated) {
      setActiveTourId(null);
      setTourStepIndex(0);
      setPublicProfilePageState((prev) =>
        prev?.isOwnPreview ? null : prev
      );
    }
  }, [session?.isAuthenticated]);

  // Automatic first-time onboarding strictly isolated per authenticated role
  useEffect(() => {
    if (!session?.isAuthenticated) return;
    if (
      authPrompt ||
      showFiltersPage ||
      showProModal ||
      showSignInModal ||
      activeTourId ||
      contextualHelpId
    ) {
      return;
    }

    if (view === 'consumer-dashboard') {
      if (session.role === 'buyer' || session.role === 'seller') {
        const roleKey: TourRole = session.role;
        if (
          !dismissedSessionRolesRef.current.has(roleKey) &&
          !hasCompletedRoleTour(roleKey)
        ) {
          const timer = window.setTimeout(() => {
            setTourStepIndex(0);
            setActiveTourId(
              roleKey === 'seller' ? 'seller-dashboard' : 'buyer-dashboard'
            );
          }, 320);
          return () => window.clearTimeout(timer);
        }
      }
    } else if (view === 'agent-dashboard' && session.agentStatus === 'approved') {
      if (
        !dismissedSessionRolesRef.current.has('agent') &&
        !hasCompletedRoleTour('agent')
      ) {
        const timer = window.setTimeout(() => {
          setTourStepIndex(0);
          setActiveTourId('agent-dashboard');
        }, 320);
        return () => window.clearTimeout(timer);
      }
    }
  }, [
    session?.isAuthenticated,
    session?.role,
    session?.agentStatus,
    view,
    authPrompt,
    showFiltersPage,
    showProModal,
    showSignInModal,
    activeTourId,
    contextualHelpId,
  ]);

  const startTour = useCallback((tourId: TourId) => {
    setContextualHelpId(null);
    setTourStepIndex(0);
    setActiveTourId(tourId);
  }, []);

  const handleCompleteOrSkipTour = useCallback(
    (tourId: TourId) => {
      if (tourId === 'buyer-dashboard') {
        markRoleTourCompleted('buyer');
        dismissedSessionRolesRef.current.add('buyer');
      } else if (tourId === 'seller-dashboard') {
        markRoleTourCompleted('seller');
        dismissedSessionRolesRef.current.add('seller');
      } else if (tourId === 'agent-dashboard') {
        markRoleTourCompleted('agent');
        dismissedSessionRolesRef.current.add('agent');
      }
      setActiveTourId(null);
      setTourStepIndex(0);
    },
    []
  );

  const handleTourTabSwitch = useCallback(
    (requiredTab: string) => {
      if (view === 'consumer-dashboard') {
        if (
          requiredTab === 'requests' ||
          requiredTab === 'offers' ||
          requiredTab === 'connections' ||
          requiredTab === 'profile'
        ) {
          setRequestedConsumerTab({
            tab: requiredTab,
            clearDetails: true,
            nonce: Date.now(),
          });
        }
      } else if (view === 'agent-dashboard') {
        if (
          requiredTab === 'opportunities' ||
          requiredTab === 'my-offers' ||
          requiredTab === 'connections' ||
          requiredTab === 'wallet' ||
          requiredTab === 'profile'
        ) {
          setShowAgentNotificationCentre(false);
          setActiveOpportunity(null);
          setSelectedAgentOfferId(null);
          setSelectedConnectionId(null);
          setActiveTab(requiredTab);
        }
      }
    },
    [view]
  );

  const handleReplayRoleTour = useCallback(() => {
    if (!session?.isAuthenticated) return;
    if (view === 'agent-dashboard' && session.agentStatus === 'approved') {
      resetRoleTour('agent');
      dismissedSessionRolesRef.current.delete('agent');
      setShowAgentNotificationCentre(false);
      setActiveOpportunity(null);
      setActiveTab('opportunities');
      startTour('agent-dashboard');
      return;
    }
    if (view === 'consumer-dashboard') {
      const roleKey: TourRole = session.role === 'seller' ? 'seller' : 'buyer';
      resetRoleTour(roleKey);
      dismissedSessionRolesRef.current.delete(roleKey);
      setRequestedConsumerTab({
        tab: 'requests',
        clearDetails: true,
        nonce: Date.now(),
      });
      startTour(roleKey === 'seller' ? 'seller-dashboard' : 'buyer-dashboard');
    }
  }, [session?.isAuthenticated, session?.role, session?.agentStatus, view, startTour]);

  const handleOpenContextualHelp = useCallback(() => {
    if (view === 'personal-flow') {
      setContextualHelpId(
        personalFlowInitialDirection === 'SELL' ? 'sell-car' : 'find-car'
      );
      return;
    }
    if (view === 'business-onboarding') {
      setContextualHelpId('agent-apply');
      return;
    }
    if (view === 'admin-dashboard') {
      setContextualHelpId('admin-dashboard');
      return;
    }
    if (view === 'browse-opportunities') {
      startTour(activeOpportunity ? 'opportunity-detail' : 'public-browse');
      return;
    }
    if (view === 'consumer-dashboard') {
      if (consumerViewContext.showNotifications) {
        startTour('notifications-section');
        return;
      }
      if (
        consumerViewContext.tab === 'requests' &&
        consumerViewContext.activeRequestId
      ) {
        startTour('request-detail');
        return;
      }
      if (consumerViewContext.tab === 'offers') {
        startTour('offers-section');
        return;
      }
      if (consumerViewContext.tab === 'connections') {
        startTour('connections-section');
        return;
      }
      if (consumerViewContext.tab === 'profile') {
        startTour('profile-section');
        return;
      }
      startTour(
        session?.role === 'seller' ? 'seller-dashboard' : 'buyer-dashboard'
      );
      return;
    }
    if (view === 'agent-dashboard') {
      if (showAgentNotificationCentre) {
        startTour('notifications-section');
        return;
      }
      if (activeTab === 'opportunities' && activeOpportunity) {
        startTour('opportunity-detail');
        return;
      }
      if (activeTab === 'opportunities') {
        startTour('agent-dashboard');
        return;
      }
      if (activeTab === 'my-offers') {
        startTour('offers-section');
        return;
      }
      if (activeTab === 'connections') {
        startTour('connections-section');
        return;
      }
      if (activeTab === 'wallet') {
        startTour('wallet-section');
        return;
      }
      if (activeTab === 'profile') {
        startTour('profile-section');
        return;
      }
      startTour('agent-dashboard');
      return;
    }
    setContextualHelpId('general');
  }, [
    view,
    personalFlowInitialDirection,
    activeOpportunity,
    consumerViewContext,
    session?.role,
    showAgentNotificationCentre,
    activeTab,
    startTour,
  ]);

  const sharedModals = (
    <>
      {authPrompt && (
        <ContextualAuthModal
          reason={authPrompt.reason}
          targetOffer={authPrompt.targetOffer}
          onAuthenticated={handleContextualAuthenticated}
          onStartBusinessAccount={() => {
            setAuthPrompt(null);
            setView('business-onboarding');
          }}
          onStartPersonalFlow={() => {
            setAuthPrompt(null);
            handleAttemptPersonalFlow();
          }}
          onClose={() => setAuthPrompt(null)}
        />
      )}
      {showBusinessUpgradeModal && (
        <BusinessUpgradeModal
          personalRefCode={
            session?.personalParticipation?.referenceCode ||
            personalLedger?.referenceCode
          }
          onCreateBusinessAccount={() => {
            setShowBusinessUpgradeModal(false);
            setView('business-onboarding');
          }}
          onClose={() => setShowBusinessUpgradeModal(false)}
        />
      )}
      <GuidedTutorial
        tourId={activeTourId}
        stepIndex={tourStepIndex}
        onStepChange={setTourStepIndex}
        onRequestTabSwitch={handleTourTabSwitch}
        onComplete={handleCompleteOrSkipTour}
        onSkip={handleCompleteOrSkipTour}
      />
      <ContextualHelpPanel
        topicId={contextualHelpId}
        canStartTour={
          Boolean(session?.isAuthenticated) && view !== 'admin-dashboard'
        }
        onStartTour={() => {
          if (!session?.isAuthenticated) return;
          if (session.role === 'agent' && session.agentStatus === 'approved') {
            resetRoleTour('agent');
            dismissedSessionRolesRef.current.delete('agent');
            setActiveTab('opportunities');
            setView('agent-dashboard');
            startTour('agent-dashboard');
          } else if (session.role === 'buyer' || session.role === 'seller') {
            const roleKey: TourRole = session.role;
            resetRoleTour(roleKey);
            dismissedSessionRolesRef.current.delete(roleKey);
            setRequestedConsumerTab({
              tab: 'requests',
              clearDetails: true,
              nonce: Date.now(),
            });
            setView('consumer-dashboard');
            startTour(
              roleKey === 'seller' ? 'seller-dashboard' : 'buyer-dashboard'
            );
          }
        }}
        onClose={() => setContextualHelpId(null)}
      />
    </>
  );

  if (view === 'guest-home') {
    return (
      <>
        <LandingPage
          launchMode={launchMode}
          onChangeLaunchMode={setLaunchMode}
          opportunities={opportunities}
          onStartFindCar={() => handleAttemptPersonalFlow('BUY')}
          onStartSellCar={() => handleAttemptPersonalFlow('SELL')}
          onStartPersonalFlow={() => handleAttemptPersonalFlow(undefined)}
          onStartBusinessAccount={() => setView('business-onboarding')}
          onStartAgentApply={() => setView('business-onboarding')}
          onExploreOpportunities={() => {
            if (session?.isAuthenticated && session.agentStatus === 'approved') {
              setActiveTab('opportunities');
              setView('agent-dashboard');
            } else {
              setActiveOpportunity(null);
              setView('browse-opportunities');
            }
          }}
          onInspectOpportunity={(opp) => {
            setActiveOpportunity(opp);
            if (session?.isAuthenticated && session.agentStatus === 'approved') {
              setActiveTab('opportunities');
              setView('agent-dashboard');
            } else {
              setView('browse-opportunities');
            }
          }}
          onOpenLogin={() => openBusinessLogin('guest-home')}
          onOpenSignUp={() => setView('business-onboarding')}
          onOpenAdmin={() => setView('admin-dashboard')}
        />
        {sharedModals}
      </>
    );
  }

  if (view === 'auth-login') {
    return (
      <>
        <AuthExperience
          onBack={() => setView(authReturnView)}
          onLoggedInUser={handleLoggedInReturningUser}
          onStartBusinessAccount={() => setView('business-onboarding')}
          onStartPersonalFlow={() => handleAttemptPersonalFlow(undefined)}
        />
        {sharedModals}
      </>
    );
  }

  if (view === 'admin-dashboard') {
    return (
      <>
        <AdminDashboard
          launchMode={launchMode}
          onChangeLaunchMode={setLaunchMode}
          opportunities={opportunities}
          initialSection={adminInitialSection}
          externalReports={submittedProfileReports}
          onPreviewLanding={() => {
            setAdminInitialSection('content');
            setView('guest-home');
          }}
          onExitAdmin={() => {
            setAdminInitialSection('dashboard');
            setView('guest-home');
          }}
          onOpenHelp={handleOpenContextualHelp}
        />
        {sharedModals}
      </>
    );
  }

  if (view === 'personal-flow') {
    return (
      <>
        <PersonalAccountFlow
          session={session}
          initialDirection={personalFlowInitialDirection}
          submittedPhonesHistory={submittedPhonesHistory}
          onSubmissionCreated={handlePersonalSubmissionComplete}
          onEnterWorkspace={() => {
            setRequestedConsumerTab({
              tab: 'requests',
              clearDetails: true,
              nonce: Date.now(),
            });
            setView('consumer-dashboard');
          }}
          onOpenBusinessUpgrade={() => setView('business-onboarding')}
          onBackHome={() =>
            setView(session?.isAuthenticated ? 'consumer-dashboard' : 'guest-home')
          }
          onOpenHelp={handleOpenContextualHelp}
        />
        {sharedModals}
      </>
    );
  }

  if (view === 'business-onboarding') {
    return (
      <>
        <BusinessAccountOnboarding
          existingSession={session}
          onComplete={(businessSession) => {
            setSession(businessSession);
            setShowBusinessUpgradeModal(false);
            setSignedInContact(
              businessSession.businessName || businessSession.fullName
            );
            setActiveTab('opportunities');
            setView('agent-dashboard');
          }}
          onReturningBusinessLogin={handleLoggedInReturningUser}
          onGoToLogin={() => openBusinessLogin('business-onboarding')}
          onBackHome={() =>
            setView(session?.isAuthenticated ? 'consumer-dashboard' : 'guest-home')
          }
          onOpenHelp={handleOpenContextualHelp}
        />
        {sharedModals}
      </>
    );
  }

  const renderPublicBusinessProfilePage = () => {
    if (view !== 'public-business-profile' || !publicProfilePageState) {
      return null;
    }
    return (
      <PublicBusinessProfilePage
        profile={publicProfilePageState.profile}
        opportunities={opportunities}
        isOwnProfile={Boolean(publicProfilePageState.isOwnPreview)}
        isPreviewMode={Boolean(publicProfilePageState.isOwnPreview)}
        connectLabel={
          publicProfilePageState.offerContext ? 'Accept & connect' : 'Connect'
        }
        onBack={() => {
          const target = publicProfilePageState.returnView;
          setPublicProfilePageState(null);
          setView(target);
        }}
        onConnect={handleConnectFromPublicProfile}
        onEditProfile={() => {
          setPublicProfilePageState(null);
          setActiveTab('profile');
          setRequestedAgentProfileSection({
            section: 'agent-professional',
            nonce: Date.now(),
          });
          setView('agent-dashboard');
        }}
        onSelectOpportunity={(op) => {
          setPublicProfilePageState(null);
          setActiveOpportunity(op);
          if (
            session?.isAuthenticated &&
            (session.accountType === 'BUSINESS' ||
              session.agentStatus === 'approved')
          ) {
            setActiveTab('opportunities');
            setView('agent-dashboard');
          } else {
            setView('browse-opportunities');
          }
        }}
        onSubmitReport={handleSubmitProfileReport}
      />
    );
  };

  const keepConsumerMountedForBack =
    view === 'public-business-profile' &&
    publicProfilePageState?.returnView === 'consumer-dashboard' &&
    Boolean(session?.isAuthenticated);

  if (
    (view === 'consumer-dashboard' && session?.isAuthenticated) ||
    keepConsumerMountedForBack
  ) {
    return (
      <>
        {session && (
          <div
            className={view === 'public-business-profile' ? 'hidden' : undefined}
          >
            <ConsumerDashboard
              session={session}
              requests={consumerRequests}
              offers={consumerOffers}
              connections={consumerConnections}
              notifications={consumerNotifications}
              onMarkNotificationRead={handleMarkNotificationRead}
              onMarkAllNotificationsRead={() =>
                handleMarkAllNotificationsReadForScope('consumer')
              }
              onDismissNotification={handleDismissNotification}
              onUndoDismissNotification={handleUndoDismissNotification}
              onRestoreDismissedNotifications={() =>
                handleRestoreDismissedNotifications('consumer')
              }
              onAcceptOffer={handleAcceptConsumerOffer}
              onDeclineOffer={handleDeclineConsumerOffer}
              onWithdrawOffer={handleWithdrawConsumerOffer}
              onCounterOffer={handleCounterConsumerOffer}
              onUpdateRequest={handleUpdateConsumerRequest}
              onPauseRequest={handlePauseConsumerRequest}
              onReactivateRequest={handleReactivateConsumerRequest}
              onRenewRequest={handleRenewConsumerRequest}
              onCloseRequest={handleCloseConsumerRequest}
              onDeleteRequest={handleDeleteConsumerRequest}
              onUpdateMilestone={handleUpdateConsumerMilestone}
              onUpdateConnectionCompensation={(connId, payload) =>
                handleUpdateConnectionCompensation('consumer', connId, payload)
              }
              onCompleteTransaction={handleCompleteConsumerTransaction}
              onReportConnectionIssue={handleReportConsumerConnectionIssue}
              onCancelConnection={handleCancelConsumerConnection}
              onUpdateSession={(patch) => {
                setSession((prev) => (prev ? { ...prev, ...patch } : prev));
              }}
              canCreateNewSubmission={canPersonalAccountSubmitNew(
                session,
                personalLedger
              )}
              onRequireBusinessUpgrade={() => setShowBusinessUpgradeModal(true)}
              onStartFindCar={() => handleAttemptPersonalFlow('BUY')}
              onStartSellCar={() => handleAttemptPersonalFlow('SELL')}
              onSwitchToAgent={() => setView('business-onboarding')}
              onLogout={handleLogout}
              onOpenHelp={handleOpenContextualHelp}
              onReplayTour={handleReplayRoleTour}
              requestedTab={requestedConsumerTab}
              onInspectBusinessProfile={handleInspectBusinessProfile}
              onViewContextChange={setConsumerViewContext}
            />
          </div>
        )}
        {renderPublicBusinessProfilePage()}
        {sharedModals}
      </>
    );
  }

  if (view === 'public-business-profile' && publicProfilePageState) {
    return (
      <>
        {renderPublicBusinessProfilePage()}
        {sharedModals}
      </>
    );
  }

  // Public Opportunities Explorer (Live mode pre-registration browsing)
  if (view === 'browse-opportunities') {
    return (
      <div className="min-h-screen bg-[#F3F5F8] text-[#0F1633] flex flex-col">
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E7EAF2]">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-6">
            <div className="flex items-center gap-6 min-w-0">
              <button
                type="button"
                onClick={() => {
                  setActiveOpportunity(null);
                  setView('guest-home');
                }}
                className="cursor-pointer whitespace-nowrap shrink-0"
              >
                <ZaviiLogo size="sm" />
              </button>
              <nav className="hidden md:flex items-center gap-5 text-[13.5px] font-medium text-[#4C5570]">
                <button
                  type="button"
                  onClick={() => {
                    setActiveOpportunity(null);
                    setView('guest-home');
                  }}
                  className="hover:text-[#0F1633] cursor-pointer whitespace-nowrap"
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => handleAttemptPersonalFlow('BUY')}
                  className="hover:text-[#0F1633] cursor-pointer whitespace-nowrap"
                >
                  Find a Car
                </button>
                <button
                  type="button"
                  onClick={() => handleAttemptPersonalFlow('SELL')}
                  className="hover:text-[#0F1633] cursor-pointer whitespace-nowrap"
                >
                  Sell My Car
                </button>
                <button
                  type="button"
                  onClick={() => setView('business-onboarding')}
                  className="hover:text-[#0F1633] cursor-pointer whitespace-nowrap"
                >
                  Business Account
                </button>
              </nav>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenContextualHelp}
                aria-label="Need a hand? Open help"
                title="Need a hand?"
                className="w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer transition-colors"
              >
                <HelpCircle className="w-[17px] h-[17px]" strokeWidth={1.9} />
              </button>
              <button
                type="button"
                onClick={() => openBusinessLogin('browse-opportunities')}
                className="px-3.5 py-2 rounded-full text-[13px] font-semibold text-[#4C5570] hover:text-[#0F1633] hover:bg-[#F3F5F8] whitespace-nowrap cursor-pointer transition-colors"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => setView('business-onboarding')}
                className="px-4 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors"
              >
                Create Business Account
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
          {activeOpportunity ? (
            <OpportunityJourney
              opportunity={activeOpportunity}
              existingOffer={null}
              isSaved={savedOpportunityIds.includes(activeOpportunity.id)}
              onToggleSave={handleToggleSaveOpportunity}
              onCreateOffer={handleCreateAgentOffer}
              onBackToOpportunities={() => setActiveOpportunity(null)}
              onGoToMyOffers={() => setAuthPrompt({ reason: 'agent-opportunities' })}
              onRequireAuthForOffer={() => setAuthPrompt({ reason: 'agent-opportunities' })}
              onInspectBusinessProfile={(businessName) =>
                handleInspectBusinessProfile(businessName)
              }
            />
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <button
                    type="button"
                    onClick={() => setView('guest-home')}
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#4C5570] hover:text-[#0F1633] mb-2 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back to overview
                  </button>
                  <h1 className="text-[26px] sm:text-[32px] font-bold tracking-[-0.025em] text-[#0F1633]">
                    Browse open car requests
                  </h1>
                  <p className="text-[13.5px] text-[#4C5570] mt-1">
                    Open buyer and seller requests across Zambia. Sign in with a Business Account to send offers.
                  </p>
                </div>

                <div
                  data-tour="public-browse-filters"
                  className="flex items-center gap-2 self-start sm:self-auto"
                >
                  <button
                    type="button"
                    onClick={handleRefreshOpportunities}
                    disabled={isLoadingOpportunities}
                    aria-label="Refresh requests"
                    title="Refresh requests"
                    className="w-9 h-9 rounded-full bg-white border border-[#E7EAF2] hover:bg-[#F3F5F8] text-[#4C5570] inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isLoadingOpportunities ? 'animate-spin' : ''}`}
                    />
                  </button>

                  <DevStatePreviewMenu
                    size="md"
                    onPreviewLoading={handlePreviewOpportunitiesLoading}
                    onPreviewError={handlePreviewOpportunitiesError}
                    onReset={handleRefreshOpportunities}
                  />

                  <button
                    type="button"
                    onClick={() => setShowSavedOnly((v) => !v)}
                    className={`px-3.5 py-2.5 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap border transition-colors ${
                      showSavedOnly
                        ? 'bg-[#E8FAF3] border-[#66F7C2] text-[#0F1633]'
                        : 'bg-white border-[#E7EAF2] text-[#4C5570] hover:text-[#0F1633]'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-[#118C5B] text-[#118C5B]' : ''}`}
                    />
                    <span>Saved ({savedOpportunityIds.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowFiltersPage(true)}
                    className="px-4 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <Filter className="w-3.5 h-3.5 text-[#66F7C2]" strokeWidth={2.1} />
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#66F7C2] text-[#0F1633] text-[10.5px] font-bold tabular-nums leading-none">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {activeFilterChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {activeFilterChips.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setFilters((prev) => chip.remove(prev))}
                      className="inline-flex items-center gap-1.5 pl-3 pr-2.5 py-1 rounded-full bg-[#E8FAF3] border border-[#66F7C2] text-[#0F1633] text-[12px] font-semibold cursor-pointer"
                    >
                      <span>{chip.label}</span>
                      <X className="w-3 h-3" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleClearAllFilters}
                    className="text-[12px] font-semibold text-[#6E758A] hover:text-[#0F1633] px-1 cursor-pointer"
                  >
                    Clear all
                  </button>
                </div>
              )}

              <div
                className="flex items-start justify-between gap-2 sm:gap-3 overflow-x-auto pb-1 no-scrollbar"
                role="group"
                aria-label="Filter by vehicle category"
              >
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedCategory(cat.id)}
                      className="group flex flex-col items-center gap-1.5 shrink-0 min-w-[56px] sm:flex-1 sm:min-w-0 cursor-pointer rounded-2xl py-0.5"
                    >
                      <span
                        className={`w-[54px] h-[54px] sm:w-[64px] sm:h-[64px] rounded-full flex items-center justify-center transition-all duration-150 ${
                          isActive
                            ? 'bg-[#66F7C2] ring-2 ring-[#0F1633] shadow-[0_6px_16px_rgba(15,22,51,0.12)]'
                            : 'bg-[#E5E8F3] group-hover:bg-[#D8DCEC] ring-1 ring-[#D4D9E8]'
                        }`}
                      >
                        <CategoryIllustration
                          category={cat.id}
                          className="w-10 h-6 sm:w-12 sm:h-7"
                        />
                      </span>
                      <span
                        className={`text-[11px] sm:text-[11.5px] leading-tight whitespace-nowrap ${
                          isActive
                            ? 'font-semibold text-[#0F1633]'
                            : 'font-medium text-[#4C5570] group-hover:text-[#0F1633]'
                        }`}
                      >
                        {cat.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {isLoadingOpportunities ? (
                <CardListSkeleton count={4} columns={2} />
              ) : opportunitiesLoadError ? (
                <ErrorStateCard
                  title="Couldn't load requests"
                  description={opportunitiesLoadError}
                  retryLabel="Retry"
                  onRetry={handleRefreshOpportunities}
                />
              ) : displayedOpportunities.length === 0 ? (
                <div data-tour="public-browse-feed">
                  {showSavedOnly ? (
                    <EmptyStateCard
                      icon={<Bookmark className="w-5 h-5" />}
                      title="No saved requests yet"
                      description="Bookmark buyer or seller requests to track them here."
                      primaryLabel="Browse all requests"
                      onPrimary={() => setShowSavedOnly(false)}
                    />
                  ) : (
                    <EmptyStateCard
                      icon={<Filter className="w-5 h-5" />}
                      title="No requests match your filters"
                      description="Adjust or clear your filters to see open requests."
                      primaryLabel="Clear filters"
                      onPrimary={handleClearAllFilters}
                    />
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {displayedOpportunities.map((item, idx) => (
                    <div
                      key={item.id}
                      data-tour={idx === 0 ? 'public-browse-feed' : undefined}
                    >
                      <LeadCard
                        opportunity={item}
                        hasOffer={false}
                        isSaved={savedOpportunityIds.includes(item.id)}
                        onToggleSave={handleToggleSaveOpportunity}
                        onViewOpportunity={(op) => setActiveOpportunity(op)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        <OpportunitiesFilterPage
          isOpen={showFiltersPage}
          initialFilters={filters}
          quickCategory={selectedCategory}
          opportunities={opportunities}
          onApply={(next) => {
            setFilters(next);
            setShowFiltersPage(false);
          }}
          onClose={() => setShowFiltersPage(false)}
        />
        {sharedModals}
      </div>
    );
  }

  // Guard Business Dashboard behind Business Account authentication
  if (
    view !== 'agent-dashboard' ||
    (session?.accountType !== 'BUSINESS' && session?.agentStatus !== 'approved')
  ) {
    return (
      <>
        <LandingPage
          launchMode={launchMode}
          onChangeLaunchMode={setLaunchMode}
          opportunities={opportunities}
          onStartFindCar={() => handleAttemptPersonalFlow('BUY')}
          onStartSellCar={() => handleAttemptPersonalFlow('SELL')}
          onStartPersonalFlow={() => handleAttemptPersonalFlow(undefined)}
          onStartBusinessAccount={() => setView('business-onboarding')}
          onStartAgentApply={() => setView('business-onboarding')}
          onExploreOpportunities={() => {
            setActiveOpportunity(null);
            setView('browse-opportunities');
          }}
          onInspectOpportunity={(opp) => {
            setActiveOpportunity(opp);
            setView('browse-opportunities');
          }}
          onOpenLogin={() => openBusinessLogin('guest-home')}
          onOpenSignUp={() => setView('business-onboarding')}
          onOpenAdmin={() => setView('admin-dashboard')}
        />
        {sharedModals}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#0F1633] pb-20 sm:pb-6 flex flex-col">
      {/* ==================================================================== */}
      {/* HEADER                                                               */}
      {/* ==================================================================== */}
      <header className="bg-white border-b border-[#E7EAF2]">
        {/* Mobile Top Bar (< 640px) */}
        <div className="sm:hidden h-14 px-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleAgentTabSelect('opportunities')}
            aria-label="Back to requests"
            className="w-9 h-9 rounded-full bg-[#EEF0F6] text-[#0F1633] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={() => handleAgentTabSelect('opportunities')}
            className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F1633]"
          >
            <ZaviiLogo size="sm" />
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setAgentUnavailableNotice(null);
                setShowAgentNotificationCentre((v) => !v);
              }}
              aria-label={`Notifications${
                totalUnreadAgentNotifications > 0
                  ? ` (${totalUnreadAgentNotifications} unread)`
                  : ''
              }`}
              className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                showAgentNotificationCentre
                  ? 'bg-[#0F1633] text-white'
                  : 'text-[#0F1633] hover:bg-[#F3F5F8]'
              }`}
            >
              <Bell className="w-[18px] h-[18px]" strokeWidth={1.9} />
              {totalUnreadAgentNotifications > 0 && (
                <span
                  aria-label="Unread notifications"
                  className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#118C5B] text-white text-[9.5px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white"
                >
                  {totalUnreadAgentNotifications > 9
                    ? '9+'
                    : totalUnreadAgentNotifications}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleOpenContextualHelp}
              aria-label="Need a hand? Open help"
              title="Need a hand?"
              className="w-9 h-9 rounded-full text-[#0F1633] flex items-center justify-center hover:bg-[#F3F5F8] transition-colors cursor-pointer"
            >
              <HelpCircle className="w-[18px] h-[18px]" strokeWidth={1.9} />
            </button>

            <button
              type="button"
              onClick={() => setShowFiltersPage(true)}
              aria-label="Filter requests"
              className="relative w-9 h-9 rounded-full text-[#0F1633] flex items-center justify-center hover:bg-[#F3F5F8] transition-colors cursor-pointer"
            >
              <Filter className="w-[18px] h-[18px]" strokeWidth={1.9} />
              {activeFilterCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#66F7C2] text-[#0F1633] text-[9.5px] font-bold flex items-center justify-center tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Tablet & Desktop Top Bar (>= 640px) */}
        <div className="hidden sm:flex max-w-[1140px] mx-auto px-5 lg:px-10 h-[64px] lg:h-[68px] items-center justify-between gap-6">
          <div className="flex items-center gap-6 lg:gap-9 h-full min-w-0">
            <a
              href="#opportunities"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('opportunities');
              }}
              className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F1633]"
            >
              <ZaviiLogo />
            </a>

            <nav
              className="flex items-center gap-4 md:gap-5 lg:gap-6 h-full overflow-x-auto"
              aria-label="Agent navigation"
            >
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-tour={item.tourId}
                    onClick={() => handleAgentTabSelect(item.id)}
                    className={`relative h-full inline-flex items-center gap-1.5 text-[12.5px] lg:text-[13.5px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isActive
                        ? 'font-semibold text-[#0F1633]'
                        : 'font-medium text-[#6E758A] hover:text-[#0F1633]'
                    }`}
                  >
                    <span className="relative inline-flex items-center">
                      {item.label}
                      {item.hasUnread && (
                        <span
                          aria-label="New updates"
                          className="absolute -bottom-1 -left-2 w-2 h-2 rounded-full bg-[#118C5B] ring-2 ring-white"
                        />
                      )}
                    </span>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0F1633] rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {session?.isAuthenticated ? (
              <>
                {/* Web Bell Icon -> Opens Notification Centre */}
                <button
                  type="button"
                  onClick={() => {
                    setAgentUnavailableNotice(null);
                    setShowAgentNotificationCentre((v) => !v);
                  }}
                  aria-label={`Notifications${
                    totalUnreadAgentNotifications > 0
                      ? ` (${totalUnreadAgentNotifications} unread)`
                      : ''
                  }`}
                  className={`relative w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                    showAgentNotificationCentre
                      ? 'bg-[#0F1633] text-white'
                      : 'bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633]'
                  }`}
                >
                  <Bell className="w-[17px] h-[17px]" strokeWidth={1.9} />
                  {totalUnreadAgentNotifications > 0 && (
                    <span
                      aria-label="Unread notifications"
                      className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#118C5B] text-white text-[9.5px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white"
                    >
                      {totalUnreadAgentNotifications > 9
                        ? '9+'
                        : totalUnreadAgentNotifications}
                    </span>
                  )}
                </button>

                {/* Help Icon right next to Bell */}
                <button
                  type="button"
                  onClick={handleOpenContextualHelp}
                  aria-label="Need a hand? Open help"
                  title="Need a hand?"
                  className="w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer transition-colors shrink-0"
                >
                  <HelpCircle className="w-[17px] h-[17px]" strokeWidth={1.9} />
                </button>

                {/* Web User Icon + Name */}
                <button
                  type="button"
                  onClick={() => handleAgentTabSelect('profile')}
                  className="inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[13px] font-medium cursor-pointer transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-[#0F1633] text-white flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5" strokeWidth={2} />
                  </span>
                  <span className="max-w-[140px] truncate">
                    {session.fullName || session.businessName || signedInContact || 'Account'}
                  </span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleOpenContextualHelp}
                  aria-label="Need a hand? Open help"
                  title="Need a hand?"
                  className="w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer transition-colors shrink-0"
                >
                  <HelpCircle className="w-[17px] h-[17px]" strokeWidth={1.9} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowSignInModal(true)}
                  className="px-5 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633]"
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* MAIN CONTENT                                                         */}
      {/* ==================================================================== */}
      <main className="flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 pt-4 sm:pt-7 lg:pt-8">
        {showAgentNotificationCentre ? (
          <NotificationCentre
            notifications={agentNotifications}
            backLabel={`Back to ${
              activeTab === 'opportunities'
                ? 'Requests'
                : activeTab === 'my-offers'
                ? 'My Offers'
                : activeTab === 'connections'
                ? 'Connections'
                : activeTab === 'wallet'
                ? 'Wallet'
                : 'Profile'
            }`}
            showWalletFilter={true}
            unavailableNotice={agentUnavailableNotice}
            onDismissUnavailableNotice={() => setAgentUnavailableNotice(null)}
            onBack={() => {
              setShowAgentNotificationCentre(false);
              setAgentUnavailableNotice(null);
            }}
            onOpenNotification={handleOpenAgentNotification}
            onMarkAsRead={handleMarkNotificationRead}
            onMarkAllAsRead={() =>
              handleMarkAllNotificationsReadForScope('agent')
            }
            onDismissNotification={handleDismissNotification}
            onUndoDismiss={handleUndoDismissNotification}
            onRestoreAllDismissed={() =>
              handleRestoreDismissedNotifications('agent')
            }
            onOpenPreferences={() => {
              setShowAgentNotificationCentre(false);
              setActiveTab('profile');
              setRequestedAgentProfileSection({
                section: 'notifications',
                nonce: Date.now(),
              });
            }}
          />
        ) : (
          <>
            {session?.accountStatus && session.accountStatus !== 'active' ? (
              <div className="mb-4">
                <AccessRestrictionBanner
                  kind={session.accountStatus}
                  description={session.restrictionReason}
                  actionLabel={
                    session.accountStatus === 'unverified'
                      ? 'Verify account'
                      : 'Contact support'
                  }
                  onAction={() =>
                    handleResolveAgentRestriction(
                      session.accountStatus === 'unverified' ? 'verify' : 'support'
                    )
                  }
                />
              </div>
            ) : credits <= 0 && activeTab !== 'wallet' ? (
              <div className="mb-4">
                <AccessRestrictionBanner
                  kind="zero-credits"
                  actionLabel="Buy credits"
                  onAction={() => handleResolveAgentRestriction('wallet')}
                />
              </div>
            ) : (membershipStatus === 'Expired' || membershipStatus === 'Cancelled') &&
              activeTab !== 'wallet' ? (
              <div className="mb-4">
                <AccessRestrictionBanner
                  kind="inactive-membership"
                  actionLabel="Renew plan"
                  onAction={() => handleResolveAgentRestriction('wallet')}
                />
              </div>
            ) : null}

        {activeTab === 'opportunities' && activeOpportunity && (
          <OpportunityJourney
            opportunity={activeOpportunity}
            existingOffer={
              offers.find((o) => o.requestId === activeOpportunity.id) || null
            }
            isSaved={savedOpportunityIds.includes(activeOpportunity.id)}
            onToggleSave={handleToggleSaveOpportunity}
            accountStatus={session?.accountStatus || 'active'}
            agentStatus={session?.agentStatus}
            membershipStatus={membershipStatus}
            onResolveRestriction={handleResolveAgentRestriction}
            onCreateOffer={handleCreateAgentOffer}
            onBackToOpportunities={() => setActiveOpportunity(null)}
            onGoToMyOffers={() => {
              setActiveOpportunity(null);
              handleAgentTabSelect('my-offers');
            }}
            onInspectBusinessProfile={(businessName) =>
              handleInspectBusinessProfile(businessName)
            }
            submittingBusinessProfile={ownPublicBusinessProfile}
          />
        )}

        {activeTab === 'opportunities' && !activeOpportunity && (
          <>
            {/* Tablet Hero Headline */}
            <h1 className="hidden sm:block lg:hidden text-[25px] font-semibold tracking-[-0.02em] text-[#0F1633] mb-4">
              Find your next car match.
            </h1>

            {/* Desktop Hero Headline */}
            <div className="hidden lg:block mb-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0E7A50] mb-1">
                Business Account ·{' '}
                {classificationDisplayLabel(session?.businessProfile?.classification)}
              </div>
              <h1 className="text-[31px] font-semibold tracking-[-0.025em] text-[#0F1633] leading-tight">
                Find a car. Earn your fee.
              </h1>
              <p className="text-[13.5px] text-[#6E758A] mt-1">
                Browse buyer and seller requests. Send offers. Connect directly.
              </p>
            </div>

            {/* DARK SEARCH BANNER */}
            <section aria-label="Search opportunities">
              {/* Mobile & Tablet Compact Dark Bar */}
              <div className="lg:hidden bg-[#0F1633] text-white rounded-[18px] px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3 shadow-[0_4px_14px_rgba(15,22,51,0.08)]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[15px] sm:text-[16px] font-medium tracking-[-0.01em]">
                    <span className="truncate">{locationSummary}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-white/70 shrink-0" strokeWidth={2} />
                    <span className="truncate">{vehicleSummary}</span>
                  </div>
                  <div className="text-[11.5px] text-white/65 mt-0.5 truncate">
                    {budgetSummary} · {REQUEST_TYPE_LABELS[filters.requestType]}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowFiltersPage(true)}
                  aria-label="Open filters"
                  className="relative h-9 px-3.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                >
                  <Filter className="w-3.5 h-3.5" strokeWidth={2.1} />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#0F1633] text-white text-[10px] font-bold tabular-nums leading-none">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>

              {/* Desktop 4-Column Dark Bar */}
              <div className="hidden lg:flex bg-[#0F1633] text-white rounded-[20px] px-7 py-4 items-center justify-between gap-6 shadow-[0_6px_18px_rgba(15,22,51,0.08)]">
                <div className="flex-1 grid grid-cols-[1.15fr_1.05fr_1fr_1.1fr] items-center">
                  {/* Location */}
                  <div className="pr-5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10px] font-medium uppercase tracking-[0.06em] text-white/55">
                        Location
                      </div>
                      <div className="text-[16px] font-medium text-white truncate mt-0.5">
                        {locationSummary}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCycleLocation}
                      title="Switch city"
                      aria-label="Switch Zambian city"
                      className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-[#66F7C2] transition-colors cursor-pointer shrink-0"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                  </div>

                  {/* Vehicle */}
                  <div className="border-l border-white/10 pl-6 pr-4 min-w-0">
                    <div className="text-[10px] font-medium uppercase tracking-[0.06em] text-white/55">
                      Vehicle
                    </div>
                    <div className="text-[16px] font-medium text-white truncate mt-0.5">
                      {vehicleSummary}
                    </div>
                  </div>

                  {/* Budget */}
                  <div className="border-l border-white/10 pl-6 pr-4 min-w-0">
                    <div className="text-[10px] font-medium uppercase tracking-[0.06em] text-white/55">
                      {filters.requestType === 'seller'
                        ? 'Asking price'
                        : filters.requestType === 'buyer'
                        ? 'Buyer budget'
                        : 'Budget / Price'}
                    </div>
                    <div className="text-[16px] font-medium text-white truncate mt-0.5 tabular-nums">
                      {budgetSummary}
                    </div>
                  </div>

                  {/* Request Type */}
                  <button
                    type="button"
                    onClick={handleCycleRequestType}
                    title="Click to cycle All / Buyer / Seller requests"
                    className="border-l border-white/10 pl-6 pr-4 min-w-0 text-left cursor-pointer group"
                  >
                    <div className="text-[10px] font-medium uppercase tracking-[0.06em] text-white/55">
                      Request type
                    </div>
                    <div className="text-[16px] font-medium text-white group-hover:text-[#66F7C2] transition-colors truncate mt-0.5">
                      {REQUEST_TYPE_LABELS[filters.requestType]}
                    </div>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowFiltersPage(true)}
                  className="px-5 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#66F7C2]"
                >
                  <Filter className="w-3.5 h-3.5" strokeWidth={2.1} />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#0F1633] text-white text-[10.5px] font-bold tabular-nums leading-none">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </section>

            {/* TWO-COLUMN OPPORTUNITIES FEED */}
            <div className="mt-4 sm:mt-5 lg:mt-6 lg:grid lg:grid-cols-[1fr_296px] xl:grid-cols-[1fr_316px] lg:gap-6 lg:items-start">
              {/* LEFT / MAIN COLUMN */}
              <div>
                {/* Sort Segmented Bar + Helper Note */}
                <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                  <div
                    role="tablist"
                    aria-label="Sort opportunities"
                    className="bg-white rounded-full p-1 grid grid-cols-3 lg:w-[344px] border border-[#E7EAF2] shadow-[0_1px_2px_rgba(15,22,51,0.02)]"
                  >
                    {sortOptions.map((opt) => {
                      const isActive = sortBy === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setSortBy(opt.id)}
                          className={`py-2 px-3 rounded-full text-[12px] sm:text-[12.5px] whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                            isActive
                              ? 'bg-[#66F7C2] text-[#0F1633] font-semibold'
                              : 'text-[#0F1633] hover:text-[#0F1633]/75 font-medium'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  <span className="hidden lg:inline-block text-[11.5px] text-[#6E758A] ml-3">
                    Commission shown is agreed on completion
                  </span>
                </div>

                {/* Circular Vehicle Category Selector (All cars -> Other) */}
                <div
                  className="flex items-start justify-between gap-2 sm:gap-3 mt-4 overflow-x-auto pb-1 no-scrollbar"
                  role="group"
                  aria-label="Filter by vehicle category"
                >
                  {categories.map((cat) => {
                    const isActive = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setSelectedCategory(cat.id)}
                        className="group flex flex-col items-center gap-1.5 shrink-0 min-w-[56px] sm:flex-1 sm:min-w-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633] rounded-2xl py-0.5"
                      >
                        <span
                          className={`w-[54px] h-[54px] sm:w-[64px] sm:h-[64px] rounded-full flex items-center justify-center transition-all duration-150 ${
                            isActive
                              ? 'bg-[#66F7C2] ring-2 ring-[#0F1633] shadow-[0_6px_16px_rgba(15,22,51,0.12)]'
                              : 'bg-[#E5E8F3] group-hover:bg-[#D8DCEC] ring-1 ring-[#D4D9E8]'
                          }`}
                        >
                          <CategoryIllustration
                            category={cat.id}
                            className="w-10 h-6 sm:w-12 sm:h-7"
                          />
                        </span>
                        <span
                          className={`text-[11px] sm:text-[11.5px] leading-tight whitespace-nowrap transition-colors ${
                            isActive
                              ? 'font-semibold text-[#0F1633]'
                              : 'font-medium text-[#4C5570] group-hover:text-[#0F1633]'
                          }`}
                        >
                          {cat.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Filter Chips Preview (when filters active) */}
                {activeFilterChips.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {activeFilterChips.map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setFilters((prev) => chip.remove(prev))}
                        className="inline-flex items-center gap-1.5 pl-3 pr-2.5 py-1 rounded-full bg-[#E8FAF3] border border-[#66F7C2] text-[#0F1633] text-[11.5px] font-semibold cursor-pointer"
                      >
                        <span>{chip.label}</span>
                        <X className="w-3 h-3" />
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleClearAllFilters}
                      className="text-[11.5px] font-semibold text-[#6E758A] hover:text-[#0F1633] px-1 cursor-pointer"
                    >
                      Reset All
                    </button>
                  </div>
                )}

                {/* Matching Requests Count + Saved + Refresh + Alerts Switch */}
                <div className="mt-5 mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-[14.5px] sm:text-[15.5px] font-semibold text-[#0F1633] tabular-nums">
                      {displayedOpportunities.length} matching{' '}
                      {displayedOpportunities.length === 1 ? 'request' : 'requests'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowSavedOnly((v) => !v)}
                      className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer border transition-colors ${
                        showSavedOnly
                          ? 'bg-[#E8FAF3] border-[#66F7C2] text-[#0F1633]'
                          : 'bg-white border-[#E7EAF2] text-[#4C5570] hover:text-[#0F1633]'
                      }`}
                    >
                      <Bookmark
                        className={`w-3 h-3 ${showSavedOnly ? 'fill-[#118C5B] text-[#118C5B]' : ''}`}
                      />
                      Saved ({savedOpportunityIds.length})
                    </button>
                    <button
                      type="button"
                      onClick={handleRefreshOpportunities}
                      disabled={isLoadingOpportunities}
                      aria-label="Refresh requests"
                      title="Refresh requests"
                      className="w-7 h-7 rounded-full bg-white border border-[#E7EAF2] hover:bg-[#F3F5F8] text-[#4C5570] inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isLoadingOpportunities ? 'animate-spin' : ''}`}
                      />
                    </button>
                    <DevStatePreviewMenu
                      onPreviewLoading={handlePreviewOpportunitiesLoading}
                      onPreviewError={handlePreviewOpportunitiesError}
                      onReset={handleRefreshOpportunities}
                    />
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-[12px] text-[#6E758A]">Request alerts</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={requestAlerts}
                      aria-label="Toggle request alerts"
                      onClick={() => setRequestAlerts((prev) => !prev)}
                      className={`relative w-10 h-6 rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633] ${
                        requestAlerts ? 'bg-[#0F1633]' : 'bg-[#CBD1E1]'
                      }`}
                    >
                      <span
                        className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                          requestAlerts ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Request Cards List */}
                {isLoadingOpportunities ? (
                  <CardListSkeleton count={3} />
                ) : opportunitiesLoadError ? (
                  <ErrorStateCard
                    title="Couldn't load requests"
                    description={opportunitiesLoadError}
                    onRetry={handleRefreshOpportunities}
                  />
                ) : displayedOpportunities.length === 0 ? (
                  <div data-tour="agent-opp-feed">
                    {showSavedOnly ? (
                      <EmptyStateCard
                        icon={<Bookmark className="w-5 h-5" />}
                        title="No saved requests yet"
                        description="Bookmark buyer or seller requests to track them here."
                        primaryLabel="Browse all requests"
                        onPrimary={() => setShowSavedOnly(false)}
                      />
                    ) : (
                      <EmptyStateCard
                        icon={<Filter className="w-5 h-5" />}
                        title="No requests match your filters"
                        description="Adjust your filters to see open buyer and seller requests."
                        primaryLabel="Clear filters"
                        onPrimary={handleClearAllFilters}
                      />
                    )}
                  </div>
                ) : (
                  <div className="space-y-3.5 sm:space-y-4">
                    {displayedOpportunities.map((item, index) => (
                      <React.Fragment key={item.id}>
                        <div data-tour={index === 0 ? 'agent-opp-feed' : undefined}>
                          <LeadCard
                            opportunity={item}
                            hasOffer={submittedRequestIds.has(item.id)}
                            isSaved={savedOpportunityIds.includes(item.id)}
                            onToggleSave={handleToggleSaveOpportunity}
                            onViewOpportunity={(op) => setActiveOpportunity(op)}
                          />
                        </div>

                        {/* Tablet & Mobile Inline ZAVII Pro Card */}
                        {index === 0 && (
                          <div className="lg:hidden">
                            <ZaviiProCard
                              variant="inline"
                              onExplore={() => setShowProModal(true)}
                            />
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>

              {/* RIGHT SIDEBAR (Desktop >= 1024px) */}
              <aside className="hidden lg:flex flex-col gap-5 sticky top-6">
                {/* YOUR MARKET Card */}
                <div className="bg-[#D8DCEC] rounded-[20px] p-6">
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#5E6680]">
                    Your market
                  </div>
                  <h3 className="text-[20px] font-semibold text-[#0F1633] mt-1 pb-4 border-b border-[#0F1633]/10">
                    {locationSummary} requests
                  </h3>

                  <dl className="pt-4 space-y-3 text-[13px]">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#5E6680]">Location</dt>
                      <dd className="font-semibold text-[#0F1633] text-right">
                        {locationSummary}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#5E6680]">Budget / Price</dt>
                      <dd className="font-semibold text-[#0F1633] text-right tabular-nums">
                        {budgetSummary}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#5E6680]">Request type</dt>
                      <dd className="font-semibold text-[#0F1633] text-right">
                        {REQUEST_TYPE_LABELS[filters.requestType]}
                      </dd>
                    </div>
                  </dl>
                </div>

                <ZaviiProCard
                  variant="sidebar"
                  onExplore={() => setShowProModal(true)}
                />
              </aside>
            </div>
          </>
        )}

        {/* ================================================================== */}
        {/* MY OFFERS TAB                                                      */}
        {/* ==================================================================== */}
        {activeTab === 'my-offers' && (
          <MyOffersWorkspace
            offers={offers}
            connections={connections}
            selectedOfferId={selectedAgentOfferId}
            accountStatus={session?.accountStatus || 'active'}
            credits={credits}
            membershipStatus={membershipStatus}
            onResolveRestriction={handleResolveAgentRestriction}
            onSelectOffer={setSelectedAgentOfferId}
            onAcceptOfferToConnection={handleAcceptOfferToConnection}
            onDeclineOffer={handleDeclineAgentOffer}
            onWithdrawOffer={handleWithdrawAgentOffer}
            onCounterOffer={handleCounterAgentOffer}
            onOpenConnectionDetails={(conn) => {
              handleAgentTabSelect('connections');
              setSelectedConnectionId(conn.id);
            }}
            onInspectBusinessProfile={(businessName) =>
              handleInspectBusinessProfile(businessName)
            }
            currentBusinessName={session?.businessName || session?.fullName}
            onBackToOpportunities={() => handleAgentTabSelect('opportunities')}
          />
        )}

        {/* ================================================================== */}
        {/* CONNECTIONS TAB                                                    */}
        {/* ==================================================================== */}
        {activeTab === 'connections' && (
          <ConnectionsWorkspace
            connections={connections}
            selectedConnectionId={selectedConnectionId}
            accountStatus={session?.accountStatus || 'active'}
            onResolveRestriction={handleResolveAgentRestriction}
            onSelectConnection={setSelectedConnectionId}
            onUpdateMilestone={handleUpdateMilestone}
            onUpdateConnectionCompensation={(connId, payload) =>
              handleUpdateConnectionCompensation('agent', connId, payload)
            }
            onMarkVehicleCompleted={handleMarkVehicleCompleted}
            onReportIssue={handleReportConnectionIssue}
            onCancelConnection={handleCancelConnection}
            onViewPartyProfile={(partyName) =>
              handleInspectBusinessProfile(partyName)
            }
            onBackToOpportunities={() => handleAgentTabSelect('opportunities')}
          />
        )}

        {/* ================================================================== */}
        {/* WALLET TAB                                                         */}
        {/* ==================================================================== */}
        {activeTab === 'wallet' && session && (
          <WalletWorkspace
            session={session}
            credits={credits}
            hasUnreadNotifications={hasAnyAgentUnread}
            unreadNotificationsCount={totalUnreadAgentNotifications}
            requestedWalletView={requestedWalletView}
            onUpdateCredits={(next) => setCredits(next)}
            onSubscriptionStatusChange={setMembershipStatus}
            onNavigateToConnections={() => handleAgentTabSelect('connections')}
            onNavigateToProfile={() => handleAgentTabSelect('profile')}
            onOpenNotifications={() => {
              setAgentUnavailableNotice(null);
              setShowAgentNotificationCentre(true);
            }}
            onOpenHelp={handleOpenContextualHelp}
          />
        )}

        {/* ================================================================== */}
        {/* PROFILE TAB                                                        */}
        {/* ==================================================================== */}
        {activeTab === 'profile' && session && (
          <ProfileHub
            key={`${session.role}:${session.email || session.fullName}`}
            session={session}
            profile={businessProfileState || undefined}
            onUpdateProfile={(patch) =>
              setBusinessProfileState((prev) =>
                prev ? { ...prev, ...patch } : prev
              )
            }
            offers={offers}
            connections={connections}
            onOpenPublicProfilePreview={handleOpenOwnPublicProfilePreview}
            credits={credits}
            requestedSection={requestedAgentProfileSection}
            onAddCredits={(amount) => setCredits((c) => c + amount)}
            onOpenProModal={() => setShowProModal(true)}
            onUpdateSession={(patch) => {
              setSession((prev) => (prev ? { ...prev, ...patch } : prev));
              if (patch.businessName || patch.fullName) {
                setSignedInContact(patch.businessName || patch.fullName || null);
              }
            }}
            onReplayTour={handleReplayRoleTour}
            onLogout={handleLogout}
          />
        )}
          </>
        )}

        {/* Quiet Footer Note */}
        <footer className="hidden sm:block text-center text-[11.5px] text-[#8A91A5] mt-8 pb-6">
          Fees are agreed directly between parties on completion.
        </footer>
      </main>

      {/* ==================================================================== */}
      {/* MOBILE BOTTOM NAVIGATION BAR (< 640px)                               */}
      {/* ==================================================================== */}
      <nav
        aria-label="Mobile agent navigation"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E7EAF2] h-16 px-1.5 grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-tour={item.tourId}
              onClick={() => handleAgentTabSelect(item.id)}
              className="flex flex-col items-center justify-center gap-0.5 cursor-pointer"
            >
              <span
                className={`relative w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                  isActive
                    ? 'bg-[#66F7C2] text-[#0F1633]'
                    : 'text-[#6E758A]'
                }`}
              >
                {renderMobileNavIcon(item.id)}
                {item.hasUnread && (
                  <span
                    aria-label="New updates"
                    className="absolute bottom-0 left-0 w-2 h-2 rounded-full bg-[#118C5B] ring-2 ring-white"
                  />
                )}
              </span>
              <span
                className={`text-[9.5px] truncate max-w-full px-0.5 ${
                  isActive
                    ? 'font-semibold text-[#0F1633]'
                    : 'font-medium text-[#6E758A]'
                }`}
              >
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* ==================================================================== */}
      {/* MODALS                                                               */}
      {/* ==================================================================== */}
      <OpportunitiesFilterPage
        isOpen={showFiltersPage}
        initialFilters={filters}
        quickCategory={selectedCategory}
        opportunities={opportunities}
        onApply={(next) => {
          setFilters(next);
          setShowFiltersPage(false);
        }}
        onClose={() => setShowFiltersPage(false)}
      />

      {showProModal && <ZaviiProModal onClose={() => setShowProModal(false)} />}

      {showSignInModal && (
        <SignInModal
          onSignedIn={(email) => {
            const nextSession = buildMockSession('returning-business-agent', {
              email,
            });
            setSignedInContact(nextSession.businessName || email);
            setSession(nextSession);
          }}
          onStartSignUp={() => setView('business-onboarding')}
          onClose={() => setShowSignInModal(false)}
        />
      )}

      {sharedModals}
    </div>
  );
}
