import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Car,
  FileText,
  HelpCircle,
  Link2,
  Plus,
  RefreshCw,
  User,
  X,
} from 'lucide-react';
import { ZaviiLogo } from './ZaviiLogo';
import { UniformRequestCard } from './LeadCard';
import { ProfileHub } from './profile/ProfileHub';
import {
  AgentConnection,
  AuthSession,
  ConnectionMilestone,
  ConsumerOffer,
  ConsumerRequest,
  ProfileSectionId,
  RequestLifecycleStatus,
  ZaviiNotification,
} from '../types/leads';
import { useActionFeedback } from './feedback/ActionFeedback';
import { useLegal } from '../context/LegalContext';
import { RequestDetailView } from './requests/RequestDetailAndEdit';
import {
  CounterofferPayload,
  OfferDetailModel,
  OfferDetailsAndNegotiation,
} from './offers/OfferDetailsAndNegotiation';
import {
  NotificationCentre,
  UnavailableDestinationNotice,
} from './notifications/NotificationCentre';
import {
  ConnectionCompensationAction,
  ConnectionsWorkspace,
} from './opportunities/OfferAndConnectionViews';
import {
  formatCompensationValue,
  formatConditionLabel,
  formatPaidByLabel,
} from './common/OpportunityTermsFields';
import {
  AccessRestrictionBanner,
  CardListSkeleton,
  DevStatePreviewMenu,
  EmptyStateCard,
  ErrorStateCard,
  UnavailableContentCard,
} from './feedback/StatePrimitives';
import { resolvePublicBusinessProfileByName } from '../data/businessProfiles';

