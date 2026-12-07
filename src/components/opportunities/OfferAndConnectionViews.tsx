import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  FileText,
  Flag,
  Link2,
  Loader2,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  AccountRestrictionStatus,
  AgentConnection,
  AgentOffer,
  CompensationProposal,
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
import {
  CounterofferPayload,
  OfferDetailModel,
  OfferDetailsAndNegotiation,
} from '../offers/OfferDetailsAndNegotiation';
import { SubscriptionStatus } from '../wallet/walletTypes';
import {
  AccessRestrictionBanner,
  EmptyStateCard,
  InlineErrorAlert,
  UnavailableContentCard,
} from '../feedback/StatePrimitives';
import { resolvePublicBusinessProfileByName } from '../../data/businessProfiles';
import { ExpandableBusinessProfile } from '../business/ExpandableBusinessProfile';
import {
  CompensationSection,
  OpportunityTermsSummary,
  formatCompensationValue,
  formatConditionLabel,
  formatPaidByLabel,
  getCompensationStatus,
  validateCompensation,
} from '../common/OpportunityTermsFields';

export interface ConnectionCompensationAction {
  action: 'agree' | 'propose' | 'revise' | 'reset_unspecified';
  compensation?: CompensationProposal;
}

const OFFER_STATUS_FILTERS: ('All' | OfferStatus)[] = [
  'All',
  'Pending',
  'Counteroffer Received',
  'Counteroffer Sent',
  'Accepted',
  'Declined',
  'Withdrawn',
  'Expired',
];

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
        summaryLabel: 'Matched request',
        summaryTitle: connection.title,
        summarySubtitle: `${connection.refCode} · ${connection.partyName} · ${connection.location}`,
        details: [
          {
            label: 'Agreed fee',
            value: connection.agreedFee,
            highlight: true,
          },
          { label: 'Connected on', value: connection.createdAt },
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
  selectedOfferId?: string | null;
  accountStatus?: AccountRestrictionStatus;
  credits?: number;
  membershipStatus?: SubscriptionStatus;
  onResolveRestriction?: () => void;
  onSelectOffer?: (offerId: string | null) => void;
  onAcceptOfferToConnection: (offer: AgentOffer) => AgentConnection;
  onDeclineOffer: (offerId: string) => void;
  onWithdrawOffer: (offerId: string) => void;
  onCounterOffer: (offerId: string, payload: CounterofferPayload) => void;
  onOpenConnectionDetails: (connection: AgentConnection) => void;
  onBackToOpportunities: () => void;
  onInspectBusinessProfile?: (businessName: string) => void;
  currentBusinessName?: string;
}

