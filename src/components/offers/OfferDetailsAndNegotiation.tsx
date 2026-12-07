import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  ShieldCheck,
  Undo2,
} from 'lucide-react';
import {
  AccountRestrictionStatus,
  CommissionPayer,
  CompensationAgreementStatus,
  CompensationProposal,
  ConsumerOfferStatus,
  NegotiationEntry,
  OfferStatus,
  PublicBusinessProfileData,
  RepresentationDetails,
  SourcingMethod,
  VehicleOwnershipDetails,
} from '../../types/leads';
import { SubscriptionStatus } from '../wallet/walletTypes';
import { useActionFeedback } from '../feedback/ActionFeedback';
import {
  AccessRestrictionBanner,
  InlineErrorAlert,
} from '../feedback/StatePrimitives';
import { ExpandableBusinessProfile } from '../business/ExpandableBusinessProfile';
import {
  CompensationSection,
  OpportunityTermsSummary,
  formatCompensationValue,
  formatConditionLabel,
  formatPaidByLabel,
  getCompensationStatus,
  mapLegacyPayerToPaidBy,
  mapPaidByToLegacyPayer,
  validateCompensation,
} from '../common/OpportunityTermsFields';

export type UnifiedOfferStatus = OfferStatus | ConsumerOfferStatus;

export interface OfferDetailModel {
  id: string;
  refCode?: string;
  requestId: string;
  requestRefCode?: string;
  requestTitle: string;
  direction: 'buyer' | 'seller';
  location: string;
  title: string;
  summary?: string;
  sourcingMethod?: SourcingMethod;
  proposedPrice: string;
  proposedCommission: string;
  commissionPayer?: CommissionPayer;
  representation?: RepresentationDetails;
  vehicleOwnership?: VehicleOwnershipDetails;
  compensation?: CompensationProposal;
  compensationStatus?: CompensationAgreementStatus;
  terms?: string;
  timeline?: string;
  submittedAt: string;
  message?: string;
  counterpartyName: string;
  counterpartyBadge?: string;
  counterpartyRoleLabel: string;
  status: UnifiedOfferStatus;
  awaitingActionFrom?: 'requester' | 'agent';
  negotiationHistory?: NegotiationEntry[];
}

export interface CounterofferPayload {
  proposedPrice: string;
  proposedCommission: string;
  commissionPayer?: CommissionPayer;
  compensation?: CompensationProposal;
  message: string;
}

const parseDigits = (val: string): string => val.replace(/[^0-9]/g, '');

const formatZmw = (digits: string): string => {
  const num = Number(digits.replace(/[^0-9]/g, ''));
  if (!num) return '';
  return `K${num.toLocaleString('en-US')}`;
};

