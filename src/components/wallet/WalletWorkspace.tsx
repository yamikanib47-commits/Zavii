import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  Coins,
  Gem,
  Moon,
  MoreHorizontal,
  Plus,
  Receipt,
  RefreshCw,
  Repeat,
  SlidersHorizontal,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { AuthSession } from '../../types/leads';
import {
  CreditLedgerItem,
  CreditPackage,
  INITIAL_CREDIT_LEDGER,
  INITIAL_SUBSCRIPTION_PLANS,
  INITIAL_WALLET_TRANSACTIONS,
  SubscriptionPlan,
  SubscriptionPlanId,
  SubscriptionState,
  SubscriptionStatus,
  TxStatus,
  WalletTx,
} from './walletTypes';
import { BuyCreditsFlow } from './BuyCreditsFlow';
import {
  ManageSubscriptionView,
  PlansComparisonView,
  SubscriptionStatusBadge,
} from './SubscriptionViews';
import {
  CreditLedgerView,
  TransactionDetailView,
  TransactionHistoryView,
  TxStatusBadge,
} from './TransactionAndLedgerViews';
import { useActionFeedback } from '../feedback/ActionFeedback';
import {
  ErrorStateCard,
  UnavailableContentCard,
  WalletSkeleton,
} from '../feedback/StatePrimitives';

export type WalletView =
  | 'overview'
  | 'plans'
  | 'manage-plan'
  | 'buy-credits'
  | 'history'
  | 'tx-detail'
  | 'ledger';

interface WalletWorkspaceProps {
  session: AuthSession;
  credits: number;
  hasUnreadNotifications?: boolean;
  unreadNotificationsCount?: number;
  requestedWalletView?: {
    subView: WalletView;
    txId?: string;
    nonce: number;
  } | null;
  onUpdateCredits: (nextCredits: number) => void;
  onSubscriptionStatusChange?: (status: SubscriptionStatus) => void;
  onNavigateToConnections: () => void;
  onNavigateToProfile: () => void;
  onOpenNotifications?: () => void;
  onOpenHelp: () => void;
}

