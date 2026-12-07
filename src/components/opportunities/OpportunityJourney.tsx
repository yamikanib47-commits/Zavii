import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  AccountRestrictionStatus,
  AgentApprovalStatus,
  AgentOffer,
  CompensationProposal,
  OpportunityRequest,
  PublicBusinessProfileData,
  RepresentationDetails,
  SourcingMethod,
  VehicleOwnershipDetails,
} from '../../types/leads';
import {
  ActionSuccessCard,
  useActionFeedback,
} from '../feedback/ActionFeedback';
import { AccessRestrictionBanner } from '../feedback/StatePrimitives';
import { RequestStatusPill } from '../requests/RequestDetailAndEdit';
import { SubscriptionStatus } from '../wallet/walletTypes';
import { ExpandableBusinessProfile } from '../business/ExpandableBusinessProfile';
import { resolvePublicBusinessProfileByName } from '../../data/businessProfiles';
import {
  CompensationSection,
  OpportunityTermsSummary,
  RepresentationSection,
  VehicleOwnershipSection,
  formatCompensationCompact,
  formatCompensationValue,
  validateCompensation,
  validateRepresentation,
  validateVehicleOwnership,
} from '../common/OpportunityTermsFields';

type JourneyStage = 'details' | 'submit' | 'success';

const SOURCING_METHODS: SourcingMethod[] = [
  'I already have a matching vehicle',
  'I can source this vehicle',
  'I have a potential seller',
];

const formatZmw = (digits: string): string => {
  const num = Number(digits.replace(/[^0-9]/g, ''));
  if (!num) return '';
  return `K${num.toLocaleString('en-US')}`;
};

interface OpportunityJourneyProps {
  opportunity: OpportunityRequest;
  existingOffer?: AgentOffer | null;
  isSaved?: boolean;
  onToggleSave?: (opportunityId: string) => void;
  accountStatus?: AccountRestrictionStatus;
  agentStatus?: AgentApprovalStatus;
  membershipStatus?: SubscriptionStatus;
  onResolveRestriction?: (target: 'verify' | 'support' | 'wallet') => void;
  onCreateOffer: (payload: {
    opportunity: OpportunityRequest;
    sourcingMethod: SourcingMethod;
    proposedPrice: string;
    proposedFee: string;
    representation?: RepresentationDetails;
    vehicleOwnership?: VehicleOwnershipDetails;
    compensation?: CompensationProposal;
    message: string;
  }) => AgentOffer;
  onBackToOpportunities: () => void;
  onGoToMyOffers: () => void;
  onRequireAuthForOffer?: () => void;
  onInspectBusinessProfile?: (businessName: string) => void;
  submittingBusinessProfile?: PublicBusinessProfileData | null;
}