interface ConsumerDashboardProps {
  session: AuthSession;
  requests: ConsumerRequest[];
  offers: ConsumerOffer[];
  connections: AgentConnection[];
  notifications: ZaviiNotification[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onDismissNotification: (id: string) => void;
  onUndoDismissNotification: (id: string) => void;
  onRestoreDismissedNotifications: () => void;
  onAcceptOffer: (offer: ConsumerOffer) => void;
  onDeclineOffer: (offerId: string) => void;
  onWithdrawOffer: (offerId: string) => void;
  onCounterOffer: (offerId: string, payload: CounterofferPayload) => void;
  onUpdateRequest: (updated: ConsumerRequest) => void;
  onPauseRequest: (reqId: string) => void;
  onReactivateRequest: (reqId: string) => void;
  onRenewRequest: (reqId: string, days?: number) => void;
  onCloseRequest: (reqId: string) => void;
  onDeleteRequest: (reqId: string) => void;
  onUpdateMilestone: (connId: string, milestone: ConnectionMilestone) => void;
  onUpdateConnectionCompensation?: (
    connId: string,
    payload: ConnectionCompensationAction
  ) => void;
  onCompleteTransaction: (connId: string) => void;
  onReportConnectionIssue?: (connId: string, reason: string) => void;
  onCancelConnection: (connId: string) => void;
  onUpdateSession: (patch: Partial<AuthSession>) => void;
  canCreateNewSubmission?: boolean;
  onRequireBusinessUpgrade?: () => void;
  onStartFindCar: () => void;
  onStartSellCar: () => void;
  onSwitchToAgent: () => void;
  onLogout: () => void;
  onOpenHelp: () => void;
  onReplayTour?: () => void;
  requestedTab?: {
    tab: 'requests' | 'offers' | 'connections' | 'profile';
    clearDetails?: boolean;
    nonce: number;
  } | null;
  onInspectBusinessProfile?: (
    businessName: string,
    offerContext?: ConsumerOffer
  ) => void;
  onViewContextChange?: (ctx: {
    tab: 'requests' | 'offers' | 'connections' | 'profile';
    activeRequestId: string | null;
    activeOfferId: string | null;
    activeConnectionId: string | null;
    showNotifications: boolean;
  }) => void;
}

type ConsumerTab = 'requests' | 'offers' | 'connections' | 'profile';
type OfferFilterKey =
  | 'All'
  | 'Action needed'
  | 'Counteroffer Sent'
  | 'Accepted'
  | 'Declined'
  | 'Withdrawn';

const REQUEST_FILTERS: ('All' | RequestLifecycleStatus)[] = [
  'All',
  'Active',
  'Paused',
  'Expired',
  'Closed',
];

const OFFER_FILTERS: OfferFilterKey[] = [
  'All',
  'Action needed',
  'Counteroffer Sent',
  'Accepted',
  'Declined',
  'Withdrawn',
];

export const ConsumerDashboard: React.FC<ConsumerDashboardProps> = ({
  session,
  requests,
  offers,
  connections,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onDismissNotification,
  onUndoDismissNotification,
  onRestoreDismissedNotifications,
  onAcceptOffer,
  onDeclineOffer,
  onWithdrawOffer,
  onCounterOffer,
  onUpdateRequest,
  onPauseRequest,
  onReactivateRequest,
  onRenewRequest,
  onCloseRequest,
  onDeleteRequest,
  onUpdateMilestone,
  onUpdateConnectionCompensation,
  onCompleteTransaction,
  onReportConnectionIssue,
  onCancelConnection,
  onUpdateSession,
  canCreateNewSubmission = true,
  onRequireBusinessUpgrade,
  onStartFindCar,
  onStartSellCar,
  onSwitchToAgent,
  onLogout,
  onOpenHelp,
  onReplayTour,
  requestedTab = null,
  onInspectBusinessProfile,
  onViewContextChange,
}) => {
  const [activeTab, setActiveTab] = useState<ConsumerTab>('offers');
  const [requestFilter, setRequestFilter] = useState<
    'All' | RequestLifecycleStatus
  >('All');
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null
  );
  const [offerFilter, setOfferFilter] = useState<OfferFilterKey>('All');
  const [offerRequestFilterId, setOfferRequestFilterId] = useState<
    string | null
  >(null);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(
    null
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showNotificationCentre, setShowNotificationCentre] = useState(false);
  const [unavailableNotice, setUnavailableNotice] =
    useState<UnavailableDestinationNotice | null>(null);
  const [requestedProfileSection, setRequestedProfileSection] = useState<{
    section: ProfileSectionId;
    nonce: number;
  } | null>(null);
  const [isRefreshingFeed, setIsRefreshingFeed] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);

  const { requestConfirmation, showSuccess, closeAll } = useActionFeedback();
  const { openOfferAgreement } = useLegal();

  useEffect(() => {
    if (!requestedTab) return;
    setActiveTab(requestedTab.tab);
    setShowNotificationCentre(false);
    setUnavailableNotice(null);
    if (requestedTab.clearDetails) {
      setSelectedRequestId(null);
      setSelectedOfferId(null);
      setSelectedConnectionId(null);
    }
  }, [requestedTab]);

  useEffect(() => {
    onViewContextChange?.({
      tab: activeTab,
      activeRequestId: selectedRequestId,
      activeOfferId: selectedOfferId,
      activeConnectionId: selectedConnectionId,
      showNotifications: showNotificationCentre,
    });
  }, [
    activeTab,
    selectedRequestId,
    selectedOfferId,
    selectedConnectionId,
    showNotificationCentre,
    onViewContextChange,
  ]);

  const handleGatedFindCar = () => {
    if (!canCreateNewSubmission && onRequireBusinessUpgrade) {
      onRequireBusinessUpgrade();
      return;
    }
    onStartFindCar();
  };

  const handleGatedSellCar = () => {
    if (!canCreateNewSubmission && onRequireBusinessUpgrade) {
      onRequireBusinessUpgrade();
      return;
    }
    onStartSellCar();
  };

  // PHASE 2 (Zo): Replace timed refresh with real API fetch + error handling.
  const handleRefreshWorkspace = () => {
    setFeedError(null);
    setIsRefreshingFeed(true);
    setTimeout(() => setIsRefreshingFeed(false), 450);
  };

  // PHASE 2 (Zo): Dev/preview-only state demonstrators (hidden in production builds).
  const handlePreviewFeedLoading = () => {
    setFeedError(null);
    setIsRefreshingFeed(true);
  };

  const handlePreviewFeedError = () => {
    setIsRefreshingFeed(false);
    setFeedError('Unable to load your updates. Check your connection and try again.');
  };

  const activeNotifications = useMemo(
    () => notifications.filter((n) => !n.dismissed),
    [notifications]
  );
  const totalUnreadNotifications = useMemo(
    () => activeNotifications.filter((n) => !n.isRead).length,
    [activeNotifications]
  );
  const unreadRequestsCount = useMemo(
    () =>
      activeNotifications.filter((n) => !n.isRead && n.category === 'requests')
        .length,
    [activeNotifications]
  );
  const unreadOffersCount = useMemo(
    () =>
      activeNotifications.filter((n) => !n.isRead && n.category === 'offers')
        .length,
    [activeNotifications]
  );
  const unreadConnectionsCount = useMemo(
    () =>
      activeNotifications.filter(
        (n) => !n.isRead && n.category === 'connections'
      ).length,
    [activeNotifications]
  );

  const handleTabSelect = (tab: ConsumerTab) => {
    setActiveTab(tab);
    setShowNotificationCentre(false);
    setUnavailableNotice(null);
    if (tab !== 'requests') setSelectedRequestId(null);
    if (tab !== 'offers') setSelectedOfferId(null);
    if (tab !== 'connections') setSelectedConnectionId(null);
    if (tab !== 'profile') setRequestedProfileSection(null);
  };

  const handleOpenNotifications = () => {
    setUnavailableNotice(null);
    setShowNotificationCentre(true);
  };

  const handleOpenNotification = (notif: ZaviiNotification) => {
    onMarkNotificationRead(notif.id);
    setUnavailableNotice(null);

    const dest = notif.destination;
    if (!dest) {
      setShowNotificationCentre(false);
      return;
    }

    if (dest.targetTab === 'requests') {
      if (dest.targetId) {
        const req = requests.find((r) => r.id === dest.targetId);
        if (!req) {
          setUnavailableNotice({
            notificationId: notif.id,
            title: 'Request no longer available',
            reason:
              dest.unavailableReason ||
              'This request was deleted or is no longer available.',
            fallbackLabel: 'View my requests',
            onFallback: () => {
              setShowNotificationCentre(false);
              setActiveTab('requests');
              setSelectedRequestId(null);
            },
          });
          return;
        }
        setShowNotificationCentre(false);
        setActiveTab('requests');
        setSelectedRequestId(req.id);
        return;
      }
      setShowNotificationCentre(false);
      setActiveTab('requests');
      setSelectedRequestId(null);
      return;
    }

    if (dest.targetTab === 'offers') {
      if (dest.targetId) {
        const off = offers.find((o) => o.id === dest.targetId);
        if (!off) {
          setUnavailableNotice({
            notificationId: notif.id,
            title: 'Offer no longer available',
            reason:
              dest.unavailableReason ||
              'This offer was removed or is no longer available.',
            fallbackLabel: 'Browse offers',
            onFallback: () => {
              setShowNotificationCentre(false);
              setActiveTab('offers');
              setSelectedOfferId(null);
            },
          });
          return;
        }
        setShowNotificationCentre(false);
        setOfferFilter('All');
        setOfferRequestFilterId(null);
        setActiveTab('offers');
        setSelectedOfferId(off.id);
        return;
      }
      setShowNotificationCentre(false);
      setActiveTab('offers');
      setSelectedOfferId(null);
      return;
    }

    if (dest.targetTab === 'connections') {
      if (dest.targetId) {
        const conn = connections.find((c) => c.id === dest.targetId);
        if (!conn) {
          setUnavailableNotice({
            notificationId: notif.id,
            title: 'Connection no longer available',
            reason:
              dest.unavailableReason ||
              'This connection has ended or is no longer active.',
            fallbackLabel: 'View connections',
            onFallback: () => {
              setShowNotificationCentre(false);
              setActiveTab('connections');
              setSelectedConnectionId(null);
            },
          });
          return;
        }
        setShowNotificationCentre(false);
        setActiveTab('connections');
        setSelectedConnectionId(conn.id);
        return;
      }
      setShowNotificationCentre(false);
      setActiveTab('connections');
      setSelectedConnectionId(null);
      return;
    }

    if (dest.targetTab === 'profile') {
      setShowNotificationCentre(false);
      setActiveTab('profile');
      if (dest.profileSection) {
        setRequestedProfileSection({
          section: dest.profileSection,
          nonce: Date.now(),
        });
      }
    }
  };

  const toggleCompare = (offerId: string) => {
    setCompareIds((prev) =>
      prev.includes(offerId)
        ? prev.filter((id) => id !== offerId)
        : prev.length < 3
        ? [...prev, offerId]
        : prev
    );
  };

  const comparedOffers = offers.filter((o) => compareIds.includes(o.id));

  const filteredRequests = useMemo(() => {
    if (requestFilter === 'All') return requests;
    return requests.filter((r) => r.status === requestFilter);
  }, [requestFilter, requests]);

  const activeRequestDetail = useMemo(
    () => requests.find((r) => r.id === selectedRequestId) || null,
    [requests, selectedRequestId]
  );

  const activeOfferDetail = useMemo(
    () => offers.find((o) => o.id === selectedOfferId) || null,
    [offers, selectedOfferId]
  );

  const filteredOffers = useMemo(() => {
    return offers.filter((o) => {
      if (offerRequestFilterId && o.requestId !== offerRequestFilterId) {
        return false;
      }
      if (offerFilter === 'All') return true;
      if (offerFilter === 'Action needed') {
        return (
          o.status === 'New' ||
          o.status === 'Pending' ||
          o.status === 'Shortlisted' ||
          o.status === 'Counteroffer Received'
        );
      }
      return o.status === offerFilter;
    });
  }, [offerFilter, offerRequestFilterId, offers]);

  const filterRequestLabel = useMemo(() => {
    if (!offerRequestFilterId) return null;
    return requests.find((r) => r.id === offerRequestFilterId)?.title || null;
  }, [offerRequestFilterId, requests]);

  const triggerOfferAgreement = (offer: ConsumerOffer) => {
    const compValue = offer.compensation
      ? formatCompensationValue(offer.compensation)
      : offer.proposedFee || 'Not specified';
    const payerText = offer.compensation?.paidBy
      ? formatPaidByLabel(offer.compensation.paidBy, offer.compensation.paidByCustom)
      : offer.commissionPayer || 'To be agreed';
    const whenText = offer.compensation?.condition
      ? formatConditionLabel(
          offer.compensation.condition,
          offer.compensation.conditionCustom
        )
      : offer.terms || 'To be agreed';

    openOfferAgreement(
      {
        offerId: offer.id,
        referenceId: offer.refCode || offer.requestId.toUpperCase(),
        vehicleTitle: offer.title,
        requestDetails: offer.summary,
        location: offer.location,
        proposedPrice: offer.vehicleOrPlanPrice,
        agreedCommission: compValue,
        commissionPayer: payerText,
        commissionPayableWhen: whenText,
        requesterName:
          session.fullName ||
          (offer.direction === 'seller' ? 'Verified Seller' : 'Verified Buyer'),
        requesterPhone: session.phone,
        agentName: offer.agentName,
        agentPhone: offer.agentPhone,
        actorRole: 'requester',
        direction: offer.direction,
      },
      () => {
        onAcceptOffer(offer);
        showSuccess({
          kind: 'accept-offer',
          title: 'Offer accepted & connected!',
          heroValue: offer.vehicleOrPlanPrice,
          subtitle: `Your Offer Acceptance Agreement is recorded and you're now connected with ${offer.agentName}.`,
          summaryLabel: 'Connected agent',
          summaryTitle: offer.agentName,
          summarySubtitle: `${offer.title} · ${offer.location}`,
          details: [
            {
              label: 'Compensation',
              value: compValue,
              highlight: true,
            },
            { label: 'Phone', value: offer.agentPhone },
          ],
          primaryLabel: 'View Connections',
          onPrimary: () => {
            closeAll();
            setSelectedOfferId(null);
            setSelectedConnectionId(null);
            setActiveTab('connections');
          },
          secondaryLabel: 'Stay on Offers',
          onSecondary: closeAll,
        });
      }
    );
  };

  const navItems: { id: ConsumerTab; label: string; hasUnread?: boolean }[] = [
    {
      id: 'requests',
      label: 'My Requests',
      hasUnread: unreadRequestsCount > 0,
    },
    { id: 'offers', label: 'Offers', hasUnread: unreadOffersCount > 0 },
    {
      id: 'connections',
      label: 'Connections',
      hasUnread: unreadConnectionsCount > 0,
    },
    { id: 'profile', label: 'Profile' },
  ];

  const renderMobileIcon = (id: ConsumerTab) => {
    switch (id) {
      case 'requests':
        return <Car className="w-4 h-4" />;
      case 'offers':
        return <FileText className="w-4 h-4" />;
      case 'connections':
        return <Link2 className="w-4 h-4" />;
      case 'profile':
        return <User className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#0F1633] pb-20 sm:pb-6 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-[#E7EAF2]">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 lg:gap-9 h-full min-w-0">
            <ZaviiLogo size="sm" />
            <nav className="hidden sm:flex items-center gap-5 lg:gap-6 h-full">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-tour={`consumer-nav-${item.id}`}
                    onClick={() => handleTabSelect(item.id)}
                    className={`relative h-full inline-flex items-center text-[13.5px] whitespace-nowrap cursor-pointer transition-colors ${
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
            <button
              type="button"
              data-tour="consumer-new-request"
              onClick={session.role === 'seller' ? handleGatedSellCar : handleGatedFindCar}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {session.role === 'seller' ? 'Sell my car' : 'New request'}
            </button>

            {/* Notification Bell (Mobile & Desktop) */}
            <button
              type="button"
              data-tour="consumer-notifications-btn"
              onClick={() =>
                showNotificationCentre
                  ? setShowNotificationCentre(false)
                  : handleOpenNotifications()
              }
              aria-label={`Notifications${
                totalUnreadNotifications > 0
                  ? ` (${totalUnreadNotifications} unread)`
                  : ''
              }`}
              className={`relative w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                showNotificationCentre
                  ? 'bg-[#0F1633] text-white'
                  : 'bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633]'
              }`}
            >
              <Bell className="w-[17px] h-[17px]" strokeWidth={1.9} />
              {totalUnreadNotifications > 0 && (
                <span
                  aria-label="Unread notifications"
                  className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#118C5B] text-white text-[9.5px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white"
                >
                  {totalUnreadNotifications > 9 ? '9+' : totalUnreadNotifications}
                </span>
              )}
            </button>

            {/* Help Icon right next to Bell */}
            <button
              type="button"
              onClick={onOpenHelp}
              aria-label="Need a hand? Open help"
              title="Need a hand?"
              className="flex w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              <HelpCircle className="w-[17px] h-[17px]" strokeWidth={1.9} />
            </button>

            {/* Web User Icon + Name */}
            <button
              type="button"
              onClick={() => handleTabSelect('profile')}
              className="hidden sm:inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[13px] font-medium cursor-pointer transition-colors"
            >
              <span className="w-7 h-7 rounded-full bg-[#0F1633] text-white flex items-center justify-center shrink-0">
                <User className="w-3.5 h-3.5" strokeWidth={2} />
              </span>
              <span className="max-w-[140px] truncate">
                {session.fullName || 'Account'}
              </span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="sm:hidden px-3.5 py-1.5 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[12px] font-medium cursor-pointer"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8">
        {showNotificationCentre ? (
          <NotificationCentre
            notifications={notifications}
            backLabel={`Back to ${
              activeTab === 'requests'
                ? 'My Requests'
                : activeTab === 'offers'
                ? 'Offers'
                : activeTab === 'connections'
                ? 'Connections'
                : 'Profile'
            }`}
            showWalletFilter={false}
            unavailableNotice={unavailableNotice}
            onDismissUnavailableNotice={() => setUnavailableNotice(null)}
            onBack={() => {
              setShowNotificationCentre(false);
              setUnavailableNotice(null);
            }}
            onOpenNotification={handleOpenNotification}
            onMarkAsRead={onMarkNotificationRead}
            onMarkAllAsRead={onMarkAllNotificationsRead}
            onDismissNotification={onDismissNotification}
            onUndoDismiss={onUndoDismissNotification}
            onRestoreAllDismissed={onRestoreDismissedNotifications}
            onOpenPreferences={() => {
              setShowNotificationCentre(false);
              setActiveTab('profile');
              setRequestedProfileSection({
                section: 'notifications',
                nonce: Date.now(),
              });
            }}
          />
        ) : (
          <>
        {session.accountType === 'PERSONAL' && (
          <div className="max-w-3xl mb-4 rounded-[18px] bg-white border border-[#E7EAF2] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-[12.5px] text-[#4C5570]">
              <span className="font-semibold text-[#0F1633]">Personal Account</span>
              {session.personalParticipation?.referenceCode && (
                <span className="tabular-nums text-[#6E758A]">
                  {' '}
                  · Ref {session.personalParticipation.referenceCode}
                </span>
              )}
              <span className="hidden sm:inline">
                {' '}
                · Single-submission access (edit or manage anytime)
              </span>
            </div>
            <button
              type="button"
              onClick={onRequireBusinessUpgrade || onSwitchToAgent}
              className="text-[12px] font-semibold text-[#0E7A50] hover:underline cursor-pointer"
            >
              Upgrade to Business Account →
            </button>
          </div>
        )}

        {session.accountStatus && session.accountStatus !== 'active' && (
          <div className="max-w-3xl mb-4">
            <AccessRestrictionBanner
              kind={
                session.accountStatus === 'suspended'
                  ? 'suspended'
                  : session.accountStatus === 'restricted'
                  ? 'restricted'
                  : 'unverified'
              }
              description={session.restrictionReason}
              actionLabel={
                session.accountStatus === 'unverified'
                  ? 'Verify account'
                  : 'Contact support'
              }
              onAction={() => {
                if (session.accountStatus === 'unverified') {
                  setActiveTab('profile');
                  setRequestedProfileSection({
                    section: 'verification',
                    nonce: Date.now(),
                  });
                } else {
                  onOpenHelp();
                }
              }}
            />
          </div>
        )}

        {/* MY REQUESTS */}
        {activeTab === 'requests' && selectedRequestId && !activeRequestDetail && (
          <UnavailableContentCard
            title="Request no longer available"
            description="This request was deleted or is no longer available."
            backLabel="Back to My Requests"
            onBack={() => setSelectedRequestId(null)}
          />
        )}

        {activeTab === 'requests' && activeRequestDetail && (
          <RequestDetailView
            request={activeRequestDetail}
            offersForRequest={offers.filter(
              (o) => o.requestId === activeRequestDetail.id
            )}
            onBack={() => setSelectedRequestId(null)}
            onUpdateRequest={onUpdateRequest}
            onPauseRequest={onPauseRequest}
            onReactivateRequest={onReactivateRequest}
            onRenewRequest={onRenewRequest}
            onCloseRequest={onCloseRequest}
            onDeleteRequest={(id) => {
              onDeleteRequest(id);
              setSelectedRequestId(null);
            }}
            onViewOffersForRequest={(reqId) => {
              setOfferRequestFilterId(reqId);
              setOfferFilter('All');
              setSelectedRequestId(null);
              setSelectedOfferId(null);
              setActiveTab('offers');
            }}
            onInspectBusinessProfile={onInspectBusinessProfile}
          />
        )}

        {activeTab === 'requests' && !activeRequestDetail && (
          <section data-tour="consumer-requests-list" className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
                  My Requests
                </h1>
                <p className="text-[13px] text-[#6E758A] mt-0.5">
                  View and update your car requests here.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRefreshWorkspace}
                  disabled={isRefreshingFeed}
                  aria-label="Refresh requests"
                  title="Refresh requests"
                  className="w-9 h-9 rounded-full bg-white border border-[#DCE0EE] hover:bg-[#F8F9FC] text-[#0F1633] flex items-center justify-center cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingFeed ? 'animate-spin' : ''}`} />
                </button>
                <DevStatePreviewMenu
                  size="md"
                  onPreviewLoading={handlePreviewFeedLoading}
                  onPreviewError={handlePreviewFeedError}
                  onReset={handleRefreshWorkspace}
                />
                <button
                  type="button"
                  data-tour="consumer-new-request"
                  onClick={handleGatedFindCar}
                  className="px-4 py-2 rounded-full bg-[#0F1633] text-white text-[12.5px] font-medium hover:bg-[#1B254F] cursor-pointer"
                >
                  + Find a Car
                </button>
                <button
                  type="button"
                  data-tour="consumer-sell-car-btn"
                  onClick={handleGatedSellCar}
                  className="px-4 py-2 rounded-full bg-white border border-[#DCE0EE] text-[#0F1633] text-[12.5px] font-medium hover:bg-[#F8F9FC] cursor-pointer"
                >
                  + Sell My Car
                </button>
              </div>
            </div>

            {/* Lifecycle Status Pills */}
            <div className="flex flex-wrap gap-1.5">
              {REQUEST_FILTERS.map((status) => {
                const active = requestFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setRequestFilter(status)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F1633] text-white'
                        : 'bg-white border border-[#E7EAF2] text-[#6E758A] hover:text-[#0F1633]'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            {isRefreshingFeed ? (
              <CardListSkeleton count={3} />
            ) : feedError ? (
              <ErrorStateCard
                title="Couldn't load your requests"
                description={feedError}
                onRetry={handleRefreshWorkspace}
              />
            ) : filteredRequests.length === 0 ? (
              <EmptyStateCard
                icon={<Car className="w-5 h-5" />}
                title={
                  requests.length === 0
                    ? 'No requests yet'
                    : `No ${requestFilter.toLowerCase()} requests`
                }
                description={
                  requests.length === 0
                    ? 'Submit a buyer request or list a car to receive offers from verified agents.'
                    : 'No requests match this status filter.'
                }
                primaryLabel={
                  requests.length === 0 ? 'Find a Car' : 'Show all requests'
                }
                onPrimary={
                  requests.length === 0
                    ? handleGatedFindCar
                    : () => setRequestFilter('All')
                }
                secondaryLabel={
                  requests.length === 0 ? 'Sell My Car' : undefined
                }
                onSecondary={requests.length === 0 ? handleGatedSellCar : undefined}
              />
            ) : (
              <div className="space-y-3.5">
                {filteredRequests.map((req) => {
                  const reqOffersCount = offers.filter(
                    (o) => o.requestId === req.id
                  ).length;
                  const badgeLabel =
                    req.status === 'Active' && req.approachingExpiry
                      ? 'Expiring soon'
                      : req.status;

                  return (
                    <UniformRequestCard
                      key={req.id}
                      title={req.title}
                      badgeText={badgeLabel}
                      badgeHighlight={
                        req.status === 'Active' && !req.approachingExpiry
                      }
                      leftPrimary={req.budgetOrPrice}
                      leftLabel={
                        req.direction === 'seller' ? 'Asking price' : 'Buyer budget'
                      }
                      leftSecondary={req.location}
                      centerValue={req.expiresAtLabel}
                      centerLabel="Time left"
                      rightPrimary={String(reqOffersCount)}
                      rightLabel="Offers"
                      rightSecondary={
                        req.direction === 'seller' ? 'Sell My Car' : 'Find a Car'
                      }
                      verified
                      verifiedLabel="Verified"
                      footerBold={req.location}
                      footerMuted={req.refCode || req.createdAt}
                      secondaryAction={
                        req.status === 'Expired' ? (
                          <button
                            type="button"
                            onClick={() =>
                              requestConfirmation({
                                kind: 'renew-request',
                                title: 'Renew expired request?',
                                description: `Reopen ${req.title} as Active for 7 days.`,
                                primaryLabel: 'Renew 7 Days',
                                secondaryLabel: 'Cancel',
                                onConfirm: async () => {
                                  await new Promise((r) => setTimeout(r, 220));
                                  onRenewRequest(req.id, 7);
                                  return {
                                    status: 'success',
                                    success: {
                                      kind: 'renew-request',
                                      title: 'Request renewed',
                                      subtitle: `${req.title} is Active for 7 days.`,
                                      summaryLabel: 'Renewed request',
                                      summaryTitle: req.title,
                                      summarySubtitle: `${req.budgetOrPrice} · ${req.location}`,
                                      primaryLabel: 'Done',
                                      onPrimary: closeAll,
                                    },
                                  };
                                },
                              })
                            }
                            className="text-[12px] font-semibold text-[#118C5B] hover:underline cursor-pointer whitespace-nowrap"
                          >
                            Renew
                          </button>
                        ) : req.status === 'Paused' ? (
                          <button
                            type="button"
                            onClick={() =>
                              requestConfirmation({
                                kind: 'reactivate-request',
                                title: 'Reactivate request?',
                                description: `${req.title} will become Active and accept new offers.`,
                                primaryLabel: 'Reactivate',
                                secondaryLabel: 'Cancel',
                                onConfirm: async () => {
                                  await new Promise((r) => setTimeout(r, 220));
                                  onReactivateRequest(req.id);
                                  return {
                                    status: 'success',
                                    success: {
                                      kind: 'reactivate-request',
                                      title: 'Request reactivated',
                                      subtitle: 'Your request is Active again.',
                                      primaryLabel: 'Done',
                                      onPrimary: closeAll,
                                    },
                                  };
                                },
                              })
                            }
                            className="text-[12px] font-semibold text-[#118C5B] hover:underline cursor-pointer whitespace-nowrap"
                          >
                            Reactivate
                          </button>
                        ) : undefined
                      }
                      ctaLabel="Manage"
                      ctaHighlight={req.status === 'Active'}
                      onCtaClick={() => setSelectedRequestId(req.id)}
                    />
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* PERSONALISED OFFERS & OFFER DETAILS */}
        {activeTab === 'offers' && selectedOfferId && !activeOfferDetail && (
          <UnavailableContentCard
            title="Offer no longer available"
            description="This offer was removed or is no longer active."
            backLabel="Back to Offers"
            onBack={() => setSelectedOfferId(null)}
          />
        )}

        {activeTab === 'offers' && activeOfferDetail && (
          <OfferDetailsAndNegotiation
            offer={
              {
                id: activeOfferDetail.id,
                refCode: activeOfferDetail.refCode,
                requestId: activeOfferDetail.requestId,
                requestRefCode: activeOfferDetail.requestId.toUpperCase(),
                requestTitle:
                  activeOfferDetail.requestTitle || activeOfferDetail.title,
                direction: activeOfferDetail.direction,
                location: activeOfferDetail.location,
                title: activeOfferDetail.title,
                summary: activeOfferDetail.summary,
                sourcingMethod: activeOfferDetail.sourcingMethod,
                proposedPrice: activeOfferDetail.vehicleOrPlanPrice,
                proposedCommission: activeOfferDetail.compensation
                  ? formatCompensationValue(activeOfferDetail.compensation)
                  : activeOfferDetail.proposedFee || 'Not specified',
                commissionPayer: activeOfferDetail.commissionPayer,
                representation: activeOfferDetail.representation,
                vehicleOwnership: activeOfferDetail.vehicleOwnership,
                compensation: activeOfferDetail.compensation,
                compensationStatus: activeOfferDetail.compensationStatus,
                terms: activeOfferDetail.terms,
                timeline: activeOfferDetail.timeline,
                submittedAt: activeOfferDetail.submittedAt || 'Recently',
                counterpartyName: activeOfferDetail.agentName,
                counterpartyBadge: activeOfferDetail.agentBadge,
                counterpartyRoleLabel: 'Verified Agent',
                status: activeOfferDetail.status,
                awaitingActionFrom: activeOfferDetail.awaitingActionFrom,
                negotiationHistory: activeOfferDetail.negotiationHistory,
              } satisfies OfferDetailModel
            }
            viewerRole="requester"
            hasConnection={connections.length > 0}
            accountStatus={session.accountStatus || 'active'}
            counterpartyIsBusiness={Boolean(
              resolvePublicBusinessProfileByName(activeOfferDetail.agentName)
            )}
            counterpartyProfile={resolvePublicBusinessProfileByName(
              activeOfferDetail.agentName
            )}
            onViewCounterpartyProfile={
              onInspectBusinessProfile
                ? () =>
                    onInspectBusinessProfile(
                      activeOfferDetail.agentName,
                      activeOfferDetail
                    )
                : undefined
            }
            onResolveRestriction={() => {
              setSelectedOfferId(null);
              if (session.accountStatus === 'unverified') {
                setActiveTab('profile');
                setRequestedProfileSection({
                  section: 'verification',
                  nonce: Date.now(),
                });
              } else {
                onOpenHelp();
              }
            }}
            onBack={() => setSelectedOfferId(null)}
            onAcceptOffer={() => triggerOfferAgreement(activeOfferDetail)}
            onDeclineOffer={() => onDeclineOffer(activeOfferDetail.id)}
            onWithdrawOffer={() => onWithdrawOffer(activeOfferDetail.id)}
            onSubmitCounteroffer={(payload) =>
              onCounterOffer(activeOfferDetail.id, payload)
            }
            onViewConnection={() => {
              const matched = connections.find(
                (c) =>
                  c.title === activeOfferDetail.title ||
                  c.partyName === activeOfferDetail.agentName
              );
              setSelectedOfferId(null);
              setActiveTab('connections');
              setSelectedConnectionId(matched?.id || null);
            }}
          />
        )}

        {activeTab === 'offers' && !activeOfferDetail && (
          <section data-tour="consumer-offers-list" className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
                  Personalised Offers
                </h1>
                <p className="text-[13px] text-[#6E758A] mt-0.5">
                  Review offers, suggest new terms, or accept to get connected.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {filterRequestLabel && (
                  <button
                    type="button"
                    onClick={() => setOfferRequestFilterId(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8FAF3] border border-[#66F7C2] text-[#0F1633] text-[11.5px] font-semibold cursor-pointer"
                  >
                    <span>{filterRequestLabel}</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRefreshWorkspace}
                  disabled={isRefreshingFeed}
                  aria-label="Refresh offers"
                  title="Refresh offers"
                  className="w-9 h-9 rounded-full bg-white border border-[#DCE0EE] hover:bg-[#F8F9FC] text-[#0F1633] flex items-center justify-center cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingFeed ? 'animate-spin' : ''}`} />
                </button>
                <DevStatePreviewMenu
                  size="md"
                  onPreviewLoading={handlePreviewFeedLoading}
                  onPreviewError={handlePreviewFeedError}
                  onReset={handleRefreshWorkspace}
                />
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {OFFER_FILTERS.map((f) => {
                const active = offerFilter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setOfferFilter(f)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F1633] text-white'
                        : 'bg-white border border-[#E7EAF2] text-[#6E758A] hover:text-[#0F1633]'
                    }`}
                  >
                    {f}
                  </button>
                );
              })}
            </div>

            {comparedOffers.length >= 2 && (
              <div className="bg-white rounded-[20px] border border-[#0F1633] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[14px] font-semibold text-[#0F1633]">
                    Comparing {comparedOffers.length} offers
                  </h2>
                  <button
                    type="button"
                    onClick={() => setCompareIds([])}
                    className="text-[12px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    Clear comparison
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {comparedOffers.map((co) => (
                    <div
                      key={co.id}
                      className="rounded-xl bg-[#F8F9FC] border border-[#E7EAF2] p-3.5 text-[12.5px] space-y-1.5"
                    >
                      {onInspectBusinessProfile ? (
                        <button
                          type="button"
                          onClick={() => onInspectBusinessProfile(co.agentName, co)}
                          className="font-semibold text-[#0F1633] hover:text-[#118C5B] hover:underline text-left cursor-pointer"
                        >
                          {co.agentName}
                        </button>
                      ) : (
                        <div className="font-semibold text-[#0F1633]">
                          {co.agentName}
                        </div>
                      )}
                      <div className="text-[#0F1633]">{co.title}</div>
                      <div className="flex justify-between pt-1 border-t border-[#E7EAF2]">
                        <span className="text-[#6E758A]">Price</span>
                        <span className="font-semibold tabular-nums">
                          {co.vehicleOrPlanPrice}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6E758A]">Compensation</span>
                        <span className="font-semibold tabular-nums">
                          {co.compensation
                            ? formatCompensationValue(co.compensation)
                            : co.proposedFee || 'Not specified'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6E758A]">Timeline</span>
                        <span className="font-medium">{co.timeline}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isRefreshingFeed ? (
              <CardListSkeleton count={3} />
            ) : feedError ? (
              <ErrorStateCard
                title="Couldn't load offers"
                description={feedError}
                onRetry={handleRefreshWorkspace}
              />
            ) : filteredOffers.length === 0 ? (
              <EmptyStateCard
                icon={<FileText className="w-5 h-5" />}
                title={
                  offers.length === 0 ? 'No offers yet' : 'No matching offers'
                }
                description={
                  offers.length === 0
                    ? 'Offers from verified agents will appear here once your request is live.'
                    : offerRequestFilterId
                    ? 'No offers yet for this request. Verified agents will appear here once they respond.'
                    : 'No offers match the selected status filter.'
                }
                primaryLabel={
                  offers.length === 0 ? 'Find a Car' : 'Show all offers'
                }
                onPrimary={
                  offers.length === 0
                    ? handleGatedFindCar
                    : () => {
                        setOfferRequestFilterId(null);
                        setOfferFilter('All');
                      }
                }
              />
            ) : (
              <div className="space-y-3.5">
                {filteredOffers.map((offer) => {
                  const isCompared = compareIds.includes(offer.id);
                  const isAccepted = offer.status === 'Accepted';
                  const isActionRequired =
                    offer.status === 'New' ||
                    offer.status === 'Pending' ||
                    offer.status === 'Shortlisted' ||
                    offer.status === 'Counteroffer Received';

                  return (
                    <UniformRequestCard
                      key={offer.id}
                      title={offer.title}
                      badgeText={offer.status}
                      badgeHighlight={isAccepted || offer.status === 'Counteroffer Received'}
                      leftPrimary={offer.vehicleOrPlanPrice}
                      leftLabel={
                        offer.direction === 'seller'
                          ? 'Target price'
                          : 'Offer price'
                      }
                      leftSecondary={offer.location}
                      centerValue={offer.timeline}
                      centerLabel={
                        offer.negotiationHistory &&
                        offer.negotiationHistory.length > 1
                          ? `${offer.negotiationHistory.length} rounds`
                          : 'Turnaround'
                      }
                      rightPrimary={
                        offer.compensation
                          ? formatCompensationValue(offer.compensation)
                          : offer.proposedFee || 'Not specified'
                      }
                      rightLabel="Compensation"
                      rightSecondary={
                        offer.compensation?.paidBy
                          ? `Paid by ${formatPaidByLabel(
                              offer.compensation.paidBy,
                              offer.compensation.paidByCustom
                            )}`
                          : offer.commissionPayer
                          ? `Paid by ${offer.commissionPayer}`
                          : offer.compensation?.type === 'none'
                          ? 'No fee proposed'
                          : 'To be agreed'
                      }
                      verified
                      verifiedLabel="Verified"
                      footerBold={offer.agentName}
                      onFooterBoldClick={
                        onInspectBusinessProfile
                          ? () => onInspectBusinessProfile(offer.agentName, offer)
                          : undefined
                      }
                      footerMuted={offer.refCode || offer.location}
                      secondaryAction={
                        isActionRequired ? (
                          <button
                            type="button"
                            onClick={() => toggleCompare(offer.id)}
                            className={`text-[12px] font-medium cursor-pointer whitespace-nowrap ${
                              isCompared
                                ? 'text-[#118C5B] font-semibold'
                                : 'text-[#6E758A] hover:text-[#0F1633]'
                            }`}
                          >
                            {isCompared ? '✓ Comparing' : '+ Compare'}
                          </button>
                        ) : undefined
                      }
                      ctaLabel={
                        offer.status === 'Counteroffer Received'
                          ? 'Respond'
                          : isActionRequired
                          ? 'Review offer'
                          : isAccepted
                          ? 'View terms'
                          : 'View details'
                      }
                      ctaHighlight={
                        isAccepted || offer.status === 'Counteroffer Received'
                      }
                      onCtaClick={() => setSelectedOfferId(offer.id)}
                    />
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* CONNECTIONS */}
        {activeTab === 'connections' && (
          <ConnectionsWorkspace
            connections={connections}
            selectedConnectionId={selectedConnectionId}
            viewerRole="consumer"
            accountStatus={session.accountStatus || 'active'}
            onResolveRestriction={() => {
              if (session.accountStatus === 'unverified') {
                setActiveTab('profile');
                setRequestedProfileSection({
                  section: 'verification',
                  nonce: Date.now(),
                });
              } else {
                onOpenHelp();
              }
            }}
            onSelectConnection={setSelectedConnectionId}
            onUpdateMilestone={onUpdateMilestone}
            onUpdateConnectionCompensation={onUpdateConnectionCompensation}
            onMarkVehicleCompleted={onCompleteTransaction}
            onReportIssue={(connId, reason) =>
              onReportConnectionIssue?.(connId, reason)
            }
            onCancelConnection={onCancelConnection}
            onBackToOpportunities={() => handleTabSelect('offers')}
            onViewPartyProfile={
              onInspectBusinessProfile
                ? (partyName) => onInspectBusinessProfile(partyName)
                : undefined
            }
          />
        )}

        {/* PROFILE & ACCOUNT MANAGEMENT */}
        {activeTab === 'profile' && (
          <ProfileHub
            key={`${session.role}:${session.email || session.fullName}`}
            session={session}
            requestedSection={requestedProfileSection}
            onUpdateSession={onUpdateSession}
            onSwitchToAgent={onSwitchToAgent}
            onReplayTour={onReplayTour}
            onLogout={onLogout}
          />
        )}
          </>
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile consumer navigation"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E7EAF2] h-16 px-2 grid grid-cols-4 items-center"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-tour={`consumer-nav-${item.id}`}
              onClick={() => handleTabSelect(item.id)}
              className="flex flex-col items-center justify-center gap-0.5 cursor-pointer"
            >
              <span
                className={`relative w-7 h-7 rounded-full flex items-center justify-center ${
                  isActive
                    ? 'bg-[#66F7C2] text-[#0F1633]'
                    : 'text-[#6E758A]'
                }`}
              >
                {renderMobileIcon(item.id)}
                {item.hasUnread && (
                  <span
                    aria-label="New updates"
                    className="absolute bottom-0 left-0 w-2 h-2 rounded-full bg-[#118C5B] ring-2 ring-white"
                  />
                )}
              </span>
              <span
                className={`text-[10px] truncate max-w-full ${
                  isActive
                    ? 'font-semibold text-[#0F1633]'
                    : 'font-medium text-[#6E758A]'
                }`}
              >
                {item.id === 'requests'
                  ? 'Requests'
                  : item.id === 'offers'
                  ? 'Offers'
                  : item.id === 'connections'
                  ? 'Connections'
                  : 'Profile'}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