export const MyOffersWorkspace: React.FC<MyOffersWorkspaceProps> = ({
  offers,
  connections,
  selectedOfferId: controlledOfferId,
  accountStatus = 'active',
  credits,
  membershipStatus,
  onResolveRestriction,
  onSelectOffer,
  onAcceptOfferToConnection,
  onDeclineOffer,
  onWithdrawOffer,
  onCounterOffer,
  onOpenConnectionDetails,
  onBackToOpportunities,
  onInspectBusinessProfile,
  currentBusinessName,
}) => {
  const [filter, setFilter] = useState<'All' | OfferStatus>('All');
  const [uncontrolledOfferId, setUncontrolledOfferId] = useState<string | null>(
    null
  );
  const selectedOfferId =
    controlledOfferId !== undefined ? controlledOfferId : uncontrolledOfferId;
  const setSelectedOfferId = (id: string | null) => {
    if (onSelectOffer) {
      onSelectOffer(id);
    } else {
      setUncontrolledOfferId(id);
    }
  };
  const [createdConnection, setCreatedConnection] =
    useState<AgentConnection | null>(null);
  const { openOfferAgreement } = useLegal();

  const filteredOffers = useMemo(() => {
    if (filter === 'All') return offers;
    return offers.filter((o) => o.status === filter);
  }, [offers, filter]);

  const liveOffer = useMemo(
    () => offers.find((o) => o.id === selectedOfferId) || null,
    [offers, selectedOfferId]
  );

  if (createdConnection) {
    return (
      <ConnectionCreatedScreen
        connection={createdConnection}
        onViewConnection={(conn) => {
          setCreatedConnection(null);
          setSelectedOfferId(null);
          onOpenConnectionDetails(conn);
        }}
        onBackToOffers={() => {
          setCreatedConnection(null);
          setSelectedOfferId(null);
        }}
      />
    );
  }

  if (selectedOfferId && !liveOffer) {
    return (
      <UnavailableContentCard
        title="Offer no longer available"
        description="This offer was removed or has closed."
        backLabel="Back to Offers"
        onBack={() => setSelectedOfferId(null)}
        secondaryLabel="Browse Requests"
        onSecondary={onBackToOpportunities}
      />
    );
  }

  /* Dedicated Agent Offer Details Page */
  if (liveOffer) {
    const linkedConn = connections.find(
      (c) => c.title === liveOffer.requestTitle
    );

    const detailModel: OfferDetailModel = {
      id: liveOffer.id,
      refCode: liveOffer.refCode,
      requestId: liveOffer.requestId,
      requestRefCode: liveOffer.requestRefCode,
      requestTitle: liveOffer.requestTitle,
      direction: liveOffer.direction,
      location: liveOffer.location,
      title: liveOffer.requestTitle,
      summary: liveOffer.proposedVehicleOrPlan,
      sourcingMethod: liveOffer.sourcingMethod,
      proposedPrice: liveOffer.proposedPrice || 'Agreed budget',
      proposedCommission: liveOffer.compensation
        ? formatCompensationValue(liveOffer.compensation)
        : liveOffer.proposedFee || 'Not specified',
      commissionPayer: liveOffer.commissionPayer,
      representation: liveOffer.representation,
      vehicleOwnership: liveOffer.vehicleOwnership,
      compensation: liveOffer.compensation,
      compensationStatus: liveOffer.compensationStatus,
      terms: liveOffer.compensation?.condition
        ? formatConditionLabel(
            liveOffer.compensation.condition,
            liveOffer.compensation.conditionCustom
          )
        : undefined,
      submittedAt: liveOffer.submittedAt,
      message: liveOffer.message,
      counterpartyName: liveOffer.requesterName || 'Verified Member',
      counterpartyRoleLabel:
        liveOffer.direction === 'seller' ? 'Seller' : 'Buyer',
      status: liveOffer.status,
      awaitingActionFrom: liveOffer.awaitingActionFrom,
      negotiationHistory: liveOffer.negotiationHistory,
    };

    const triggerAgreement = () => {
      const compValue = liveOffer.compensation
        ? formatCompensationValue(liveOffer.compensation)
        : liveOffer.proposedFee || 'Not specified';
      const payerText = liveOffer.compensation?.paidBy
        ? formatPaidByLabel(
            liveOffer.compensation.paidBy,
            liveOffer.compensation.paidByCustom
          )
        : liveOffer.commissionPayer || 'To be agreed';
      const conditionText = liveOffer.compensation?.condition
        ? formatConditionLabel(
            liveOffer.compensation.condition,
            liveOffer.compensation.conditionCustom
          )
        : 'Upon completion of vehicle sale and handover';

      return openOfferAgreement(
        {
          offerId: liveOffer.id,
          referenceId: liveOffer.refCode || liveOffer.id.toUpperCase(),
          vehicleTitle: liveOffer.requestTitle,
          requestDetails:
            liveOffer.sourcingMethod || liveOffer.proposedVehicleOrPlan,
          location: liveOffer.location,
          proposedPrice: liveOffer.proposedPrice || 'Agreed budget',
          agreedCommission: compValue,
          commissionPayer: payerText,
          commissionPayableWhen: conditionText,
          requesterName: liveOffer.requesterName || 'Verified Member',
          requesterPhone: liveOffer.requesterPhone,
          agentName:
            liveOffer.submittingBusinessName ||
            currentBusinessName ||
            'Mwansa Auto Connect',
          actorRole: 'agent',
          direction: liveOffer.direction,
        },
        () => {
          const conn = onAcceptOfferToConnection(liveOffer);
          setCreatedConnection(conn);
        }
      );
    };

    const isBusinessRequester = liveOffer.requesterAccountType === 'BUSINESS';
    const businessRequesterProfile = isBusinessRequester
      ? resolvePublicBusinessProfileByName(
          liveOffer.requesterBusinessName || liveOffer.requesterName
        )
      : null;

    return (
      <OfferDetailsAndNegotiation
        offer={detailModel}
        viewerRole="agent"
        hasConnection={Boolean(linkedConn)}
        accountStatus={accountStatus}
        credits={credits}
        membershipStatus={membershipStatus}
        counterpartyIsBusiness={Boolean(businessRequesterProfile)}
        counterpartyProfile={businessRequesterProfile}
        onViewCounterpartyProfile={
          businessRequesterProfile && onInspectBusinessProfile
            ? () => onInspectBusinessProfile(businessRequesterProfile.businessName)
            : undefined
        }
        onResolveRestriction={onResolveRestriction}
        onBrowseOpportunities={() => {
          setSelectedOfferId(null);
          onBackToOpportunities();
        }}
        onBack={() => setSelectedOfferId(null)}
        onAcceptOffer={triggerAgreement}
        onSimulateAcceptance={triggerAgreement}
        onDeclineOffer={() => onDeclineOffer(liveOffer.id)}
        onWithdrawOffer={() => onWithdrawOffer(liveOffer.id)}
        onSubmitCounteroffer={(payload) =>
          onCounterOffer(liveOffer.id, payload)
        }
        onViewConnection={
          linkedConn ? () => onOpenConnectionDetails(linkedConn) : undefined
        }
      />
    );
  }

  /* Offers List View */
  return (
    <section data-tour="agent-offers-list" className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
          My Offers
        </h1>
        <button
          type="button"
          onClick={onBackToOpportunities}
          className="text-[12.5px] font-medium text-[#118C5B] hover:underline cursor-pointer"
        >
          Browse requests →
        </button>
      </div>

      {accountStatus !== 'active' && (
        <AccessRestrictionBanner
          kind={
            accountStatus === 'suspended'
              ? 'suspended'
              : accountStatus === 'restricted'
              ? 'restricted'
              : 'unverified'
          }
          actionLabel={accountStatus === 'unverified' ? 'Verify account' : 'Contact support'}
          onAction={onResolveRestriction}
        />
      )}

      {accountStatus === 'active' &&
        (credits === 0 ||
          membershipStatus === 'Expired' ||
          membershipStatus === 'Cancelled') && (
          <AccessRestrictionBanner
            kind={credits === 0 ? 'zero-credits' : 'inactive-membership'}
            actionLabel={credits === 0 ? 'Buy Connections' : 'Renew Plan'}
            onAction={onResolveRestriction}
          />
        )}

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
        <EmptyStateCard
          icon={<FileText className="w-5 h-5" />}
          title={offers.length === 0 ? 'No offers sent yet' : `No ${filter.toLowerCase()} offers`}
          description={
            offers.length === 0
              ? 'Browse open buyer and seller requests and send an offer to see it here.'
              : 'No offers match this filter right now.'
          }
          primaryLabel={offers.length === 0 ? 'Browse Requests' : 'Show all offers'}
          onPrimary={offers.length === 0 ? onBackToOpportunities : () => setFilter('All')}
          secondaryLabel={offers.length > 0 ? 'Browse Requests' : undefined}
          onSecondary={offers.length > 0 ? onBackToOpportunities : undefined}
        />
      ) : (
        <div className="space-y-3.5">
          {filteredOffers.map((offer) => {
            const isActionNeeded = offer.status === 'Counteroffer Received';
            return (
              <UniformRequestCard
                key={offer.id}
                title={offer.requestTitle}
                badgeText={offer.status}
                badgeHighlight={offer.status === 'Accepted' || isActionNeeded}
                leftPrimary={offer.proposedPrice || offer.proposedFee}
                leftLabel={offer.proposedPrice ? 'Proposed price' : 'Proposed fee'}
                leftSecondary={offer.location}
                centerValue={offer.submittedAt}
                centerLabel={
                  offer.negotiationHistory && offer.negotiationHistory.length > 1
                    ? `${offer.negotiationHistory.length} rounds`
                    : 'Submitted'
                }
                rightPrimary={
                  offer.compensation
                    ? formatCompensationValue(offer.compensation)
                    : offer.proposedFee || 'Not specified'
                }
                rightLabel="Compensation"
                rightSecondary={
                  offer.direction === 'seller' ? 'Seller request' : 'Buyer request'
                }
                verified
                verifiedLabel="Verified"
                footerBold={offer.location}
                footerMuted={offer.refCode || 'Offer'}
                ctaLabel={
                  isActionNeeded
                    ? 'Respond'
                    : offer.status === 'Pending'
                    ? 'Review offer'
                    : 'View details'
                }
                ctaHighlight={offer.status === 'Accepted' || isActionNeeded}
                onCtaClick={() => setSelectedOfferId(offer.id)}
              />
            );
          })}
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
  viewerRole?: 'agent' | 'consumer';
  accountStatus?: AccountRestrictionStatus;
  onResolveRestriction?: () => void;
  onSelectConnection: (id: string | null) => void;
  onUpdateMilestone: (connId: string, milestone: ConnectionMilestone) => void;
  onUpdateConnectionCompensation?: (
    connId: string,
    payload: ConnectionCompensationAction
  ) => void;
  onMarkVehicleCompleted: (connId: string) => void;
  onReportIssue: (connId: string, reason: string) => void;
  onCancelConnection: (connId: string) => void;
  onBackToOpportunities: () => void;
  onViewPartyProfile?: (partyName: string) => void;
}

export const ConnectionsWorkspace: React.FC<ConnectionsWorkspaceProps> = ({
  connections,
  selectedConnectionId,
  viewerRole = 'agent',
  accountStatus = 'active',
  onResolveRestriction,
  onSelectConnection,
  onUpdateMilestone,
  onUpdateConnectionCompensation,
  onMarkVehicleCompleted,
  onReportIssue,
  onCancelConnection,
  onBackToOpportunities,
  onViewPartyProfile,
}) => {
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueNote, setIssueNote] = useState('Schedule delay or unresponsive contact');
  const [issueError, setIssueError] = useState<string | null>(null);
  const [isReportingIssue, setIsReportingIssue] = useState(false);
  const [updatingStage, setUpdatingStage] = useState<ConnectionMilestone | null>(null);
  const [stageNotice, setStageNotice] = useState<string | null>(null);
  const [editingCompForId, setEditingCompForId] = useState<string | null>(null);
  const [draftComp, setDraftComp] = useState<CompensationProposal | undefined>(
    undefined
  );
  const [compError, setCompError] = useState<string | null>(null);
  const { requestConfirmation, showSuccess, closeAll } = useActionFeedback();
  const { openDocument } = useLegal();

  const activeConnection =
    connections.find((c) => c.id === selectedConnectionId) || null;

  if (selectedConnectionId && !activeConnection) {
    return (
      <UnavailableContentCard
        title="Connection no longer available"
        description="This introduction was archived or is no longer active."
        backLabel="Back to Connections"
        onBack={() => onSelectConnection(null)}
        secondaryLabel={
          viewerRole === 'consumer' ? 'Review offers' : 'Browse Requests'
        }
        onSecondary={onBackToOpportunities}
      />
    );
  }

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

        {accountStatus !== 'active' && !isCancelled && (
          <AccessRestrictionBanner
            kind={
              accountStatus === 'suspended'
                ? 'suspended'
                : accountStatus === 'restricted'
                ? 'restricted'
                : 'unverified'
            }
            actionLabel={accountStatus === 'unverified' ? 'Verify account' : 'Contact support'}
            onAction={onResolveRestriction}
          />
        )}

        {isCancelled && (
          <div className="rounded-[18px] bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[#991B1B]">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              This connection is cancelled and can no longer be updated.
            </span>
            <button
              type="button"
              onClick={onBackToOpportunities}
              className="px-3.5 py-1.5 rounded-full bg-white border border-[#FECACA] text-[#0F1633] text-[12px] font-semibold cursor-pointer"
            >
              {viewerRole === 'consumer' ? 'Review offers' : 'Browse requests'}
            </button>
          </div>
        )}

        {/* Connection Summary Card */}
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
          {(() => {
            const isBusinessParty =
              activeConnection.partyAccountType === 'BUSINESS' ||
              (viewerRole === 'consumer' &&
                activeConnection.partyAccountType !== 'PERSONAL');
            const partyBusinessProfile = isBusinessParty
              ? resolvePublicBusinessProfileByName(
                  activeConnection.partyBusinessName || activeConnection.partyName
                )
              : null;

            if (
              partyBusinessProfile &&
              partyBusinessProfile.accountType === 'BUSINESS'
            ) {
              return (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
                      {viewerRole === 'consumer'
                        ? 'Connected business'
                        : activeConnection.direction === 'seller'
                        ? 'Business seller'
                        : 'Business buyer'}
                    </span>
                    <span className="text-[11px] font-medium text-[#118C5B]">
                      {activeConnection.confirmationState}
                    </span>
                  </div>
                  <ExpandableBusinessProfile
                    profile={partyBusinessProfile}
                    isBusinessAccount
                    roleContextLabel={
                      viewerRole === 'consumer'
                        ? 'Business Account'
                        : activeConnection.direction === 'seller'
                        ? 'Seller'
                        : 'Buyer'
                    }
                    onViewFullProfile={(profile) =>
                      onViewPartyProfile?.(profile.businessName)
                    }
                  />
                </div>
              );
            }

            return (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full bg-[#0F1633] text-white flex items-center justify-center text-[13px] font-semibold shrink-0">
                    {activeConnection.partyName.slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[14px] font-semibold text-[#0F1633] truncate">
                        {activeConnection.partyName}
                      </span>
                      <ShieldCheck className="w-3.5 h-3.5 text-[#118C5B] shrink-0" />
                    </div>
                    <div className="text-[12px] text-[#6E758A] truncate">
                      {activeConnection.direction === 'seller'
                        ? 'Private Personal Account · Seller'
                        : 'Private Personal Account · Buyer'}{' '}
                      · {activeConnection.location}
                    </div>
                  </div>
                </div>

                <span className="text-[11px] font-medium text-[#118C5B]">
                  {activeConnection.confirmationState}
                </span>
              </div>
            );
          })()}

          {activeConnection.vehicleSummary && (
            <div className="text-[13px] text-[#0F1633] font-medium bg-[#F8F9FC] rounded-[12px] px-3.5 py-2.5">
              {activeConnection.vehicleSummary}
            </div>
          )}

          {(activeConnection.representation || activeConnection.vehicleOwnership) && (
            <OpportunityTermsSummary
              representation={activeConnection.representation}
              vehicleOwnership={activeConnection.vehicleOwnership}
              showCompensation={false}
            />
          )}

          {(() => {
            const compStatus = getCompensationStatus(
              activeConnection.compensation,
              activeConnection.compensationStatus
            );
            const compDisplay = activeConnection.compensation
              ? formatCompensationValue(activeConnection.compensation)
              : activeConnection.agreedFee || 'Not specified';
            const myRoleKey: 'requester' | 'agent' =
              viewerRole === 'consumer' ? 'requester' : 'agent';
            const confirmedBy = activeConnection.compensationConfirmedBy || [];
            const viewerHasConfirmed = confirmedBy.includes(myRoleKey);
            const isEditingComp = editingCompForId === activeConnection.id;

            const statusColor =
              compStatus === 'Agreed'
                ? 'bg-[#66F7C2] text-[#0F1633]'
                : compStatus === 'Negotiating'
                ? 'bg-[#FEF3C7] text-[#B45309]'
                : compStatus === 'Proposed'
                ? 'bg-[#E8FAF3] text-[#118C5B]'
                : 'bg-[#EEF0F6] text-[#4C5570]';

            return (
              <>
                <div className="grid grid-cols-2 gap-3 rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4">
                  <div>
                    <span className="text-[11px] text-[#6E758A] block">
                      Agreed price
                    </span>
                    <span className="text-[20px] font-semibold text-[#0F1633] tabular-nums">
                      {activeConnection.agreedPrice || 'As agreed'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-[#6E758A] block">
                      {compStatus === 'Agreed'
                        ? 'Agreed compensation'
                        : 'Compensation'}
                    </span>
                    <span className="text-[20px] font-semibold text-[#118C5B] tabular-nums">
                      {compDisplay}
                    </span>
                    <span className="block text-[11px] text-[#6E758A] mt-0.5">
                      Status: {compStatus}
                    </span>
                  </div>
                </div>

                {/* Connection-level Compensation Agreement Controls */}
                <div className="rounded-[16px] border border-[#E7EAF2] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#0F1633]">
                      Compensation agreement
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusColor}`}
                    >
                      {compStatus}
                    </span>
                  </div>

                  {activeConnection.compensation &&
                  activeConnection.compensation.type !== 'none' ? (
                    <dl className="space-y-1.5 text-[12px]">
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#6E758A]">Paid by</dt>
                        <dd className="font-medium text-[#0F1633] text-right">
                          {formatPaidByLabel(
                            activeConnection.compensation.paidBy,
                            activeConnection.compensation.paidByCustom
                          )}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#6E758A]">Condition</dt>
                        <dd className="font-medium text-[#0F1633] text-right">
                          {formatConditionLabel(
                            activeConnection.compensation.condition,
                            activeConnection.compensation.conditionCustom
                          )}
                        </dd>
                      </div>
                    </dl>
                  ) : (
                    <p className="text-[12px] text-[#6E758A]">
                      No compensation arrangement specified yet. Parties can propose terms or leave it unspecified.
                    </p>
                  )}

                  {(compStatus === 'Proposed' || compStatus === 'Negotiating') &&
                    viewerHasConfirmed && (
                      <div className="text-[11.5px] font-medium text-[#0E7A50] bg-[#E8FAF3] rounded-[10px] px-3 py-2">
                        You confirmed these terms — waiting for the other party to confirm before marking Agreed.
                      </div>
                    )}

                  {!isCancelled &&
                    onUpdateConnectionCompensation &&
                    !isEditingComp && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {(compStatus === 'Proposed' ||
                          compStatus === 'Negotiating') &&
                          !viewerHasConfirmed && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateConnectionCompensation(
                                  activeConnection.id,
                                  { action: 'agree' }
                                )
                              }
                              className="min-h-[38px] px-4 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12px] font-semibold cursor-pointer"
                            >
                              Agree to terms
                            </button>
                          )}

                        <button
                          type="button"
                          onClick={() => {
                            setDraftComp(
                              activeConnection.compensation || { type: 'none' }
                            );
                            setCompError(null);
                            setEditingCompForId(activeConnection.id);
                          }}
                          className="min-h-[38px] px-4 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[12px] font-semibold cursor-pointer"
                        >
                          {compStatus === 'Not specified'
                            ? 'Propose compensation'
                            : compStatus === 'Agreed'
                            ? 'Propose change'
                            : 'Negotiate / Revise'}
                        </button>

                        {compStatus !== 'Not specified' && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateConnectionCompensation(
                                activeConnection.id,
                                { action: 'reset_unspecified' }
                              )
                            }
                            className="min-h-[38px] px-3 text-[12px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                          >
                            Leave unspecified
                          </button>
                        )}
                      </div>
                    )}

                  {!isCancelled &&
                    onUpdateConnectionCompensation &&
                    isEditingComp && (
                      <div className="space-y-3 pt-1">
                        <CompensationSection
                          value={draftComp}
                          onChange={(c) => {
                            setDraftComp(c);
                            if (compError) setCompError(null);
                          }}
                          defaultExpanded
                          contextHint="Propose or revise terms. Both parties must confirm before status becomes Agreed."
                        />
                        {compError && <InlineErrorAlert message={compError} />}
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCompForId(null);
                              setCompError(null);
                            }}
                            className="min-h-[38px] px-4 rounded-full bg-[#EEF0F6] text-[#0F1633] text-[12px] font-medium cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const err = validateCompensation(draftComp);
                              if (err) {
                                setCompError(err);
                                return;
                              }
                              onUpdateConnectionCompensation(
                                activeConnection.id,
                                {
                                  action:
                                    compStatus === 'Not specified'
                                      ? 'propose'
                                      : 'revise',
                                  compensation: draftComp,
                                }
                              );
                              setEditingCompForId(null);
                              setCompError(null);
                            }}
                            className="min-h-[38px] px-4 rounded-full bg-[#0F1633] text-white text-[12px] font-semibold cursor-pointer"
                          >
                            Save &amp; Propose
                          </button>
                        </div>
                      </div>
                    )}

                  {activeConnection.compensationHistory &&
                    activeConnection.compensationHistory.length > 0 && (
                      <div className="pt-2 border-t border-[#F0F2F7] space-y-1.5">
                        <div className="text-[11px] font-semibold text-[#6E758A]">
                          Recent agreement activity
                        </div>
                        {activeConnection.compensationHistory
                          .slice(-3)
                          .map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-3 text-[11.5px] text-[#4C5570]"
                            >
                              <span className="truncate">
                                <strong className="text-[#0F1633]">
                                  {item.actorName}:
                                </strong>{' '}
                                {item.summary}
                              </span>
                              <span className="text-[#8E95A8] shrink-0">
                                {item.timestamp}
                              </span>
                            </div>
                          ))}
                      </div>
                    )}
                </div>
              </>
            );
          })()}

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#6E758A]">
            <span>
              Payments settle directly between relevant parties. Any changes require mutual confirmation.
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
        <div
          data-tour="conn-progress-tracker"
          className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-[#0F1633]">
              Connection Progress
            </h2>
            <span className="text-[11.5px] text-[#6E758A]">
              {isCancelled ? 'History locked' : 'Tap a stage to update'}
            </span>
          </div>

          {stageNotice && (
            <div className="rounded-[12px] bg-[#E8FAF3] border border-[#A7F3D0] px-3.5 py-2 text-[12px] font-medium text-[#065F46] flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#118C5B] shrink-0" />
              {stageNotice}
            </div>
          )}

          <div className="space-y-2">
            {CONNECTION_MILESTONES.map((stage, idx) => {
              const isCompleted = !isCancelled && idx <= currentStepIdx;
              const isCurrent = !isCancelled && idx === currentStepIdx;
              const isStageLoading = updatingStage === stage;
              return (
                <button
                  key={stage}
                  type="button"
                  disabled={isCancelled || updatingStage !== null || accountStatus !== 'active'}
                  onClick={async () => {
                    setUpdatingStage(stage);
                    await new Promise((r) => setTimeout(r, 200));
                    onUpdateMilestone(activeConnection.id, stage);
                    setUpdatingStage(null);
                    setStageNotice(`Stage updated to "${stage}".`);
                    setTimeout(() => setStageNotice((curr) => (curr === `Stage updated to "${stage}".` ? null : curr)), 2600);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-[14px] border flex items-center justify-between gap-3 transition-colors ${
                    isCancelled || accountStatus !== 'active'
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
                      {isStageLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : isCompleted && !isCurrent ? (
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

                  {isStageLoading ? (
                    <span className="text-[11px] font-semibold text-[#6E758A]">
                      Updating...
                    </span>
                  ) : isCurrent ? (
                    <span className="text-[11px] font-semibold text-[#118C5B]">
                      Current stage
                    </span>
                  ) : null}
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
            Payments and commissions settle directly between buyer, seller, and agent.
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
            onClick={() => !isReportingIssue && setShowIssueModal(false)}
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
                  disabled={isReportingIssue}
                  onClick={() => setShowIssueModal(false)}
                  className="w-7 h-7 rounded-full bg-[#F3F5F8] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={3}
                value={issueNote}
                onChange={(e) => {
                  setIssueNote(e.target.value);
                  if (issueError) setIssueError(null);
                }}
                placeholder="Describe what happened..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0EE] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
              />
              {issueError && <InlineErrorAlert message={issueError} />}
              <button
                type="button"
                disabled={isReportingIssue}
                onClick={async () => {
                  const trimmed = issueNote.trim();
                  if (trimmed.length < 5) {
                    setIssueError('Briefly describe the issue before submitting.');
                    return;
                  }
                  setIssueError(null);
                  setIsReportingIssue(true);
                  await new Promise((r) => setTimeout(r, 240));
                  onReportIssue(activeConnection.id, trimmed);
                  setIsReportingIssue(false);
                  setShowIssueModal(false);
                  showSuccess({
                    kind: 'cancel-connection',
                    title: 'Issue report logged',
                    subtitle: `Support has noted your report for ${activeConnection.refCode}.`,
                    summaryLabel: 'Connection',
                    summaryTitle: activeConnection.title,
                    summarySubtitle: trimmed,
                    primaryLabel: 'Done',
                    onPrimary: closeAll,
                  });
                }}
                className="w-full py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] disabled:opacity-60 text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {isReportingIssue ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting report...
                  </>
                ) : (
                  'Submit Issue Report'
                )}
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  /* Connections List View */
  return (
    <section data-tour="connections-list" className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0F1633]">
          Connections
        </h1>
        <button
          type="button"
          onClick={onBackToOpportunities}
          className="text-[12.5px] font-medium text-[#118C5B] hover:underline cursor-pointer"
        >
          {viewerRole === 'consumer'
            ? 'Review offers →'
            : 'Find more requests →'}
        </button>
      </div>

      {connections.length === 0 ? (
        <EmptyStateCard
          icon={<Link2 className="w-5 h-5" />}
          title="No connections yet"
          description={
            viewerRole === 'consumer'
              ? 'Accept an offer to unlock the agent’s phone number and WhatsApp.'
              : 'When a buyer or seller accepts your offer, their contact details appear here.'
          }
          primaryLabel={
            viewerRole === 'consumer' ? 'Review offers' : 'Browse requests'
          }
          onPrimary={onBackToOpportunities}
        />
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
              rightPrimary={
                conn.compensation
                  ? formatCompensationValue(conn.compensation)
                  : conn.agreedFee || 'Not specified'
              }
              rightLabel="Compensation"
              rightSecondary={
                conn.compensationStatus ||
                conn.vehicleStatus ||
                'In progress'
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
