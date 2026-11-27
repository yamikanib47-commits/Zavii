import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Flag,
  Link2,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  AgentConnection,
  AgentOffer,
  ConnectionMilestone,
  OfferStatus,
} from '../../types/leads';
import { CONNECTION_MILESTONES } from '../../data/leads';
import { UniformRequestCard } from '../LeadCard';

const OFFER_STATUS_FILTERS: ('All' | OfferStatus)[] = [
  'All',
  'Pending',
  'Accepted',
  'Declined',
  'Expired',
];

const OfferStatusPill: React.FC<{ status: OfferStatus }> = ({ status }) => {
  const styles: Record<OfferStatus, string> = {
    Pending: 'bg-[#FEF3C7] text-[#B45309]',
    Accepted: 'bg-[#66F7C2] text-[#0F1633]',
    Declined: 'bg-[#FEE2E2] text-[#B91C1C]',
    Expired: 'bg-[#EEF0F6] text-[#6E758A]',
  };
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-[11.5px] font-semibold whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* Section 6: "It's a Connection!" Success View                               */
/* -------------------------------------------------------------------------- */
interface ConnectionCreatedProps {
  connection: AgentConnection;
  onViewConnection: (connection: AgentConnection) => void;
  onBackToOffers: () => void;
}

export const ConnectionCreatedScreen: React.FC<ConnectionCreatedProps> = ({
  connection,
  onViewConnection,
  onBackToOffers,
}) => (
  <section className="max-w-2xl mx-auto space-y-4">
    <div className="bg-white rounded-[24px] border border-[#E7EAF2] p-6 sm:p-8 space-y-5 shadow-[0_8px_24px_rgba(15,22,51,0.06)]">
      <div className="w-12 h-12 rounded-full bg-[#66F7C2] text-[#0F1633] flex items-center justify-center">
        <Sparkles className="w-6 h-6" strokeWidth={2} />
      </div>

      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#118C5B]">
          {connection.refCode}
        </div>
        <h1 className="text-[24px] sm:text-[26px] font-semibold text-[#0F1633] tracking-[-0.02em] mt-0.5">
          It&apos;s a Connection!
        </h1>
        <p className="text-[13.5px] text-[#6E758A] mt-1 leading-relaxed">
          Your offer has been accepted. You can now coordinate the next steps with the requester.
        </p>
      </div>

      <dl className="rounded-[18px] bg-[#F8F9FC] border border-[#E7EAF2] p-4 space-y-2.5 text-[13px]">
        <div className="flex justify-between gap-4">
          <dt className="text-[#6E758A]">Accepted opportunity</dt>
          <dd className="font-semibold text-[#0F1633] text-right">
            {connection.title}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#6E758A]">Agreed vehicle price</dt>
          <dd className="font-semibold text-[#0F1633] tabular-nums">
            {connection.agreedPrice || 'As agreed'}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#6E758A]">Agreed commission</dt>
          <dd className="font-semibold text-[#118C5B] tabular-nums">
            {connection.agreedFee}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#6E758A]">Requester</dt>
          <dd className="font-medium text-[#0F1633]">
            {connection.partyName} · {connection.location}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#6E758A]">Connection date</dt>
          <dd className="font-medium text-[#0F1633]">{connection.createdAt}</dd>
        </div>
      </dl>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={() => onViewConnection(connection)}
          className="flex-1 py-3 px-5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          View Connection
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onBackToOffers}
          className="py-3 px-5 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[13px] font-medium cursor-pointer"
        >
          Back to My Offers
        </button>
      </div>
    </div>
  </section>
);

/* -------------------------------------------------------------------------- */
/* Section 5: My Offers Workspace + Offer Details                             */
/* -------------------------------------------------------------------------- */
interface MyOffersWorkspaceProps {
  offers: AgentOffer[];
  connections: AgentConnection[];
  onAcceptOfferToConnection: (offer: AgentOffer) => AgentConnection;
  onOpenConnectionDetails: (connection: AgentConnection) => void;
  onBackToOpportunities: () => void;
}