export const WalletWorkspace: React.FC<WalletWorkspaceProps> = ({
  session,
  credits,
  hasUnreadNotifications = false,
  unreadNotificationsCount = 0,
  requestedWalletView = null,
  onUpdateCredits,
  onSubscriptionStatusChange,
  onNavigateToConnections,
  onNavigateToProfile,
  onOpenNotifications,
  onOpenHelp,
}) => {
  const [subView, setSubView] = useState<WalletView>('overview');
  const [darkMode, setDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [confirmationToast, setConfirmationToast] = useState<string | null>(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showNotifPanel, setShowNotifPanel] = useState(false);

  const [plans, setPlans] = useState<SubscriptionPlan[]>(INITIAL_SUBSCRIPTION_PLANS);
  const [subscription, setSubscription] = useState<SubscriptionState>({
    planId: 'weekly',
    status: 'Active',
    startDate: '27 Nov 2026',
    nextRenewalDate: '04 Dec 2026',
    usedToday: 1,
  });
  const [pendingPlanSelection, setPendingPlanSelection] =
    useState<SubscriptionPlanId | null>(null);

  const [transactions, setTransactions] = useState<WalletTx[]>(
    INITIAL_WALLET_TRANSACTIONS
  );
  const [ledger, setLedger] = useState<CreditLedgerItem[]>(INITIAL_CREDIT_LEDGER);
  const [selectedTx, setSelectedTx] = useState<WalletTx | null>(null);
  const { requestConfirmation, closeAll } = useActionFeedback();

  useEffect(() => {
    onSubscriptionStatusChange?.(subscription.status);
  }, [subscription.status, onSubscriptionStatusChange]);

  useEffect(() => {
    if (!requestedWalletView) return;
    if (requestedWalletView.subView === 'tx-detail' && requestedWalletView.txId) {
      const found = transactions.find((t) => t.id === requestedWalletView.txId);
      setSelectedTx(found || null);
      setSubView('tx-detail');
      return;
    }
    setSubView(requestedWalletView.subView);
  }, [requestedWalletView, transactions]);

  const currentPlan =
    plans.find((p) => p.id === subscription.planId) || plans[1];

  const remainingDailyConnections = Math.max(
    0,
    currentPlan.dailyAllowance - subscription.usedToday
  );

  const pendingPaymentTx = useMemo(
    () =>
      transactions.find(
        (t) => t.type === 'Credit Purchase' && t.status === 'Pending'
      ) || null,
    [transactions]
  );

  const showToast = (msg: string) => {
    setConfirmationToast(msg);
    setTimeout(() => setConfirmationToast(null), 3500);
  };

  const triggerLoadingPreview = () => {
    setLoadError(null);
    setIsLoading(true);
    setShowMoreMenu(false);
    setTimeout(() => setIsLoading(false), 750);
  };

  // PHASE 2 (Zo): Replace simulated error preview with real wallet API error boundary.
  const triggerErrorPreview = () => {
    setIsLoading(false);
    setLoadError(
      'Unable to refresh your wallet balance right now. Check your connection and try again.'
    );
    setShowMoreMenu(false);
  };

  const handleUpdatePlanSamples = (
    planId: SubscriptionPlanId,
    priceZmw: number,
    dailyAllowance: number
  ) => {
    setPlans((prev) =>
      prev.map((p) =>
        p.id === planId ? { ...p, priceZmw, dailyAllowance } : p
      )
    );
  };

  const handleCreatePendingPayment = (
    pkg: CreditPackage,
    provider: string,
    phone: string
  ): WalletTx => {
    const ref = `ZAV-TX-${Math.floor(88500 + Math.random() * 900)}`;
    const newTx: WalletTx = {
      id: `wtx-${Date.now()}`,
      refNumber: ref,
      description: 'Connection credit purchase',
      type: 'Credit Purchase',
      dateTime: 'Just now',
      amountDisplay: `K${pkg.priceZmw}`,
      amountZmw: pkg.priceZmw,
      status: 'Pending',
      paymentMethod: `${provider} (${phone})`,
      itemDetail: `${pkg.credits}${
        pkg.promoCredits > 0 ? ` + ${pkg.promoCredits} promo` : ''
      } connection credits`,
    };
    setTransactions((prev) => [newTx, ...prev]);
    return newTx;
  };

  const handleResolvePendingPayment = (
    txId: string,
    outcome: TxStatus,
    creditsToAdd: number
  ) => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === txId
          ? {
              ...t,
              status: outcome,
              receiptNumber:
                outcome === 'Successful'
                  ? `RCT-2026-${Math.floor(1000 + Math.random() * 9000)}`
                  : t.receiptNumber,
              amountDisplay:
                outcome === 'Successful'
                  ? `K${t.amountZmw} (+${creditsToAdd})`
                  : t.amountDisplay,
              amountZmw: outcome === 'Successful' ? t.amountZmw : 0,
            }
          : t
      )
    );

    if (outcome === 'Successful' && creditsToAdd > 0) {
      const nextBalance = credits + creditsToAdd;
      onUpdateCredits(nextBalance);
      setLedger((prev) => [
        {
          id: `led-${Date.now()}`,
          timestamp: 'Just now',
          activity: 'Credit purchase',
          category: 'purchased',
          change: creditsToAdd,
          balanceAfter: nextBalance,
          note: 'Mobile money confirmed',
        },
        ...prev,
      ]);
      showToast(`Payment confirmed · +${creditsToAdd} connection credits added.`);
    }
  };

  const handleChangePlanConfirm = (planId: SubscriptionPlanId) => {
    const nextPlan = plans.find((p) => p.id === planId);
    setSubscription((prev) => ({
      ...prev,
      planId,
      status: 'Active',
    }));
    setPendingPlanSelection(null);
    if (nextPlan) {
      if (nextPlan.priceZmw > 0) {
        setTransactions((prev) => [
          {
            id: `wtx-${Date.now()}`,
            refNumber: `ZAV-TX-${Math.floor(88500 + Math.random() * 900)}`,
            receiptNumber: `RCT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
            description: `Switched to ${nextPlan.name}`,
            type: 'Subscription',
            dateTime: 'Just now',
            amountDisplay: `-K${nextPlan.priceZmw}`,
            amountZmw: nextPlan.priceZmw,
            status: 'Successful',
            paymentMethod: 'MTN Mobile Money',
            itemDetail: `${nextPlan.name} (${nextPlan.durationLabel})`,
          },
          ...prev,
        ]);
      }
      showToast(`Membership updated to ${nextPlan.name}.`);
    }
  };

  const handleRenewNow = (): WalletTx => {
    const newTx: WalletTx = {
      id: `wtx-${Date.now()}`,
      refNumber: `ZAV-TX-${Math.floor(88500 + Math.random() * 900)}`,
      receiptNumber: `RCT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      description: `${currentPlan.name} renewed`,
      type: 'Subscription',
      dateTime: 'Just now',
      amountDisplay: currentPlan.priceZmw > 0 ? `-K${currentPlan.priceZmw}` : 'Free',
      amountZmw: currentPlan.priceZmw,
      status: 'Successful',
      paymentMethod: 'MTN Mobile Money',
      itemDetail: `${currentPlan.name} (${currentPlan.durationLabel})`,
    };
    setSubscription((prev) => ({
      ...prev,
      status: 'Active',
      nextRenewalDate: '11 Dec 2026',
    }));
    setTransactions((prev) => [newTx, ...prev]);
    showToast(`${currentPlan.name} renewed until 11 Dec 2026.`);
    return newTx;
  };

  const handleOpenTx = (tx: WalletTx) => {
    setSelectedTx(tx);
    setSubView('tx-detail');
  };

  /* ------------------------------------------------------------------------ */
  /* Sub-views                                                                */
  /* ------------------------------------------------------------------------ */
  if (subView === 'buy-credits') {
    return (
      <BuyCreditsFlow
        credits={credits}
        defaultPhone={session.phone}
        pendingPaymentTx={pendingPaymentTx}
        darkMode={darkMode}
        onCreatePendingPayment={handleCreatePendingPayment}
        onResolvePendingPayment={handleResolvePendingPayment}
        onContactSupport={onOpenHelp}
        onDone={() => setSubView('overview')}
      />
    );
  }

  if (subView === 'plans') {
    return (
      <PlansComparisonView
        plans={plans}
        currentPlanId={subscription.planId}
        onUpdatePlanSamples={handleUpdatePlanSamples}
        onSelectPlan={(planId) => {
          setPendingPlanSelection(planId);
          setSubView('manage-plan');
        }}
        onBack={() => setSubView('overview')}
      />
    );
  }

  if (subView === 'manage-plan') {
    return (
      <ManageSubscriptionView
        plans={plans}
        subscription={subscription}
        pendingPlanId={pendingPlanSelection}
        darkMode={darkMode}
        onChangePlanConfirm={handleChangePlanConfirm}
        onRenewNow={handleRenewNow}
        onCancelConfirm={(reason) => {
          setSubscription((prev) => ({
            ...prev,
            status: 'Cancelled',
            cancelReason: reason,
          }));
          showToast('Auto-renewal turned off.');
        }}
        onReactivate={() => {
          setSubscription((prev) => ({
            ...prev,
            status: 'Active',
            cancelReason: undefined,
          }));
          showToast(`${currentPlan.name} reactivated.`);
        }}
        onOpenPlansComparison={() => setSubView('plans')}
        onBack={() => {
          setPendingPlanSelection(null);
          setSubView('overview');
        }}
      />
    );
  }

  if (subView === 'history') {
    return (
      <TransactionHistoryView
        transactions={transactions}
        onSelectTx={handleOpenTx}
        onBuyCredits={() => setSubView('buy-credits')}
        onBack={() => setSubView('overview')}
      />
    );
  }

  if (subView === 'tx-detail') {
    if (!selectedTx) {
      return (
        <UnavailableContentCard
          title="Receipt unavailable"
          description="This transaction receipt could not be found or was removed."
          backLabel="Return to Wallet"
          onBack={() => setSubView('overview')}
          secondaryLabel="Transaction History"
          onSecondary={() => setSubView('history')}
        />
      );
    }
    return (
      <TransactionDetailView
        tx={selectedTx}
        agentName={session.businessName || session.fullName}
        agentPhone={session.phone}
        onOpenConnection={() => onNavigateToConnections()}
        onBack={() => setSubView('overview')}
      />
    );
  }

  if (subView === 'ledger') {
    return (
      <CreditLedgerView
        credits={credits}
        ledger={ledger}
        onOpenConnection={() => onNavigateToConnections()}
        onBuyCredits={() => setSubView('buy-credits')}
        onBack={() => setSubView('overview')}
      />
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Main Wallet Dashboard (Light & Dark Mode · Inspired by image_4feb2861)   */
  /* ------------------------------------------------------------------------ */
  const txIcon = (tx: WalletTx) => {
    if (tx.type === 'Subscription') {
      return (
        <Gem
          className={`w-4 h-4 ${darkMode ? 'text-[#66F7C2]' : 'text-[#0F1633]'}`}
          strokeWidth={1.9}
        />
      );
    }
    if (tx.type === 'Credit Purchase' || tx.type === 'Promotional') {
      return <ArrowDownLeft className="w-4 h-4 text-[#118C5B]" strokeWidth={2} />;
    }
    if (tx.type === 'Refund / Reversal') {
      return <Repeat className="w-4 h-4 text-[#118C5B]" strokeWidth={1.9} />;
    }
    return (
      <ArrowUpRight
        className={`w-4 h-4 ${darkMode ? 'text-white' : 'text-[#0F1633]'}`}
        strokeWidth={1.9}
      />
    );
  };

  const displayName = session.fullName || session.businessName || 'Agent';

  return (
    <section
      className={`max-w-3xl rounded-[28px] p-4 sm:p-6 transition-colors duration-200 space-y-5 ${
        darkMode
          ? 'bg-[#0B0E17] text-white border border-[#1E2438]'
          : 'bg-transparent text-[#0F1633]'
      }`}
    >
      {/* 1. HEADER */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1
              className={`text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] ${
                darkMode ? 'text-white' : 'text-[#0F1633]'
              }`}
            >
              Your Wallet
            </h1>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-[0.06em] ${
                darkMode
                  ? 'bg-[#171C2E] text-[#9AA4C4] border border-[#262E48]'
                  : 'bg-[#EEF0F6] text-[#4C5570]'
              }`}
            >
              Demo Preview
            </span>
          </div>
          <p
            className={`text-[13px] mt-0.5 ${
              darkMode ? 'text-white/60' : 'text-[#6E758A]'
            }`}
          >
            Simulated Mobile Money &amp; provisional pricing · Live payments launch later.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Light / Dark Mode Switcher */}
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Light mode' : 'Dark mode'}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              darkMode
                ? 'bg-[#171C2E] hover:bg-[#222942] text-[#66F7C2]'
                : 'bg-white border border-[#E7EAF2] hover:bg-[#F3F5F8] text-[#0F1633]'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notification Icon */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                if (onOpenNotifications) {
                  onOpenNotifications();
                } else {
                  setShowNotifPanel((v) => !v);
                }
              }}
              aria-label="Open notifications"
              className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                darkMode
                  ? 'bg-[#171C2E] hover:bg-[#222942] text-white'
                  : 'bg-white border border-[#E7EAF2] hover:bg-[#F3F5F8] text-[#0F1633]'
              }`}
            >
              <Bell className="w-4 h-4" strokeWidth={1.9} />
              {(hasUnreadNotifications ||
                unreadNotificationsCount > 0 ||
                Boolean(pendingPaymentTx)) && (
                <span className="absolute bottom-1 left-1 w-2 h-2 rounded-full bg-[#118C5B] ring-2 ring-white" />
              )}
            </button>

            {!onOpenNotifications && showNotifPanel && (
              <div
                className={`absolute right-0 mt-2 w-64 rounded-[18px] p-3.5 shadow-xl border z-30 text-[12px] space-y-2 ${
                  darkMode
                    ? 'bg-[#171C2E] border-[#262E48] text-white'
                    : 'bg-white border-[#E7EAF2] text-[#0F1633]'
                }`}
              >
                <div className="font-semibold">Wallet updates</div>
                {pendingPaymentTx ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShowNotifPanel(false);
                      setSubView('buy-credits');
                    }}
                    className="w-full text-left p-2 rounded-xl bg-[#FEF3C7] text-[#92400E] cursor-pointer"
                  >
                    Pending payment {pendingPaymentTx.refNumber} · tap to check
                  </button>
                ) : (
                  <div className={darkMode ? 'text-white/65' : 'text-[#6E758A]'}>
                    Membership is {subscription.status.toLowerCase()}.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile Avatar */}
          <button
            type="button"
            onClick={onNavigateToProfile}
            aria-label={`Profile (${displayName})`}
            title={displayName}
            className="w-9 h-9 rounded-full bg-[#0F1633] text-white border border-[#66F7C2]/50 flex items-center justify-center text-[12px] font-semibold cursor-pointer hover:opacity-90"
          >
            {displayName.slice(0, 1).toUpperCase()}
          </button>
        </div>
      </div>

      {/* Payment-Success / Action Confirmation Feedback */}
      {confirmationToast && (
        <div className="rounded-[16px] bg-[#E8FAF3] border border-[#118C5B]/25 px-4 py-2.5 flex items-center justify-between gap-2 text-[12.5px] font-medium text-[#0F1633]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#118C5B] shrink-0" />
            {confirmationToast}
          </span>
        </div>
      )}

      {/* Compact Edge-Case Notices */}
      {credits === 0 && (
        <div className="rounded-[16px] bg-[#FFFBEB] border border-[#FDE68A] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#92400E]">
          <span>
            <strong>0 credits left.</strong> Browsing &amp; sending offers stay free; top up credits to unlock contacts.
          </span>
          <button
            type="button"
            onClick={() => setSubView('buy-credits')}
            className="px-3 py-1 rounded-full bg-[#0F1633] text-white text-[11px] font-semibold cursor-pointer"
          >
            Buy Connections
          </button>
        </div>
      )}

      {pendingPaymentTx && (
        <div className="rounded-[16px] bg-[#FFFBEB] border border-[#FDE68A] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#92400E]">
          <span className="inline-flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            Payment <strong>{pendingPaymentTx.refNumber}</strong> awaiting confirmation.
          </span>
          <button
            type="button"
            onClick={() => setSubView('buy-credits')}
            className="px-3 py-1 rounded-full bg-[#0F1633] text-white text-[11px] font-semibold cursor-pointer"
          >
            Check status
          </button>
        </div>
      )}

      {/* Loading & Error States */}
      {isLoading ? (
        <WalletSkeleton darkMode={darkMode} />
      ) : loadError ? (
        <ErrorStateCard
          darkMode={darkMode}
          title="Unable to load wallet"
          description={loadError}
          retryLabel="Retry"
          onRetry={triggerLoadingPreview}
          secondaryLabel="Contact support"
          onSecondary={onOpenHelp}
        />
      ) : (
        <>
          {/* 2. MEMBERSHIP / ACCESS CARD */}
          <div data-tour="wallet-balance-card" className="relative pt-9">
            {/* Top Mint-Green Layer peeking behind */}
            <div className="absolute top-0 left-0 right-0 h-14 rounded-t-[24px] bg-[#66F7C2] px-5 pt-2.5 flex items-start justify-between text-[#0F1633]">
              <div className="inline-flex items-center gap-2 text-[12px] font-semibold">
                <Gem className="w-3.5 h-3.5" strokeWidth={2} />
                <span>ZAVII Access</span>
              </div>
              <div className="text-[11.5px] font-semibold tabular-nums">
                {remainingDailyConnections} of {currentPlan.dailyAllowance} daily left
              </div>
            </div>

            {/* Primary Layered Brand Card */}
            <div
              className={`relative rounded-[24px] p-5 sm:p-6 shadow-[0_12px_32px_rgba(15,22,51,0.14)] overflow-hidden ${
                darkMode
                  ? 'bg-gradient-to-br from-[#1B244B] via-[#131A38] to-[#0F1633] text-white border border-[#2D3868]'
                  : 'bg-[#121933] text-white'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.06em] text-[#66F7C2] font-semibold">
                    {currentPlan.name}
                  </div>
                  <div className="text-[12px] text-white/65 mt-0.5 tabular-nums">
                    {subscription.status === 'Expired' ? 'Expired' : 'Renews'}{' '}
                    {subscription.nextRenewalDate}
                  </div>
                </div>
                <SubscriptionStatusBadge status={subscription.status} />
              </div>

              <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                <div className="flex items-baseline gap-6">
                  <div>
                    <div className="text-[11px] text-white/65">Connection credits</div>
                    <div className="text-[32px] sm:text-[36px] font-semibold tracking-[-0.025em] tabular-nums leading-tight">
                      {credits}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-white/65">Daily allowance</div>
                    <div className="text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] tabular-nums leading-tight text-[#66F7C2]">
                      {currentPlan.dailyAllowance}/day
                    </div>
                  </div>
                </div>

                {/* Notched Pill Action Button */}
                <button
                  type="button"
                  onClick={() => setSubView('buy-credits')}
                  className="px-4 py-2.5 rounded-full bg-white hover:bg-[#66F7C2] text-[#0F1633] text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={2.4} />
                  Buy Connections
                </button>
              </div>
            </div>
          </div>

          {/* 3. QUICK ACTIONS */}
          <div
            data-tour="wallet-quick-actions"
            className={`relative rounded-[22px] px-3 py-4 sm:px-6 border ${
              darkMode
                ? 'bg-[#151A2C] border-[#222942]'
                : 'bg-white border-[#E7EAF2] shadow-[0_1px_3px_rgba(15,22,51,0.03)]'
            }`}
          >
            <div className="grid grid-cols-4 gap-2">
              {[
                {
                  label: 'Buy Connections',
                  icon: <Coins className="w-[18px] h-[18px]" strokeWidth={1.9} />,
                  onClick: () => setSubView('buy-credits'),
                },
                {
                  label: 'Upgrade Plan',
                  icon: <Sparkles className="w-[18px] h-[18px]" strokeWidth={1.9} />,
                  onClick: () => setSubView('plans'),
                },
                {
                  label: 'Renew Plan',
                  icon: <RefreshCw className="w-[18px] h-[18px]" strokeWidth={1.9} />,
                  onClick: () =>
                    requestConfirmation({
                      kind: 'purchase-membership',
                      darkMode,
                      title: 'Simulate membership renewal?',
                      description: `Preview renewing your ${currentPlan.name} access for another ${currentPlan.durationLabel}.`,
                      details: [
                        { label: 'Membership plan', value: currentPlan.name },
                        {
                          label: 'Provisional amount',
                          value:
                            currentPlan.priceZmw === 0
                              ? 'Free'
                              : `K${currentPlan.priceZmw} (provisional)`,
                          highlight: true,
                        },
                        {
                          label: 'Daily allowance',
                          value: `${currentPlan.dailyAllowance} connections/day`,
                        },
                        { label: 'Next renewal', value: '11 Dec 2026' },
                      ],
                      note: 'Demo preview only — Mobile Money renewals are simulated until live billing launches.',
                      primaryLabel:
                        currentPlan.priceZmw === 0
                          ? 'Confirm Renewal'
                          : `Simulate Renewal · K${currentPlan.priceZmw}`,
                      secondaryLabel: 'Go Back',
                      onConfirm: async () => {
                        await new Promise((r) => setTimeout(r, 340));
                        const tx = handleRenewNow();
                        return {
                          status: 'success',
                          success: {
                            kind: 'purchase-membership',
                            title: 'Membership renewed!',
                            heroValue:
                              currentPlan.priceZmw > 0
                                ? `K${currentPlan.priceZmw}`
                                : undefined,
                            subtitle: `Your ${currentPlan.name} subscription is active until 11 Dec 2026.`,
                            summaryLabel: 'Paid for membership',
                            summaryTitle: currentPlan.name,
                            summarySubtitle: `${tx.refNumber} · ${currentPlan.dailyAllowance} daily connections`,
                            details: [
                              { label: 'Status', value: 'Active', highlight: true },
                              { label: 'Next renewal', value: '11 Dec 2026' },
                            ],
                            primaryLabel: 'Done',
                            onPrimary: closeAll,
                            secondaryLabel: 'View Receipt',
                            onSecondary: () => {
                              closeAll();
                              handleOpenTx(tx);
                            },
                          },
                        };
                      },
                    }),
                },
                {
                  label: 'More',
                  icon: <MoreHorizontal className="w-[18px] h-[18px]" strokeWidth={2} />,
                  onClick: () => setShowMoreMenu((v) => !v),
                },
              ].map((act) => (
                <button
                  key={act.label}
                  type="button"
                  onClick={act.onClick}
                  className="flex flex-col items-center gap-1.5 group cursor-pointer"
                >
                  <span
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-transform group-active:scale-95 ${
                      darkMode
                        ? 'bg-[#202740] group-hover:bg-[#2A3354] text-white'
                        : 'bg-[#F3F5F8] group-hover:bg-[#66F7C2] text-[#0F1633]'
                    }`}
                  >
                    {act.icon}
                  </span>
                  <span
                    className={`text-[11px] sm:text-[11.5px] font-medium text-center leading-tight ${
                      darkMode ? 'text-white/85' : 'text-[#0F1633]'
                    }`}
                  >
                    {act.label}
                  </span>
                </button>
              ))}
            </div>

            {showMoreMenu && (
              <div
                className={`absolute right-4 top-full mt-2 w-56 rounded-[18px] border shadow-xl p-1.5 z-30 text-[12px] space-y-0.5 ${
                  darkMode
                    ? 'bg-[#171C2E] border-[#262E48] text-white'
                    : 'bg-white border-[#E7EAF2] text-[#0F1633]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    setSubView('ledger');
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl flex items-center gap-2 cursor-pointer ${
                    darkMode ? 'hover:bg-[#222942]' : 'hover:bg-[#F3F5F8]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#118C5B]" />
                  Connection Credit Ledger
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    const withReceipt = transactions.find((t) => t.receiptNumber);
                    if (withReceipt) handleOpenTx(withReceipt);
                    else setSubView('history');
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl flex items-center gap-2 cursor-pointer ${
                    darkMode ? 'hover:bg-[#222942]' : 'hover:bg-[#F3F5F8]'
                  }`}
                >
                  <Receipt className="w-3.5 h-3.5" />
                  Receipts
                </button>
                <div
                  className={`my-1 border-t ${
                    darkMode ? 'border-[#262E48]' : 'border-[#F0F2F7]'
                  }`}
                />
                <div
                  className={`px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.05em] flex items-center gap-1 ${
                    darkMode ? 'text-white/50' : 'text-[#8E95A8]'
                  }`}
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  Preview states
                </div>
                {[
                  {
                    label: 'Loading skeleton',
                    run: triggerLoadingPreview,
                  },
                  {
                    label: 'Load failure (Retry)',
                    run: triggerErrorPreview,
                  },
                  {
                    label: '0 credits (Insufficient)',
                    run: () => onUpdateCredits(0),
                  },
                  {
                    label: 'Expired membership',
                    run: () => setSubscription((s) => ({ ...s, status: 'Expired' })),
                  },
                  {
                    label: 'Empty transactions',
                    run: () => setTransactions([]),
                  },
                  {
                    label: 'Reset sample data',
                    run: () => {
                      setLoadError(null);
                      onUpdateCredits(8);
                      setSubscription((s) => ({ ...s, status: 'Active' }));
                      setTransactions(INITIAL_WALLET_TRANSACTIONS);
                    },
                  },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      opt.run();
                      setShowMoreMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-xl cursor-pointer ${
                      darkMode ? 'hover:bg-[#222942]' : 'hover:bg-[#F3F5F8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4. MEMBERSHIP OVERVIEW (Compact Card) */}
          <div
            className={`rounded-[22px] border p-5 space-y-3.5 ${
              darkMode
                ? 'bg-[#151A2C] border-[#222942]'
                : 'bg-white border-[#E7EAF2] shadow-[0_1px_3px_rgba(15,22,51,0.03)]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div
                  className={`text-[11px] font-semibold uppercase tracking-[0.05em] ${
                    darkMode ? 'text-white/55' : 'text-[#6E758A]'
                  }`}
                >
                  Membership overview
                </div>
                <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
                  <h2 className="text-[17px] font-semibold">{currentPlan.name}</h2>
                  <span
                    className={`text-[13px] font-semibold tabular-nums ${
                      darkMode ? 'text-[#66F7C2]' : 'text-[#118C5B]'
                    }`}
                  >
                    {currentPlan.priceZmw === 0
                      ? 'Free'
                      : `K${currentPlan.priceZmw} / ${currentPlan.durationLabel}`}
                  </span>
                  {currentPlan.priceZmw > 0 && (
                    <span
                      className={`text-[11px] ${
                        darkMode ? 'text-white/50' : 'text-[#6E758A]'
                      }`}
                    >
                      (provisional)
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSubView('manage-plan')}
                className={`px-4 py-2 rounded-full text-[12px] font-semibold cursor-pointer transition-colors ${
                  darkMode
                    ? 'bg-[#66F7C2] text-[#0F1633] hover:bg-[#52ebb2]'
                    : 'bg-[#0F1633] text-white hover:bg-[#1B254F]'
                }`}
              >
                Manage Plan
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-current/10 text-[12px]">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#118C5B] shrink-0" />
                <span>{currentPlan.dailyAllowance} daily connections</span>
              </div>
              {currentPlan.features.slice(0, 3).map((feat) => (
                <div key={feat} className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#118C5B] shrink-0" />
                  <span className="truncate">{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 5. RECENT TRANSACTIONS */}
          <div
            className={`rounded-[24px] border p-5 space-y-3 ${
              darkMode
                ? 'bg-[#151A2C] border-[#222942]'
                : 'bg-white border-[#E7EAF2] shadow-[0_1px_3px_rgba(15,22,51,0.03)]'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[16px] font-semibold">Recent Transactions</h2>
              <button
                type="button"
                onClick={() => setSubView('history')}
                className={`text-[12.5px] font-medium cursor-pointer ${
                  darkMode
                    ? 'text-white/70 hover:text-white'
                    : 'text-[#6E758A] hover:text-[#0F1633]'
                }`}
              >
                View All
              </button>
            </div>

            {transactions.length === 0 ? (
              <div
                className={`rounded-[16px] p-6 text-center space-y-2 ${
                  darkMode ? 'bg-[#1B2138]' : 'bg-[#F8F9FC]'
                }`}
              >
                <div className="text-[13.5px] font-semibold">
                  No transactions yet
                </div>
                <p
                  className={`text-[12px] ${
                    darkMode ? 'text-white/60' : 'text-[#6E758A]'
                  }`}
                >
                  Membership payments and connection purchases appear here.
                </p>
                <button
                  type="button"
                  onClick={() => setSubView('buy-credits')}
                  className="px-4 py-1.5 rounded-full bg-[#66F7C2] text-[#0F1633] text-[12px] font-semibold cursor-pointer"
                >
                  Buy Connections
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {transactions.slice(0, 4).map((tx) => (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => handleOpenTx(tx)}
                    className={`w-full text-left rounded-[16px] px-3.5 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      darkMode
                        ? 'bg-[#1B2138] hover:bg-[#232B47]'
                        : 'bg-[#F8F9FC] hover:bg-[#EEF0F6]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                          darkMode
                            ? 'bg-[#151A2C] border-[#293252]'
                            : 'bg-white border-[#E7EAF2]'
                        }`}
                      >
                        {txIcon(tx)}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold truncate">
                          {tx.description}
                        </div>
                        <div
                          className={`text-[11.5px] truncate tabular-nums ${
                            darkMode ? 'text-white/55' : 'text-[#6E758A]'
                          }`}
                        >
                          {tx.type} · {tx.dateTime}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-0.5">
                      <div className="text-[13.5px] font-semibold tabular-nums">
                        {tx.amountDisplay}
                      </div>
                      <TxStatusBadge status={tx.status} />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Quiet platform-only note */}
      <div
        className={`flex items-center justify-center gap-1.5 text-[11px] text-center ${
          darkMode ? 'text-white/45' : 'text-[#8E95A8]'
        }`}
      >
        <User className="w-3 h-3 shrink-0" />
        <span>
          Preview wallet · Provisional rates &amp; simulated Mobile Money (live payments launch later) · Vehicle deals settle directly between parties.
        </span>
      </div>
    </section>
  );
};
