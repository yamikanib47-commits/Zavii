import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Bell,
  Car,
  ChevronLeft,
  FileText,
  LayoutGrid,
  Link2,
  Pencil,
  Phone,
  MessageCircle,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import { ZaviiLogo } from './components/ZaviiLogo';
import { LeadCard, UniformRequestCard } from './components/LeadCard';
import { ZaviiProCard } from './components/ZaviiProCard';
import { CategoryIllustration } from './components/CategoryIllustration';
import {
  EditSearchModal,
  HelpModal,
  OpportunityDetailModal,
  SignInModal,
  ZaviiProModal,
} from './components/Modals';
import { GuestHomepage } from './components/GuestHomepage';
import { BuyerRequestFlow } from './components/BuyerRequestFlow';
import { SellerRequestFlow } from './components/SellerRequestFlow';
import { AgentOnboardingFlow } from './components/AgentOnboardingFlow';
import { ConsumerDashboard } from './components/ConsumerDashboard';
import { ContextualAuthModal } from './components/ContextualAuthModal';
import { ProfileHub } from './components/profile/ProfileHub';
import {
  CONNECTION_MILESTONES,
  INITIAL_CONNECTIONS,
  INITIAL_CONSUMER_OFFERS,
  INITIAL_CONSUMER_REQUESTS,
  INITIAL_OFFERS,
  INITIAL_OPPORTUNITIES,
  INITIAL_SEARCH_CRITERIA,
  ZAMBIAN_CITIES,
} from './data/leads';
import {
  AgentConnection,
  AgentOffer,
  AuthSession,
  BuyerRequestDraft,
  CarCategory,
  ConnectionMilestone,
  ConsumerOffer,
  ConsumerRequest,
  ContextualAuthReason,
  OpportunityRequest,
  RequestDirection,
  SearchCriteria,
  SellerRequestDraft,
  SortOption,
  WorkspaceTab,
} from './types/leads';

type AppView =
  | 'guest-home'
  | 'find-car'
  | 'sell-car'
  | 'agent-apply'
  | 'consumer-dashboard'
  | 'agent-dashboard';

const REQUEST_TYPE_LABELS: Record<RequestDirection, string> = {
  all: 'All requests',
  buyer: 'Buyer requests',
  seller: 'Seller requests',
};