export const MyOffersWorkspace: React.FC<MyOffersWorkspaceProps> = ({
  offers,
  connections,
  onAcceptOfferToConnection,
  onOpenConnectionDetails,
  onBackToOpportunities,
}) => {
  const [filter, setFilter] = useState<'All' | OfferStatus>('All');
  const [selectedOffer, setSelectedOffer] = useState<AgentOffer | null>(null);
  const [confirmAcceptOffer, setConfirmAcceptOffer] = useState<AgentOffer | null>(null);
  const [createdConnection, setCreatedConnection] =
    useState<AgentConnection | null>(null);

  const filteredOffers = useMemo(() => {
    if (filter === 'All') return offers;
    return offers.filter((o) => o.status === filter);
  }, [offers, filter]);

  if (createdConnection) {
    return (
      <ConnectionCreatedScreen
        connection={createdConnection}
        onViewConnection={(conn) => {
          setCreatedConnection(null);
          setSelectedOffer(null);
          onOpenConnectionDetails(conn);
        }}
        onBackToOffers={() => {
          setCreatedConnection(null);
          setSelectedOffer(null);
        }}
      />
    );
  }

  /* Offer Details Page */
  if (selectedOffer) {
    const liveOffer =
      offers.find((o) => o.id === selectedOffer.id) || selectedOffer;
    const linkedConn = connections.find((c) => c.title === liveOffer.requestTitle);

    return (
      <section className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedOffer(null)}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to My Offers
          </button>
          <span className="text-[11.5px] font-semibold text-[#6E758A] tabular-nums">
            {liveOffer.refCode || liveOffer.id.toUpperCase()}
          </span>
        </div>

        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11.5px] font-medium text-[#6E758A]">
                {liveOffer.requestRefCode || 'Request'} · {liveOffer.location}
              </div>
              <h1 className="text-[20px] font-semibold text-[#0F1633] mt-0.5">
                {liveOffer.requestTitle}
              </h1>
            </div>
            <OfferStatusPill status={liveOffer.status} />
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4">
            <div>
              <span className="text-[11px] text-[#6E758A] block">Proposed price</span>
              <span className="text-[20px] font-semibold text-[#0F1633] tabular-nums">
                {liveOffer.proposedPrice || 'Agreed budget'}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-[#6E758A] block">Commission</span>
              <span className="text-[20px] font-semibold text-[#118C5B] tabular-nums">
                {liveOffer.proposedFee}
              </span>
            </div>
          </div>

          <dl className="space-y-2.5 text-[13px]">
            <div className="flex justify-between gap-4">
              <dt className="text-[#6E758A]">Sourcing method</dt>
              <dd className="font-medium text-[#0F1633] text-right">
                {liveOffer.sourcingMethod || liveOffer.proposedVehicleOrPlan}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6E758A]">Submitted</dt>
              <dd className="font-medium text-[#0F1633]">{liveOffer.submittedAt}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6E758A]">Requester</dt>
              <dd className="font-medium text-[#0F1633]">
                {liveOffer.requesterName || 'Verified Member'}
              </dd>
            </div>
          </dl>

          {liveOffer.message && (
            <div className="rounded-[14px] bg-[#F8F9FC] p-3.5 text-[12.5px] text-[#4C5570]">
              <div className="text-[11px] font-semibold text-[#0F1633] mb-0.5">
                Your message
              </div>
              {liveOffer.message}
            </div>
          )}

          {liveOffer.status === 'Pending' && (
            <div className="pt-2 border-t border-[#F0F2F7] space-y-2.5">
              <button
                type="button"
                onClick={() => setConfirmAcceptOffer(liveOffer)}
                className="w-full py-3 px-5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold cursor-pointer transition-colors"
              >
                Simulate Requester Acceptance → Create Connection
              </button>
              <p className="text-[11px] text-[#8E95A8] text-center">
                Prototype action: confirms offer acceptance and establishes a live Connection.
              </p>
            </div>
          )}

          {liveOffer.status === 'Accepted' && linkedConn && (
            <button
              type="button"
              onClick={() => onOpenConnectionDetails(linkedConn)}
              className="w-full py-3 px-5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              View Connection
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Confirmation Dialog for Acceptance */}
        {confirmAcceptOffer && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1633]/45 backdrop-blur-[2px] p-4"
            onClick={() => setConfirmAcceptOffer(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white rounded-[22px] border border-[#E7EAF2] p-6 space-y-4 shadow-2xl"
            >
              <h2 className="text-[17px] font-semibold text-[#0F1633]">
                Confirm Offer Acceptance
              </h2>
              <p className="text-[13px] text-[#6E758A] leading-relaxed">
                This marks <strong>{confirmAcceptOffer.requestTitle}</strong> as Accepted and establishes an accountable Connection with{' '}
                <strong>{confirmAcceptOffer.requesterName || 'the requester'}</strong>.
              </p>
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmAcceptOffer(null)}
                  className="flex-1 py-2.5 rounded-full bg-[#EEF0F6] text-[#0F1633] text-[12.5px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const conn = onAcceptOfferToConnection(confirmAcceptOffer);
                    setConfirmAcceptOffer(null);
                    setCreatedConnection(conn);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
                >
                  Confirm &amp; Connect
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }

  /* Offers List View */
  return (
    <section className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
          My Offers
        </h1>
        <button
          type="button"
          onClick={onBackToOpportunities}
          className="text-[12.5px] font-medium text-[#118C5B] hover:underline cursor-pointer"
        >
          Browse opportunities →
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {OFFER_STATUS_FILTERS.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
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

      {filteredOffers.length === 0 ? (
        <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-8 text-center space-y-2">
          <div className="text-[14px] font-semibold text-[#0F1633]">
            No {filter === 'All' ? '' : filter.toLowerCase() + ' '}offers
          </div>
          <p className="text-[12.5px] text-[#6E758A]">
            Explore open vehicle requests and submit an offer to see it here.
          </p>
          <button
            type="button"
            onClick={onBackToOpportunities}
            className="mt-2 px-5 py-2 rounded-full bg-[#66F7C2] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
          >
            Browse Opportunities
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredOffers.map((offer) => (
            <UniformRequestCard
              key={offer.id}
              title={offer.requestTitle}
              badgeText={offer.status}
              badgeHighlight={offer.status === 'Accepted'}
              leftPrimary={offer.proposedPrice || offer.proposedFee}
              leftLabel={offer.proposedPrice ? 'Proposed price' : 'Proposed fee'}
              leftSecondary={offer.location}
              centerValue={offer.submittedAt}
              centerLabel="Submitted"
              rightPrimary={offer.proposedFee}
              rightLabel="Commission"
              rightSecondary={
                offer.direction === 'seller' ? 'Seller request' : 'Buyer request'
              }
              verified
              verifiedLabel="Verified"
              footerBold={offer.location}
              footerMuted={offer.refCode || 'Offer'}
              ctaLabel={
                offer.status === 'Pending' ? 'Review offer' : 'View details'
              }
              ctaHighlight={offer.status === 'Accepted'}
              onCtaClick={() => setSelectedOffer(offer)}
            />
          ))}
        </div>
      )}
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/* Section 7: Connections List & Dedicated Connection Details Page            */
/* -------------------------------------------------------------------------- */
interface ConnectionsWorkspaceProps {
  connections: AgentConnection[];
  selectedConnectionId: string | null;
  onSelectConnection: (id: string | null) => void;
  onUpdateMilestone: (connId: string, milestone: ConnectionMilestone) => void;
  onMarkVehicleCompleted: (connId: string) => void;
  onReportIssue: (connId: string, reason: string) => void;
  onCancelConnection: (connId: string) => void;
  onBackToOpportunities: () => void;
}

export const ConnectionsWorkspace: React.FC<ConnectionsWorkspaceProps> = ({
  connections,
  selectedConnectionId,
  onSelectConnection,
  onUpdateMilestone,
  onMarkVehicleCompleted,
  onReportIssue,
  onCancelConnection,
  onBackToOpportunities,
}) => {
  const [showCompleteConfirm, setShowCompleteConfirm] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueNote, setIssueNote] = useState('Schedule delay or unresponsive contact');

  const activeConnection =
    connections.find((c) => c.id === selectedConnectionId) || null;

  /* Dedicated Connection Details Page */
  if (activeConnection) {
    const currentStepIdx = CONNECTION_MILESTONES.indexOf(activeConnection.milestone);
    const isCancelled = Boolean(activeConnection.cancelled);
    const isVehicleDone =
      activeConnection.vehicleStatus === 'Vehicle transaction completed';

    return (
      <section className="max-w-2xl mx-auto space-y-4 pb-8">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onSelectConnection(null)}
              aria-label="Back to Connections"
              className="w-9 h-9 rounded-full bg-white border border-[#E7EAF2] hover:bg-[#F3F5F8] text-[#0F1633] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[18px] sm:text-[20px] font-semibold text-[#0F1633] truncate">
                {activeConnection.title}
              </h1>
              <div className="text-[11.5px] font-medium text-[#6E758A] tabular-nums">
                {activeConnection.refCode} · Connected {activeConnection.createdAt}
              </div>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-[11.5px] font-semibold whitespace-nowrap shrink-0 ${
              isCancelled
                ? 'bg-[#FEE2E2] text-[#B91C1C]'
                : activeConnection.milestone === 'Completed'
                ? 'bg-[#66F7C2] text-[#0F1633]'
                : 'bg-[#E8FAF3] text-[#118C5B]'
            }`}
          >
            {isCancelled ? 'Cancelled' : activeConnection.milestone}
          </span>
        </div>

        {/* Connection Summary Card */}
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-full bg-[#0F1633] text-white flex items-center justify-center text-[13px] font-semibold shrink-0">
                {activeConnection.partyName.slice(0, 1)}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[14px] font-semibold text-[#0F1633] truncate">
                    {activeConnection.partyName}
                  </span>
                  <ShieldCheck className="w-4 h-4 text-[#118C5B] shrink-0" />
                </div>
                <div className="text-[12px] text-[#6E758A] truncate">
                  {activeConnection.direction === 'seller' ? 'Seller' : 'Buyer'} ·{' '}
                  {activeConnection.location}
                </div>
              </div>
            </div>

            <span className="text-[11px] font-medium text-[#118C5B]">
              {activeConnection.confirmationState}
            </span>
          </div>

          {activeConnection.vehicleSummary && (
            <div className="text-[13px] text-[#0F1633] font-medium bg-[#F8F9FC] rounded-[12px] px-3.5 py-2.5">
              {activeConnection.vehicleSummary}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4">
            <div>
              <span className="text-[11px] text-[#6E758A] block">Agreed price</span>
              <span className="text-[20px] font-semibold text-[#0F1633] tabular-nums">
                {activeConnection.agreedPrice || 'As agreed'}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-[#6E758A] block">Agreed commission</span>
              <span className="text-[20px] font-semibold text-[#118C5B] tabular-nums">
                {activeConnection.agreedFee}
              </span>
            </div>
          </div>

          {/* Contact Participant (Unlocked after connection) */}
          {!isCancelled && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={`https://wa.me/${activeConnection.phone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 min-w-[140px] py-2.5 px-4 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp {activeConnection.partyName}
              </a>
              <a
                href={`tel:${activeConnection.phone.replace(/\s+/g, '')}`}
                className="flex-1 min-w-[140px] py-2.5 px-4 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[12.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4" />
                {activeConnection.phone}
              </a>
            </div>
          )}
        </div>

        {/* 5-Stage Interactive Progress Tracker */}
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-[#0F1633]">
              Connection Progress
            </h2>
            <span className="text-[11.5px] text-[#6E758A]">
              Tap a stage to update
            </span>
          </div>

          <div className="space-y-2">
            {CONNECTION_MILESTONES.map((stage, idx) => {
              const isCompleted = !isCancelled && idx <= currentStepIdx;
              const isCurrent = !isCancelled && idx === currentStepIdx;
              return (
                <button
                  key={stage}
                  type="button"
                  disabled={isCancelled}
                  onClick={() => onUpdateMilestone(activeConnection.id, stage)}
                  className={`w-full text-left px-4 py-3 rounded-[14px] border flex items-center justify-between gap-3 transition-colors ${
                    isCancelled
                      ? 'opacity-50 cursor-not-allowed border-[#E7EAF2] bg-[#F8F9FC]'
                      : isCurrent
                      ? 'border-[#0F1633] bg-[#F8F9FC] cursor-pointer'
                      : isCompleted
                      ? 'border-[#66F7C2] bg-[#E8FAF3]/60 cursor-pointer'
                      : 'border-[#E7EAF2] bg-white hover:border-[#B8C0D4] cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-[#0F1633] text-white'
                          : isCompleted
                          ? 'bg-[#66F7C2] text-[#0F1633]'
                          : 'bg-[#EEF0F6] text-[#6E758A]'
                      }`}
                    >
                      {isCompleted && !isCurrent ? (
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <span
                      className={`text-[13px] ${
                        isCurrent || isCompleted
                          ? 'font-semibold text-[#0F1633]'
                          : 'font-medium text-[#6E758A]'
                      }`}
                    >
                      {stage}
                    </span>
                  </div>

                  {isCurrent && (
                    <span className="text-[11px] font-semibold text-[#118C5B]">
                      Current stage
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Connection vs Vehicle Transaction Status Distinction */}
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
                Vehicle transaction status
              </div>
              <div className="text-[15px] font-semibold text-[#0F1633] mt-0.5">
                {isCancelled
                  ? 'Cancelled'
                  : isVehicleDone
                  ? 'Vehicle transaction completed'
                  : 'In progress directly between parties'}
              </div>
            </div>
            {isVehicleDone && (
              <span className="w-8 h-8 rounded-full bg-[#66F7C2] text-[#0F1633] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            )}
          </div>

          <p className="text-[12px] text-[#6E758A] leading-relaxed">
            Completing the ZAVII connection marks your introduction milestones complete. Vehicle purchase payments and agent commissions are settled directly between buyer, seller, and agent.
          </p>

          {activeConnection.issueReported && (
            <div className="rounded-[12px] bg-[#FFFBEB] border border-[#FDE68A] px-3.5 py-2 text-[12px] text-[#92400E]">
              Issue logged: {activeConnection.issueReported}
            </div>
          )}

          {!isCancelled && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {!isVehicleDone && (
                <button
                  type="button"
                  onClick={() => setShowCompleteConfirm(true)}
                  className="px-4 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
                >
                  Mark Vehicle Transaction Completed
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowIssueModal(true)}
                className="px-4 py-2.5 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                Report an Issue
              </button>
              {activeConnection.milestone !== 'Completed' && !isVehicleDone && (
                <button
                  type="button"
                  onClick={() => setShowCancelConfirm(true)}
                  className="ml-auto text-[12px] font-medium text-[#B91C1C] hover:underline cursor-pointer"
                >
                  Cancel Connection
                </button>
              )}
            </div>
          )}
        </div>

        {/* Confirm Vehicle Transaction Completed Dialog */}
        {showCompleteConfirm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1633]/45 backdrop-blur-[2px] p-4"
            onClick={() => setShowCompleteConfirm(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white rounded-[22px] border border-[#E7EAF2] p-6 space-y-4 shadow-2xl"
            >
              <h2 className="text-[17px] font-semibold text-[#0F1633]">
                Complete Vehicle Transaction?
              </h2>
              <p className="text-[13px] text-[#6E758A]">
                Confirm that the vehicle sale/purchase with {activeConnection.partyName} has concluded and your connection stage can be set to Completed.
              </p>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCompleteConfirm(false)}
                  className="flex-1 py-2.5 rounded-full bg-[#EEF0F6] text-[#0F1633] text-[12.5px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onMarkVehicleCompleted(activeConnection.id);
                    setShowCompleteConfirm(false);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-[#66F7C2] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
                >
                  Confirm Completed
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cancel Connection Confirmation Dialog */}
        {showCancelConfirm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1633]/45 backdrop-blur-[2px] p-4"
            onClick={() => setShowCancelConfirm(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white rounded-[22px] border border-[#E7EAF2] p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center gap-2 text-[#B91C1C]">
                <AlertTriangle className="w-5 h-5" />
                <h2 className="text-[17px] font-semibold text-[#0F1633]">
                  Cancel Connection?
                </h2>
              </div>
              <p className="text-[13px] text-[#6E758A]">
                Cancelling closes coordination for {activeConnection.refCode}. Any eligible credit reversal follows platform rules.
              </p>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCancelConfirm(false)}
                  className="flex-1 py-2.5 rounded-full bg-[#EEF0F6] text-[#0F1633] text-[12.5px] font-medium cursor-pointer"
                >
                  Keep Active
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCancelConnection(activeConnection.id);
                    setShowCancelConfirm(false);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-[#FEE2E2] text-[#B91C1C] text-[12.5px] font-semibold cursor-pointer"
                >
                  Cancel Connection
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Report Issue Dialog */}
        {showIssueModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1633]/45 backdrop-blur-[2px] p-4"
            onClick={() => setShowIssueModal(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white rounded-[22px] border border-[#E7EAF2] p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[17px] font-semibold text-[#0F1633]">
                  Report an Issue
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIssueModal(false)}
                  className="w-7 h-7 rounded-full bg-[#F3F5F8] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={3}
                value={issueNote}
                onChange={(e) => setIssueNote(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0EE] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
              />
              <button
                type="button"
                onClick={() => {
                  onReportIssue(
                    activeConnection.id,
                    issueNote.trim() || 'Reported issue'
                  );
                  setShowIssueModal(false);
                }}
                className="w-full py-2.5 rounded-full bg-[#0F1633] text-white text-[13px] font-medium cursor-pointer"
              >
                Submit Issue Report
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  /* Connections List View */
  return (
    <section className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
          Connections
        </h1>
        <button
          type="button"
          onClick={onBackToOpportunities}
          className="text-[12.5px] font-medium text-[#118C5B] hover:underline cursor-pointer"
        >
          Find more opportunities →
        </button>
      </div>

      {connections.length === 0 ? (
        <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-8 text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-[#F3F5F8] text-[#0F1633] mx-auto flex items-center justify-center">
            <Link2 className="w-4 h-4" />
          </div>
          <div className="text-[14px] font-semibold text-[#0F1633]">
            No connections yet
          </div>
          <p className="text-[12.5px] text-[#6E758A]">
            When a buyer or seller accepts your offer, your connection will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {connections.map((conn) => (
            <UniformRequestCard
              key={conn.id}
              title={conn.title}
              badgeText={conn.cancelled ? 'Cancelled' : conn.milestone}
              badgeHighlight={!conn.cancelled && conn.milestone === 'Completed'}
              leftPrimary={conn.agreedPrice || conn.agreedFee}
              leftLabel={conn.agreedPrice ? 'Agreed price' : 'Agreed fee'}
              leftSecondary={conn.partyName}
              centerValue={conn.createdAt}
              centerLabel={conn.refCode}
              rightPrimary={conn.agreedFee}
              rightLabel="Commission"
              rightSecondary={
                conn.vehicleStatus || 'In progress'
              }
              verified
              verifiedLabel="Verified"
              footerBold={conn.location}
              footerMuted={
                conn.direction === 'seller' ? 'Seller connection' : 'Buyer connection'
              }
              ctaLabel="View connection"
              ctaHighlight={conn.milestone === 'Completed'}
              onCtaClick={() => onSelectConnection(conn.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
};