export const OpportunityJourney: React.FC<OpportunityJourneyProps> = ({
  opportunity,
  existingOffer,
  isSaved = false,
  onToggleSave,
  accountStatus = 'active',
  agentStatus = 'approved',
  membershipStatus = 'Active',
  onResolveRestriction,
  onCreateOffer,
  onBackToOpportunities,
  onGoToMyOffers,
  onRequireAuthForOffer,
  onInspectBusinessProfile,
  submittingBusinessProfile,
}) => {
  const isSeller = opportunity.direction === 'seller';
  const [stage, setStage] = useState<JourneyStage>('details');
  const [copiedShare, setCopiedShare] = useState(false);
  const { requestConfirmation, closeAll } = useActionFeedback();

  // Preserved form state across back navigation
  const [sourcingMethod, setSourcingMethod] = useState<SourcingMethod>(
    isSeller ? 'I have a potential seller' : 'I already have a matching vehicle'
  );
  const [priceDigits, setPriceDigits] = useState<string>(
    String(opportunity.budgetAmount)
  );
  const [representation, setRepresentation] = useState<RepresentationDetails>(() =>
    submittingBusinessProfile?.accountType === 'BUSINESS'
      ? {
          representing: 'business',
          businessName: submittingBusinessProfile.businessName,
          businessCapacity: 'Agent',
          permissionConfirmed: 'yes',
        }
      : { representing: 'me' }
  );
  const [vehicleOwnership, setVehicleOwnership] =
    useState<VehicleOwnershipDetails>({
      belongsTo: 'someone_else',
      ownerName: '',
      source: 'owner',
    });
  const [compensation, setCompensation] = useState<
    CompensationProposal | undefined
  >(undefined);
  const [message, setMessage] = useState<string>('');
  const [errors, setErrors] = useState<{
    price?: string;
    fee?: string;
    representation?: string;
    ownership?: string;
  }>({});
  const [submittedOffer, setSubmittedOffer] = useState<AgentOffer | null>(
    existingOffer || null
  );

  const reqRef = opportunity.refCode || opportunity.id.toUpperCase();

  const handleShare = async () => {
    const shareText = `${opportunity.title} · ${opportunity.budgetDisplay} · ${opportunity.location} (${reqRef})`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch {
      // ignore clipboard restrictions
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 1800);
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: {
      price?: string;
      fee?: string;
      representation?: string;
      ownership?: string;
    } = {};
    const numericPrice = Number(priceDigits.replace(/[^0-9]/g, ''));

    if (!numericPrice || numericPrice <= 0) {
      nextErrors.price = 'Enter a valid proposed price in ZMW.';
    }
    const repErr = validateRepresentation(representation);
    if (repErr) {
      nextErrors.representation = repErr;
    }
    if (!isSeller) {
      const ownErr = validateVehicleOwnership(vehicleOwnership);
      if (ownErr) {
        nextErrors.ownership = ownErr;
      }
    }
    const compErr = validateCompensation(compensation);
    if (compErr) {
      nextErrors.fee = compErr;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const formattedPrice = formatZmw(priceDigits);
    const feeValue = compensation
      ? formatCompensationValue(compensation)
      : 'Not specified';
    const feeSummary = compensation
      ? formatCompensationCompact(compensation)
      : 'Not specified';

    requestConfirmation({
      kind: 'submit-offer',
      title: isSeller ? 'Send your offer?' : 'Put forward this car?',
      description: `You're about to send an offer for ${opportunity.title.replace(/ wanted| — Sell request/i, '')}.`,
      details: [
        { label: 'Your price', value: formattedPrice },
        {
          label: 'Compensation',
          value: feeSummary,
          highlight: Boolean(compensation && compensation.type !== 'none'),
        },
        ...(!isSeller
          ? [{ label: 'How you can help', value: sourcingMethod }]
          : []),
        { label: 'Credits used', value: 'None (free to send)' },
      ],
      primaryLabel: 'Confirm & Send',
      secondaryLabel: 'Go Back',
      onConfirm: async () => {
        await new Promise((r) => setTimeout(r, 320));
        const created = onCreateOffer({
          opportunity,
          sourcingMethod,
          proposedPrice: formattedPrice,
          proposedFee: feeValue,
          representation,
          vehicleOwnership: !isSeller ? vehicleOwnership : undefined,
          compensation,
          message: message.trim(),
        });
        setSubmittedOffer(created);
        setStage('success');
        return {
          status: 'success',
          success: {
            kind: 'submit-offer',
            title: 'Offer sent!',
            heroValue: formattedPrice,
            subtitle:
              'Your offer has been sent. You can follow replies under My Offers.',
            summaryLabel: 'Vehicle request',
            summaryTitle: opportunity.title,
            summarySubtitle: `${reqRef} · ${opportunity.location}`,
            details: [
              { label: 'Your price', value: formattedPrice },
              { label: 'Compensation', value: feeSummary, highlight: true },
              { label: 'Sent', value: created.submittedAt },
            ],
            primaryLabel: 'View My Offers',
            onPrimary: () => {
              closeAll();
              onGoToMyOffers();
            },
            secondaryLabel: 'Back to Requests',
            onSecondary: () => {
              closeAll();
              onBackToOpportunities();
            },
          },
        };
      },
    });
  };

  /* ------------------------------------------------------------------------ */
  /* STAGE 3: OFFER SUBMISSION SUCCESS (Dedicated confirmation screen fallback) */
  /* ------------------------------------------------------------------------ */
  if (stage === 'success' && submittedOffer) {
    return (
      <section className="max-w-[420px] mx-auto py-2">
        <ActionSuccessCard
          config={{
            kind: 'submit-offer',
            title: 'Offer sent!',
            heroValue: submittedOffer.proposedPrice || formatZmw(priceDigits),
            subtitle:
              'Your offer has been sent. You can follow replies under My Offers.',
            summaryLabel: 'Vehicle request',
            summaryTitle: opportunity.title,
            summarySubtitle: `${reqRef} · ${opportunity.location}`,
            details: [
              {
                label: 'Your price',
                value: submittedOffer.proposedPrice || formatZmw(priceDigits),
              },
              {
                label: 'Your fee',
                value: submittedOffer.proposedFee,
                highlight: true,
              },
              { label: 'Sent', value: submittedOffer.submittedAt },
            ],
            primaryLabel: 'View My Offers',
            onPrimary: onGoToMyOffers,
            secondaryLabel: 'Back to Requests',
            onSecondary: onBackToOpportunities,
          }}
        />
      </section>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* STAGE 2: OFFER SUBMISSION FLOW                                           */
  /* ------------------------------------------------------------------------ */
  if (stage === 'submit') {
    const formattedPrice = formatZmw(priceDigits);

    return (
      <section className="max-w-2xl mx-auto space-y-4 pb-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStage('details')}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Request Details
          </button>
          <span className="text-[11.5px] font-semibold text-[#6E758A] tabular-nums">
            {reqRef}
          </span>
        </div>

        {/* Request Context Summary */}
        <div className="bg-[#121933] text-white rounded-[20px] p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[10.5px] uppercase tracking-[0.06em] text-[#66F7C2] font-semibold">
              {isSeller ? 'Seller request' : 'Buyer request'} · {opportunity.location}
            </div>
            <div className="text-[16px] font-semibold truncate mt-0.5">
              {opportunity.title}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[16px] font-semibold tabular-nums">
              {opportunity.budgetDisplay}
            </div>
            <div className="text-[11.5px] text-[#66F7C2] tabular-nums">
              {opportunity.compensation
                ? formatCompensationValue(opportunity.compensation)
                : opportunity.feeDisplay === 'Not specified'
                ? 'Fee unspecified'
                : `${opportunity.feeDisplay} fee`}
            </div>
          </div>
        </div>

        {/* Submitting Business Context */}
        {submittingBusinessProfile &&
          submittingBusinessProfile.accountType === 'BUSINESS' && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A] px-1">
                Submitting offer as
              </div>
              <ExpandableBusinessProfile
                profile={submittingBusinessProfile}
                isBusinessAccount
                roleContextLabel="Your business"
                onViewFullProfile={(profile) =>
                  onInspectBusinessProfile?.(profile.businessName)
                }
              />
            </div>
          )}

        {/* Form */}
        <form
          onSubmit={handleSubmitOffer}
          noValidate
          className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5"
        >
          <div>
            <h1 className="text-[20px] font-semibold text-[#0F1633]">
              {isSeller ? 'Propose buyer assistance' : 'Put forward a car'}
            </h1>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              {isSeller
                ? 'Offer to help find a qualified buyer. Sending an offer is free.'
                : 'Sending an offer is free and does not use any credits.'}
            </p>
          </div>

          {/* A. Representation */}
          <div>
            <RepresentationSection
              value={representation}
              onChange={(rep) => {
                setRepresentation(rep);
                if (errors.representation) {
                  setErrors((prev) => ({ ...prev, representation: undefined }));
                }
              }}
              defaultBusinessName={submittingBusinessProfile?.businessName}
              compact
            />
            {errors.representation && (
              <p className="text-[11.5px] text-[#DC2626] mt-1.5">
                {errors.representation}
              </p>
            )}
          </div>

          {/* B. Vehicle Sourcing Method & Ownership (for Buyer Requests) */}
          {!isSeller && (
            <>
              <div className="space-y-2">
                <label className="block text-[12px] font-semibold text-[#0F1633]">
                  How you can help
                </label>
                <div className="space-y-2">
                  {SOURCING_METHODS.map((method) => {
                    const selected = sourcingMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setSourcingMethod(method)}
                        className={`w-full text-left px-4 py-3 rounded-[14px] border text-[13px] font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#0F1633] bg-[#F8F9FC] text-[#0F1633]'
                            : 'border-[#E7EAF2] bg-white text-[#4C5570] hover:border-[#B8C0D4]'
                        }`}
                      >
                        <span>{method}</span>
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            selected
                              ? 'border-[#0F1633] bg-[#0F1633] text-white'
                              : 'border-[#CBD1E1]'
                          }`}
                        >
                          {selected && <Check className="w-2.5 h-2.5" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-1">
                <VehicleOwnershipSection
                  value={vehicleOwnership}
                  onChange={(own) => {
                    setVehicleOwnership(own);
                    if (errors.ownership) {
                      setErrors((prev) => ({ ...prev, ownership: undefined }));
                    }
                  }}
                  defaultBusinessName={submittingBusinessProfile?.businessName}
                />
                {errors.ownership && (
                  <p className="text-[11.5px] text-[#DC2626] mt-1.5">
                    {errors.ownership}
                  </p>
                )}
              </div>
            </>
          )}

          {/* C. Proposed Price (ZMW) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="offer-price-input"
                className="text-[12px] font-semibold text-[#0F1633]"
              >
                {isSeller ? 'Target sale price (ZMW)' : 'Proposed price (ZMW)'}
              </label>
              {formattedPrice && (
                <span className="text-[12px] font-semibold text-[#118C5B] tabular-nums">
                  {formattedPrice}
                </span>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-semibold text-[#6E758A]">
                ZMW
              </span>
              <input
                id="offer-price-input"
                type="number"
                inputMode="numeric"
                min={1}
                value={priceDigits}
                onChange={(e) => {
                  setPriceDigits(e.target.value);
                  if (errors.price) setErrors((prev) => ({ ...prev, price: undefined }));
                }}
                placeholder="235000"
                className={`w-full h-11 pl-14 pr-4 rounded-[12px] border text-[14px] font-semibold text-[#0F1633] tabular-nums focus:outline-none ${
                  errors.price
                    ? 'border-[#DC2626]'
                    : 'border-[#DCE0EE] focus:border-[#0F1633]'
                }`}
              />
            </div>
            {errors.price && (
              <p className="text-[11.5px] text-[#DC2626] mt-1">{errors.price}</p>
            )}
          </div>

          {/* D. Optional Open Compensation */}
          <div>
            <CompensationSection
              value={compensation}
              onChange={(comp) => {
                setCompensation(comp);
                if (errors.fee) setErrors((prev) => ({ ...prev, fee: undefined }));
              }}
              contextHint={
                isSeller
                  ? 'Optional — seller or owner may be the paying party if agreed.'
                  : 'Optional — arrange compensation with the owner, business, or buyer.'
              }
            />
            {errors.fee && (
              <p className="text-[11.5px] text-[#DC2626] mt-1.5">{errors.fee}</p>
            )}
          </div>

          {/* E. Additional Message */}
          <div>
            <label
              htmlFor="offer-msg-input"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              Additional message (optional)
            </label>
            <textarea
              id="offer-msg-input"
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                isSeller
                  ? 'e.g. Ready to introduce qualified cash buyers in Lusaka this week.'
                  : 'e.g. 2016 Harrier Elegance, 72k km, ZRA cleared and ready to view.'
              }
              className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#DCE0EE] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-6 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold cursor-pointer transition-colors"
          >
            Send offer
          </button>
        </form>
      </section>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* STAGE 1: OPPORTUNITY DETAILS PAGE                                        */
  /* ------------------------------------------------------------------------ */
  const requestStatus = opportunity.status || 'Active';
  const isAcceptingOffers = requestStatus === 'Active';
  const isAccountBlocked =
    accountStatus === 'suspended' ||
    accountStatus === 'restricted' ||
    accountStatus === 'unverified' ||
    agentStatus === 'pending';

  return (
    <section className="max-w-2xl mx-auto space-y-4 pb-24 sm:pb-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToOpportunities}
            aria-label="Back to Requests"
            className="w-9 h-9 rounded-full bg-white border border-[#E7EAF2] hover:bg-[#F3F5F8] text-[#0F1633] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[18px] sm:text-[20px] font-semibold text-[#0F1633] truncate">
              Request Details
            </h1>
            <div className="text-[11.5px] font-medium text-[#6E758A] tabular-nums">
              {reqRef}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(opportunity.id)}
              aria-label={isSaved ? 'Remove saved request' : 'Save request'}
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-[12px] font-medium cursor-pointer transition-colors ${
                isSaved
                  ? 'bg-[#E8FAF3] border-[#66F7C2] text-[#0F1633]'
                  : 'bg-white border-[#E7EAF2] hover:bg-[#F3F5F8] text-[#0F1633]'
              }`}
            >
              <Bookmark
                className="w-3.5 h-3.5"
                fill={isSaved ? '#118C5B' : 'none'}
              />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share request"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E7EAF2] hover:bg-[#F3F5F8] text-[12px] font-medium text-[#0F1633] cursor-pointer shrink-0"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copiedShare ? 'Copied' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* Account / Membership Access State */}
      {isAccountBlocked && (
        <AccessRestrictionBanner
          kind={
            agentStatus === 'pending'
              ? 'pending-agent'
              : accountStatus === 'suspended'
              ? 'suspended'
              : accountStatus === 'restricted'
              ? 'restricted'
              : 'unverified'
          }
          actionLabel={
            accountStatus === 'suspended' || accountStatus === 'restricted'
              ? 'Contact Support'
              : 'View Verification'
          }
          onAction={() =>
            onResolveRestriction?.(
              accountStatus === 'suspended' || accountStatus === 'restricted'
                ? 'support'
                : 'verify'
            )
          }
        />
      )}

      {!isAccountBlocked &&
        (membershipStatus === 'Expired' || membershipStatus === 'Cancelled') && (
          <AccessRestrictionBanner
            kind="inactive-membership"
            description="Preview available — renew your plan to unlock new connections."
            actionLabel="Renew Plan"
            onAction={() => onResolveRestriction?.('wallet')}
          />
        )}

      {/* Lifecycle / Expiry Banner */}
      {!isAcceptingOffers && (
        <div
          className={`rounded-[18px] border px-4 py-3 text-[12.5px] ${
            requestStatus === 'Closed'
              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
              : requestStatus === 'Paused'
              ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
              : 'bg-[#EEF0F6] border-[#DCE0EE] text-[#4C5570]'
          }`}
        >
          <strong className="text-[#0F1633]">
            Request {requestStatus.toLowerCase()}:
          </strong>{' '}
          Offers are paused right now.
        </div>
      )}

      {isAcceptingOffers && opportunity.approachingExpiry && (
        <div className="rounded-[18px] bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 text-[12.5px] text-[#92400E] flex items-center gap-2">
          <Clock className="w-4 h-4 shrink-0" />
          <span>
            <strong>Expiring soon:</strong>{' '}
            {opportunity.expiresAtLabel ||
              `${opportunity.timeframeDays} days remaining`}
            . Submit your offer before validity ends.
          </span>
        </div>
      )}

      {/* Opportunity Summary Card (Homepage card language) */}
      <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,22,51,0.03)] space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Car className="w-4 h-4 text-[#0F1633] shrink-0" strokeWidth={1.9} />
            <h2 className="text-[17px] sm:text-[18px] font-semibold text-[#0F1633] truncate">
              {opportunity.title}
            </h2>
          </div>
          <RequestStatusPill
            status={requestStatus}
            approachingExpiry={opportunity.approachingExpiry}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 bg-[#F8F9FC] rounded-[16px] p-4">
          <div>
            <div className="text-[11px] text-[#6E758A]">
              {isSeller ? 'Seller asking price' : 'Buyer budget'}
            </div>
            <div className="text-[24px] sm:text-[26px] font-semibold text-[#0F1633] tabular-nums mt-0.5">
              {opportunity.budgetDisplay}
            </div>
            <div className="text-[11.5px] font-medium text-[#0F1633]">
              {opportunity.yearLabel}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-[#6E758A]">Compensation</div>
            <div className="text-[20px] sm:text-[22px] font-semibold text-[#118C5B] tabular-nums mt-0.5">
              {opportunity.compensation
                ? formatCompensationValue(opportunity.compensation)
                : opportunity.feeDisplay}
            </div>
            <div className="text-[11.5px] font-medium text-[#0F1633]">
              {opportunity.termsSummary}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] text-[#6E758A]">
          <span className="inline-flex items-center gap-1.5 text-[#0F1633] font-medium">
            <MapPin className="w-3.5 h-3.5" />
            {opportunity.area}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            {opportunity.expiresAtLabel ||
              `${opportunity.timeframeDays} days remaining`}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#EEF0F6] text-[#0F1633] text-[11px] font-semibold uppercase">
            {opportunity.category}
          </span>
        </div>
      </div>

      {/* Request Details */}
      <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
        <h3 className="text-[14px] font-semibold text-[#0F1633]">Request Details</h3>
        <p className="text-[13.5px] text-[#4C5570] leading-relaxed">
          {opportunity.note}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#F0F2F7] text-[12.5px]">
          <div>
            <span className="text-[#6E758A] block">Transmission</span>
            <span className="font-medium text-[#0F1633]">
              {opportunity.specs.transmission}
            </span>
          </div>
          <div>
            <span className="text-[#6E758A] block">Fuel</span>
            <span className="font-medium text-[#0F1633]">{opportunity.specs.fuel}</span>
          </div>
          <div>
            <span className="text-[#6E758A] block">Mileage</span>
            <span className="font-medium text-[#0F1633]">
              {opportunity.specs.mileage}
            </span>
          </div>
          <div>
            <span className="text-[#6E758A] block">Colour</span>
            <span className="font-medium text-[#0F1633]">
              {opportunity.specs.colour}
            </span>
          </div>
        </div>

        <OpportunityTermsSummary
          representation={opportunity.representation}
          vehicleOwnership={opportunity.vehicleOwnership}
          compensation={opportunity.compensation}
          showCompensation
        />
      </div>

      {/* Requester Profile (Business Accounts expose Stage 1 -> Stage 2 -> Stage 3; Personal Accounts stay strictly private) */}
      {(() => {
        const isBusinessRequester =
          opportunity.requesterAccountType === 'BUSINESS';
        const requesterBusinessProfile = isBusinessRequester
          ? resolvePublicBusinessProfileByName(
              opportunity.requesterBusinessName || opportunity.requesterName
            )
          : null;

        if (isBusinessRequester && requesterBusinessProfile) {
          return (
            <div className="space-y-2">
              <ExpandableBusinessProfile
                profile={requesterBusinessProfile}
                isBusinessAccount
                roleContextLabel={isSeller ? 'Seller' : 'Buyer'}
                onViewFullProfile={(profile) =>
                  onInspectBusinessProfile?.(profile.businessName)
                }
              />
              <div className="flex items-center justify-end gap-1 text-[11px] text-[#8E95A8] px-1">
                <Lock className="w-3 h-3" />
                <span>Contact locked until connected</span>
              </div>
            </div>
          );
        }

        return (
          <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-11 h-11 rounded-full bg-[#0F1633] text-white flex items-center justify-center text-[14px] font-semibold shrink-0">
                {(opportunity.requesterName || 'M').slice(0, 1)}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[14px] font-semibold text-[#0F1633] truncate">
                    {opportunity.requesterName || 'Verified Member'}
                  </span>
                  <span
                    title={opportunity.verificationScope}
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#E8FAF3] text-[#118C5B] shrink-0"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2.2} />
                  </span>
                </div>
                <div className="text-[12px] text-[#6E758A] truncate">
                  Private Personal Account · {opportunity.location}
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="px-3 py-1 rounded-full bg-[#F3F5F8] text-[#0F1633] text-[11px] font-semibold">
                {isSeller ? 'Seller' : 'Buyer'}
              </span>
              <div className="text-[10.5px] text-[#8E95A8] mt-1 inline-flex items-center gap-1 justify-end w-full">
                <Lock className="w-3 h-3" />
                Contact locked
              </div>
            </div>
          </div>
        );
      })()}

      {/* Opportunity Activity */}
      <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12.5px]">
        <div>
          <span className="text-[#6E758A] block">Posted</span>
          <span className="font-semibold text-[#0F1633]">
            {opportunity.postedDate || `${opportunity.postedHoursAgo}h ago`}
          </span>
        </div>
        <div>
          <span className="text-[#6E758A] block">Validity</span>
          <span className="font-semibold text-[#0F1633] tabular-nums">
            {opportunity.expiresAtLabel || `${opportunity.timeframeDays} days`}
          </span>
        </div>
        <div>
          <span className="text-[#6E758A] block">Offers received</span>
          <span className="font-semibold text-[#0F1633] tabular-nums">
            {opportunity.offersCount ?? 1}
          </span>
        </div>
        <div>
          <span className="text-[#6E758A] block">Status</span>
          <span
            className={`font-semibold ${
              requestStatus === 'Active'
                ? 'text-[#118C5B]'
                : requestStatus === 'Paused'
                ? 'text-[#B45309]'
                : requestStatus === 'Closed'
                ? 'text-[#B91C1C]'
                : 'text-[#6E758A]'
            }`}
          >
            {requestStatus}
          </span>
        </div>
      </div>

      {/* Primary Action Sticky Bottom Bar */}
      <div
        data-tour="opp-submit-offer-btn"
        className="fixed sm:static bottom-16 left-0 right-0 z-30 bg-white/95 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none border-t sm:border-t-0 border-[#E7EAF2] px-4 py-3 sm:p-0"
      >
        {existingOffer ? (
          <button
            type="button"
            onClick={onGoToMyOffers}
            className="w-full py-3.5 px-6 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-[#66F7C2]" />
            Offer already sent ({existingOffer.status}) · View in My Offers
          </button>
        ) : !isAcceptingOffers ? (
          <button
            type="button"
            onClick={onBackToOpportunities}
            className="w-full py-3.5 px-6 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold cursor-pointer transition-colors"
          >
            Offers closed ({requestStatus}) · Back to Requests
          </button>
        ) : isAccountBlocked ? (
          <button
            type="button"
            onClick={() =>
              onResolveRestriction?.(
                accountStatus === 'suspended' || accountStatus === 'restricted'
                  ? 'support'
                  : 'verify'
              )
            }
            className="w-full py-3.5 px-6 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold cursor-pointer transition-colors"
          >
            {accountStatus === 'suspended'
              ? 'Account suspended · Contact support'
              : agentStatus === 'pending'
              ? 'Approval pending · View verification'
              : 'Verify your account to send an offer'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (onRequireAuthForOffer) {
                onRequireAuthForOffer();
                return;
              }
              setStage('submit');
            }}
            className="w-full py-3.5 px-6 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[14px] font-semibold shadow-[0_6px_20px_rgba(102,247,194,0.35)] cursor-pointer transition-colors"
          >
            {isSeller ? 'Send an offer' : 'Put forward a car'}
          </button>
        )}
      </div>
    </section>
  );
};