export default function App() {
  const [opportunities] = useState<OpportunityRequest[]>(INITIAL_OPPORTUNITIES);
  const [offers, setOffers] = useState<AgentOffer[]>(INITIAL_OFFERS);
  const [connections, setConnections] = useState<AgentConnection[]>(INITIAL_CONNECTIONS);
  const [credits, setCredits] = useState<number>(8);

  const [search, setSearch] = useState<SearchCriteria>(INITIAL_SEARCH_CRITERIA);
  const [sortBy, setSortBy] = useState<SortOption>('top-fees');
  const [selectedCategory, setSelectedCategory] = useState<CarCategory>('all');
  const [requestAlerts, setRequestAlerts] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('opportunities');
  const [signedInContact, setSignedInContact] = useState<string | null>(null);
  const [view, setView] = useState<AppView>('guest-home');
  const [session, setSession] = useState<AuthSession | null>(null);
  const [pendingAgentSession, setPendingAgentSession] = useState<AuthSession | null>(null);
  const [agentApplyStartStep, setAgentApplyStartStep] = useState<number>(1);

  // Consumer dashboard state (requests, personalised offers, connections)
  const [consumerRequests, setConsumerRequests] = useState<ConsumerRequest[]>(
    INITIAL_CONSUMER_REQUESTS
  );
  const [consumerOffers, setConsumerOffers] = useState<ConsumerOffer[]>(
    INITIAL_CONSUMER_OFFERS
  );
  const [consumerConnections, setConsumerConnections] = useState<AgentConnection[]>([]);

  // Modal states
  const [showEditSearch, setShowEditSearch] = useState(false);
  const [activeOpportunity, setActiveOpportunity] = useState<OpportunityRequest | null>(null);
  const [showProModal, setShowProModal] = useState(false);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [authPrompt, setAuthPrompt] = useState<{
    reason: ContextualAuthReason;
    targetOffer?: ConsumerOffer | null;
  } | null>(null);

  // Unread indicators for Agent Workspace nav & bell
  const [seenAgentOfferIds, setSeenAgentOfferIds] = useState<string[]>([]);
  const [seenAgentConnectionIds, setSeenAgentConnectionIds] = useState<string[]>([]);
  const [showAgentNotifications, setShowAgentNotifications] = useState(false);

  const unreadAgentOffersCount = offers.filter(
    (o) => !seenAgentOfferIds.includes(o.id)
  ).length;
  const unreadAgentConnectionsCount = connections.filter(
    (c) => !seenAgentConnectionIds.includes(c.id)
  ).length;
  const hasAnyAgentUnread =
    unreadAgentOffersCount > 0 || unreadAgentConnectionsCount > 0;

  const handleAgentTabSelect = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    setShowAgentNotifications(false);
    if (tab === 'my-offers') {
      setSeenAgentOfferIds(offers.map((o) => o.id));
    } else if (tab === 'connections') {
      setSeenAgentConnectionIds(connections.map((c) => c.id));
    }
  };

  const handleMarkAgentAllRead = () => {
    setSeenAgentOfferIds(offers.map((o) => o.id));
    setSeenAgentConnectionIds(connections.map((c) => c.id));
    setShowAgentNotifications(false);
  };

  const handleBuyerRequestComplete = (draft: BuyerRequestDraft) => {
    const phone = `+260 ${draft.phoneDigits.trim() || '97 123 4567'}`;
    const reqId = `creq-${Date.now()}`;
    const newReq: ConsumerRequest = {
      id: reqId,
      direction: 'buyer',
      title: `${draft.makeModel} wanted`,
      summary: `${draft.yearFrom} · ${draft.transmission} · ${draft.fuel} · ${draft.city}`,
      budgetOrPrice: `Up to ${draft.budgetAmount}`,
      location: draft.city,
      status: 'Offers received',
      createdAt: 'Just now',
    };
    const matchedOffer: ConsumerOffer = {
      id: `coff-${Date.now()}`,
      requestId: reqId,
      agentName: 'Mwansa Auto Connect',
      agentBadge: 'Phone + NRC verified',
      location: draft.city,
      title: `${draft.makeModel} sourcing match`,
      summary: `Clean unit matching your specs in ${draft.city}. Available for inspection within ${draft.timeframeDays}.`,
      vehicleOrPlanPrice: draft.budgetAmount,
      proposedFee: 'K4,500',
      terms: 'Commission due on completion',
      timeline: `Ready in ${draft.timeframeDays}`,
      direction: 'buyer',
      status: 'New',
      agentPhone: '+260 97 123 4567',
    };

    setConsumerRequests((prev) => [newReq, ...prev]);
    setConsumerOffers((prev) => [matchedOffer, ...prev]);

    if (!session?.isAuthenticated) {
      setSession({
        isAuthenticated: true,
        role: 'buyer',
        fullName: draft.fullName.trim() || 'ZAVII Buyer',
        phone,
        city: draft.city,
        preferredContact: draft.preferredContact,
        agentStatus: 'none',
        profileCompleted: false,
      });
    }
    setView('consumer-dashboard');
  };

  const handleSellerRequestComplete = (draft: SellerRequestDraft) => {
    const phone = `+260 ${draft.phoneDigits.trim() || '97 123 4567'}`;
    const reqId = `creq-${Date.now()}`;
    const newReq: ConsumerRequest = {
      id: reqId,
      direction: 'seller',
      title: `${draft.year} ${draft.makeModel} — Sell request`,
      summary: `${draft.mileage} · ${draft.transmission} · ${draft.area}, ${draft.city}`,
      budgetOrPrice: draft.askingPrice,
      location: draft.city,
      status: 'Offers received',
      createdAt: 'Just now',
    };
    const matchedProposal: ConsumerOffer = {
      id: `coff-${Date.now()}`,
      requestId: reqId,
      agentName: 'Copperbelt Motors Network',
      agentBadge: 'Dealership verified',
      location: draft.city,
      title: `Selling proposal · ${draft.year} ${draft.makeModel}`,
      summary: `Bring vetted cash buyers to ${draft.area}, ${draft.city}. You retain full vehicle control.`,
      vehicleOrPlanPrice: `${draft.askingPrice} target`,
      proposedFee: '3.2% commission',
      terms: 'Seller retains vehicle control',
      timeline: 'First viewings in 48h',
      direction: 'seller',
      status: 'New',
      agentPhone: '+260 96 410 8820',
    };

    setConsumerRequests((prev) => [newReq, ...prev]);
    setConsumerOffers((prev) => [matchedProposal, ...prev]);

    if (!session?.isAuthenticated) {
      setSession({
        isAuthenticated: true,
        role: 'seller',
        fullName: draft.fullName.trim() || 'ZAVII Seller',
        phone,
        city: draft.city,
        preferredContact: draft.preferredContact,
        agentStatus: 'none',
        profileCompleted: false,
      });
    }
    setView('consumer-dashboard');
  };

  const handleAcceptConsumerOffer = (offer: ConsumerOffer) => {
    setConsumerOffers((prev) =>
      prev.map((o) => (o.id === offer.id ? { ...o, status: 'Accepted' } : o))
    );
    const newConnection: AgentConnection = {
      id: `cconn-${Date.now()}`,
      refCode: `ZAV-LSK-${Math.floor(1000 + Math.random() * 9000)}`,
      title: offer.title,
      direction: offer.direction,
      partyName: offer.agentName,
      phone: offer.agentPhone,
      location: offer.location,
      agreedFee: offer.proposedFee,
      milestone: 'Connected',
      confirmationState: 'Mutually confirmed',
      createdAt: 'Just now',
    };
    setConsumerConnections((prev) => [newConnection, ...prev]);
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

  const handleContextualAuthenticated = (nextSession: AuthSession) => {
    const targetOffer = authPrompt?.targetOffer;
    setSession(nextSession);
    setAuthPrompt(null);

    if (nextSession.role === 'agent') {
      if (nextSession.agentStatus === 'approved') {
        setSignedInContact(nextSession.businessName || nextSession.fullName);
        setSearch((prev) => ({ ...prev, location: nextSession.city }));
        setActiveTab('opportunities');
        setView('agent-dashboard');
      } else {
        setPendingAgentSession(nextSession);
        setAgentApplyStartStep(7);
        setView('agent-apply');
      }
      return;
    }

    if (targetOffer) {
      handleAcceptConsumerOffer(targetOffer);
    }
    setView('consumer-dashboard');
  };

  const handleLogout = () => {
    setSession(null);
    setSignedInContact(null);
    setView('guest-home');
  };

  // Filter opportunities by location, vehicle query, budget, and request type (before category tiles)
  const locationAndTypeFiltered = useMemo(() => {
    return opportunities.filter((item) => {
      if (search.location !== 'All Zambia' && item.location !== search.location) {
        return false;
      }
      if (search.requestType !== 'all' && item.direction !== search.requestType) {
        return false;
      }
      if (
        search.vehicle.trim() &&
        search.vehicle.toLowerCase() !== 'all cars' &&
        !item.title.toLowerCase().includes(search.vehicle.trim().toLowerCase())
      ) {
        return false;
      }
      if (search.budget === 'Up to K120k' && item.budgetAmount > 120000) return false;
      if (search.budget === 'Up to K200k' && item.budgetAmount > 200000) return false;
      if (search.budget === 'Up to K350k' && item.budgetAmount > 350000) return false;
      return true;
    });
  }, [opportunities, search]);

  const categoryCounts = useMemo(() => {
    return {
      suv: locationAndTypeFiltered.filter((l) => l.category === 'suv').length,
      saloon: locationAndTypeFiltered.filter((l) => l.category === 'saloon').length,
      all: locationAndTypeFiltered.length,
      electric: locationAndTypeFiltered.filter((l) => l.category === 'electric').length,
    };
  }, [locationAndTypeFiltered]);

  const displayedOpportunities = useMemo(() => {
    const base =
      selectedCategory === 'all'
        ? locationAndTypeFiltered
        : locationAndTypeFiltered.filter((l) => l.category === selectedCategory);

    return [...base].sort((a, b) => {
      if (sortBy === 'top-fees') return b.feeAmount - a.feeAmount;
      if (sortBy === 'newest') return a.postedHoursAgo - b.postedHoursAgo;
      return a.distanceKm - b.distanceKm;
    });
  }, [locationAndTypeFiltered, selectedCategory, sortBy]);

  const submittedRequestIds = useMemo(
    () => new Set(offers.map((o) => o.requestId)),
    [offers]
  );

  const handleSubmitOffer = (
    opportunity: OpportunityRequest,
    proposalText: string,
    fee: string
  ) => {
    const newOffer: AgentOffer = {
      id: `off-${Date.now()}`,
      requestId: opportunity.id,
      requestTitle: opportunity.title,
      direction: opportunity.direction,
      location: opportunity.location,
      proposedVehicleOrPlan: proposalText,
      proposedFee: fee,
      status: 'Awaiting review',
      submittedAt: 'Just now',
    };
    setOffers((prev) => [newOffer, ...prev]);
    setCredits((prev) => Math.max(0, prev - 1));
  };

  const handleCycleLocation = () => {
    const idx = ZAMBIAN_CITIES.indexOf(search.location);
    const nextCity = ZAMBIAN_CITIES[(idx + 1) % ZAMBIAN_CITIES.length];
    setSearch((prev) => ({ ...prev, location: nextCity }));
  };

  const handleCycleRequestType = () => {
    const order: RequestDirection[] = ['all', 'buyer', 'seller'];
    const idx = order.indexOf(search.requestType);
    setSearch((prev) => ({ ...prev, requestType: order[(idx + 1) % order.length] }));
  };

  const handleUpdateMilestone = (connId: string, milestone: ConnectionMilestone) => {
    setConnections((prev) =>
      prev.map((c) =>
        c.id === connId
          ? { ...c, milestone, confirmationState: 'Awaiting confirmation' }
          : c
      )
    );
  };

  const navItems: {
    id: WorkspaceTab;
    label: string;
    mobileLabel: string;
    hasUnread?: boolean;
  }[] = [
    { id: 'opportunities', label: 'Opportunities', mobileLabel: 'Opportunities' },
    {
      id: 'my-offers',
      label: 'My Offers',
      mobileLabel: 'My Offers',
      hasUnread: unreadAgentOffersCount > 0,
    },
    {
      id: 'connections',
      label: 'Connections',
      mobileLabel: 'Connections',
      hasUnread: unreadAgentConnectionsCount > 0,
    },
    { id: 'wallet', label: 'Subscription & Wallet', mobileLabel: 'Wallet' },
    { id: 'profile', label: 'Profile', mobileLabel: 'Profile' },
  ];

  const categories: { id: CarCategory; label: string; count: number }[] = [
    { id: 'suv', label: 'SUVs', count: categoryCounts.suv },
    { id: 'saloon', label: 'Saloons', count: categoryCounts.saloon },
    { id: 'all', label: 'All cars', count: categoryCounts.all },
    { id: 'electric', label: 'Electric', count: categoryCounts.electric },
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

  const sharedModals = (
    <>
      {authPrompt && (
        <ContextualAuthModal
          reason={authPrompt.reason}
          targetOffer={authPrompt.targetOffer}
          pendingAgentSession={pendingAgentSession}
          onAuthenticated={handleContextualAuthenticated}
          onStartBuyerRequest={() => setView('find-car')}
          onStartAgentApplication={() => {
            setAgentApplyStartStep(1);
            setView('agent-apply');
          }}
          onViewPendingStatus={() => {
            setAgentApplyStartStep(7);
            setView('agent-apply');
          }}
          onClose={() => setAuthPrompt(null)}
        />
      )}
      {showHelpModal && <HelpModal onClose={() => setShowHelpModal(false)} />}
    </>
  );

  if (view === 'guest-home') {
    return (
      <>
        <GuestHomepage
          onStartFindCar={() => setView('find-car')}
          onStartSellCar={() => setView('sell-car')}
          onStartAgentApply={() => {
            setAgentApplyStartStep(1);
            setView('agent-apply');
          }}
          onAttemptViewOffers={() => {
            if (session?.isAuthenticated && session.role !== 'agent') {
              setView('consumer-dashboard');
            } else {
              setAuthPrompt({ reason: 'view-offers' });
            }
          }}
          onAttemptAcceptOffer={(offer) => {
            if (session?.isAuthenticated && session.role !== 'agent') {
              handleAcceptConsumerOffer(offer);
              setView('consumer-dashboard');
            } else {
              setAuthPrompt({ reason: 'accept-offer', targetOffer: offer });
            }
          }}
          onAttemptAgentWorkspace={() => {
            if (session?.isAuthenticated && session.agentStatus === 'approved') {
              setView('agent-dashboard');
            } else {
              setAuthPrompt({ reason: 'agent-opportunities' });
            }
          }}
          onOpenLogin={() => setAuthPrompt({ reason: 'login' })}
          onOpenHelp={() => setShowHelpModal(true)}
        />
        {sharedModals}
      </>
    );
  }

  if (view === 'find-car') {
    return (
      <>
        <BuyerRequestFlow
          existingSession={session}
          onComplete={handleBuyerRequestComplete}
          onBackHome={() =>
            setView(session?.isAuthenticated ? 'consumer-dashboard' : 'guest-home')
          }
          onOpenHelp={() => setShowHelpModal(true)}
        />
        {sharedModals}
      </>
    );
  }

  if (view === 'sell-car') {
    return (
      <>
        <SellerRequestFlow
          existingSession={session}
          onComplete={handleSellerRequestComplete}
          onBackHome={() =>
            setView(session?.isAuthenticated ? 'consumer-dashboard' : 'guest-home')
          }
          onOpenHelp={() => setShowHelpModal(true)}
        />
        {sharedModals}
      </>
    );
  }

  if (view === 'agent-apply') {
    return (
      <>
        <AgentOnboardingFlow
          initialStep={agentApplyStartStep}
          existingPendingSession={pendingAgentSession}
          onApplicationSubmitted={(pending) => {
            setPendingAgentSession(pending);
            setSession(pending);
          }}
          onSimulateApprove={(approved) => {
            setSession(approved);
            setPendingAgentSession(null);
            setSignedInContact(approved.businessName || approved.fullName);
            setSearch((prev) => ({ ...prev, location: approved.city }));
            setActiveTab('opportunities');
            setView('agent-dashboard');
          }}
          onBackHome={() => setView('guest-home')}
          onGoToLogin={() => setAuthPrompt({ reason: 'agent-opportunities' })}
          onOpenHelp={() => setShowHelpModal(true)}
        />
        {sharedModals}
      </>
    );
  }

  if (view === 'consumer-dashboard' && session?.isAuthenticated) {
    return (
      <>
        <ConsumerDashboard
          session={session}
          requests={consumerRequests}
          offers={consumerOffers}
          connections={consumerConnections}
          onAcceptOffer={handleAcceptConsumerOffer}
          onUpdateMilestone={handleUpdateConsumerMilestone}
          onUpdateSession={(patch) => {
            setSession((prev) => (prev ? { ...prev, ...patch } : prev));
          }}
          onStartFindCar={() => setView('find-car')}
          onStartSellCar={() => setView('sell-car')}
          onSwitchToAgent={() => {
            setAgentApplyStartStep(1);
            setView('agent-apply');
          }}
          onLogout={handleLogout}
          onOpenHelp={() => setShowHelpModal(true)}
        />
        {sharedModals}
      </>
    );
  }

  // Guard Agent Dashboard behind approved agent authentication
  if (view !== 'agent-dashboard' || session?.agentStatus !== 'approved') {
    return (
      <>
        <GuestHomepage
          onStartFindCar={() => setView('find-car')}
          onStartSellCar={() => setView('sell-car')}
          onStartAgentApply={() => {
            setAgentApplyStartStep(1);
            setView('agent-apply');
          }}
          onAttemptViewOffers={() => setAuthPrompt({ reason: 'view-offers' })}
          onAttemptAcceptOffer={(offer) =>
            setAuthPrompt({ reason: 'accept-offer', targetOffer: offer })
          }
          onAttemptAgentWorkspace={() =>
            setAuthPrompt({ reason: 'agent-opportunities' })
          }
          onOpenLogin={() => setAuthPrompt({ reason: 'login' })}
          onOpenHelp={() => setShowHelpModal(true)}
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
            onClick={() => setActiveTab('opportunities')}
            aria-label="Back to opportunities"
            className="w-9 h-9 rounded-full bg-[#EEF0F6] text-[#0F1633] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('opportunities')}
            className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F1633]"
          >
            <ZaviiLogo size="sm" />
          </button>

          <button
            type="button"
            onClick={() => setShowEditSearch(true)}
            aria-label="Filter opportunities"
            className="w-9 h-9 rounded-full text-[#0F1633] flex items-center justify-center hover:bg-[#F3F5F8] transition-colors cursor-pointer"
          >
            <LayoutGrid className="w-[18px] h-[18px]" strokeWidth={1.8} />
          </button>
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
              aria-label="Agent workspace navigation"
            >
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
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

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowHelpModal(true)}
              className="hidden xl:inline-block text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] whitespace-nowrap cursor-pointer transition-colors mr-1"
            >
              Need a hand?
            </button>

            {session?.isAuthenticated ? (
              <>
                {/* Web Bell Icon */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowAgentNotifications((v) => !v)}
                    aria-label="Notifications"
                    className="relative w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Bell className="w-[17px] h-[17px]" strokeWidth={1.9} />
                    {hasAnyAgentUnread && (
                      <span
                        aria-label="Unread notifications"
                        className="absolute bottom-1 left-1 w-2 h-2 rounded-full bg-[#118C5B] ring-2 ring-[#F3F5F8]"
                      />
                    )}
                  </button>

                  {showAgentNotifications && (
                    <div className="absolute right-0 mt-2 w-72 bg-white rounded-[18px] border border-[#E7EAF2] shadow-[0_12px_32px_rgba(15,22,51,0.12)] p-3.5 z-50 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[12.5px] font-semibold text-[#0F1633]">
                          Updates
                        </span>
                        {hasAnyAgentUnread && (
                          <button
                            type="button"
                            onClick={handleMarkAgentAllRead}
                            className="text-[11px] font-medium text-[#118C5B] hover:underline cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      {hasAnyAgentUnread ? (
                        <div className="space-y-1.5">
                          {unreadAgentOffersCount > 0 && (
                            <button
                              type="button"
                              onClick={() => handleAgentTabSelect('my-offers')}
                              className="w-full text-left px-3 py-2 rounded-xl bg-[#F8F9FC] hover:bg-[#EEF0F6] text-[12px] text-[#0F1633] cursor-pointer flex items-center gap-2"
                            >
                              <span className="w-2 h-2 rounded-full bg-[#118C5B] shrink-0" />
                              <span>Submitted offer activity</span>
                            </button>
                          )}
                          {unreadAgentConnectionsCount > 0 && (
                            <button
                              type="button"
                              onClick={() => handleAgentTabSelect('connections')}
                              className="w-full text-left px-3 py-2 rounded-xl bg-[#F8F9FC] hover:bg-[#EEF0F6] text-[12px] text-[#0F1633] cursor-pointer flex items-center gap-2"
                            >
                              <span className="w-2 h-2 rounded-full bg-[#118C5B] shrink-0" />
                              <span>Active connection update</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <p className="text-[12px] text-[#6E758A] py-1">
                          You&apos;re all caught up.
                        </p>
                      )}
                    </div>
                  )}
                </div>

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
              <button
                type="button"
                onClick={() => setShowSignInModal(true)}
                className="px-5 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633]"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* MAIN WORKSPACE CONTENT                                               */}
      {/* ==================================================================== */}
      <main className="flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 pt-4 sm:pt-7 lg:pt-8">
        {activeTab === 'opportunities' && (
          <>
            {/* Tablet Hero Headline */}
            <h1 className="hidden sm:block lg:hidden text-[25px] font-semibold tracking-[-0.02em] text-[#0F1633] mb-4">
              Find your next car opportunity.
            </h1>

            {/* Desktop Hero Headline */}
            <div className="hidden lg:block mb-5">
              <h1 className="text-[31px] font-semibold tracking-[-0.025em] text-[#0F1633] leading-tight">
                Source the car. Earn the commission.
              </h1>
              <p className="text-[13.5px] text-[#6E758A] mt-1">
                Browse buyer and seller requests. Submit offers. Connect directly.
              </p>
            </div>

            {/* DARK SEARCH BANNER */}
            <section aria-label="Search opportunities">
              {/* Mobile & Tablet Compact Dark Bar */}
              <div className="lg:hidden bg-[#0F1633] text-white rounded-[18px] px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3 shadow-[0_4px_14px_rgba(15,22,51,0.08)]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[15px] sm:text-[16px] font-medium tracking-[-0.01em]">
                    <span className="truncate">{search.location}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-white/70 shrink-0" strokeWidth={2} />
                    <span className="truncate">{search.vehicle}</span>
                  </div>
                  <div className="text-[11.5px] text-white/65 mt-0.5 truncate">
                    {search.budget} · {REQUEST_TYPE_LABELS[search.requestType]}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowEditSearch(true)}
                  aria-label="Edit search"
                  className="w-9 h-9 rounded-full bg-[#3A4369] hover:bg-[#495380] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" strokeWidth={2} />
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
                        {search.location}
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
                      {search.vehicle}
                    </div>
                  </div>

                  {/* Budget */}
                  <div className="border-l border-white/10 pl-6 pr-4 min-w-0">
                    <div className="text-[10px] font-medium uppercase tracking-[0.06em] text-white/55">
                      Budget
                    </div>
                    <div className="text-[16px] font-medium text-white truncate mt-0.5 tabular-nums">
                      {search.budget}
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
                      {REQUEST_TYPE_LABELS[search.requestType]}
                    </div>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowEditSearch(true)}
                  className="px-5 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#66F7C2]"
                >
                  <Pencil className="w-3.5 h-3.5" strokeWidth={2} />
                  Edit search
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

                {/* 4 Category Tiles with Vehicle Illustrations */}
                <div
                  className="grid grid-cols-4 gap-2 sm:gap-3 mt-3.5 sm:mt-4"
                  role="group"
                  aria-label="Filter by vehicle category"
                >
                  {categories.map((cat) => {
                    const isActive = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`rounded-[14px] sm:rounded-[16px] py-2.5 sm:py-3 px-2 flex flex-col items-center justify-center text-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633] ${
                          isActive
                            ? 'bg-[#66F7C2] text-[#0F1633]'
                            : 'bg-[#D8DCEC] hover:bg-[#CED4E7] text-[#0F1633]'
                        }`}
                      >
                        <CategoryIllustration
                          category={cat.id}
                          className="w-7 h-4 sm:w-8 sm:h-[18px] text-[#0F1633]/85 mb-1"
                        />
                        <div className="text-[10.5px] sm:text-[11px] font-medium text-[#0F1633]/70 truncate max-w-full">
                          {cat.label}
                        </div>
                        <div className="text-[12.5px] sm:text-[14px] font-semibold text-[#0F1633] tabular-nums mt-0.5 whitespace-nowrap">
                          {cat.count} {cat.count === 1 ? 'request' : 'requests'}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Matching Requests Count + Alerts Switch */}
                <div className="mt-5 mb-3.5 flex items-center justify-between gap-3">
                  <h2 className="text-[14.5px] sm:text-[15.5px] font-semibold text-[#0F1633] tabular-nums">
                    {displayedOpportunities.length} matching{' '}
                    {displayedOpportunities.length === 1 ? 'request' : 'requests'}
                  </h2>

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

                {/* Opportunity Cards List */}
                {displayedOpportunities.length === 0 ? (
                  <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-8 text-center">
                    <p className="text-[14px] font-medium text-[#0F1633]">
                      No matching requests for these filters.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('all');
                        setSearch(INITIAL_SEARCH_CRITERIA);
                      }}
                      className="mt-4 px-5 py-2 rounded-full bg-[#0F1633] text-white text-[12.5px] font-medium hover:bg-[#1B254F] transition-colors cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3.5 sm:space-y-4">
                    {displayedOpportunities.map((item, index) => (
                      <React.Fragment key={item.id}>
                        <LeadCard
                          opportunity={item}
                          hasOffer={submittedRequestIds.has(item.id)}
                          onViewOpportunity={(op) => setActiveOpportunity(op)}
                        />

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
                    {search.location} requests
                  </h3>

                  <dl className="pt-4 space-y-3 text-[13px]">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#5E6680]">Location</dt>
                      <dd className="font-semibold text-[#0F1633] text-right">
                        {search.location}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#5E6680]">Budget</dt>
                      <dd className="font-semibold text-[#0F1633] text-right tabular-nums">
                        {search.budget}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#5E6680]">Request type</dt>
                      <dd className="font-semibold text-[#0F1633] text-right">
                        {REQUEST_TYPE_LABELS[search.requestType]}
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
          <section className="max-w-3xl">
            <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
              My Offers
            </h1>
            <div className="mt-4 space-y-3.5">
              {offers.map((offer) => (
                <UniformRequestCard
                  key={offer.id}
                  title={offer.requestTitle}
                  badgeText={offer.status}
                  badgeHighlight={offer.status === 'Accepted'}
                  leftPrimary={offer.proposedFee}
                  leftLabel="Proposed fee"
                  leftSecondary={offer.location}
                  centerValue={offer.submittedAt}
                  centerLabel="Submitted"
                  rightPrimary={offer.status}
                  rightLabel="Offer status"
                  rightSecondary={
                    offer.direction === 'seller' ? 'Seller request' : 'Buyer request'
                  }
                  verified
                  verifiedLabel="Verified"
                  footerBold={offer.location}
                  footerMuted={
                    offer.direction === 'seller' ? 'Seller request' : 'Buyer request'
                  }
                  ctaLabel={offer.status}
                  ctaHighlight={offer.status === 'Accepted'}
                />
              ))}
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* CONNECTIONS TAB                                                    */}
        {/* ==================================================================== */}
        {activeTab === 'connections' && (
          <section className="max-w-3xl">
            <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
              Connections
            </h1>
            <div className="mt-4 space-y-3.5">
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
                        {conn.partyName} · {conn.location} · Fee {conn.agreedFee}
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
                        className="px-4 py-2 rounded-full bg-[#0F1633] text-white text-[12px] font-medium inline-flex items-center gap-1.5 hover:bg-[#1B254F] transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                      <a
                        href={`tel:${conn.phone.replace(/\s+/g, '')}`}
                        className="px-4 py-2 rounded-full bg-[#EEF0F6] text-[#0F1633] text-[12px] font-medium inline-flex items-center gap-1.5 hover:bg-[#E1E5F0] transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {conn.phone}
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        aria-label="Update milestone"
                        value={conn.milestone}
                        onChange={(e) =>
                          handleUpdateMilestone(
                            conn.id,
                            e.target.value as ConnectionMilestone
                          )
                        }
                        className="px-3 py-1.5 rounded-full border border-[#DCE0EE] bg-white text-[12px] font-medium text-[#0F1633] focus:outline-none"
                      >
                        {CONNECTION_MILESTONES.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <span className="text-[11px] text-[#6E758A]">
                        {conn.confirmationState}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* SUBSCRIPTION & WALLET TAB                                          */}
        {/* ==================================================================== */}
        {activeTab === 'wallet' && (
          <section className="max-w-3xl">
            <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
              Subscription &amp; Wallet
            </h1>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-6">
                <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
                  Connection credits
                </div>
                <div className="text-[32px] font-semibold text-[#0F1633] tabular-nums mt-1">
                  {credits} credits
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setCredits((c) => c + 5)}
                    className="px-4 py-2 rounded-full bg-[#0F1633] text-white text-[12px] font-medium hover:bg-[#1B254F] transition-colors cursor-pointer tabular-nums"
                  >
                    +5 credits · K150
                  </button>
                  <button
                    type="button"
                    onClick={() => setCredits((c) => c + 15)}
                    className="px-4 py-2 rounded-full bg-[#D8DCEC] text-[#0F1633] text-[12px] font-medium hover:bg-[#CED4E7] transition-colors cursor-pointer tabular-nums"
                  >
                    +15 credits · K390
                  </button>
                </div>
              </div>

              <ZaviiProCard
                variant="sidebar"
                onExplore={() => setShowProModal(true)}
              />
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* PROFILE TAB                                                        */}
        {/* ==================================================================== */}
        {activeTab === 'profile' && session && (
          <ProfileHub
            session={session}
            credits={credits}
            onAddCredits={(amount) => setCredits((c) => c + amount)}
            onOpenProModal={() => setShowProModal(true)}
            onUpdateSession={(patch) => {
              setSession((prev) => (prev ? { ...prev, ...patch } : prev));
              if (patch.businessName || patch.fullName) {
                setSignedInContact(patch.businessName || patch.fullName || null);
              }
            }}
            onLogout={handleLogout}
          />
        )}

        {/* Quiet Footer Note */}
        <footer className="hidden sm:block text-center text-[11.5px] text-[#8A91A5] mt-8 pb-6">
          Commission terms agreed directly between parties on completion.
        </footer>
      </main>

      {/* ==================================================================== */}
      {/* MOBILE BOTTOM NAVIGATION BAR (< 640px)                               */}
      {/* ==================================================================== */}
      <nav
        aria-label="Mobile workspace navigation"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E7EAF2] h-16 px-1.5 grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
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
      {showEditSearch && (
        <EditSearchModal
          criteria={search}
          onSave={(next) => setSearch(next)}
          onClose={() => setShowEditSearch(false)}
        />
      )}

      {activeOpportunity && (
        <OpportunityDetailModal
          opportunity={activeOpportunity}
          hasOffer={submittedRequestIds.has(activeOpportunity.id)}
          onSubmitOffer={handleSubmitOffer}
          onClose={() => setActiveOpportunity(null)}
        />
      )}

      {showProModal && <ZaviiProModal onClose={() => setShowProModal(false)} />}

      {showSignInModal && (
        <SignInModal
          onSignedIn={(contact) => setSignedInContact(contact)}
          onClose={() => setShowSignInModal(false)}
        />
      )}

      {showHelpModal && <HelpModal onClose={() => setShowHelpModal(false)} />}
    </div>
  );
}
