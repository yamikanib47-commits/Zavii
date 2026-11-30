import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Edit3,
  FileText,
  Megaphone,
  Plus,
  RotateCcw,
  Save,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import {
  AdminCommissionCase,
  AdminConnectionRecord,
  AdminMembershipPlan,
  AdminModerationReport,
  AdminPaymentRecord,
  AdminPlatformSettings,
  AdminSubscriberRecord,
} from '../../types/admin';
import {
  AdminConfirmState,
  DataTable,
  DetailDrawer,
  MetricCard,
  SearchFilterBar,
  StatusBadge,
  TableColumn,
} from './AdminPrimitives';
import { useLegal } from '../../context/LegalContext';

/* -------------------------------------------------------------------------- */
/* 1. WALLET & PAYMENTS                                                       */
/* -------------------------------------------------------------------------- */
export const WalletPaymentsView: React.FC<{
  payments: AdminPaymentRecord[];
  connections: AdminConnectionRecord[];
  onRefundPayment: (id: string) => void;
  onMarkPaymentResolved: (id: string) => void;
  onRequestConfirm: (state: AdminConfirmState) => void;
}> = ({
  payments,
  connections,
  onRefundPayment,
  onMarkPaymentResolved,
  onRequestConfirm,
}) => {
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedTx = useMemo(
    () => payments.find((p) => p.id === selectedId) || null,
    [payments, selectedId]
  );

  const metrics = useMemo(() => {
    const membershipsZmw = payments
      .filter((p) => p.category === 'Membership' && p.status === 'Successful')
      .reduce((s, p) => s + p.amountZmw, 0);
    const creditsZmw = payments
      .filter((p) => p.category === 'Credit Top-Up' && p.status === 'Successful')
      .reduce((s, p) => s + p.amountZmw, 0);
    const userCommissionsAgreed = connections
      .filter((c) => c.status !== 'Cancelled')
      .reduce((s, c) => s + c.agreedCommissionZmw, 0);
    const failedCount = payments.filter((p) => p.status === 'Failed').length;

    return {
      totalPlatformRevenue: membershipsZmw + creditsZmw,
      membershipsZmw,
      creditsZmw,
      userCommissionsAgreed,
      failedCount,
    };
  }, [payments, connections]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusTab !== 'All' && p.status !== statusTab) return false;
      if (categoryFilter !== 'All Categories' && p.category !== categoryFilter)
        return false;
      if (!q) return true;
      return (
        p.userName.toLowerCase().includes(q) ||
        p.refNumber.toLowerCase().includes(q) ||
        p.itemDetail.toLowerCase().includes(q)
      );
    });
  }, [payments, search, statusTab, categoryFilter]);

  const columns: TableColumn<AdminPaymentRecord>[] = [
    {
      key: 'ref',
      header: 'Transaction',
      sortValue: (p) => p.refNumber,
      render: (p) => (
        <div>
          <div className="font-semibold text-[#0F1633] tabular-nums">
            {p.refNumber}
          </div>
          <div className="text-[11.5px] text-[#6E758A]">{p.itemDetail}</div>
        </div>
      ),
    },
    {
      key: 'user',
      header: 'Account',
      sortValue: (p) => p.userName,
      render: (p) => (
        <div>
          <div className="font-medium text-[#0F1633]">{p.userName}</div>
          <div className="text-[11.5px] text-[#6E758A]">
            {p.userRole} · {p.category}
          </div>
        </div>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      render: (p) => <span className="text-[#4C5570]">{p.paymentMethod}</span>,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      sortValue: (p) => p.amountZmw,
      render: (p) => (
        <span className="font-bold text-[#0F1633] tabular-nums">
          K{p.amountZmw.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (p) => p.status,
      render: (p) => <StatusBadge status={p.status} />,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-[#0F1633]">
          Wallet &amp; Payments
        </h1>
        <p className="text-[13px] text-[#5C647A] mt-0.5">
          Zavii platform revenue is tracked separately from commissions agreed directly between users.
        </p>
      </div>

      {/* Clear separation between Zavii Revenue and User Commissions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Zavii Platform Revenue"
          value={`K${metrics.totalPlatformRevenue.toLocaleString()}`}
          changeLabel="+14.2%"
          positive
          context="Memberships & credit top-ups"
          featured
        />
        <MetricCard
          label="Membership Subscriptions"
          value={`K${metrics.membershipsZmw.toLocaleString()}`}
          changeLabel="+9.5%"
          positive
          context="Agent & dealer plan billing"
        />
        <MetricCard
          label="Credit Top-Ups"
          value={`K${metrics.creditsZmw.toLocaleString()}`}
          changeLabel="+18.1%"
          positive
          context="Pay-as-you-go connection packs"
        />
        <MetricCard
          label="User-to-User Agreed Fees"
          value={`K${metrics.userCommissionsAgreed.toLocaleString()}`}
          changeLabel="Direct"
          positive
          context="Settled directly between parties (non-Zavii)"
        />
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by transaction ref, user, or plan..."
        tabs={[
          { id: 'All', label: 'All Transactions', count: payments.length },
          {
            id: 'Successful',
            label: 'Successful',
            count: payments.filter((p) => p.status === 'Successful').length,
          },
          {
            id: 'Pending',
            label: 'Pending',
            count: payments.filter((p) => p.status === 'Pending').length,
          },
          {
            id: 'Failed',
            label: 'Failed',
            count: payments.filter((p) => p.status === 'Failed').length,
          },
          {
            id: 'Refunded',
            label: 'Refunded',
            count: payments.filter((p) => p.status === 'Refunded').length,
          },
        ]}
        activeTab={statusTab}
        onTabChange={setStatusTab}
        selects={[
          {
            id: 'tx-cat',
            label: 'Category',
            value: categoryFilter,
            options: ['All Categories', 'Membership', 'Credit Top-Up', 'Refund'],
            onChange: setCategoryFilter,
          },
        ]}
        hasActiveFilters={
          Boolean(search) ||
          statusTab !== 'All' ||
          categoryFilter !== 'All Categories'
        }
        onReset={() => {
          setSearch('');
          setStatusTab('All');
          setCategoryFilter('All Categories');
        }}
      />

      <DataTable
        rows={filtered}
        columns={columns}
        getRowKey={(p) => p.id}
        onRowClick={(p) => setSelectedId(p.id)}
        renderMobileCard={(p) => (
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-[14px] text-[#0F1633] tabular-nums">
                  {p.refNumber} · K{p.amountZmw.toLocaleString()}
                </div>
                <div className="text-[12px] text-[#5C647A]">
                  {p.userName} · {p.category}
                </div>
              </div>
              <StatusBadge status={p.status} />
            </div>
            <div className="text-[12px] text-[#6E758A]">
              {p.itemDetail} · {p.paymentMethod}
            </div>
          </div>
        )}
      />

      <DetailDrawer
        isOpen={Boolean(selectedTx)}
        title={selectedTx?.refNumber || ''}
        subtitle={selectedTx?.dateTime}
        onClose={() => setSelectedId(null)}
      >
        {selectedTx && (
          <>
            <StatusBadge status={selectedTx.status} />
            <dl className="rounded-[16px] bg-[#F3F5F8] border border-[#E7EAF2] p-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Account</dt>
                <dd className="font-semibold text-[#0F1633]">{selectedTx.userName}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Category</dt>
                <dd className="font-medium text-[#0F1633]">{selectedTx.category}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Item</dt>
                <dd className="font-medium text-[#0F1633] text-right">
                  {selectedTx.itemDetail}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Method</dt>
                <dd className="font-medium text-[#0F1633]">
                  {selectedTx.paymentMethod}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Amount</dt>
                <dd className="font-bold text-[#0F1633] tabular-nums">
                  K{selectedTx.amountZmw.toLocaleString()}
                </dd>
              </div>
            </dl>

            <div className="pt-2 border-t border-[#EEF0F6] space-y-2">
              {(selectedTx.status === 'Failed' || selectedTx.status === 'Pending') && (
                <button
                  type="button"
                  onClick={() => onMarkPaymentResolved(selectedTx.id)}
                  className="w-full h-11 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark Payment Confirmed
                </button>
              )}

              {selectedTx.status === 'Successful' && (
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Issue payment refund?',
                      description:
                        'Refunding reverses this platform payment and updates the ledger status to Refunded.',
                      confirmLabel: 'Confirm Refund',
                      tone: 'danger',
                      details: [
                        { label: 'Reference', value: selectedTx.refNumber },
                        { label: 'Account', value: selectedTx.userName },
                        {
                          label: 'Amount',
                          value: `K${selectedTx.amountZmw.toLocaleString()}`,
                        },
                      ],
                      onConfirm: () => onRefundPayment(selectedTx.id),
                    })
                  }
                  className="w-full h-11 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Refund Transaction
                </button>
              )}
            </div>
          </>
        )}
      </DetailDrawer>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. MEMBERSHIPS MANAGEMENT                                                  */
/* -------------------------------------------------------------------------- */
export const MembershipsManagementView: React.FC<{
  plans: AdminMembershipPlan[];
  subscribers: AdminSubscriberRecord[];
  onUpdatePlan: (plan: AdminMembershipPlan) => void;
}> = ({ plans, subscribers, onUpdatePlan }) => {
  const [statusTab, setStatusTab] = useState('All');
  const [search, setSearch] = useState('');
  const [editingPlan, setEditingPlan] = useState<AdminMembershipPlan | null>(null);

  const filteredSubs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subscribers.filter((s) => {
      if (statusTab !== 'All' && s.status !== statusTab) return false;
      if (!q) return true;
      return (
        s.userName.toLowerCase().includes(q) ||
        s.planName.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q)
      );
    });
  }, [subscribers, statusTab, search]);

  const subColumns: TableColumn<AdminSubscriberRecord>[] = [
    {
      key: 'user',
      header: 'Subscriber',
      sortValue: (s) => s.userName,
      render: (s) => (
        <div>
          <div className="font-semibold text-[#0F1633]">{s.userName}</div>
          <div className="text-[11.5px] text-[#6E758A]">
            {s.accountType} · {s.city}
          </div>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Plan',
      sortValue: (s) => s.planName,
      render: (s) => <span className="font-medium text-[#0F1633]">{s.planName}</span>,
    },
    {
      key: 'usage',
      header: 'Daily Usage',
      align: 'right',
      render: (s) => (
        <span className="tabular-nums text-[#4C5570]">
          {s.connectionsUsedToday} / {s.dailyLimit}
        </span>
      ),
    },
    {
      key: 'expires',
      header: 'Renewal / Expiry',
      sortValue: (s) => s.expiresAt,
      render: (s) => (
        <span className="text-[#5C647A] tabular-nums">{s.expiresAt}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (s) => s.status,
      render: (s) => <StatusBadge status={s.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-[#0F1633]">
          Memberships
        </h1>
        <p className="text-[13px] text-[#5C647A] mt-0.5">
          Configure agent &amp; dealer subscription pricing, daily connection limits, and active plans.
        </p>
      </div>

      {/* Membership Plan Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-[15px] font-bold text-[#0F1633]">
                  {plan.name}
                </h2>
                <StatusBadge status={plan.status} />
              </div>
              <p className="text-[12px] text-[#6E758A] mt-1">{plan.audience}</p>

              <div className="mt-4 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-[26px] font-bold text-[#0F1633]">
                  K{plan.priceZmw}
                </span>
                <span className="text-[12px] text-[#6E758A]">
                  / {plan.billingCycle}
                </span>
              </div>

              <dl className="mt-4 pt-3 border-t border-[#F0F2F7] space-y-1.5 text-[12px]">
                <div className="flex justify-between">
                  <dt className="text-[#6E758A]">Daily limit</dt>
                  <dd className="font-semibold text-[#0F1633] tabular-nums">
                    {plan.dailyConnectionLimit} connections / day
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#6E758A]">Subscribers</dt>
                  <dd className="font-semibold text-[#0E7A50] tabular-nums">
                    {plan.activeSubscribers} accounts
                  </dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              onClick={() => setEditingPlan({ ...plan })}
              className="mt-4 w-full h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Plan
            </button>
          </div>
        ))}
      </div>

      {/* Subscribers Ledger */}
      <div className="space-y-4">
        <SearchFilterBar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search subscribers by name, plan, or city..."
          tabs={[
            { id: 'All', label: 'All Subscribers', count: subscribers.length },
            {
              id: 'Active',
              label: 'Active',
              count: subscribers.filter((s) => s.status === 'Active').length,
            },
            {
              id: 'Expiring Soon',
              label: 'Expiring Soon',
              count: subscribers.filter((s) => s.status === 'Expiring Soon')
                .length,
            },
            {
              id: 'Expired',
              label: 'Expired',
              count: subscribers.filter((s) => s.status === 'Expired').length,
            },
            {
              id: 'Cancelled',
              label: 'Cancelled',
              count: subscribers.filter((s) => s.status === 'Cancelled').length,
            },
          ]}
          activeTab={statusTab}
          onTabChange={setStatusTab}
        />

        <DataTable
          rows={filteredSubs}
          columns={subColumns}
          getRowKey={(s) => s.id}
          renderMobileCard={(s) => (
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-[14px] text-[#0F1633]">
                    {s.userName}
                  </div>
                  <div className="text-[12px] text-[#5C647A]">
                    {s.planName} · {s.city}
                  </div>
                </div>
                <StatusBadge status={s.status} />
              </div>
              <div className="flex justify-between text-[12px] text-[#6E758A] tabular-nums">
                <span>
                  Usage: {s.connectionsUsedToday}/{s.dailyLimit} today
                </span>
                <span>Exp: {s.expiresAt}</span>
              </div>
            </div>
          )}
        />
      </div>

      {/* Plan Edit Modal */}
      <DetailDrawer
        isOpen={Boolean(editingPlan)}
        title={`Edit ${editingPlan?.name || 'Plan'}`}
        subtitle="Changes apply immediately to new billing cycles"
        onClose={() => setEditingPlan(null)}
      >
        {editingPlan && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdatePlan(editingPlan);
              setEditingPlan(null);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-[12.5px] font-semibold text-[#0F1633] mb-1.5">
                Price (ZMW)
              </label>
              <input
                type="number"
                min={0}
                value={editingPlan.priceZmw}
                onChange={(e) =>
                  setEditingPlan({
                    ...editingPlan,
                    priceZmw: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full h-10 px-3.5 rounded-xl border border-[#DCE0EE] text-[13.5px] text-[#0F1633] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#0F1633] mb-1.5">
                Daily Connection Limit
              </label>
              <input
                type="number"
                min={1}
                value={editingPlan.dailyConnectionLimit}
                onChange={(e) =>
                  setEditingPlan({
                    ...editingPlan,
                    dailyConnectionLimit: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-full h-10 px-3.5 rounded-xl border border-[#DCE0EE] text-[13.5px] text-[#0F1633] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#0F1633] mb-1.5">
                Plan Availability
              </label>
              <select
                value={editingPlan.status}
                onChange={(e) =>
                  setEditingPlan({
                    ...editingPlan,
                    status: e.target.value as 'Active' | 'Paused',
                  })
                }
                className="w-full h-10 px-3 rounded-xl border border-[#DCE0EE] text-[13.5px] text-[#0F1633] bg-white"
              >
                <option value="Active">Active</option>
                <option value="Paused">Paused</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Plan Settings
            </button>
          </form>
        )}
      </DetailDrawer>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. COMMISSION MANAGEMENT                                                   */
/* -------------------------------------------------------------------------- */
export const CommissionManagementView: React.FC<{
  cases: AdminCommissionCase[];
  settings: AdminPlatformSettings;
  onSaveGuidance: (minPct: number, maxPct: number, floorZmw: number) => void;
  onResolveCase: (id: string) => void;
}> = ({ cases, settings, onSaveGuidance, onResolveCase }) => {
  const [minPct, setMinPct] = useState(settings.suggestedCommissionMinPct);
  const [maxPct, setMaxPct] = useState(settings.suggestedCommissionMaxPct);
  const [floorZmw, setFloorZmw] = useState(settings.minimumCommissionFloorZmw);
  const [statusTab, setStatusTab] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedCase = useMemo(
    () => cases.find((c) => c.id === selectedId) || null,
    [cases, selectedId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cases.filter((c) => {
      if (statusTab !== 'All' && c.status !== statusTab) return false;
      if (!q) return true;
      return (
        c.vehicleTitle.toLowerCase().includes(q) ||
        c.refCode.toLowerCase().includes(q) ||
        c.agentName.toLowerCase().includes(q) ||
        c.counterpartyName.toLowerCase().includes(q)
      );
    });
  }, [cases, statusTab, search]);

  const columns: TableColumn<AdminCommissionCase>[] = [
    {
      key: 'vehicle',
      header: 'Deal & Ref',
      render: (c) => (
        <div>
          <div className="font-semibold text-[#0F1633]">{c.vehicleTitle}</div>
          <div className="text-[11.5px] text-[#6E758A]">
            {c.refCode} · Vehicle {c.vehiclePriceDisplay}
          </div>
        </div>
      ),
    },
    {
      key: 'parties',
      header: 'Parties',
      render: (c) => (
        <div>
          <div className="font-medium text-[#0F1633]">{c.agentName}</div>
          <div className="text-[11.5px] text-[#6E758A]">
            With {c.counterpartyName}
          </div>
        </div>
      ),
    },
    {
      key: 'suggested',
      header: 'Suggested',
      align: 'right',
      render: (c) => (
        <span className="tabular-nums text-[#5C647A]">
          K{c.suggestedCommissionZmw.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'proposed',
      header: 'Proposed / Agreed',
      align: 'right',
      render: (c) => (
        <span className="font-bold text-[#0E7A50] tabular-nums">
          K{(c.agreedCommissionZmw ?? c.proposedCommissionZmw).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => <StatusBadge status={c.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-[#0F1633]">
          Commission Management
        </h1>
        <p className="text-[13px] text-[#5C647A] mt-0.5">
          Configure indicative commission guidance and review user negotiation histories.
        </p>
      </div>

      {/* Suggested Commission Guidance Config Card */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSaveGuidance(minPct, maxPct, floorZmw);
        }}
        className="bg-white rounded-[18px] border border-[#E7EAF2] p-5"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
            <div>
              <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                Suggested Min Rate (%)
              </label>
              <input
                type="number"
                step="0.1"
                min={0.5}
                max={15}
                value={minPct}
                onChange={(e) => setMinPct(Number(e.target.value) || 0.5)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#DCE0EE] text-[13.5px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                Suggested Max Rate (%)
              </label>
              <input
                type="number"
                step="0.1"
                min={1}
                max={20}
                value={maxPct}
                onChange={(e) => setMaxPct(Number(e.target.value) || 1)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#DCE0EE] text-[13.5px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                Indicative Floor (ZMW)
              </label>
              <input
                type="number"
                step={100}
                min={500}
                value={floorZmw}
                onChange={(e) => setFloorZmw(Number(e.target.value) || 500)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#DCE0EE] text-[13.5px] tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            className="h-10 px-5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Save className="w-4 h-4 text-[#66F7C2]" />
            Save Guidance
          </button>
        </div>
      </form>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Filter negotiation cases..."
        tabs={[
          { id: 'All', label: 'All Cases', count: cases.length },
          {
            id: 'Agreed',
            label: 'Agreed',
            count: cases.filter((c) => c.status === 'Agreed').length,
          },
          {
            id: 'Negotiating',
            label: 'Negotiating',
            count: cases.filter((c) => c.status === 'Negotiating').length,
          },
          {
            id: 'Issue Reported',
            label: 'Issues Reported',
            count: cases.filter((c) => c.status === 'Issue Reported').length,
          },
        ]}
        activeTab={statusTab}
        onTabChange={setStatusTab}
      />

      <DataTable
        rows={filtered}
        columns={columns}
        getRowKey={(c) => c.id}
        onRowClick={(c) => setSelectedId(c.id)}
        renderMobileCard={(c) => (
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-[14px] text-[#0F1633]">
                  {c.vehicleTitle}
                </div>
                <div className="text-[12px] text-[#5C647A]">
                  {c.agentName} ↔ {c.counterpartyName}
                </div>
              </div>
              <StatusBadge status={c.status} />
            </div>
            <div className="flex justify-between text-[12px] tabular-nums">
              <span className="text-[#6E758A]">
                Suggested: K{c.suggestedCommissionZmw.toLocaleString()}
              </span>
              <span className="font-bold text-[#0E7A50]">
                Agreed/Proposed: K
                {(c.agreedCommissionZmw ?? c.proposedCommissionZmw).toLocaleString()}
              </span>
            </div>
          </div>
        )}
      />

      <DetailDrawer
        isOpen={Boolean(selectedCase)}
        title={selectedCase?.vehicleTitle || ''}
        subtitle={
          selectedCase
            ? `${selectedCase.refCode} · Negotiation history`
            : undefined
        }
        onClose={() => setSelectedId(null)}
      >
        {selectedCase && (
          <>
            <StatusBadge status={selectedCase.status} />
            {selectedCase.issueNote && (
              <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 text-[12.5px] text-[#991B1B] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{selectedCase.issueNote}</span>
              </div>
            )}

            <div className="space-y-3">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[#6E758A]">
                Negotiation Timeline
              </div>
              {selectedCase.history.map((step, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-[#F3F5F8] border border-[#E7EAF2] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-bold text-[#0F1633]">
                      {step.actor} ({step.role})
                    </span>
                    <span className="font-bold text-[#0E7A50] tabular-nums">
                      K{step.amountZmw.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#4C5570]">{step.note}</p>
                  <div className="text-[11px] text-[#8E95A8]">{step.timestamp}</div>
                </div>
              ))}
            </div>

            {selectedCase.status === 'Issue Reported' && (
              <button
                type="button"
                onClick={() => onResolveCase(selectedCase.id)}
                className="w-full h-11 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Confirm Original Terms &amp; Resolve
              </button>
            )}
          </>
        )}
      </DetailDrawer>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. REPORTS & MODERATION                                                    */
/* -------------------------------------------------------------------------- */
export const ReportsModerationView: React.FC<{
  reports: AdminModerationReport[];
  onUpdateReport: (
    id: string,
    status: AdminModerationReport['status'],
    actionTaken: string
  ) => void;
  onRequestConfirm: (state: AdminConfirmState) => void;
}> = ({ reports, onUpdateReport, onRequestConfirm }) => {
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedReport = useMemo(
    () => reports.find((r) => r.id === selectedId) || null,
    [reports, selectedId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusTab !== 'All' && r.status !== statusTab) return false;
      if (!q) return true;
      return (
        r.targetName.toLowerCase().includes(q) ||
        r.reason.toLowerCase().includes(q) ||
        r.reportedBy.toLowerCase().includes(q) ||
        r.refCode.toLowerCase().includes(q)
      );
    });
  }, [reports, search, statusTab]);

  const columns: TableColumn<AdminModerationReport>[] = [
    {
      key: 'target',
      header: 'Reported Subject',
      render: (r) => (
        <div>
          <div className="font-semibold text-[#0F1633]">{r.targetName}</div>
          <div className="text-[11.5px] text-[#6E758A]">
            {r.refCode} · {r.targetType} · Reported by {r.reportedBy}
          </div>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Reason',
      render: (r) => (
        <span className="text-[#4C5570] line-clamp-1 max-w-[240px]">
          {r.reason}
        </span>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (r) => <StatusBadge status={r.severity} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-[#0F1633]">
          Reports &amp; Moderation
        </h1>
        <p className="text-[13px] text-[#5C647A] mt-0.5">
          Review reported users, flagged vehicle requests, and commission complaints.
        </p>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search reports by account, listing, reason, or ref..."
        tabs={[
          { id: 'All', label: 'All Reports', count: reports.length },
          {
            id: 'Open',
            label: 'Open',
            count: reports.filter((r) => r.status === 'Open').length,
          },
          {
            id: 'Investigating',
            label: 'Investigating',
            count: reports.filter((r) => r.status === 'Investigating').length,
          },
          {
            id: 'Resolved',
            label: 'Resolved',
            count: reports.filter((r) => r.status === 'Resolved').length,
          },
          {
            id: 'Dismissed',
            label: 'Dismissed',
            count: reports.filter((r) => r.status === 'Dismissed').length,
          },
        ]}
        activeTab={statusTab}
        onTabChange={setStatusTab}
      />

      <DataTable
        rows={filtered}
        columns={columns}
        getRowKey={(r) => r.id}
        onRowClick={(r) => setSelectedId(r.id)}
        renderMobileCard={(r) => (
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-[14px] text-[#0F1633]">
                  {r.targetName}
                </div>
                <div className="text-[12px] text-[#5C647A]">{r.reason}</div>
              </div>
              <StatusBadge status={r.status} />
            </div>
            <div className="flex items-center justify-between text-[12px]">
              <StatusBadge status={r.severity} />
              <span className="text-[#6E758A]">{r.submittedAt}</span>
            </div>
          </div>
        )}
      />

      <DetailDrawer
        isOpen={Boolean(selectedReport)}
        title={selectedReport?.targetName || ''}
        subtitle={
          selectedReport
            ? `${selectedReport.refCode} · ${selectedReport.targetType} Report`
            : undefined
        }
        onClose={() => setSelectedId(null)}
      >
        {selectedReport && (
          <>
            <div className="flex items-center gap-2">
              <StatusBadge status={selectedReport.status} />
              <StatusBadge status={selectedReport.severity} />
            </div>

            <dl className="rounded-[16px] bg-[#F3F5F8] border border-[#E7EAF2] p-4 space-y-2 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Reported by</dt>
                <dd className="font-semibold text-[#0F1633]">
                  {selectedReport.reportedBy}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Submitted</dt>
                <dd className="font-medium text-[#0F1633]">
                  {selectedReport.submittedAt}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Reason</dt>
                <dd className="font-semibold text-[#0F1633] text-right">
                  {selectedReport.reason}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl border border-[#E7EAF2] p-3.5 text-[13px] text-[#4C5570]">
              <div className="font-semibold text-[#0F1633] mb-1">
                Incident Summary
              </div>
              {selectedReport.details}
            </div>

            <div className="pt-2 border-t border-[#EEF0F6] space-y-2">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[#6E758A]">
                Moderation Actions
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateReport(
                      selectedReport.id,
                      'Investigating',
                      'Under active review'
                    )
                  }
                  className="h-10 rounded-full bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309] text-[12.5px] font-semibold cursor-pointer"
                >
                  Investigate
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateReport(
                      selectedReport.id,
                      'Resolved',
                      'Official warning issued'
                    )
                  }
                  className="h-10 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold cursor-pointer"
                >
                  Warn &amp; Resolve
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Suspend reported account?',
                      description:
                        'Suspending immediately blocks marketplace actions and resolves this moderation ticket.',
                      confirmLabel: 'Suspend & Resolve',
                      tone: 'danger',
                      details: [
                        { label: 'Subject', value: selectedReport.targetName },
                        { label: 'Ticket', value: selectedReport.refCode },
                      ],
                      onConfirm: () =>
                        onUpdateReport(
                          selectedReport.id,
                          'Resolved',
                          'Account suspended'
                        ),
                    })
                  }
                  className="h-10 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] text-[12.5px] font-semibold cursor-pointer"
                >
                  Suspend Target
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Dismiss this report?',
                      description:
                        'Dismissing closes the report without taking action against the user or listing.',
                      confirmLabel: 'Dismiss Report',
                      onConfirm: () =>
                        onUpdateReport(
                          selectedReport.id,
                          'Dismissed',
                          'Dismissed by admin'
                        ),
                    })
                  }
                  className="h-10 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </>
        )}
      </DetailDrawer>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. PLATFORM SETTINGS                                                       */
/* -------------------------------------------------------------------------- */
export const PlatformSettingsView: React.FC<{
  settings: AdminPlatformSettings;
  onSaveSettings: (next: AdminPlatformSettings) => void;
}> = ({ settings, onSaveSettings }) => {
  const [draft, setDraft] = useState<AdminPlatformSettings>(settings);
  const [newCategory, setNewCategory] = useState('');
  const [newMake, setNewMake] = useState('');
  const [newProvince, setNewProvince] = useState('');
  const { openLegalCentre } = useLegal();

  const addChip = (
    field: 'vehicleCategories' | 'vehicleMakes' | 'provinces',
    val: string,
    clear: () => void
  ) => {
    const clean = val.trim();
    if (!clean || draft[field].includes(clean)) return;
    setDraft({ ...draft, [field]: [...draft[field], clean] });
    clear();
  };

  const removeChip = (
    field: 'vehicleCategories' | 'vehicleMakes' | 'provinces',
    val: string
  ) => {
    setDraft({
      ...draft,
      [field]: draft[field].filter((item) => item !== val),
    });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSaveSettings(draft);
      }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-[#0F1633]">
            Platform Settings
          </h1>
          <p className="text-[13px] text-[#5C647A] mt-0.5">
            Configure connection limits, vehicle catalog metadata, commission guidance, and announcements.
          </p>
        </div>

        <button
          type="submit"
          className="h-10 px-5 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center justify-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Save className="w-4 h-4" />
          Save Changes
        </button>
      </div>

      {/* Limits & Guidance */}
      <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-4">
        <div className="flex items-center gap-2 text-[15px] font-bold text-[#0F1633]">
          <Sliders className="w-4 h-4 text-[#0E7A50]" />
          <span>Connection Limits &amp; Membership Defaults</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
              Daily Free Connections
            </label>
            <input
              type="number"
              min={0}
              value={draft.dailyFreeConnections}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  dailyFreeConnections: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full h-10 px-3 rounded-xl border border-[#DCE0EE] text-[13.5px] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
              Default Paid Daily Limit
            </label>
            <input
              type="number"
              min={1}
              value={draft.defaultPaidDailyLimit}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  defaultPaidDailyLimit: Math.max(1, Number(e.target.value) || 1),
                })
              }
              className="w-full h-10 px-3 rounded-xl border border-[#DCE0EE] text-[13.5px] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
              Max Pending Offers / Agent
            </label>
            <input
              type="number"
              min={1}
              value={draft.maxActiveOffersPerAgent}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  maxActiveOffersPerAgent: Math.max(
                    1,
                    Number(e.target.value) || 1
                  ),
                })
              }
              className="w-full h-10 px-3 rounded-xl border border-[#DCE0EE] text-[13.5px] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
              Auto-Flag Price Variance (%)
            </label>
            <input
              type="number"
              min={10}
              max={90}
              value={draft.autoFlagPriceAnomalyPct}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  autoFlagPriceAnomalyPct: Math.max(
                    10,
                    Number(e.target.value) || 10
                  ),
                })
              }
              className="w-full h-10 px-3 rounded-xl border border-[#DCE0EE] text-[13.5px] tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* Catalog Lists: Categories, Makes, Provinces */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {(
          [
            {
              field: 'vehicleCategories' as const,
              title: 'Vehicle Categories',
              input: newCategory,
              setInput: setNewCategory,
              placeholder: 'Add category...',
            },
            {
              field: 'vehicleMakes' as const,
              title: 'Vehicle Makes',
              input: newMake,
              setInput: setNewMake,
              placeholder: 'Add make...',
            },
            {
              field: 'provinces' as const,
              title: 'Provinces & Regions',
              input: newProvince,
              setInput: setNewProvince,
              placeholder: 'Add province...',
            },
          ]
        ).map((group) => (
          <div
            key={group.field}
            className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3.5"
          >
            <h2 className="text-[14.5px] font-bold text-[#0F1633]">
              {group.title}
            </h2>

            <div className="flex gap-2">
              <input
                type="text"
                value={group.input}
                onChange={(e) => group.setInput(e.target.value)}
                placeholder={group.placeholder}
                className="flex-1 min-w-0 h-9 px-3 rounded-xl border border-[#DCE0EE] text-[12.5px]"
              />
              <button
                type="button"
                onClick={() =>
                  addChip(group.field, group.input, () => group.setInput(''))
                }
                aria-label={`Add to ${group.title}`}
                className="w-9 h-9 rounded-xl bg-[#0F1633] text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {draft[group.field].map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3F5F8] border border-[#E7EAF2] text-[12px] font-medium text-[#0F1633]"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => removeChip(group.field, item)}
                    aria-label={`Remove ${item}`}
                    className="text-[#8E95A8] hover:text-[#B91C1C] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Platform Announcements & Legal Policy Link */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-5">
        <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[15px] font-bold text-[#0F1633]">
              <Megaphone className="w-4 h-4 text-[#0E7A50]" />
              <span>Platform Announcement</span>
            </div>
            <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#0F1633] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.announcementEnabled}
                onChange={(e) =>
                  setDraft({ ...draft, announcementEnabled: e.target.checked })
                }
                className="w-4 h-4 accent-[#0F1633]"
              />
              Active
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                Announcement Headline
              </label>
              <input
                type="text"
                value={draft.announcementTitle}
                onChange={(e) =>
                  setDraft({ ...draft, announcementTitle: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                Target Audience
              </label>
              <select
                value={draft.announcementAudience}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    announcementAudience: e.target
                      .value as AdminPlatformSettings['announcementAudience'],
                  })
                }
                className="w-full h-10 px-3 rounded-xl border border-[#DCE0EE] text-[13px] bg-white"
              >
                <option value="All Users">All Users</option>
                <option value="Dealers & Agents">Dealers &amp; Agents</option>
                <option value="Buyers & Sellers">Buyers &amp; Sellers</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
              Message
            </label>
            <textarea
              rows={2}
              value={draft.announcementMessage}
              onChange={(e) =>
                setDraft({ ...draft, announcementMessage: e.target.value })
              }
              className="w-full p-3 rounded-xl border border-[#DCE0EE] text-[13px]"
            />
          </div>
        </div>

        <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-[15px] font-bold text-[#0F1633]">
              <Scale className="w-4 h-4 text-[#0E7A50]" />
              <span>Legal &amp; Consent Versions</span>
            </div>
            <p className="mt-2 text-[13px] text-[#5C647A] leading-relaxed">
              Manage Zavii&apos;s Terms &amp; Conditions, Commission Policy, Privacy Policy, and user re-acceptance versions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openLegalCentre('admin')}
            className="mt-5 w-full h-10 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold cursor-pointer transition-colors"
          >
            Open Legal &amp; Compliance Console
          </button>
        </div>
      </div>
    </form>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. ADMIN ACCOUNT SETTINGS                                                  */
/* -------------------------------------------------------------------------- */
export const AdminAccountView: React.FC<{
  onSignOut: () => void;
}> = ({ onSignOut }) => {
  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-[#0F1633]">
          Admin Account
        </h1>
        <p className="text-[13px] text-[#5C647A] mt-0.5">
          Manage administrator profile and session preferences.
        </p>
      </div>

      <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#0F1633] text-[#66F7C2] flex items-center justify-center text-[18px] font-bold shrink-0">
            YB
          </div>
          <div>
            <div className="text-[17px] font-bold text-[#0F1633]">
              Yamikani Banda
            </div>
            <div className="text-[13px] text-[#5C647A]">
              Platform Administrator · Lusaka Operations Desk
            </div>
          </div>
        </div>

        <dl className="rounded-xl bg-[#F3F5F8] border border-[#E7EAF2] p-4 space-y-2.5 text-[13px]">
          <div className="flex justify-between gap-3">
            <dt className="text-[#6E758A]">Admin Email</dt>
            <dd className="font-semibold text-[#0F1633]">yamikanib47@gmail.com</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-[#6E758A]">Role Scope</dt>
            <dd className="font-semibold text-[#0E7A50]">
              Full Marketplace &amp; Financial Oversight
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-[#6E758A]">Region</dt>
            <dd className="font-medium text-[#0F1633]">Zambia (ZMW)</dd>
          </div>
        </dl>

        <div className="pt-2 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onSignOut}
            className="h-10 px-5 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] text-[13px] font-semibold cursor-pointer"
          >
            Sign out of Admin Console
          </button>
        </div>
      </div>
    </div>
  );
};
