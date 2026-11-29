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
  X,
} from 'lucide-react';
import {
  AgentConnection,
  AgentOffer,
  ConnectionMilestone,
  OfferStatus,
} from '../../types/leads';
import { CONNECTION_MILESTONES } from '../../data/leads';
import { UniformRequestCard } from '../LeadCard';
import {
  ActionSuccessCard,
  useActionFeedback,
} from '../feedback/ActionFeedback';
import { useLegal } from '../../context/LegalContext';

const OFFER_STATUS_FILTERS: ('All' | OfferStatus)[] = [
  'All',
  'Pending',
  'Accepted',
  'Declined',
  'Withdrawn',
  'Expired',
];

const OfferStatusPill: React.FC<{ status: OfferStatus }> = ({ status }) => {
  const styles: Record<OfferStatus, string> = {
    Pending: 'bg-[#FEF3C7] text-[#B45309]',
    Accepted: 'bg-[#66F7C2] text-[#0F1633]',
    Declined: 'bg-[#FEE2E2] text-[#B91C1C]',
    Withdrawn: 'bg-[#EEF0F6] text-[#4C5570]',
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
  <section className="max-w-[420px] mx-auto py-2">
    <ActionSuccessCard
      config={{
        kind: 'create-connection',
        title: "It's a Connection!",
        heroValue: connection.agreedPrice || connection.agreedFee,
        subtitle:
          'Your offer has been accepted. You can now coordinate next steps directly.',
        summaryLabel: 'Connected opportunity',
        summaryTitle: connection.title,
        summarySubtitle: `${connection.refCode} · ${connection.partyName} · ${connection.location}`,
        details: [
          {
            label: 'Agreed commission',
            value: connection.agreedFee,
            highlight: true,
          },
          { label: 'Connection date', value: connection.createdAt },
        ],
        primaryLabel: 'View Connection',
        onPrimary: () => onViewConnection(connection),
        secondaryLabel: 'Back to My Offers',
        onSecondary: onBackToOffers,
      }}
    />
  </section>
);

/* -------------------------------------------------------------------------- */
/* Section 5: My Offers Workspace + Offer Details                             */
/* -------------------------------------------------------------------------- */
interface MyOffersWorkspaceProps {
  offers: AgentOffer[];
  connections: AgentConnection[];
  onAcceptOfferToConnection: (offer: AgentOffer) => AgentConnection;
  onWithdrawOffer: (offerId: string) => void;
  onOpenConnectionDetails: (connection: AgentConnection) => void;
  onBackToOpportunities: () => void;
}

export const MyOffersWorkspace: React.FC<MyOffersWorkspaceProps> = ({
  offers,
  connections,
  onAcceptOfferToConnection,
  onWithdrawOffer,
  onOpenConnectionDetails,
  onBackToOpportunities,
}) => {
  const [filter, setFilter] = useState<'All' | OfferStatus>('All');
  const [selectedOffer, setSelectedOffer] = useState<AgentOffer | null>(null);
  const [createdConnection, setCreatedConnection] =
    useState<AgentConnection | null>(null);
  const { requestConfirmation, closeAll } = useActionFeedback();
  const { openOfferAgreement } = useLegal();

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
            <div className="pt-3 border-t border-[#F0F2F7] space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  openOfferAgreement(
                    {
                      offerId: liveOffer.id,
                      referenceId: liveOffer.refCode || liveOffer.id.toUpperCase(),
                      vehicleTitle: liveOffer.requestTitle,
                      requestDetails:
                        liveOffer.sourcingMethod || liveOffer.proposedVehicleOrPlan,
                      location: liveOffer.location,
                      proposedPrice: liveOffer.proposedPrice || 'Agreed budget',
                      agreedCommission: liveOffer.proposedFee,
                      commissionPayer:
                        liveOffer.direction === 'seller' ? 'Seller' : 'Buyer',
                      commissionPayableWhen:
                        'Upon completion of vehicle sale and handover',
                      requesterName: liveOffer.requesterName || 'Verified Member',
                      requesterPhone: liveOffer.requesterPhone,
                      agentName: 'Mwansa Auto Connect',
                      actorRole: 'agent',
                      direction: liveOffer.direction,
                    },
                    () => {
                      const conn = onAcceptOfferToConnection(liveOffer);
                      setCreatedConnection(conn);
                    }
                  )
                }
                className="w-full py-3 px-5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold cursor-pointer transition-colors"
              >
                Simulate Requester Acceptance → Create Connection
              </button>
              <button
                type="button"
                onClick={() =>
                  requestConfirmation({
                    kind: 'withdraw-offer',
                    tone: 'danger',
                    title: 'Withdraw your offer?',
                    description: `You're about to withdraw your offer for ${liveOffer.requestTitle}. The requester will no longer be able to accept it.`,
                    details: [
                      {
                        label: 'Offer reference',
                        value: liveOffer.refCode || liveOffer.id.toUpperCase(),
                      },
                      {
                        label: 'Proposed price',
                        value: liveOffer.proposedPrice || 'Agreed budget',
                      },
                      { label: 'Credits affected', value: 'None (credits unchanged)' },
                    ],
                    primaryLabel: 'Confirm & Withdraw',
                    secondaryLabel: 'Keep Offer',
                    onConfirm: async () => {
                      await new Promise((r) => setTimeout(r, 260));
                      onWithdrawOffer(liveOffer.id);
                      return {
                        status: 'success',
                        success: {
                          kind: 'withdraw-offer',
                          title: 'Offer withdrawn',
                          subtitle:
                            'Your offer has been withdrawn and removed from active consideration.',
                          summaryLabel: 'Withdrawn offer',
                          summaryTitle: liveOffer.requestTitle,
                          summarySubtitle: `${liveOffer.refCode || liveOffer.id.toUpperCase()} · ${liveOffer.location}`,
                          primaryLabel: 'Back to My Offers',
                          onPrimary: () => {
                            closeAll();
                            setSelectedOffer(null);
                          },
                        },
                      };
                    },
                  })
                }
                className="w-full py-2.5 px-5 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] text-[13px] font-semibold cursor-pointer transition-colors"
              >
                Withdraw Offer
              </button>
              <p className="text-[11px] text-[#8E95A8] text-center">
                Browsing and submitting offers do not consume connection credits.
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
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueNote, setIssueNote] = useState('Schedule delay or unresponsive contact');
  const { requestConfirmation, closeAll } = useActionFeedback();
  const { openDocument } = useLegal();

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

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#6E758A]">
            <span>
              Any subsequent changes must be mutually agreed upon by both parties.
            </span>
            <button
              type="button"
              onClick={() => openDocument('commission')}
              className="font-semibold text-[#118C5B] hover:underline cursor-pointer"
            >
              View Commission Policy
            </button>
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
                  onClick={() =>
                    requestConfirmation({
                      kind: 'complete-transaction',
                      title: 'Complete this transaction?',
                      description: `Confirm that the vehicle transaction with ${activeConnection.partyName} has concluded and mark this connection Completed.`,
                      details: [
                        { label: 'Vehicle', value: activeConnection.title },
                        {
                          label: 'Agreed price',
                          value: activeConnection.agreedPrice || 'As agreed',
                        },
                        {
                          label: 'Commission',
                          value: activeConnection.agreedFee,
                          highlight: true,
                        },
                      ],
                      note: 'Vehicle payments and commissions are settled directly between buyer, seller, and agent.',
                      primaryLabel: 'Confirm Completed',
                      secondaryLabel: 'Go Back',
                      onConfirm: async () => {
                        await new Promise((r) => setTimeout(r, 280));
                        onMarkVehicleCompleted(activeConnection.id);
                        return {
                          status: 'success',
                          success: {
                            kind: 'complete-transaction',
                            title: 'Transaction marked complete!',
                            heroValue:
                              activeConnection.agreedPrice || activeConnection.agreedFee,
                            subtitle: `Your connection with ${activeConnection.partyName} is now marked Completed.`,
                            summaryLabel: 'Completed connection',
                            summaryTitle: activeConnection.title,
                            summarySubtitle: `${activeConnection.refCode} · ${activeConnection.location}`,
                            details: [
                              {
                                label: 'Agreed commission',
                                value: activeConnection.agreedFee,
                                highlight: true,
                              },
                              {
                                label: 'Status',
                                value: 'Vehicle transaction completed',
                              },
                            ],
                            primaryLabel: 'Back to Connections',
                            onPrimary: () => {
                              closeAll();
                              onSelectConnection(null);
                            },
                            secondaryLabel: 'Stay on Details',
                            onSecondary: closeAll,
                          },
                        };
                      },
                    })
                  }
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
                  onClick={() =>
                    requestConfirmation({
                      kind: 'cancel-connection',
                      tone: 'danger',
                      title: 'Cancel this connection?',
                      description: `Cancelling closes coordination with ${activeConnection.partyName} for ${activeConnection.refCode}.`,
                      details: [
                        { label: 'Connection ref', value: activeConnection.refCode },
                        { label: 'Vehicle', value: activeConnection.title },
                        { label: 'Credit policy', value: 'Follows platform reversal rules' },
                      ],
                      primaryLabel: 'Cancel Connection',
                      secondaryLabel: 'Keep Active',
                      onConfirm: async () => {
                        await new Promise((r) => setTimeout(r, 280));
                        onCancelConnection(activeConnection.id);
                        return {
                          status: 'success',
                          success: {
                            kind: 'cancel-connection',
                            title: 'Connection cancelled',
                            subtitle: `Coordination for ${activeConnection.refCode} has been closed.`,
                            summaryLabel: 'Closed connection',
                            summaryTitle: activeConnection.title,
                            summarySubtitle: `${activeConnection.refCode} · ${activeConnection.partyName}`,
                            primaryLabel: 'Back to Connections',
                            onPrimary: () => {
                              closeAll();
                              onSelectConnection(null);
                            },
                          },
                        };
                      },
                    })
                  }
                  className="ml-auto text-[12px] font-medium text-[#B91C1C] hover:underline cursor-pointer"
                >
                  Cancel Connection
                </button>
              )}
            </div>
          )}
        </div>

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
