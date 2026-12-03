import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Coins,
  Loader2,
  Smartphone,
} from 'lucide-react';
import {
  CREDIT_PACKAGES,
  CreditPackage,
  TxStatus,
  WalletTx,
} from './walletTypes';
import {
  ActionErrorCard,
  ActionPendingCard,
  ActionSuccessCard,
  useActionFeedback,
} from '../feedback/ActionFeedback';

type BuyStep = 'select' | 'summary' | 'method' | 'processing' | 'result';
type PaymentResultState = 'success' | 'pending' | 'failed';

interface BuyCreditsFlowProps {
  credits: number;
  defaultPhone: string;
  pendingPaymentTx: WalletTx | null;
  darkMode?: boolean;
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
  darkMode = false,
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
  const { requestConfirmation } = useActionFeedback();

  const handleStartPay = () => {
    if (pendingPaymentTx) {
      setActiveTx(pendingPaymentTx);
      setResultState('pending');
      setStep('result');
      return;
    }

    const totalCredits = selectedPkg.credits + selectedPkg.promoCredits;
    const payPhone = phone.trim() || defaultPhone;

    requestConfirmation({
      kind: 'purchase-credits',
      darkMode,
      title: 'Confirm preview credit purchase?',
      description: `Start a simulated ${provider} preview of K${selectedPkg.priceZmw} (provisional) for ${totalCredits} connection credits.`,
      details: [
        { label: 'Package', value: selectedPkg.label },
        { label: 'Credits added', value: `${totalCredits} credits`, highlight: true },
        { label: 'Demo method', value: `${provider} (${payPhone})` },
        { label: 'Provisional amount', value: `K${selectedPkg.priceZmw}` },
      ],
      note: 'Demo preview only — no real money is charged. Live Mobile Money processing will be introduced later.',
      primaryLabel: `Simulate Payment · K${selectedPkg.priceZmw}`,
      secondaryLabel: 'Go Back',
      onConfirm: async () => {
        await new Promise((r) => setTimeout(r, 240));
        const created = onCreatePendingPayment(selectedPkg, provider, payPhone);
        setActiveTx(created);
        setPendingMinutes(0);
        setStep('processing');
      },
    });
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
              <div className="inline-flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded-md bg-[#F3F5F8] text-[#4C5570] text-[10px] font-semibold uppercase tracking-[0.06em]">
                  Demo Preview
                </span>
                <span className="text-[11px] text-[#6E758A]">
                  Provisional pricing
                </span>
              </div>
              <h1 className="text-[22px] font-semibold text-[#0F1633] tracking-[-0.02em]">
                Buy Connection Credits
              </h1>
              <p className="text-[13px] text-[#6E758A] mt-1 leading-relaxed">
                Credits unlock direct contact details when your offer is accepted. Browsing requests and sending offers are free.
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
                      K5 / credit (provisional)
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-[11.5px] text-[#6E758A]">
            K5 per credit is provisional demonstration pricing until final rates are confirmed. Simulated Mobile Money only — real payment processing will be introduced later.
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
            <div className="inline-flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-md bg-[#F3F5F8] text-[#4C5570] text-[10px] font-semibold uppercase tracking-[0.06em]">
                Demo Preview
              </span>
              <span className="text-[11px] text-[#6E758A]">
                Simulated checkout
              </span>
            </div>
            <h2 className="text-[20px] font-semibold text-[#0F1633]">Purchase Summary</h2>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Review your preview credit order. No real payment is initiated in this prototype.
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
              <span className="text-[#6E758A]">Provisional rate per credit</span>
              <span className="font-medium text-[#0F1633] tabular-nums">K5 (demo)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E758A]">Promotional credits</span>
              <span className="font-semibold text-[#118C5B] tabular-nums">
                +{selectedPkg.promoCredits}
              </span>
            </div>
            <div className="pt-2.5 border-t border-[#E7EAF2] flex justify-between text-[15px]">
              <span className="font-semibold text-[#0F1633]">Provisional total</span>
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
            <div className="inline-flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-md bg-[#F3F5F8] text-[#4C5570] text-[10px] font-semibold uppercase tracking-[0.06em]">
                Demo Preview
              </span>
              <span className="text-[11px] text-[#6E758A]">
                Simulated Mobile Money
              </span>
            </div>
            <h2 className="text-[20px] font-semibold text-[#0F1633]">Payment Method</h2>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Preview K{selectedPkg.priceZmw} (provisional) via Zambian Mobile Money. Payments are simulated and do not initiate real transactions.
            </p>
          </div>

          <div className="space-y-2.5">
            <label className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#6E758A] block">
              Mobile Money Provider (Simulated)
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
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="wallet-momo-phone"
                className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]"
              >
                Mobile Money Number
              </label>
              <span className="text-[11px] font-medium text-[#6E758A]">
                Demonstration input
              </span>
            </div>
            <input
              id="wallet-momo-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+260 97 123 4567"
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none focus:border-[#0F1633]"
            />
            <p className="text-[11px] text-[#6E758A] mt-1.5">
              For preview testing only — no real USSD prompt or charge will be sent to this number.
            </p>
          </div>

          <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3.5 text-[12px] text-[#6E758A] space-y-1">
            <div className="font-semibold text-[#0F1633]">Simulated payment preview</div>
            <p>
              Tapping Confirm and Pay lets you test confirmed, pending, and failed outcomes for {phone || 'your demo number'}. Real Mobile Money processing will be introduced later.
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
              Simulate Pay · K{selectedPkg.priceZmw}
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
            <div className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#F3F5F8] text-[#4C5570] text-[10px] font-semibold uppercase tracking-[0.06em] mb-2">
              Demo Preview · Simulated
            </div>
            <h2 className="text-[20px] font-semibold text-[#0F1633]">
              Simulated payment confirmation.
            </h2>
            <p className="text-[13px] text-[#6E758A] mt-1 max-w-md mx-auto">
              Previewing {provider} confirmation for {phone}. Choose a test outcome below — no real money is charged, and live processing will be added later.
            </p>
            {activeTx && (
              <div className="text-[11.5px] font-medium text-[#6E758A] mt-2 tabular-nums">
                Preview Ref: {activeTx.refNumber}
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

      {/* SCREEN 5: PAYMENT RESULT (Strictly isolated Success / Pending / Failed) */}
      {step === 'result' && resultState === 'success' && (
        <div className="max-w-[420px] mx-auto">
          <ActionSuccessCard
            darkMode={darkMode}
            config={{
              kind: 'purchase-credits',
              title: 'Simulated payment complete!',
              heroValue: `K${selectedPkg.priceZmw}`,
              subtitle: `+${selectedPkg.credits + selectedPkg.promoCredits} preview credits added to your ZAVII Wallet (provisional pricing).`,
              summaryLabel: 'Preview credit order',
              summaryTitle: 'ZAVII Platform Credits',
              summarySubtitle: `${activeTx?.refNumber || 'Preview'} · ${provider} (simulated)`,
              details: [
                {
                  label: 'Updated balance',
                  value: `${credits} credits`,
                  highlight: true,
                },
                { label: 'Mode', value: 'Simulated preview' },
              ],
              primaryLabel: 'Done',
              onPrimary: onDone,
              secondaryLabel: 'Buy More Credits',
              onSecondary: () => {
                setActiveTx(null);
                setStep('select');
              },
            }}
          />
        </div>
      )}

      {step === 'result' && resultState === 'pending' && (
        <ActionPendingCard
          darkMode={darkMode}
          title="Awaiting provider confirmation"
          description={`${
            pendingMinutes > 0 ? `Still pending after ${pendingMinutes} mins. ` : ''
          }Credits have not been activated yet and will appear only once verified.`}
          notice="A payment is currently pending. Duplicate purchases are paused until this payment resolves."
          reference={activeTx?.refNumber}
          primaryLabel="Check Status (Verify now)"
          onPrimary={() => handleResolveOutcome('success')}
          secondaryLabel="Cancel / Mark failed"
          onSecondary={() => handleResolveOutcome('failed')}
          tertiaryLabel="Return to Wallet"
          onTertiary={onDone}
        />
      )}

      {step === 'result' && resultState === 'failed' && (
        <ActionErrorCard
          darkMode={darkMode}
          title="Payment unsuccessful"
          description={failureReason}
          reference={activeTx?.refNumber}
          primaryLabel="Retry Payment"
          onPrimary={() => {
            setActiveTx(null);
            setStep('method');
          }}
          secondaryLabel="Contact Support"
          onSecondary={onContactSupport}
        />
      )}
    </div>
  );
};
