import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileCheck2,
  Loader2,
  Scale,
  X,
} from 'lucide-react';
import {
  LegalDocumentId,
  LegalDocumentRecord,
  OfferAgreementAcceptanceResponse,
  OfferAgreementContext,
} from '../../types/legal';

interface OfferAgreementModalProps {
  context: OfferAgreementContext | null;
  documents: LegalDocumentRecord[];
  onOpenDoc: (docId: LegalDocumentId) => void;
  onAccepted: (res: OfferAgreementAcceptanceResponse) => void;
  onClose: () => void;
}

export const OfferAgreementModal: React.FC<OfferAgreementModalProps> = ({
  context,
  documents,
  onOpenDoc,
  onAccepted,
  onClose,
}) => {
  const [confirmed, setConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!context) return null;

  const commissionDoc = documents.find((d) => d.id === 'commission');
  const termsDoc = documents.find((d) => d.id === 'terms');

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmed) {
      setErrorMsg('Please confirm the agreement checkbox before proceeding.');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/connections/accept-offer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offerId: context.offerId,
          referenceId: context.referenceId,
          vehicleTitle: context.vehicleTitle,
          requestDetails: context.requestDetails,
          location: context.location,
          proposedPrice: context.proposedPrice,
          agreedCommission: context.agreedCommission,
          commissionPayer: context.commissionPayer,
          commissionPayableWhen: context.commissionPayableWhen,
          requesterName: context.requesterName,
          requesterPhone: context.requesterPhone,
          agentName: context.agentName,
          agentPhone: context.agentPhone,
          actorRole: context.actorRole,
          direction: context.direction,
          confirmed,
          acceptedVersions: {
            commission: commissionDoc?.activeVersion || '1.0',
            terms: termsDoc?.activeVersion || '1.0',
          },
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(
          data.error || 'Could not record agreement. Please review the terms and try again.'
        );
        setIsSubmitting(false);
        return;
      }

      setConfirmed(false);
      onAccepted({
        agreementId: data.agreement?.agreementId || `agr-${Date.now()}`,
        referenceId: data.agreement?.referenceId || context.referenceId,
        requesterAcceptedAt: data.agreement?.requesterAcceptedAt,
        agentAcceptedAt: data.agreement?.agentAcceptedAt,
        consents: Array.isArray(data.consents) ? data.consents : [],
      });
    } catch {
      setErrorMsg('Unable to reach server to record Offer Acceptance Agreement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-[#0F1633]/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Offer Acceptance Agreement"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[520px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl border border-[#E5E8F0] max-h-[92vh] overflow-y-auto text-[#0F1633]"
      >
        <div className="px-6 py-4 border-b border-[#EEF0F6] flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-[#E8FAF3] text-[#118C5B] flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </span>
            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#118C5B]">
                Contextual Agreement · {context.referenceId}
              </div>
              <h2 className="text-[17px] font-bold tracking-tight text-[#0F1633]">
                Offer Acceptance Agreement
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close agreement"
            className="w-8 h-8 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-6 space-y-4">
          <p className="text-[12.5px] text-[#4C5570] leading-relaxed">
            Review the vehicle, commission, and payment conditions below before establishing your direct Zavii connection. Both parties&apos; acceptances are recorded separately for transparency.
          </p>

          {/* Vehicle / Request & Parties */}
          <div className="rounded-[16px] border border-[#E7EAF2] bg-[#F8F9FC] p-4 space-y-3 text-[12.5px]">
            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
                Vehicle &amp; Request Details
              </div>
              <div className="text-[14.5px] font-semibold text-[#0F1633] mt-0.5">
                {context.vehicleTitle}
              </div>
              <div className="text-[12px] text-[#6E758A] mt-0.5">
                {context.requestDetails} · {context.location}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-[#E5E8F0]">
              <div>
                <div className="text-[10.5px] text-[#6E758A]">
                  {context.direction === 'seller' ? 'Seller' : 'Buyer'} (Requester)
                </div>
                <div className="font-semibold text-[#0F1633]">{context.requesterName}</div>
              </div>
              <div>
                <div className="text-[10.5px] text-[#6E758A]">Dealer / Agent</div>
                <div className="font-semibold text-[#0F1633]">{context.agentName}</div>
              </div>
            </div>
          </div>

          {/* Commercial & Compensation Terms */}
          {(() => {
            const compLabel = context.agreedCommission || 'Not specified';
            const hasSpecifiedCompensation =
              compLabel !== 'Not specified' && compLabel !== 'None';
            return (
              <div className="rounded-[16px] border border-[#DCE0EE] bg-white p-4 space-y-2.5 text-[13px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#6E758A]">Proposed vehicle price</span>
                  <span className="font-bold text-[#0F1633] tabular-nums">
                    {context.proposedPrice}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#6E758A]">Proposed compensation</span>
                  <span
                    className={`font-bold tabular-nums ${
                      hasSpecifiedCompensation ? 'text-[#118C5B]' : 'text-[#6E758A]'
                    }`}
                  >
                    {compLabel}
                  </span>
                </div>
                {hasSpecifiedCompensation && (
                  <>
                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#F0F2F7]">
                      <span className="text-[#6E758A]">Paid by</span>
                      <span className="font-semibold text-[#0F1633]">
                        {context.commissionPayer || 'To be agreed'}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[#6E758A] shrink-0">When payable</span>
                      <span className="font-medium text-[#0F1633] text-right">
                        {context.commissionPayableWhen || 'To be agreed'}
                      </span>
                    </div>
                  </>
                )}
              </div>
            );
          })()}

          {/* Separate Participant Recording Note */}
          <div className="rounded-[12px] bg-[#E8FAF3]/80 px-3.5 py-2.5 text-[11.5px] text-[#35444C] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#118C5B] shrink-0 mt-0.5" />
            <span>
              Recording acceptance as{' '}
              <strong className="text-[#0F1633]">
                {context.actorRole === 'agent'
                  ? `${context.agentName} (Agent)`
                  : `${context.requesterName} (${context.direction === 'seller' ? 'Seller' : 'Buyer'})`}
              </strong>
              . Zavii stores an immutable timestamped record and does not hold or guarantee commissions between users.
            </span>
          </div>

          {/* Mandatory Un-preselected Checkbox */}
          <div className="rounded-[14px] border border-[#DCE0EE] bg-[#F8F9FC] p-3.5 space-y-2.5">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => {
                  setConfirmed(e.target.checked);
                  if (errorMsg) setErrorMsg(null);
                }}
                className="w-4 h-4 mt-0.5 rounded accent-[#0F1633] cursor-pointer shrink-0"
              />
              <span className="text-[12px] text-[#0F1633] leading-snug font-medium">
                I have reviewed the offer and agree to the commission and conditions displayed. I understand that any subsequent changes must be mutually agreed upon by the relevant parties.
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-3 pl-6 text-[11.5px]">
              <button
                type="button"
                onClick={() => onOpenDoc('commission')}
                className="inline-flex items-center gap-1 font-semibold text-[#118C5B] hover:underline cursor-pointer"
              >
                <Scale className="w-3 h-3" />
                Read Commission Policy (v{commissionDoc?.activeVersion || '1.0'})
              </button>
              <button
                type="button"
                onClick={() => onOpenDoc('terms')}
                className="font-medium text-[#4C5570] hover:text-[#0F1633] underline cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 flex items-start gap-2 text-[12px] text-[#991B1B]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-full border border-[#DCE0EE] bg-white hover:bg-[#F8F9FC] text-[13px] font-medium text-[#0F1633] cursor-pointer"
            >
              Go Back
            </button>
            <button
              type="submit"
              disabled={!confirmed || isSubmitting}
              className="h-11 px-6 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] disabled:opacity-50 text-[#0F1633] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Recording agreement...
                </>
              ) : (
                'Agree & Establish Connection'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
