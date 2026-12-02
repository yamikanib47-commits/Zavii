import React, { useMemo, useState } from 'react';
import {
  Bell,
  Car,
  FileText,
  HelpCircle,
  Link2,
  MessageCircle,
  Phone,
  Plus,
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
import { CONNECTION_MILESTONES } from '../data/leads';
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
  onCompleteTransaction: (connId: string) => void;
  onCancelConnection: (connId: string) => void;
  onUpdateSession: (patch: Partial<AuthSession>) => void;
  onStartFindCar: () => void;
  onStartSellCar: () => void;
  onSwitchToAgent: () => void;
  onLogout: () => void;
  onOpenHelp: () => void;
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
  onCompleteTransaction,
  onCancelConnection,
  onUpdateSession,
  onStartFindCar,
  onStartSellCar,
  onSwitchToAgent,
  onLogout,
  onOpenHelp,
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
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showNotificationCentre, setShowNotificationCentre] = useState(false);
  const [unavailableNotice, setUnavailableNotice] =
    useState<UnavailableDestinationNotice | null>(null);
  const [requestedProfileSection, setRequestedProfileSection] = useState<{
    section: ProfileSectionId;
    nonce: number;
  } | null>(null);

  const { requestConfirmation, showSuccess, closeAll } = useActionFeedback();
  const { openOfferAgreement, openDocument } = useLegal();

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
            title: 'Request unavailable',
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
            title: 'Offer unavailable',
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
            title: 'Connection unavailable',
            reason:
              dest.unavailableReason ||
              'This connection is archived or no longer active in your workspace.',
            fallbackLabel: 'View connections',
            onFallback: () => {
              setShowNotificationCentre(false);
              setActiveTab('connections');
            },
          });
          return;
        }
      }
      setShowNotificationCentre(false);
      setActiveTab('connections');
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
    openOfferAgreement(
      {
        offerId: offer.id,
        referenceId: offer.refCode || offer.requestId.toUpperCase(),
        vehicleTitle: offer.title,
        requestDetails: offer.summary,
        location: offer.location,
        proposedPrice: offer.vehicleOrPlanPrice,
        agreedCommission: offer.proposedFee,
        commissionPayer:
          offer.commissionPayer ||
          (offer.direction === 'seller' ? 'Seller' : 'Buyer'),
        commissionPayableWhen:
          offer.terms || 'Upon completion of vehicle sale and handover',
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
              label: 'Agreed commission',
              value: offer.proposedFee,
              highlight: true,
            },
            { label: 'Phone', value: offer.agentPhone },
          ],
          primaryLabel: 'View Connections',
          onPrimary: () => {
            closeAll();
            setSelectedOfferId(null);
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
              onClick={onStartFindCar}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New request
            </button>

            {/* Notification Bell (Mobile & Desktop) */}
            <button
              type="button"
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
              className="hidden sm:flex w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] items-center justify-center cursor-pointer transition-colors shrink-0"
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
        {/* MY REQUESTS */}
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
          />
        )}

        {activeTab === 'requests' && !activeRequestDetail && (
          <section className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
                  My Requests
                </h1>
                <p className="text-[13px] text-[#6E758A] mt-0.5">
                  Manage active, paused, expired, and closed vehicle requests.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onStartFindCar}
                  className="px-4 py-2 rounded-full bg-[#0F1633] text-white text-[12.5px] font-medium hover:bg-[#1B254F] cursor-pointer"
                >
                  + Find a Car
                </button>
                <button
                  type="button"
                  onClick={onStartSellCar}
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

            {filteredRequests.length === 0 ? (
              <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-8 text-center space-y-2">
                <p className="text-[14px] font-semibold text-[#0F1633]">
                  No {requestFilter === 'All' ? '' : requestFilter.toLowerCase() + ' '}
                  requests
                </p>
                <p className="text-[12.5px] text-[#6E758A]">
                  Create a buyer request or submit a vehicle to sell.
                </p>
              </div>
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
                      centerLabel="Validity"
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
                proposedCommission: activeOfferDetail.proposedFee,
                commissionPayer:
                  activeOfferDetail.commissionPayer ||
                  (activeOfferDetail.direction === 'seller'
                    ? 'Seller'
                    : 'Buyer'),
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
            onBack={() => setSelectedOfferId(null)}
            onAcceptOffer={() => triggerOfferAgreement(activeOfferDetail)}
            onDeclineOffer={() => onDeclineOffer(activeOfferDetail.id)}
            onWithdrawOffer={() => onWithdrawOffer(activeOfferDetail.id)}
            onSubmitCounteroffer={(payload) =>
              onCounterOffer(activeOfferDetail.id, payload)
            }
            onViewConnection={() => {
              setSelectedOfferId(null);
              setActiveTab('connections');
            }}
          />
        )}

        {activeTab === 'offers' && !activeOfferDetail && (
          <section className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
                  Personalised Offers
                </h1>
                <p className="text-[13px] text-[#6E758A] mt-0.5">
                  Review agent proposals, counteroffer terms, or accept to connect.
                </p>
              </div>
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
                      <div className="font-semibold text-[#0F1633]">
                        {co.agentName}
                      </div>
                      <div className="text-[#0F1633]">{co.title}</div>
                      <div className="flex justify-between pt-1 border-t border-[#E7EAF2]">
                        <span className="text-[#6E758A]">Price</span>
                        <span className="font-semibold tabular-nums">
                          {co.vehicleOrPlanPrice}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6E758A]">Fee</span>
                        <span className="font-semibold tabular-nums">
                          {co.proposedFee}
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

            {filteredOffers.length === 0 ? (
              <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-8 text-center space-y-2">
                <div className="text-[15px] font-semibold text-[#0F1633]">
                  No available offers
                </div>
                <p className="text-[12.5px] text-[#6E758A] max-w-sm mx-auto">
                  {offerRequestFilterId
                    ? 'There are no offers yet for this request. Verified agents will appear here once they respond.'
                    : 'No offers match the selected status filter.'}
                </p>
                {(offerRequestFilterId || offerFilter !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setOfferRequestFilterId(null);
                      setOfferFilter('All');
                    }}
                    className="mt-2 px-5 py-2 rounded-full bg-[#0F1633] text-white text-[12.5px] font-medium cursor-pointer"
                  >
                    Show all offers
                  </button>
                )}
              </div>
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
                      rightPrimary={offer.proposedFee}
                      rightLabel="Commission"
                      rightSecondary={
                        offer.commissionPayer
                          ? `Paid by ${offer.commissionPayer}`
                          : 'On completion'
                      }
                      verified
                      verifiedLabel="Verified"
                      footerBold={offer.agentName}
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
          <section className="max-w-3xl space-y-4">
            <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
              Connections
            </h1>

            {connections.length === 0 ? (
              <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-8 text-center">
                <p className="text-[14px] font-medium text-[#0F1633]">
                  No active connections yet.
                </p>
                <p className="text-[12.5px] text-[#6E758A] mt-1">
                  Accept an offer to confirm agreement terms and connect directly with an agent.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('offers')}
                  className="mt-4 px-5 py-2 rounded-full bg-[#0F1633] text-white text-[12.5px] font-medium cursor-pointer"
                >
                  Review offers
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {connections.map((conn) => (
                  <div
                    key={conn.id}
                    className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[11.5px] font-semibold text-[#6E758A] tabular-nums">
                          {conn.refCode} · {conn.createdAt}
                        </div>
                        <h3 className="text-[16px] font-semibold text-[#0F1633] mt-0.5">
                          {conn.title}
                        </h3>
                        <div className="text-[12.5px] text-[#6E758A] mt-0.5">
                          {conn.partyName} · {conn.location} · Agreed fee{' '}
                          {conn.agreedFee}
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#66F7C2] text-[#0F1633] text-[11.5px] font-semibold whitespace-nowrap">
                        {conn.milestone}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F0F2F7]">
                      <div className="flex items-center gap-2">
                        <a
                          href={`https://wa.me/${conn.phone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 rounded-full bg-[#0F1633] text-white text-[12px] font-medium inline-flex items-center gap-1.5 hover:bg-[#1B254F]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                        <a
                          href={`tel:${conn.phone.replace(/\s+/g, '')}`}
                          className="px-4 py-2 rounded-full bg-[#EEF0F6] text-[#0F1633] text-[12px] font-medium inline-flex items-center gap-1.5 hover:bg-[#E1E5F0]"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {conn.phone}
                        </a>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Update progress milestone"
                          disabled={Boolean(conn.cancelled)}
                          value={conn.milestone}
                          onChange={(e) =>
                            onUpdateMilestone(
                              conn.id,
                              e.target.value as ConnectionMilestone
                            )
                          }
                          className="px-3 py-1.5 rounded-full border border-[#DCE0EE] bg-white text-[12px] font-medium text-[#0F1633] focus:outline-none disabled:opacity-50"
                        >
                          {CONNECTION_MILESTONES.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                        {!conn.cancelled && conn.milestone !== 'Completed' && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                requestConfirmation({
                                  kind: 'complete-transaction',
                                  title: 'Mark transaction complete?',
                                  description: `Confirm that your vehicle transaction with ${conn.partyName} has concluded.`,
                                  details: [
                                    { label: 'Connection', value: conn.refCode },
                                    { label: 'Vehicle', value: conn.title },
                                    {
                                      label: 'Commission',
                                      value: conn.agreedFee,
                                      highlight: true,
                                    },
                                  ],
                                  primaryLabel: 'Confirm Completed',
                                  secondaryLabel: 'Go Back',
                                  onConfirm: async () => {
                                    await new Promise((r) => setTimeout(r, 280));
                                    onCompleteTransaction(conn.id);
                                    return {
                                      status: 'success',
                                      success: {
                                        kind: 'complete-transaction',
                                        title: 'Transaction marked complete!',
                                        subtitle: `Your connection with ${conn.partyName} is now marked Completed.`,
                                        summaryLabel: 'Completed connection',
                                        summaryTitle: conn.title,
                                        summarySubtitle: `${conn.refCode} · ${conn.partyName}`,
                                        primaryLabel: 'Done',
                                        onPrimary: closeAll,
                                      },
                                    };
                                  },
                                })
                              }
                              className="px-3.5 py-1.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12px] font-semibold cursor-pointer"
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                requestConfirmation({
                                  kind: 'cancel-connection',
                                  tone: 'danger',
                                  title: 'Cancel this connection?',
                                  description: `Cancelling closes coordination with ${conn.partyName} for ${conn.refCode}.`,
                                  details: [
                                    { label: 'Connection', value: conn.refCode },
                                    { label: 'Agent', value: conn.partyName },
                                  ],
                                  primaryLabel: 'Cancel Connection',
                                  secondaryLabel: 'Keep Active',
                                  onConfirm: async () => {
                                    await new Promise((r) => setTimeout(r, 280));
                                    onCancelConnection(conn.id);
                                    return {
                                      status: 'success',
                                      success: {
                                        kind: 'cancel-connection',
                                        title: 'Connection cancelled',
                                        subtitle: `Coordination for ${conn.refCode} has been closed.`,
                                        summaryLabel: 'Closed connection',
                                        summaryTitle: conn.title,
                                        summarySubtitle: `${conn.refCode} · ${conn.partyName}`,
                                        primaryLabel: 'Done',
                                        onPrimary: closeAll,
                                      },
                                    };
                                  },
                                })
                              }
                              className="text-[12px] font-medium text-[#B91C1C] hover:underline cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        <span className="text-[11px] text-[#6E758A]">
                          {conn.cancelled
                            ? 'Cancelled'
                            : conn.confirmationState}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F0F2F7] text-[11.5px] text-[#6E758A]">
                      <span>
                        Any subsequent changes must be mutually agreed upon by both parties.
                      </span>
                      <button
                        type="button"
                        onClick={() => openDocument('commission')}
                        className="font-semibold text-[#118C5B] hover:underline cursor-pointer"
                      >
                        Commission Policy
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* PROFILE & ACCOUNT MANAGEMENT */}
        {activeTab === 'profile' && (
          <ProfileHub
            session={session}
            requestedSection={requestedProfileSection}
            onUpdateSession={onUpdateSession}
            onSwitchToAgent={onSwitchToAgent}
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
