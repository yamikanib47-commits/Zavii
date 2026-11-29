import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Edit3,
  RefreshCw,
} from 'lucide-react';
import {
  SubscriptionPlan,
  SubscriptionPlanId,
  SubscriptionState,
  SubscriptionStatus,
} from './walletTypes';
import { useActionFeedback } from '../feedback/ActionFeedback';

const CANCEL_REASONS = [
  'Too expensive',
  'Not enough relevant opportunities',
  'Not using the platform enough',
  'Taking a break',
  'Other',
];

export const SubscriptionStatusBadge: React.FC<{ status: SubscriptionStatus }> = ({
  status,
}) => {
  const styles: Record<SubscriptionStatus, string> = {
    Active: 'bg-[#E8FAF3] text-[#118C5B]',
    'Expiring Soon': 'bg-[#FEF3C7] text-[#B45309]',
    Expired: 'bg-[#FEE2E2] text-[#B91C1C]',
    Cancelled: 'bg-[#EEF0F6] text-[#4C5570]',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* Subscription Plans Comparison Page                                         */
/* -------------------------------------------------------------------------- */
interface PlansComparisonProps {
  plans: SubscriptionPlan[];
  currentPlanId: SubscriptionPlanId;
  onUpdatePlanSamples: (
    planId: SubscriptionPlanId,
    priceZmw: number,
    dailyAllowance: number
  ) => void;
  onSelectPlan: (planId: SubscriptionPlanId) => void;
  onBack: () => void;
}

export const PlansComparisonView: React.FC<PlansComparisonProps> = ({
  plans,
  currentPlanId,
  onUpdatePlanSamples,
  onSelectPlan,
  onBack,
}) => {
  const [editingSamples, setEditingSamples] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Wallet
        </button>

        <button
          type="button"
          onClick={() => setEditingSamples((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E7EAF2] text-[12px] font-medium text-[#0F1633] hover:bg-[#F8F9FC] cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          {editingSamples ? 'Done editing samples' : 'Edit sample values'}
        </button>
      </div>

      <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-[22px] font-semibold text-[#0F1633] tracking-[-0.02em]">
              Agent Subscription Plans
            </h1>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Subscriptions provide platform access and daily connection allowances. Sample pricing shown for prototype review.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#F3F5F8] text-[#6E758A] text-[11px] font-medium">
            Sample prototype rates
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {plans.map((plan) => {
            const isCurrent = plan.id === currentPlanId;
            return (
              <div
                key={plan.id}
                className={`rounded-[18px] p-4 border flex flex-col justify-between gap-4 ${
                  isCurrent
                    ? 'border-[#0F1633] bg-[#F8F9FC] ring-1 ring-[#0F1633]'
                    : 'border-[#E7EAF2] bg-white'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-[#0F1633]">
                      {plan.name}
                    </span>
                    {isCurrent && (
                      <span className="px-2 py-0.5 rounded-full bg-[#66F7C2] text-[#0F1633] text-[10.5px] font-semibold shrink-0">
                        Active
                      </span>
                    )}
                  </div>

                  {editingSamples && plan.id !== 'free' ? (
                    <div className="space-y-2 bg-white p-2.5 rounded-xl border border-[#DCE0EE]">
                      <label className="block text-[10.5px] text-[#6E758A]">
                        Sample price (K)
                        <input
                          type="number"
                          min={0}
                          value={plan.priceZmw}
                          onChange={(e) =>
                            onUpdatePlanSamples(
                              plan.id,
                              Math.max(0, Number(e.target.value) || 0),
                              plan.dailyAllowance
                            )
                          }
                          className="mt-0.5 w-full h-8 px-2 rounded-lg border border-[#DCE0EE] text-[12.5px] font-semibold text-[#0F1633]"
                        />
                      </label>
                      <label className="block text-[10.5px] text-[#6E758A]">
                        Connections / day
                        <input
                          type="number"
                          min={0}
                          value={plan.dailyAllowance}
                          onChange={(e) =>
                            onUpdatePlanSamples(
                              plan.id,
                              plan.priceZmw,
                              Math.max(0, Number(e.target.value) || 0)
                            )
                          }
                          className="mt-0.5 w-full h-8 px-2 rounded-lg border border-[#DCE0EE] text-[12.5px] font-semibold text-[#0F1633]"
                        />
                      </label>
                    </div>
                  ) : (
                    <div>
                      <div className="text-[24px] font-bold text-[#0F1633] tabular-nums leading-tight">
                        {plan.priceZmw === 0 ? 'Free' : `K${plan.priceZmw}`}
                        <span className="text-[12px] font-medium text-[#6E758A] ml-1">
                          / {plan.durationLabel}
                        </span>
                      </div>
                      <div className="text-[11.5px] font-medium text-[#118C5B] mt-1">
                        {plan.dailyAllowance === 0
                          ? 'No paid connections'
                          : `${plan.dailyAllowance} connections / day`}
                      </div>
                    </div>
                  )}

                  <ul className="space-y-1.5 text-[12px] text-[#4C5570]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#118C5B] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-[#F0F2F7]">
                  <div className="text-[11px] text-[#6E758A]">
                    <div>{plan.renewalTerms}</div>
                    <div>
                      Auto-renew: {plan.autoRenew ? 'Yes (can cancel anytime)' : 'No'}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isCurrent}
                    onClick={() => onSelectPlan(plan.id)}
                    className={`w-full py-2 rounded-full text-[12px] font-semibold transition-colors ${
                      isCurrent
                        ? 'bg-[#EEF0F6] text-[#6E758A] cursor-default'
                        : 'bg-[#0F1633] hover:bg-[#1B254F] text-white cursor-pointer'
                    }`}
                  >
                    {isCurrent ? 'Current plan' : 'Select plan'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Subscription Management Flow (Current / Change / Cancel / Cancelled)       */
/* -------------------------------------------------------------------------- */
type ManageScreen = 'current' | 'change' | 'cancel' | 'cancelled';

interface ManageSubscriptionProps {
  plans: SubscriptionPlan[];
  subscription: SubscriptionState;
  pendingPlanId: SubscriptionPlanId | null;
  darkMode?: boolean;
  onChangePlanConfirm: (planId: SubscriptionPlanId) => void;
  onRenewNow: () => void;
  onCancelConfirm: (reason: string) => void;
  onReactivate: () => void;
  onOpenPlansComparison: () => void;
  onBack: () => void;
}

export const ManageSubscriptionView: React.FC<ManageSubscriptionProps> = ({
  plans,
  subscription,
  pendingPlanId,
  darkMode = false,
  onChangePlanConfirm,
  onRenewNow,
  onCancelConfirm,
  onReactivate,
  onOpenPlansComparison,
  onBack,
}) => {
  const [screen, setScreen] = useState<ManageScreen>(
    subscription.status === 'Cancelled'
      ? 'cancelled'
      : pendingPlanId
      ? 'change'
      : 'current'
  );
  const [targetPlanId, setTargetPlanId] = useState<SubscriptionPlanId>(
    pendingPlanId ||
      (subscription.planId === 'weekly' ? 'biweekly' : 'weekly')
  );
  const [cancelReason, setCancelReason] = useState<string>(CANCEL_REASONS[0]);
  const { requestConfirmation, closeAll } = useActionFeedback();

  const currentPlan =
    plans.find((p) => p.id === subscription.planId) || plans[1];
  const targetPlan = plans.find((p) => p.id === targetPlanId) || plans[1];

  return (
    <div className="max-w-2xl space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Wallet
      </button>

      {/* SCREEN 1: CURRENT SUBSCRIPTION */}
      {screen === 'current' && (
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
                Current subscription
              </div>
              <h1 className="text-[22px] font-semibold text-[#0F1633] mt-0.5">
                {currentPlan.name}
              </h1>
            </div>
            <SubscriptionStatusBadge status={subscription.status} />
          </div>

          <div className="rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-[12.5px]">
            <div>
              <span className="text-[#6E758A] block">Sample price</span>
              <span className="font-semibold text-[#0F1633] tabular-nums">
                {currentPlan.priceZmw === 0
                  ? 'Free'
                  : `K${currentPlan.priceZmw} / ${currentPlan.durationLabel}`}
              </span>
            </div>
            <div>
              <span className="text-[#6E758A] block">Start date</span>
              <span className="font-semibold text-[#0F1633]">
                {subscription.startDate}
              </span>
            </div>
            <div>
              <span className="text-[#6E758A] block">
                {subscription.status === 'Expired' ? 'Expired on' : 'Next renewal'}
              </span>
              <span className="font-semibold text-[#0F1633]">
                {subscription.nextRenewalDate}
              </span>
            </div>
            <div>
              <span className="text-[#6E758A] block">Daily allowance</span>
              <span className="font-semibold text-[#0F1633] tabular-nums">
                {currentPlan.dailyAllowance} connections / day
              </span>
            </div>
            <div>
              <span className="text-[#6E758A] block">Usage today</span>
              <span className="font-semibold text-[#0F1633] tabular-nums">
                {subscription.usedToday} of {currentPlan.dailyAllowance}
              </span>
            </div>
            <div>
              <span className="text-[#6E758A] block">Auto-renew</span>
              <span className="font-semibold text-[#0F1633]">
                {currentPlan.autoRenew ? 'Enabled' : 'Manual'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setScreen('change')}
              className="px-5 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-medium cursor-pointer"
            >
              Change Plan
            </button>
            {(subscription.status === 'Expired' ||
              subscription.status === 'Expiring Soon') && (
              <button
                type="button"
                onClick={() =>
                  requestConfirmation({
                    kind: 'purchase-membership',
                    darkMode,
                    title: 'Renew your membership?',
                    description: `Renew ${currentPlan.name} and restore full daily connection access immediately.`,
                    details: [
                      { label: 'Plan', value: currentPlan.name },
                      {
                        label: 'Amount payable',
                        value:
                          currentPlan.priceZmw === 0
                            ? 'Free'
                            : `K${currentPlan.priceZmw}`,
                        highlight: true,
                      },
                      {
                        label: 'Daily allowance',
                        value: `${currentPlan.dailyAllowance} connections/day`,
                      },
                    ],
                    primaryLabel:
                      currentPlan.priceZmw === 0
                        ? 'Confirm Renewal'
                        : `Confirm & Pay · K${currentPlan.priceZmw}`,
                    secondaryLabel: 'Go Back',
                    onConfirm: async () => {
                      await new Promise((r) => setTimeout(r, 320));
                      onRenewNow();
                      return {
                        status: 'success',
                        success: {
                          kind: 'purchase-membership',
                          title: 'Membership renewed!',
                          heroValue:
                            currentPlan.priceZmw > 0
                              ? `K${currentPlan.priceZmw}`
                              : undefined,
                          subtitle: `Your ${currentPlan.name} plan is active again.`,
                          summaryLabel: 'Renewed membership',
                          summaryTitle: currentPlan.name,
                          summarySubtitle: `${currentPlan.dailyAllowance} daily connections · Active until 11 Dec 2026`,
                          primaryLabel: 'Done',
                          onPrimary: () => {
                            closeAll();
                            onBack();
                          },
                          secondaryLabel: 'Manage Subscription',
                          onSecondary: closeAll,
                        },
                      };
                    },
                  })
                }
                className="px-5 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Renew Now · K{currentPlan.priceZmw}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenPlansComparison}
              className="px-4 py-2.5 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[12.5px] font-medium cursor-pointer"
            >
              Compare plans
            </button>
            {subscription.planId !== 'free' && (
              <button
                type="button"
                onClick={() => setScreen('cancel')}
                className="ml-auto text-[12.5px] font-medium text-[#B91C1C] hover:underline cursor-pointer"
              >
                Cancel Subscription
              </button>
            )}
          </div>
        </div>
      )}

      {/* SCREEN 2: CHANGE PLAN */}
      {screen === 'change' && (
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-[20px] font-semibold text-[#0F1633]">Change Plan</h2>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Upgrade, downgrade, or switch billing duration.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {plans.map((plan) => {
              const selected = plan.id === targetPlanId;
              const isCurrent = plan.id === subscription.planId;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setTargetPlanId(plan.id)}
                  className={`p-3.5 rounded-[16px] border text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-[#0F1633] bg-[#F8F9FC]'
                      : 'border-[#E7EAF2] hover:border-[#B8C0D4]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-[#0F1633]">
                      {plan.name}
                    </span>
                    {isCurrent && (
                      <span className="text-[10.5px] font-semibold text-[#118C5B]">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="text-[14px] font-semibold text-[#0F1633] tabular-nums mt-1">
                    {plan.priceZmw === 0
                      ? 'Free'
                      : `K${plan.priceZmw} / ${plan.durationLabel}`}
                  </div>
                  <div className="text-[11.5px] text-[#6E758A] mt-0.5">
                    {plan.dailyAllowance} connections/day
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4 space-y-2 text-[12.5px]">
            <div className="font-semibold text-[#0F1633]">
              Preview: {targetPlan.name} ({targetPlan.priceZmw === 0 ? 'Free' : `K${targetPlan.priceZmw} / ${targetPlan.durationLabel}`})
            </div>
            <ul className="space-y-1 text-[#4C5570]">
              {targetPlan.features.map((f) => (
                <li key={f} className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#118C5B]" />
                  {f}
                </li>
              ))}
            </ul>
            <p className="text-[11.5px] text-[#6E758A] pt-1 border-t border-[#E7EAF2]">
              When it takes effect: Your new plan takes effect on your next renewal date ({subscription.nextRenewalDate}). Final billing policy and proration rules apply at launch.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setScreen('current')}
              className="px-5 py-2.5 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[13px] font-medium cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              disabled={targetPlanId === subscription.planId}
              onClick={() =>
                requestConfirmation({
                  kind: 'purchase-membership',
                  darkMode,
                  title: `Switch to ${targetPlan.name}?`,
                  description:
                    targetPlan.priceZmw > 0
                      ? `Confirm your ${targetPlan.name} membership purchase and update your billing plan.`
                      : `Switch your membership to ${targetPlan.name}.`,
                  details: [
                    { label: 'New plan', value: targetPlan.name },
                    {
                      label: 'Price',
                      value:
                        targetPlan.priceZmw === 0
                          ? 'Free'
                          : `K${targetPlan.priceZmw} / ${targetPlan.durationLabel}`,
                      highlight: true,
                    },
                    {
                      label: 'Daily allowance',
                      value: `${targetPlan.dailyAllowance} connections / day`,
                    },
                  ],
                  primaryLabel:
                    targetPlan.priceZmw > 0
                      ? `Confirm & Pay · K${targetPlan.priceZmw}`
                      : 'Confirm Plan Switch',
                  secondaryLabel: 'Go Back',
                  onConfirm: async () => {
                    await new Promise((r) => setTimeout(r, 340));
                    onChangePlanConfirm(targetPlanId);
                    setScreen('current');
                    return {
                      status: 'success',
                      success: {
                        kind: 'purchase-membership',
                        title: 'Membership updated!',
                        heroValue:
                          targetPlan.priceZmw > 0
                            ? `K${targetPlan.priceZmw}`
                            : undefined,
                        subtitle: `Your account is now on ${targetPlan.name}.`,
                        summaryLabel: 'Active membership',
                        summaryTitle: targetPlan.name,
                        summarySubtitle: `${targetPlan.dailyAllowance} daily connections · ${targetPlan.durationLabel}`,
                        primaryLabel: 'View Wallet',
                        onPrimary: () => {
                          closeAll();
                          onBack();
                        },
                        secondaryLabel: 'Stay on Plan',
                        onSecondary: closeAll,
                      },
                    };
                  },
                })
              }
              className="px-6 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] disabled:opacity-50 text-[#0F1633] text-[13px] font-semibold cursor-pointer"
            >
              Confirm Plan Change
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 3: CANCEL SUBSCRIPTION */}
      {screen === 'cancel' && (
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-[20px] font-semibold text-[#0F1633]">
              Cancel Subscription
            </h2>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Clear terms before you cancel your {currentPlan.name}.
            </p>
          </div>

          <div className="rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4 space-y-2 text-[12.5px] text-[#4C5570]">
            <div>• Access continues until {subscription.nextRenewalDate}.</div>
            <div>• Your remaining connection credits are not affected.</div>
            <div>• Automatic renewal payments will stop immediately.</div>
            <div>• Your agent account remains accessible on Free / Trial mode.</div>
          </div>

          <div className="space-y-2">
            <label className="text-[12px] font-semibold text-[#0F1633] block">
              Optional reason for cancelling
            </label>
            <div className="flex flex-wrap gap-2">
              {CANCEL_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setCancelReason(reason)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium border transition-colors cursor-pointer ${
                    cancelReason === reason
                      ? 'bg-[#0F1633] text-white border-[#0F1633]'
                      : 'bg-white text-[#4C5570] border-[#DCE0EE] hover:border-[#0F1633]'
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setScreen('current')}
              className="px-5 py-2.5 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[13px] font-medium cursor-pointer"
            >
              Keep Plan
            </button>
            <button
              type="button"
              onClick={() =>
                requestConfirmation({
                  kind: 'purchase-membership',
                  tone: 'danger',
                  darkMode,
                  title: 'Cancel auto-renewal?',
                  description: `Your ${currentPlan.name} access remains active until ${subscription.nextRenewalDate}, and existing connection credits are untouched.`,
                  details: [
                    { label: 'Current plan', value: currentPlan.name },
                    { label: 'Access until', value: subscription.nextRenewalDate },
                    { label: 'Reason', value: cancelReason },
                  ],
                  primaryLabel: 'Confirm Cancellation',
                  secondaryLabel: 'Keep Plan',
                  onConfirm: async () => {
                    await new Promise((r) => setTimeout(r, 280));
                    onCancelConfirm(cancelReason);
                    setScreen('cancelled');
                    return {
                      status: 'success',
                      success: {
                        kind: 'purchase-membership',
                        title: 'Auto-renewal cancelled',
                        subtitle: `Your ${currentPlan.name} stays active until ${subscription.nextRenewalDate}.`,
                        summaryLabel: 'Membership update',
                        summaryTitle: currentPlan.name,
                        summarySubtitle: 'Auto-renewal disabled · Credits preserved',
                        primaryLabel: 'Return to Wallet',
                        onPrimary: () => {
                          closeAll();
                          onBack();
                        },
                      },
                    };
                  },
                })
              }
              className="px-5 py-2.5 rounded-full bg-[#FEE2E2] hover:bg-[#FECACA] text-[#B91C1C] text-[13px] font-semibold cursor-pointer"
            >
              Confirm Cancellation
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 4: SUBSCRIPTION CANCELLED */}
      {screen === 'cancelled' && (
        <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[20px] font-semibold text-[#0F1633]">
              Subscription Cancelled
            </h2>
            <SubscriptionStatusBadge status="Cancelled" />
          </div>
          <p className="text-[13px] text-[#6E758A] leading-relaxed">
            Auto-renewal is turned off. Your paid access remains active until{' '}
            <strong className="text-[#0F1633]">{subscription.nextRenewalDate}</strong>, and your existing connection credits remain untouched.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() =>
                requestConfirmation({
                  kind: 'purchase-membership',
                  darkMode,
                  title: 'Reactivate subscription?',
                  description: `Turn automatic renewal back on for ${currentPlan.name}.`,
                  details: [
                    { label: 'Plan', value: currentPlan.name },
                    {
                      label: 'Rate',
                      value: `K${currentPlan.priceZmw} / ${currentPlan.durationLabel}`,
                      highlight: true,
                    },
                  ],
                  primaryLabel: 'Confirm Reactivation',
                  secondaryLabel: 'Go Back',
                  onConfirm: async () => {
                    await new Promise((r) => setTimeout(r, 280));
                    onReactivate();
                    setScreen('current');
                    return {
                      status: 'success',
                      success: {
                        kind: 'purchase-membership',
                        title: 'Subscription reactivated!',
                        subtitle: `Auto-renewal is back on for ${currentPlan.name}.`,
                        summaryLabel: 'Active plan',
                        summaryTitle: currentPlan.name,
                        summarySubtitle: `Next renewal ${subscription.nextRenewalDate}`,
                        primaryLabel: 'Done',
                        onPrimary: closeAll,
                      },
                    };
                  },
                })
              }
              className="px-5 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13px] font-semibold cursor-pointer"
            >
              Reactivate Subscription
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[13px] font-medium cursor-pointer"
            >
              Return to Wallet
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