export const OfferStatusPill: React.FC<{ status: UnifiedOfferStatus }> = ({
  status,
}) => {
  const styles: Record<UnifiedOfferStatus, string> = {
    New: 'bg-[#E8FAF3] text-[#118C5B]',
    Pending: 'bg-[#FEF3C7] text-[#B45309]',
    Shortlisted: 'bg-[#E8FAF3] text-[#118C5B]',
    'Counteroffer Received': 'bg-[#FEF3C7] text-[#B45309]',
    'Counteroffer Sent': 'bg-[#EEF0F6] text-[#0F1633]',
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

interface OfferDetailsAndNegotiationProps {
  offer: OfferDetailModel;
  viewerRole: 'requester' | 'agent';
  hasConnection?: boolean;
  accountStatus?: AccountRestrictionStatus;
  credits?: number;
  membershipStatus?: SubscriptionStatus;
  onResolveRestriction?: () => void;
  onBrowseOpportunities?: () => void;
  onBack: () => void;
  onAcceptOffer: () => void;
  onDeclineOffer: () => void;
  onWithdrawOffer: () => void;
  onSubmitCounteroffer: (payload: CounterofferPayload) => void;
  onViewConnection?: () => void;
  onSimulateAcceptance?: () => void;
  counterpartyIsBusiness?: boolean;
  counterpartyProfile?: PublicBusinessProfileData | null;
  onViewCounterpartyProfile?: () => void;
}

export const OfferDetailsAndNegotiation: React.FC<
  OfferDetailsAndNegotiationProps
> = ({
  offer,
  viewerRole,
  hasConnection,
  accountStatus = 'active',
  credits,
  membershipStatus,
  onResolveRestriction,
  onBrowseOpportunities,
  onBack,
  onAcceptOffer,
  onDeclineOffer,
  onWithdrawOffer,
  onSubmitCounteroffer,
  onViewConnection,
  onSimulateAcceptance,
  counterpartyIsBusiness = false,
  counterpartyProfile = null,
  onViewCounterpartyProfile,
}) => {
  const { requestConfirmation, closeAll } = useActionFeedback();
  const [showCounterForm, setShowCounterForm] = useState(false);

  const isAccountBlocked = accountStatus !== 'active';
  const isZeroCredits = viewerRole === 'agent' && credits === 0;
  const isInactiveMembership =
    viewerRole === 'agent' &&
    (membershipStatus === 'Expired' || membershipStatus === 'Cancelled');
  const cannotFinalizeAgentConnection =
    isAccountBlocked || isZeroCredits || isInactiveMembership;

  const buildInitialCounterComp = (): CompensationProposal | undefined => {
    if (offer.compensation) return offer.compensation;
    const raw = (offer.proposedCommission || '').trim();
    if (!raw || raw === 'Not specified' || raw === 'None') {
      return { type: 'none' };
    }
    if (raw.toLowerCase().includes('negotiable')) {
      return {
        type: 'negotiable',
        paidBy: mapLegacyPayerToPaidBy(offer.commissionPayer),
        condition: 'on_completed_sale',
      };
    }
    if (raw.includes('%')) {
      return {
        type: 'commission',
        percentage: raw.replace(/[^0-9.]/g, ''),
        paidBy: mapLegacyPayerToPaidBy(offer.commissionPayer),
        condition: 'on_completed_sale',
      };
    }
    const digits = parseDigits(raw);
    if (digits) {
      return {
        type: 'fixed_fee',
        fixedAmount: digits,
        paidBy: mapLegacyPayerToPaidBy(offer.commissionPayer),
        condition: 'on_completed_sale',
      };
    }
    return { type: 'none' };
  };

  const [counterPriceDigits, setCounterPriceDigits] = useState(
    parseDigits(offer.proposedPrice)
  );
  const [counterComp, setCounterComp] = useState<
    CompensationProposal | undefined
  >(buildInitialCounterComp);
  const [counterMessage, setCounterMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const history = offer.negotiationHistory || [];
  const isAccepted = offer.status === 'Accepted';
  const isTerminal =
    offer.status === 'Accepted' ||
    offer.status === 'Declined' ||
    offer.status === 'Withdrawn' ||
    offer.status === 'Expired';

  const isReceivingParty = useMemo(() => {
    if (isTerminal) return false;
    if (offer.awaitingActionFrom) {
      return offer.awaitingActionFrom === viewerRole;
    }
    if (viewerRole === 'requester') {
      return (
        offer.status === 'New' ||
        offer.status === 'Pending' ||
        offer.status === 'Shortlisted' ||
        offer.status === 'Counteroffer Received'
      );
    }
    return offer.status === 'Counteroffer Received';
  }, [isTerminal, offer.awaitingActionFrom, offer.status, viewerRole]);

  const isSendingAwaitingParty = !isTerminal && !isReceivingParty;

  const originalEntry = history.length > 0 ? history[0] : null;
  const latestEntry = history.length > 0 ? history[history.length - 1] : null;
  const hasCounterComparison =
    history.length >= 2 && originalEntry && latestEntry;

  const previewRevisedPrice = formatZmw(counterPriceDigits) || offer.proposedPrice;
  const previewRevisedCommission = counterComp
    ? formatCompensationValue(counterComp)
    : 'Not specified';
  const previewPaidByLabel =
    counterComp && counterComp.type !== 'none' && counterComp.paidBy
      ? formatPaidByLabel(counterComp.paidBy, counterComp.paidByCustom)
      : null;

  const openCounterEditor = () => {
    setCounterPriceDigits(parseDigits(offer.proposedPrice));
    setCounterComp(buildInitialCounterComp());
    setCounterMessage('');
    setFormError(null);
    setShowCounterForm(true);
  };

  const handleCounterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Number(counterPriceDigits);
    if (!numPrice || numPrice < 1000) {
      setFormError('Enter a valid revised vehicle price in ZMW.');
      return;
    }
    const compErr = validateCompensation(counterComp);
    if (compErr) {
      setFormError(compErr);
      return;
    }

    const revisedPrice = formatZmw(counterPriceDigits);
    const revisedCommission = counterComp
      ? formatCompensationValue(counterComp)
      : 'Not specified';
    const revisedPayer =
      counterComp && counterComp.type !== 'none' && counterComp.paidBy
        ? mapPaidByToLegacyPayer(counterComp.paidBy, offer.direction)
        : undefined;
    const paidByDisplay =
      counterComp && counterComp.type !== 'none' && counterComp.paidBy
        ? formatPaidByLabel(counterComp.paidBy, counterComp.paidByCustom)
        : 'Not specified';

    setFormError(null);
    requestConfirmation({
      kind: 'counter-offer',
      title: 'Send new terms?',
      description: `Your updated price and compensation proposal will notify ${offer.counterpartyName}.`,
      details: [
        { label: 'New price', value: revisedPrice },
        { label: 'Compensation', value: revisedCommission, highlight: true },
        ...(counterComp && counterComp.type !== 'none'
          ? [{ label: 'Paid by', value: paidByDisplay }]
          : []),
      ],
      primaryLabel: 'Confirm & Send',
      secondaryLabel: 'Keep Editing',
      onConfirm: async () => {
        await new Promise((r) => setTimeout(r, 280));
        onSubmitCounteroffer({
          proposedPrice: revisedPrice,
          proposedCommission: revisedCommission,
          commissionPayer: revisedPayer,
          compensation: counterComp,
          message: counterMessage.trim(),
        });
        setShowCounterForm(false);
        return {
          status: 'success',
          success: {
            kind: 'counter-offer',
            title: 'New terms sent!',
            heroValue: revisedPrice,
            subtitle: `Your updated terms were sent to ${offer.counterpartyName}. Waiting for their reply.`,
            summaryLabel: 'Updated terms',
            summaryTitle: offer.requestTitle,
            summarySubtitle:
              counterComp && counterComp.type !== 'none'
                ? `${revisedPrice} · ${revisedCommission} (${paidByDisplay})`
                : `${revisedPrice} · ${revisedCommission}`,
            primaryLabel: 'Back to Offer Details',
            onPrimary: closeAll,
          },
        };
      },
    });
  };

  return (
    <section className="max-w-2xl mx-auto space-y-4 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Offers
        </button>
        <span className="text-[11.5px] font-semibold text-[#6E758A] tabular-nums">
          {offer.refCode || offer.id.toUpperCase()}
        </span>
      </div>

      {/* Status Guidance Banner */}
      {offer.status === 'Counteroffer Received' && isReceivingParty && (
        <div className="rounded-[18px] bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 flex items-start gap-2.5 text-[12.5px] text-[#92400E]">
          <ArrowLeftRight className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>New terms received:</strong> Accept, decline, or counter below.
          </span>
        </div>
      )}

      {isSendingAwaitingParty && (
        <div className="rounded-[18px] bg-[#EEF0F6] border border-[#DCE0EE] px-4 py-3 flex items-start gap-2.5 text-[12.5px] text-[#4C5570]">
          <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#0F1633]" />
          <span>
            <strong className="text-[#0F1633]">Awaiting reply:</strong> Only the other party can accept or counter.
          </span>
        </div>
      )}

      {isAccepted && (
        <div className="rounded-[18px] bg-[#E8FAF3] border border-[#A7F3D0] px-4 py-3 flex items-start gap-2.5 text-[12.5px] text-[#065F46]">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#118C5B]" />
          <span>
            <strong>Terms locked:</strong> Manage updates inside your Connection.
          </span>
        </div>
      )}

      {isAccountBlocked && !isTerminal && (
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

      {!isAccountBlocked && (isZeroCredits || isInactiveMembership) && !isTerminal && (
        <AccessRestrictionBanner
          kind={isZeroCredits ? 'zero-credits' : 'inactive-membership'}
          actionLabel={isZeroCredits ? 'Buy Connections' : 'Renew Plan'}
          onAction={onResolveRestriction}
        />
      )}

      {(offer.status === 'Declined' ||
        offer.status === 'Withdrawn' ||
        offer.status === 'Expired') && (
        <div className="rounded-[18px] bg-[#F8F9FC] border border-[#E7EAF2] px-4 py-3 text-[12.5px] text-[#6E758A]">
          This offer is <strong className="text-[#0F1633]">{offer.status.toLowerCase()}</strong> and is no longer active for negotiation.
        </div>
      )}

      {/* Main Proposal Card */}
      <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11.5px] font-medium text-[#6E758A]">
              {offer.requestRefCode ? `${offer.requestRefCode} · ` : ''}
              {offer.location}
            </div>
            <h1 className="text-[19px] sm:text-[21px] font-semibold text-[#0F1633] mt-0.5">
              {offer.title}
            </h1>
            {offer.requestTitle !== offer.title && (
              <div className="text-[12.5px] text-[#6E758A] mt-0.5">
                For: {offer.requestTitle}
              </div>
            )}
          </div>
          <OfferStatusPill status={offer.status} />
        </div>

        {/* Price & Compensation */}
        <div className="grid grid-cols-2 gap-3 rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4">
          <div>
            <span className="text-[11px] text-[#6E758A] block">
              {offer.direction === 'seller' ? 'Proposed sale price' : 'Proposed price'}
            </span>
            <span className="text-[22px] font-semibold text-[#0F1633] tabular-nums">
              {offer.proposedPrice}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-[#6E758A] block">Compensation</span>
            <span className="text-[20px] sm:text-[22px] font-semibold text-[#118C5B] tabular-nums">
              {offer.compensation
                ? formatCompensationValue(offer.compensation)
                : offer.proposedCommission || 'Not specified'}
            </span>
            {offer.compensation && offer.compensation.type !== 'none' ? (
              <span className="text-[11px] font-medium text-[#6E758A] block">
                {offer.compensation.paidBy
                  ? `Paid by ${formatPaidByLabel(
                      offer.compensation.paidBy,
                      offer.compensation.paidByCustom
                    )}`
                  : 'Payer to be agreed'}{' '}
                · {getCompensationStatus(offer.compensation, offer.compensationStatus)}
              </span>
            ) : (
              offer.commissionPayer &&
              offer.proposedCommission !== 'Not specified' &&
              offer.proposedCommission !== 'None' && (
                <span className="text-[11px] font-medium text-[#6E758A] block">
                  Paid by {offer.commissionPayer}
                </span>
              )
            )}
          </div>
        </div>

        {/* Metadata List */}
        <dl className="space-y-2.5 text-[13px]">
          {offer.sourcingMethod && (
            <div className="flex justify-between gap-4">
              <dt className="text-[#6E758A]">How they can help</dt>
              <dd className="font-medium text-[#0F1633] text-right">
                {offer.sourcingMethod}
              </dd>
            </div>
          )}
          {offer.timeline && (
            <div className="flex justify-between gap-4">
              <dt className="text-[#6E758A]">Availability</dt>
              <dd className="font-medium text-[#0F1633] text-right">
                {offer.timeline}
              </dd>
            </div>
          )}
          {offer.compensation && offer.compensation.type !== 'none' && (
            <div className="flex justify-between gap-4">
              <dt className="text-[#6E758A]">Payment condition</dt>
              <dd className="font-medium text-[#0F1633] text-right">
                {formatConditionLabel(
                  offer.compensation.condition,
                  offer.compensation.conditionCustom
                )}
              </dd>
            </div>
          )}
          {offer.terms && (
            <div className="flex justify-between gap-4">
              <dt className="text-[#6E758A]">Fee terms</dt>
              <dd className="font-medium text-[#0F1633] text-right">
                {offer.terms}
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-[#6E758A]">Submitted</dt>
            <dd className="font-medium text-[#0F1633]">{offer.submittedAt}</dd>
          </div>
        </dl>

        <OpportunityTermsSummary
          representation={offer.representation}
          vehicleOwnership={offer.vehicleOwnership}
          compensation={offer.compensation}
          compensationStatus={offer.compensationStatus}
          showCompensation={false}
        />

        {(offer.summary || offer.message) && (
          <div className="rounded-[14px] bg-[#F8F9FC] p-3.5 text-[12.5px] text-[#4C5570] space-y-1">
            <div className="text-[11px] font-semibold text-[#0F1633]">
              Offer details &amp; note
            </div>
            {offer.summary && <p>{offer.summary}</p>}
            {offer.message && offer.message !== offer.summary && (
              <p className="text-[#0F1633] font-medium">{offer.message}</p>
            )}
          </div>
        )}

        {/* Counterparty Profile (Progressive Stage 1 -> Stage 2 for Business Accounts only; strictly private for Personal Accounts) */}
        {counterpartyIsBusiness &&
        counterpartyProfile &&
        counterpartyProfile.accountType === 'BUSINESS' ? (
          <div className="pt-3 border-t border-[#F0F2F7] space-y-2">
            <ExpandableBusinessProfile
              profile={counterpartyProfile}
              isBusinessAccount
              roleContextLabel={offer.counterpartyRoleLabel}
              onViewFullProfile={() => onViewCounterpartyProfile?.()}
            />
            {!isAccepted && (
              <div className="flex items-center justify-end gap-1 text-[11px] text-[#8E95A8] px-1">
                <Lock className="w-3 h-3" />
                <span>Contact locked until accepted</span>
              </div>
            )}
          </div>
        ) : (
          <div className="pt-3 border-t border-[#F0F2F7] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-full bg-[#0F1633] text-white flex items-center justify-center text-[13px] font-semibold shrink-0">
                {offer.counterpartyName.slice(0, 1)}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  {counterpartyIsBusiness && onViewCounterpartyProfile ? (
                    <button
                      type="button"
                      onClick={onViewCounterpartyProfile}
                      className="text-[13.5px] font-semibold text-[#0F1633] hover:text-[#118C5B] hover:underline truncate cursor-pointer text-left"
                    >
                      {offer.counterpartyName}
                    </button>
                  ) : (
                    <span className="text-[13.5px] font-semibold text-[#0F1633] truncate">
                      {offer.counterpartyName}
                    </span>
                  )}
                  {counterpartyIsBusiness && (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#118C5B] shrink-0" />
                  )}
                </div>
                <div className="text-[11.5px] text-[#6E758A] truncate">
                  {offer.counterpartyBadge || offer.counterpartyRoleLabel} ·{' '}
                  {offer.location}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {counterpartyIsBusiness && onViewCounterpartyProfile && (
                <button
                  type="button"
                  onClick={onViewCounterpartyProfile}
                  className="px-3 py-1.5 rounded-full border border-[#DCE0EE] hover:border-[#0F1633] text-[11.5px] font-semibold text-[#0F1633] cursor-pointer"
                >
                  View profile
                </button>
              )}
              {!isAccepted && (
                <span className="text-[11px] text-[#8E95A8] inline-flex items-center gap-1 shrink-0">
                  <Lock className="w-3 h-3" />
                  Contact locked
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Original vs Revised Comparison (shown when counteroffer exists) */}
      {hasCounterComparison && originalEntry && latestEntry && !showCounterForm && (
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 space-y-3">
          <div className="text-[13.5px] font-semibold text-[#0F1633]">
            Original vs. Latest Terms
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3.5 space-y-1.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
                Original Offer
              </div>
              <div className="text-[16px] font-semibold text-[#0F1633] tabular-nums">
                {originalEntry.proposedPrice}
              </div>
              <div className="text-[12px] text-[#6E758A] tabular-nums">
                Commission: {originalEntry.proposedCommission}
              </div>
              {originalEntry.commissionPayer && (
                <div className="text-[11px] text-[#8E95A8]">
                  Paid by {originalEntry.commissionPayer}
                </div>
              )}
            </div>

            <div className="rounded-[14px] bg-[#E8FAF3]/65 border border-[#66F7C2] p-3.5 space-y-1.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#118C5B]">
                {isAccepted ? 'Agreed Terms' : 'Latest Counter'}
              </div>
              <div className="text-[16px] font-semibold text-[#0F1633] tabular-nums">
                {latestEntry.proposedPrice}
              </div>
              <div className="text-[12px] font-medium text-[#118C5B] tabular-nums">
                Commission: {latestEntry.proposedCommission}
              </div>
              {latestEntry.commissionPayer && (
                <div className="text-[11px] text-[#4C5570]">
                  Paid by {latestEntry.commissionPayer}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Counteroffer Composer */}
      {showCounterForm && (
        <form
          onSubmit={handleCounterSubmit}
          className="bg-white rounded-[22px] border border-[#0F1633] p-5 sm:p-6 space-y-4 shadow-[0_6px_20px_rgba(15,22,51,0.06)]"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[17px] font-semibold text-[#0F1633]">
                Suggest different terms
              </h2>
              <p className="text-[12px] text-[#6E758A]">
                Send a new price or fee. Earlier offers stay saved below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCounterForm(false)}
              className="text-[12px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div>
            <label
              htmlFor="counter-price"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              Revised vehicle price (ZMW)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold text-[#6E758A]">
                ZMW
              </span>
              <input
                id="counter-price"
                type="number"
                inputMode="numeric"
                value={counterPriceDigits}
                onChange={(e) => {
                  setCounterPriceDigits(e.target.value);
                  if (formError) setFormError(null);
                }}
                className="w-full h-11 pl-14 pr-3.5 rounded-[12px] border border-[#DCE0EE] text-[13.5px] font-semibold text-[#0F1633] tabular-nums focus:outline-none focus:border-[#0F1633]"
              />
            </div>
          </div>

          <CompensationSection
            value={counterComp}
            onChange={(c) => {
              setCounterComp(c);
              if (formError) setFormError(null);
            }}
            defaultExpanded
            contextHint="Propose commission %, fixed fee, negotiable, or none — and clarify who pays."
          />

          <div>
            <label
              htmlFor="counter-message"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              Short note (optional)
            </label>
            <textarea
              id="counter-message"
              rows={2}
              value={counterMessage}
              onChange={(e) => setCounterMessage(e.target.value)}
              placeholder="e.g. Ready for inspection tomorrow if we agree at this price."
              className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#DCE0EE] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            />
          </div>

          {/* Side-by-side Live Preview */}
          <div className="grid grid-cols-2 gap-2.5 rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3 text-[12px]">
            <div>
              <div className="text-[10.5px] font-semibold uppercase text-[#6E758A]">
                Current Offer
              </div>
              <div className="font-semibold text-[#0F1633] tabular-nums mt-0.5">
                {offer.proposedPrice}
              </div>
              <div className="text-[#6E758A] tabular-nums">
                Fee: {offer.proposedCommission}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10.5px] font-semibold uppercase text-[#118C5B]">
                Your Counter
              </div>
              <div className="font-semibold text-[#0F1633] tabular-nums mt-0.5">
                {previewRevisedPrice}
              </div>
              <div className="text-[#118C5B] font-medium tabular-nums">
                {previewRevisedCommission}
                {previewPaidByLabel ? ` (${previewPaidByLabel})` : ''}
              </div>
            </div>
          </div>

          {formError && <InlineErrorAlert message={formError} />}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCounterForm(false)}
              className="min-h-[44px] px-5 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[13px] font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold cursor-pointer"
            >
              Send new terms
            </button>
          </div>
        </form>
      )}

      {/* Chronological Negotiation History */}
      <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14.5px] font-semibold text-[#0F1633]">
            Negotiation History
          </h2>
          <span className="text-[11.5px] text-[#6E758A] tabular-nums">
            {history.length === 0
              ? 'Initial offer'
              : `${history.length} ${history.length === 1 ? 'round' : 'rounds'}`}
          </span>
        </div>

        {history.length === 0 ? (
          <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-4 text-[12.5px] text-[#6E758A]">
            No updates yet. This is the first offer — accept it, decline it, or suggest different terms.
          </div>
        ) : (
          <ol className="space-y-3">
            {history.map((entry, idx) => {
              const stepLabel =
                idx === 0
                  ? 'First offer'
                  : entry.status === 'Accepted'
                  ? 'Agreed terms'
                  : 'New terms';
              const actorBadge =
                entry.actor === 'agent'
                  ? 'Agent'
                  : entry.actor === 'seller'
                  ? 'Seller'
                  : 'Buyer';
              const statusTone =
                entry.status === 'Accepted'
                  ? 'bg-[#66F7C2] text-[#0F1633]'
                  : entry.status === 'Pending'
                  ? 'bg-[#FEF3C7] text-[#B45309]'
                  : entry.status === 'Declined'
                  ? 'bg-[#FEE2E2] text-[#B91C1C]'
                  : 'bg-[#EEF0F6] text-[#6E758A]';

              return (
                <li
                  key={entry.id}
                  className="rounded-[16px] border border-[#E7EAF2] bg-[#F8F9FC] p-3.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[12.5px] font-semibold text-[#0F1633]">
                      {idx + 1}. {stepLabel}
                      <span className="font-normal text-[#6E758A]">
                        {' '}
                        · {actorBadge} ({entry.actorName})
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${statusTone}`}
                    >
                      {entry.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px]">
                    <span className="font-semibold text-[#0F1633] tabular-nums">
                      Price: {entry.proposedPrice}
                    </span>
                    <span className="font-semibold text-[#118C5B] tabular-nums">
                      Commission: {entry.proposedCommission}
                    </span>
                    {entry.commissionPayer && (
                      <span className="text-[#6E758A]">
                        Payer: {entry.commissionPayer}
                      </span>
                    )}
                    <span className="text-[11.5px] text-[#8E95A8] ml-auto">
                      {entry.submittedAt}
                    </span>
                  </div>

                  {entry.message && (
                    <p className="text-[12px] text-[#4C5570] leading-snug">
                      &ldquo;{entry.message}&rdquo;
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {/* Action Bar */}
      {!showCounterForm && (
        <div
          data-tour="offer-detail-actions"
          className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 space-y-2.5"
        >
          {isAccepted && hasConnection && onViewConnection && (
            <button
              type="button"
              onClick={onViewConnection}
              className="w-full min-h-[46px] px-5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              View Connection
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {isReceivingParty && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={cannotFinalizeAgentConnection || isAccountBlocked}
                  onClick={onAcceptOffer}
                  className="min-h-[46px] px-5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] disabled:opacity-50 disabled:cursor-not-allowed text-[#0F1633] text-[13.5px] font-semibold cursor-pointer transition-colors"
                >
                  {offer.status === 'Counteroffer Received'
                    ? 'Accept new terms'
                    : 'Accept offer'}
                </button>
                <button
                  type="button"
                  disabled={isAccountBlocked}
                  onClick={openCounterEditor}
                  className="min-h-[46px] px-5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                  Suggest different terms
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  requestConfirmation({
                    kind: 'decline-offer',
                    tone: 'danger',
                    title: 'Decline this offer?',
                    description: `Declining ends negotiation on ${offer.title} with ${offer.counterpartyName}.`,
                    details: [
                      { label: 'Proposed price', value: offer.proposedPrice },
                      { label: 'Commission', value: offer.proposedCommission },
                    ],
                    primaryLabel: 'Confirm & Decline',
                    secondaryLabel: 'Go Back',
                    onConfirm: async () => {
                      await new Promise((r) => setTimeout(r, 240));
                      onDeclineOffer();
                      return {
                        status: 'success',
                        success: {
                          kind: 'decline-offer',
                          title: 'Offer declined',
                          subtitle: `${offer.counterpartyName} will be notified.`,
                          summaryLabel: 'Declined offer',
                          summaryTitle: offer.title,
                          summarySubtitle: `${offer.proposedPrice} · ${offer.counterpartyName}`,
                          primaryLabel: 'Back to Offers',
                          onPrimary: () => {
                            closeAll();
                            onBack();
                          },
                        },
                      };
                    },
                  })
                }
                className="w-full min-h-[42px] px-5 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] text-[13px] font-semibold cursor-pointer transition-colors"
              >
                Decline Offer
              </button>
            </div>
          )}

          {isSendingAwaitingParty && (
            <div className="space-y-2.5">
              {viewerRole === 'agent' && onSimulateAcceptance && (
                <button
                  type="button"
                  onClick={() => {
                    if (cannotFinalizeAgentConnection && onResolveRestriction) {
                      onResolveRestriction();
                      return;
                    }
                    onSimulateAcceptance();
                  }}
                  className="w-full min-h-[46px] px-5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold cursor-pointer transition-colors"
                >
                  {cannotFinalizeAgentConnection
                    ? isZeroCredits
                      ? 'Buy Connections to Accept'
                      : isInactiveMembership
                      ? 'Renew Membership to Connect'
                      : 'Resolve Account Access'
                    : 'Simulate Requester Acceptance → Create Connection'}
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  requestConfirmation({
                    kind: 'withdraw-offer',
                    tone: 'danger',
                    title:
                      offer.status === 'Counteroffer Sent'
                        ? 'Cancel your new terms?'
                        : 'Withdraw your offer?',
                    description: `Withdrawing cancels your active proposal on ${offer.requestTitle}.`,
                    details: [
                      { label: 'Proposed price', value: offer.proposedPrice },
                      { label: 'Commission', value: offer.proposedCommission },
                    ],
                    primaryLabel: 'Confirm & Withdraw',
                    secondaryLabel: 'Keep Active',
                    onConfirm: async () => {
                      await new Promise((r) => setTimeout(r, 240));
                      onWithdrawOffer();
                      return {
                        status: 'success',
                        success: {
                          kind: 'withdraw-offer',
                          title: 'Proposal withdrawn',
                          subtitle: 'Your proposal has been withdrawn from active consideration.',
                          summaryLabel: 'Withdrawn offer',
                          summaryTitle: offer.title,
                          summarySubtitle: `${offer.proposedPrice} · ${offer.location}`,
                          primaryLabel: 'Back to Offers',
                          onPrimary: () => {
                            closeAll();
                            onBack();
                          },
                        },
                      };
                    },
                  })
                }
                className="w-full min-h-[44px] px-5 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Undo2 className="w-4 h-4" />
                {offer.status === 'Counteroffer Sent'
                  ? 'Withdraw new terms'
                  : 'Withdraw Offer'}
              </button>
            </div>
          )}

          {isTerminal && !(isAccepted && hasConnection && onViewConnection) && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-[12.5px] text-[#6E758A]">
                {offer.status === 'Accepted'
                  ? 'This offer was accepted. Check Connections for next steps.'
                  : `Negotiation ended (${offer.status.toLowerCase()}).`}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {onBrowseOpportunities && (
                  <button
                    type="button"
                    onClick={onBrowseOpportunities}
                    className="min-h-[40px] px-4 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
                  >
                    Browse Requests
                  </button>
                )}
                <button
                  type="button"
                  onClick={onBack}
                  className="min-h-[40px] px-4 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
                >
                  Back to Offers
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
