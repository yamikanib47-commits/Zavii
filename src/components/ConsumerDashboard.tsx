import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Car,
  Check,
  FileText,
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
} from '../types/leads';
import { CONNECTION_MILESTONES } from '../data/leads';

interface ConsumerDashboardProps {
  session: AuthSession;
  requests: ConsumerRequest[];
  offers: ConsumerOffer[];
  connections: AgentConnection[];
  onAcceptOffer: (offer: ConsumerOffer) => void;
  onUpdateMilestone: (connId: string, milestone: ConnectionMilestone) => void;
  onUpdateSession: (patch: Partial<AuthSession>) => void;
  onStartFindCar: () => void;
  onStartSellCar: () => void;
  onSwitchToAgent: () => void;
  onLogout: () => void;
  onOpenHelp: () => void;
}

type ConsumerTab = 'requests' | 'offers' | 'connections' | 'profile';

export const ConsumerDashboard: React.FC<ConsumerDashboardProps> = ({
  session,
  requests,
  offers,
  connections,
  onAcceptOffer,
  onUpdateMilestone,
  onUpdateSession,
  onStartFindCar,
  onStartSellCar,
  onSwitchToAgent,
  onLogout,
  onOpenHelp,
}) => {
  const [activeTab, setActiveTab] = useState<ConsumerTab>('offers');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [selectedOfferForAgreement, setSelectedOfferForAgreement] =
    useState<ConsumerOffer | null>(null);
  const [seenOfferIds, setSeenOfferIds] = useState<string[]>([]);
  const [seenConnectionIds, setSeenConnectionIds] = useState<string[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadOffersCount = offers.filter(
    (o) => o.status === 'New' && !seenOfferIds.includes(o.id)
  ).length;
  const unreadConnectionsCount = connections.filter(
    (c) => !seenConnectionIds.includes(c.id)
  ).length;
  const hasAnyUnread = unreadOffersCount > 0 || unreadConnectionsCount > 0;

  const handleTabSelect = (tab: ConsumerTab) => {
    setActiveTab(tab);
    setShowNotifications(false);
    if (tab === 'offers') {
      setSeenOfferIds(offers.map((o) => o.id));
    } else if (tab === 'connections') {
      setSeenConnectionIds(connections.map((c) => c.id));
    }
  };

  const handleMarkAllRead = () => {
    setSeenOfferIds(offers.map((o) => o.id));
    setSeenConnectionIds(connections.map((c) => c.id));
    setShowNotifications(false);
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

  const navItems: { id: ConsumerTab; label: string; hasUnread?: boolean }[] = [
    { id: 'requests', label: 'My Requests' },
    { id: 'offers', label: 'Offers', hasUnread: unreadOffersCount > 0 },
    { id: 'connections', label: 'Connections', hasUnread: unreadConnectionsCount > 0 },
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

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenHelp}
              className="hidden md:inline-block text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer mr-1"
            >
              Need a hand?
            </button>
            <button
              type="button"
              onClick={onStartFindCar}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New request
            </button>

            {/* Web Bell Icon */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setShowNotifications((v) => !v)}
                aria-label="Notifications"
                className="relative w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer transition-colors"
              >
                <Bell className="w-[17px] h-[17px]" strokeWidth={1.9} />
                {hasAnyUnread && (
                  <span
                    aria-label="Unread notifications"
                    className="absolute bottom-1 left-1 w-2 h-2 rounded-full bg-[#118C5B] ring-2 ring-[#F3F5F8]"
                  />
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-[18px] border border-[#E7EAF2] shadow-[0_12px_32px_rgba(15,22,51,0.12)] p-3.5 z-50 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-semibold text-[#0F1633]">
                      Updates
                    </span>
                    {hasAnyUnread && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-medium text-[#118C5B] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  {hasAnyUnread ? (
                    <div className="space-y-1.5">
                      {unreadOffersCount > 0 && (
                        <button
                          type="button"
                          onClick={() => handleTabSelect('offers')}
                          className="w-full text-left px-3 py-2 rounded-xl bg-[#F8F9FC] hover:bg-[#EEF0F6] text-[12px] text-[#0F1633] cursor-pointer flex items-center gap-2"
                        >
                          <span className="w-2 h-2 rounded-full bg-[#118C5B] shrink-0" />
                          <span>New vehicle offers ready to review</span>
                        </button>
                      )}
                      {unreadConnectionsCount > 0 && (
                        <button
                          type="button"
                          onClick={() => handleTabSelect('connections')}
                          className="w-full text-left px-3 py-2 rounded-xl bg-[#F8F9FC] hover:bg-[#EEF0F6] text-[12px] text-[#0F1633] cursor-pointer flex items-center gap-2"
                        >
                          <span className="w-2 h-2 rounded-full bg-[#118C5B] shrink-0" />
                          <span>Connection details updated</span>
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
        {/* MY REQUESTS */}
        {activeTab === 'requests' && (
          <section className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
                  My Requests
                </h1>
                <p className="text-[13px] text-[#6E758A] mt-0.5">
                  Manage your vehicle sourcing and selling requests.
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

            <div className="space-y-3.5">
              {requests.map((req) => (
                <UniformRequestCard
                  key={req.id}
                  title={req.title}
                  badgeText={req.status}
                  badgeHighlight
                  leftPrimary={req.budgetOrPrice}
                  leftLabel={req.direction === 'seller' ? 'Asking price' : 'Buyer budget'}
                  leftSecondary={req.location}
                  centerValue={req.createdAt}
                  centerLabel="Posted"
                  rightPrimary={String(
                    offers.filter((o) => o.requestId === req.id).length || offers.length
                  )}
                  rightLabel="Offers"
                  rightSecondary={req.direction === 'seller' ? 'Sell My Car' : 'Find a Car'}
                  verified
                  verifiedLabel="Verified"
                  footerBold={req.location}
                  footerMuted={req.direction === 'seller' ? 'Seller request' : 'Buyer request'}
                  ctaLabel="View offers"
                  ctaHighlight
                  onCtaClick={() => setActiveTab('offers')}
                />
              ))}
            </div>
          </section>
        )}

        {/* PERSONALISED OFFERS & COMPARISON */}
        {activeTab === 'offers' && (
          <section className="max-w-3xl space-y-4">
            <div>
              <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
                Personalised Offers
              </h1>
              <p className="text-[13px] text-[#6E758A] mt-0.5">
                Compare verified agent proposals, review terms, and accept when ready to connect.
              </p>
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
                      <div className="font-semibold text-[#0F1633]">{co.agentName}</div>
                      <div className="text-[#0F1633]">{co.title}</div>
                      <div className="flex justify-between pt-1 border-t border-[#E7EAF2]">
                        <span className="text-[#6E758A]">Price</span>
                        <span className="font-semibold tabular-nums">{co.vehicleOrPlanPrice}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6E758A]">Fee</span>
                        <span className="font-semibold tabular-nums">{co.proposedFee}</span>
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

            <div className="space-y-3.5">
              {offers.map((offer) => {
                const isCompared = compareIds.includes(offer.id);
                const isAccepted = offer.status === 'Accepted';
                return (
                  <UniformRequestCard
                    key={offer.id}
                    title={offer.title}
                    badgeText={offer.status}
                    badgeHighlight={isAccepted}
                    leftPrimary={offer.vehicleOrPlanPrice}
                    leftLabel={offer.direction === 'seller' ? 'Target price' : 'Offer price'}
                    leftSecondary={offer.location}
                    centerValue={offer.timeline}
                    centerLabel="Turnaround"
                    rightPrimary={offer.proposedFee}
                    rightLabel="Commission"
                    rightSecondary="On completion"
                    verified
                    verifiedLabel="Verified"
                    footerBold={offer.agentName}
                    footerMuted={offer.location}
                    secondaryAction={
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
                    }
                    ctaLabel={isAccepted ? 'Connection' : 'Accept offer'}
                    ctaHighlight={isAccepted}
                    onCtaClick={() =>
                      isAccepted
                        ? setActiveTab('connections')
                        : setSelectedOfferForAgreement(offer)
                    }
                  />
                );
              })}
            </div>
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
                          {conn.partyName} · {conn.location} · Agreed fee {conn.agreedFee}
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

                      <div className="flex items-center gap-2">
                        <select
                          aria-label="Update progress milestone"
                          value={conn.milestone}
                          onChange={(e) =>
                            onUpdateMilestone(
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
            )}
          </section>
        )}

        {/* PROFILE & ACCOUNT MANAGEMENT */}
        {activeTab === 'profile' && (
          <ProfileHub
            session={session}
            onUpdateSession={onUpdateSession}
            onSwitchToAgent={onSwitchToAgent}
            onLogout={onLogout}
          />
        )}
      </main>

      {/* Agreement Confirmation Modal when Accepting Offer */}
      {selectedOfferForAgreement && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1633]/45 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={() => setSelectedOfferForAgreement(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[440px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl border border-[#E5E8F0] p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#EEF0F6]">
              <h2 className="text-[16px] font-semibold text-[#0F1633]">
                Confirm agreement &amp; connect
              </h2>
              <button
                type="button"
                onClick={() => setSelectedOfferForAgreement(null)}
                className="w-8 h-8 rounded-full bg-[#F3F5F8] text-[#0F1633] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-[13px] text-[#6E758A] space-y-2">
              <div className="font-semibold text-[#0F1633]">
                {selectedOfferForAgreement.agentName} · {selectedOfferForAgreement.title}
              </div>
              <div className="rounded-xl bg-[#F8F9FC] p-3 space-y-1 text-[12.5px]">
                <div className="flex justify-between">
                  <span>Price / target</span>
                  <span className="font-semibold text-[#0F1633] tabular-nums">
                    {selectedOfferForAgreement.vehicleOrPlanPrice}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Agreed commission</span>
                  <span className="font-semibold text-[#0F1633] tabular-nums">
                    {selectedOfferForAgreement.proposedFee}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Terms</span>
                  <span className="font-medium text-[#0F1633]">
                    {selectedOfferForAgreement.terms}
                  </span>
                </div>
              </div>
              <p className="text-[12px]">
                By confirming, ZAVII records this agreement and unlocks direct WhatsApp and phone contact with {selectedOfferForAgreement.agentName}.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onAcceptOffer(selectedOfferForAgreement);
                setSelectedOfferForAgreement(null);
                setActiveTab('connections');
              }}
              className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Agree terms &amp; establish connection
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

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
                  isActive ? 'bg-[#66F7C2] text-[#0F1633]' : 'text-[#6E758A]'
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
                  isActive ? 'font-semibold text-[#0F1633]' : 'font-medium text-[#6E758A]'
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
