import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Coins,
  LifeBuoy,
  Loader2,
  Smartphone,
  XCircle,
} from 'lucide-react';
import {
  CREDIT_PACKAGES,
  CreditPackage,
  TxStatus,
  WalletTx,
} from './walletTypes';

type BuyStep = 'select' | 'summary' | 'method' | 'processing' | 'result';
type PaymentResultState = 'success' | 'pending' | 'failed';

interface BuyCreditsFlowProps {
  credits: number;
  defaultPhone: string;
  pendingPaymentTx: WalletTx | null;
  onCreatePendingPayment: (pkg: CreditPackage, provider: string, phone: string) => WalletTx;
  onResolvePendingPayment: (
    txId: string,
    outcome: TxStatus,
    creditsToAdd: number
  ) => void;
  onContactSupport: () => void;
  onDone: () => void;
}

const PROVIDERS = [
  { id: 'MTN MoMo', label: 'MTN Mobile Money', hint: 'Dial *115# if prompt delays' },
  { id: 'Airtel Money', label: 'Airtel Money', hint: 'Approve via Airtel Money PIN' },
  { id: 'Zamtel Kwacha', label: 'Zamtel Kwacha', hint: 'Confirm via Zamtel PIN' },
];

export const BuyCreditsFlow: React.FC<BuyCreditsFlowProps> = ({
  credits,
  defaultPhone,
  pendingPaymentTx,
  onCreatePendingPayment,
  onResolvePendingPayment,
  onContactSupport,
  onDone,
}) => {
  const [step, setStep] = useState<BuyStep>(pendingPaymentTx ? 'result' : 'select');
  const [selectedPkg, setSelectedPkg] = useState<CreditPackage>(CREDIT_PACKAGES[1]);
  const [provider, setProvider] = useState<string>(PROVIDERS[0].id);
  const [phone, setPhone] = useState<string>(defaultPhone || '+260 97 123 4567');
  const [activeTx, setActiveTx] = useState<WalletTx | null>(pendingPaymentTx);
  const [resultState, setResultState] = useState<PaymentResultState>(
    pendingPaymentTx ? 'pending' : 'success'
  );
  const [pendingMinutes, setPendingMinutes] = useState<number>(pendingPaymentTx ? 3 : 0);
  const [failureReason, setFailureReason] = useState<string>(
    'Mobile money confirmation was declined or timed out.'
  );

  const handleStartPay = () => {
    if (pendingPaymentTx) {
      setActiveTx(pendingPaymentTx);
      setResultState('pending');
      setStep('result');
      return;
    }
    const created = onCreatePendingPayment(selectedPkg, provider, phone.trim() || defaultPhone);
    setActiveTx(created);
    setPendingMinutes(0);
    setStep('processing');
  };

  const handleResolveOutcome = (outcome: 'success' | 'pending' | 'failed' | 'timeout') => {
    if (!activeTx) return;
    if (outcome === 'success') {
      const totalToAdd = selectedPkg.credits + selectedPkg.promoCredits;
      onResolvePendingPayment(activeTx.id, 'Successful', totalToAdd);
      setResultState('success');
      setStep('result');
    } else if (outcome === 'pending') {
      setPendingMinutes((m) => m + 2);
      setResultState('pending');
      setStep('result');
    } else {
      setFailureReason(
        outcome === 'timeout'
          ? 'Payment confirmation timed out or network interrupted before approval.'
          : 'Mobile money payment was unsuccessful. No credits were added.'
      );
      onResolvePendingPayment(activeTx.id, 'Failed', 0);
      setResultState('failed');
      setStep('result');
    }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <button
        type="button"
        onClick={onDone}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Wallet
      </button>

      {/* SCREEN 1: BUY CREDITS */}
      {step === 'select' && (
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-[22px] font-semibold text-[#0F1633] tracking-[-0.02em]">
                Buy Connection Credits
              </h1>
              <p className="text-[13px] text-[#6E758A] mt-1 leading-relaxed">
                Connection credits are used for eligible accepted introductions on ZAVII. Sending offers and browsing opportunities do not consume credits.
              </p>
            </div>
            <div className="px-3.5 py-2 rounded-2xl bg-[#121933] text-white text-right shrink-0">
              <div className="text-[10px] uppercase tracking-[0.06em] text-[#66F7C2] font-semibold">
                Available
              </div>
              <div className="text-[16px] font-semibold tabular-nums">{credits} credits</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {CREDIT_PACKAGES.map((pkg) => {
              const isSelected = selectedPkg.id === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setSelectedPkg(pkg)}
                  className={`rounded-[18px] p-4 text-left border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'border-[#0F1633] bg-[#F8F9FC] ring-1 ring-[#0F1633]'
                      : 'border-[#E7EAF2] bg-white hover:border-[#B8C0D4]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-8 h-8 rounded-full bg-[#66F7C2] text-[#0F1633] flex items-center justify-center">
                      <Coins className="w-4 h-4" strokeWidth={1.9} />
                    </span>
                    {pkg.promoCredits > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#E8FAF3] text-[#118C5B] text-[10.5px] font-semibold">
                        +{pkg.promoCredits} promo
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-[18px] font-semibold text-[#0F1633] tabular-nums">
                      {pkg.credits} {pkg.credits === 1 ? 'credit' : 'credits'}
                    </div>
                    <div className="text-[14px] font-semibold text-[#118C5B] tabular-nums mt-0.5">
                      K{pkg.priceZmw}
                    </div>
                    <div className="text-[11px] text-[#6E758A] mt-0.5">
                      K5 / credit · sample price
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-[11.5px] text-[#6E758A]">
            Illustrative prototype pricing (K5 per credit, subject to final commercial pricing). Credit deductions follow platform connection rules and are non-withdrawable.
          </p>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep('summary')}
              className="px-6 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 2: PURCHASE SUMMARY */}
      {step === 'summary' && (
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-[20px] font-semibold text-[#0F1633]">Purchase Summary</h2>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Review your ZAVII platform credit order before choosing a payment method.
            </p>
          </div>

          <div className="rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4 space-y-2.5 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#6E758A]">Selected package</span>
              <span className="font-semibold text-[#0F1633]">{selectedPkg.label}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E758A]">Number of credits</span>
              <span className="font-semibold text-[#0F1633] tabular-nums">
                {selectedPkg.credits}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E758A]">Price per credit (sample)</span>
              <span className="font-medium text-[#0F1633] tabular-nums">K5</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E758A]">Promotional credits</span>
              <span className="font-semibold text-[#118C5B] tabular-nums">
                +{selectedPkg.promoCredits}
              </span>
            </div>
            <div className="pt-2.5 border-t border-[#E7EAF2] flex justify-between text-[15px]">
              <span className="font-semibold text-[#0F1633]">Final amount payable</span>
              <span className="font-bold text-[#0F1633] tabular-nums">
                K{selectedPkg.priceZmw}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('select')}
              className="px-5 py-2.5 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[13px] font-medium cursor-pointer"
            >
              Go Back
            </button>
            <button
              type="button"
              onClick={() => setStep('method')}
              className="px-6 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              Confirm Purchase
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 3: PAYMENT METHOD */}
      {step === 'method' && (
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-[20px] font-semibold text-[#0F1633]">Payment Method</h2>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Pay K{selectedPkg.priceZmw} for ZAVII platform credits via Zambian mobile money.
            </p>
          </div>

          <div className="space-y-2.5">
            <label className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#6E758A] block">
              Mobile Money Provider (Placeholder)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {PROVIDERS.map((p) => {
                const active = provider === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setProvider(p.id)}
                    className={`p-3 rounded-[14px] border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0F1633] bg-[#F8F9FC]'
                        : 'border-[#E7EAF2] hover:border-[#B8C0D4]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0F1633]">
                      <Smartphone className="w-4 h-4 text-[#118C5B]" />
                      <span>{p.id}</span>
                    </div>
                    <div className="text-[11px] text-[#6E758A] mt-1">{p.hint}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="wallet-momo-phone"
              className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[#6E758A] mb-1.5"
            >
              Mobile Money Number
            </label>
            <input
              id="wallet-momo-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+260 97 123 4567"
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none focus:border-[#0F1633]"
            />
          </div>

          <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3.5 text-[12px] text-[#6E758A] space-y-1">
            <div className="font-semibold text-[#0F1633]">Payment instructions</div>
            <p>
              After tapping Confirm and Pay, approve the mobile money prompt on {phone || 'your phone'}. Gateway integration (e.g. Lipila) is simulated in this prototype.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('summary')}
              className="px-5 py-2.5 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[13px] font-medium cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleStartPay}
              className="px-6 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold cursor-pointer tabular-nums"
            >
              Confirm and Pay · K{selectedPkg.priceZmw}
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 4: PAYMENT PROCESSING */}
      {step === 'processing' && (
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-6 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#E8FAF3] text-[#118C5B] mx-auto flex items-center justify-center">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
          <div>
            <h2 className="text-[20px] font-semibold text-[#0F1633]">
              Waiting for payment confirmation.
            </h2>
            <p className="text-[13px] text-[#6E758A] mt-1 max-w-md mx-auto">
              Please approve the {provider} prompt on {phone}. Do not retry immediately—credits only activate after verified confirmation.
            </p>
            {activeTx && (
              <div className="text-[11.5px] font-medium text-[#6E758A] mt-2 tabular-nums">
                Ref: {activeTx.refNumber}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => handleResolveOutcome('success')}
              className="px-5 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
            >
              Check payment status (Confirm)
            </button>
            <button
              type="button"
              onClick={() => handleResolveOutcome('pending')}
              className="px-4 py-2.5 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[12px] font-medium cursor-pointer"
            >
              Simulate pending delay
            </button>
            <button
              type="button"
              onClick={() => handleResolveOutcome('timeout')}
              className="px-4 py-2.5 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] text-[12px] font-medium cursor-pointer"
            >
              Simulate failure / timeout
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 5: PAYMENT RESULT (Success / Pending / Failed) */}
      {step === 'result' && (
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-6 sm:p-8 space-y-5">
          {resultState === 'success' && (
            <>
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-[#E8FAF3] text-[#118C5B] flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5" strokeWidth={2.5} />
                </span>
                <div>
                  <h2 className="text-[20px] font-semibold text-[#0F1633]">
                    Payment confirmed
                  </h2>
                  <p className="text-[12.5px] text-[#6E758A]">
                    +{selectedPkg.credits + selectedPkg.promoCredits} credits added to your ZAVII Wallet.
                  </p>
                </div>
              </div>

              <div className="rounded-[16px] bg-[#F8F9FC] p-4 space-y-2 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[#6E758A]">Updated balance</span>
                  <span className="font-semibold text-[#0F1633] tabular-nums">
                    {credits} credits
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6E758A]">Transaction reference</span>
                  <span className="font-medium text-[#0F1633] tabular-nums">
                    {activeTx?.refNumber}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onDone}
                className="px-6 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-medium cursor-pointer"
              >
                View Wallet
              </button>
            </>
          )}

          {resultState === 'pending' && (
            <>
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-[20px] font-semibold text-[#0F1633]">
                    Awaiting provider confirmation
                  </h2>
                  <p className="text-[12.5px] text-[#6E758A]">
                    {pendingMinutes > 0
                      ? `Still pending after ${pendingMinutes} mins. `
                      : ''}
                    Credits have not been activated yet and will appear only once verified.
                  </p>
                </div>
              </div>

              <div className="rounded-[14px] bg-[#FFFBEB] border border-[#FDE68A] p-3.5 text-[12px] text-[#92400E] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  A payment ({activeTx?.refNumber}) is currently pending. Duplicate purchases are paused until this payment resolves.
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleResolveOutcome('success')}
                  className="px-5 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
                >
                  Check Status (Verify now)
                </button>
                <button
                  type="button"
                  onClick={() => handleResolveOutcome('failed')}
                  className="px-4 py-2.5 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[12px] font-medium cursor-pointer"
                >
                  Cancel / Mark failed
                </button>
                <button
                  type="button"
                  onClick={onDone}
                  className="px-4 py-2.5 rounded-full text-[#6E758A] hover:text-[#0F1633] text-[12px] font-medium cursor-pointer"
                >
                  Return to Wallet
                </button>
              </div>
            </>
          )}

          {resultState === 'failed' && (
            <>
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center shrink-0">
                  <XCircle className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-[20px] font-semibold text-[#0F1633]">
                    Payment unsuccessful
                  </h2>
                  <p className="text-[12.5px] text-[#6E758A]">{failureReason}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTx(null);
                    setStep('method');
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-medium cursor-pointer"
                >
                  Retry Payment
                </button>
                <button
                  type="button"
                  onClick={onContactSupport}
                  className="px-4 py-2.5 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LifeBuoy className="w-3.5 h-3.5" />
                  Contact Support
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
