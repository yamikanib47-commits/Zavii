import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Car,
  CheckCircle2,
  Link2,
  Tag,
} from 'lucide-react';
import {
  AdminActivityEvent,
  AdminConnectionRecord,
  AdminModerationReport,
  AdminOfferRecord,
  AdminOpportunityRecord,
  AdminPaymentRecord,
  AdminSectionId,
  AdminUserRecord,
  DateRangePreset,
} from '../../types/admin';
import { ADMIN_ACTIVITY_SERIES } from '../../data/adminMockData';
import { ActivityFeed, MetricCard, StatusBadge } from './AdminPrimitives';
import { AdminChart } from './AdminChart';

interface AdminOverviewViewProps {
  dateRange: DateRangePreset;
  onChangeDateRange: (range: DateRangePreset) => void;
  users: AdminUserRecord[];
  opportunities: AdminOpportunityRecord[];
  offers: AdminOfferRecord[];
  connections: AdminConnectionRecord[];
  payments: AdminPaymentRecord[];
  reports: AdminModerationReport[];
  activities: AdminActivityEvent[];
  onNavigate: (section: AdminSectionId) => void;
}

export const AdminOverviewView: React.FC<AdminOverviewViewProps> = ({
  dateRange,
  onChangeDateRange,
  users,
  opportunities,
  offers,
  connections,
  payments,
  reports,
  activities,
  onNavigate,
}) => {
  const [marketplaceTab, setMarketplaceTab] = useState<
    'opportunities' | 'offers' | 'connections'
  >('opportunities');

  const series = ADMIN_ACTIVITY_SERIES[dateRange];

  const stats = useMemo(() => {
    const activeOpps = opportunities.filter(
      (o) => o.status === 'Active' || o.status === 'Featured'
    ).length;
    const carsWantedCount = opportunities.filter(
      (o) => o.requestType === 'Cars Wanted'
    ).length;
    const carsForSaleCount = opportunities.filter(
      (o) => o.requestType === 'Cars for Sale'
    ).length;
    const activeConnections = connections.filter(
      (c) => c.status === 'Active' || c.status === 'Unresolved'
    ).length;
    const completedConnections = connections.filter(
      (c) => c.status === 'Completed'
    ).length;
    const successfulRevenue = payments
      .filter((p) => p.status === 'Successful')
      .reduce((sum, p) => sum + p.amountZmw, 0);

    const periodRevenueBase = series.reduce((s, p) => s + p.revenueZmw, 0);
    const totalRevenueZmw = periodRevenueBase + successfulRevenue;

    return {
      totalUsers: users.length + (dateRange === '7d' ? 412 : dateRange === '30d' ? 412 : 412),
      activeOpps: activeOpps + (dateRange === '7d' ? 58 : dateRange === '30d' ? 58 : 58),
      offersSubmitted:
        offers.length +
        series.reduce((s, p) => s + p.offers, 0),
      activeConnections: activeConnections + 24,
      completedConnections:
        completedConnections +
        series.reduce((s, p) => s + p.connections, 0),
      totalRevenueZmw,
      carsWantedCount,
      carsForSaleCount,
    };
  }, [users, opportunities, offers, connections, payments, series, dateRange]);

  const attentionItems = useMemo(() => {
    const pendingVerifications = users.filter(
      (u) => u.status === 'Pending Verification'
    ).length;
    const reportedUsers = reports.filter(
      (r) =>
        r.targetType === 'User' &&
        (r.status === 'Open' || r.status === 'Investigating')
    ).length;
    const flaggedOpportunities = opportunities.filter(
      (o) => o.status === 'Flagged'
    ).length;
    const unresolvedIssues =
      reports.filter((r) => r.status === 'Open' || r.status === 'Investigating')
        .length +
      connections.filter((c) => c.status === 'Unresolved').length;
    const failedPayments = payments.filter((p) => p.status === 'Failed').length;

    return [
      {
        id: 'att-verify',
        label: 'Pending user verification',
        count: pendingVerifications,
        detail: 'Agent & dealer profiles awaiting NRC review',
        tone: pendingVerifications > 0 ? 'warning' : 'clear',
        section: 'users' as AdminSectionId,
      },
      {
        id: 'att-reported-users',
        label: 'Reported users',
        count: reportedUsers,
        detail: 'Accounts flagged for marketplace review',
        tone: reportedUsers > 0 ? 'danger' : 'clear',
        section: 'reports' as AdminSectionId,
      },
      {
        id: 'att-flagged-opps',
        label: 'Flagged requests',
        count: flaggedOpportunities,
        detail: 'Listings pending ownership or document check',
        tone: flaggedOpportunities > 0 ? 'danger' : 'clear',
        section: 'opportunities' as AdminSectionId,
      },
      {
        id: 'att-complaints',
        label: 'Unresolved complaints',
        count: unresolvedIssues,
        detail: 'Open disputes & commission queries',
        tone: unresolvedIssues > 0 ? 'warning' : 'clear',
        section: 'reports' as AdminSectionId,
      },
      {
        id: 'att-failed-pay',
        label: 'Failed payments',
        count: failedPayments,
        detail: 'Mobile Money or card attempts requiring check',
        tone: failedPayments > 0 ? 'danger' : 'clear',
        section: 'wallet-payments' as AdminSectionId,
      },
    ];
  }, [users, reports, opportunities, connections, payments]);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Greeting & Date-Range Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#0F1633]">
            Good morning, Admin.
          </h1>
          <p className="text-[13px] sm:text-[14px] text-[#5C647A] mt-0.5 sm:mt-1">
            Here&apos;s what&apos;s happening across Zavii.
          </p>
        </div>

        <div className="flex items-center justify-between sm:justify-start flex-wrap gap-2 sm:gap-2.5">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 h-9 sm:h-10 px-3 sm:px-3.5 rounded-xl bg-white border border-[#E7EAF2] text-[12px] sm:text-[12.5px] font-medium text-[#4C5570] tabular-nums">
            <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0E7A50]" />
            <span className="sm:hidden">30 Nov</span>
            <span className="hidden sm:inline">Mon, 30 Nov 2026</span>
          </div>

          <div
            role="group"
            aria-label="Overview date range"
            className="inline-flex items-center p-0.5 sm:p-1 rounded-xl bg-white border border-[#E7EAF2]"
          >
            {(
              [
                { id: '7d', label: '7 days', shortLabel: '7d' },
                { id: '30d', label: '30 days', shortLabel: '30d' },
                { id: '90d', label: '90 days', shortLabel: '90d' },
              ] as const
            ).map((opt) => {
              const active = dateRange === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeDateRange(opt.id)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11.5px] sm:text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#0F1633] text-white'
                      : 'text-[#5C647A] hover:text-[#0F1633]'
                  }`}
                >
                  <span className="sm:hidden">{opt.shortLabel}</span>
                  <span className="hidden sm:inline">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 6 Key Metrics Grid — 2 cards per row on mobile, 3 on desktop */}
      <section aria-label="Key metrics">
        <div className="grid grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-4">
          <MetricCard
            label="Total Users"
            value={stats.totalUsers.toLocaleString()}
            changeLabel="+12.4%"
            positive
            context={`${users.filter((u) => u.status === 'Pending Verification').length} pending verification`}
            featured
            onClick={() => onNavigate('users')}
          />
          <MetricCard
            label="Active Requests"
            value={stats.activeOpps.toLocaleString()}
            changeLabel="+8.9%"
            positive
            context={`${stats.carsWantedCount} wanted · ${stats.carsForSaleCount} for sale`}
            onClick={() => onNavigate('opportunities')}
          />
          <MetricCard
            label="Offers Submitted"
            value={stats.offersSubmitted.toLocaleString()}
            changeLabel="+15.2%"
            positive
            context={`${offers.filter((o) => o.status === 'Pending').length} awaiting response`}
            onClick={() => onNavigate('offers')}
          />
          <MetricCard
            label="Active Connections"
            value={stats.activeConnections.toLocaleString()}
            changeLabel="+6.1%"
            positive
            context="Parties inspecting or negotiating"
            onClick={() => onNavigate('connections')}
          />
          <MetricCard
            label="Completed Connections"
            value={stats.completedConnections.toLocaleString()}
            changeLabel="+18.0%"
            positive
            context="Closed vehicle transactions"
            onClick={() => onNavigate('connections')}
          />
          <MetricCard
            label="Platform Revenue"
            value={`K${stats.totalRevenueZmw.toLocaleString()}`}
            changeLabel="+11.7%"
            positive
            context="Memberships & connection credits only"
            onClick={() => onNavigate('wallet-payments')}
          />
        </div>
      </section>

      {/* Activity Chart + Attention Required */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.45fr_1fr] gap-4 sm:gap-5 items-stretch">
        <AdminChart series={series} dateRange={dateRange} />

        {/* Attention Required Panel */}
        <section
          aria-labelledby="attention-heading"
          className="bg-white rounded-[18px] border border-[#E7EAF2] p-4 sm:p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </span>
                <div>
                  <h2
                    id="attention-heading"
                    className="text-[16px] font-bold text-[#0F1633]"
                  >
                    Attention Required
                  </h2>
                  <p className="text-[12px] text-[#6E758A]">
                    Priority items waiting for admin review
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 divide-y divide-[#EEF0F6]">
              {attentionItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.section)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAFBFD] -mx-2 px-2 rounded-xl transition-colors cursor-pointer group"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#0F1633] group-hover:text-[#0E7A50] transition-colors">
                      {item.label}
                    </div>
                    <div className="text-[11.5px] text-[#6E758A] truncate">
                      {item.detail}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`min-w-[28px] h-7 px-2 rounded-lg text-[12px] font-bold tabular-nums flex items-center justify-center ${
                        item.count === 0
                          ? 'bg-[#E8FAF3] text-[#0E7A50]'
                          : item.tone === 'danger'
                            ? 'bg-[#FEF2F2] text-[#B91C1C]'
                            : 'bg-[#FFFBEB] text-[#B45309]'
                      }`}
                    >
                      {item.count}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#8E95A8] group-hover:text-[#0F1633]" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F0F2F7] flex items-center justify-between text-[12px] text-[#5C647A]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0E7A50]" />
              Commission disputes stay isolated from platform revenue
            </span>
          </div>
        </section>
      </div>

      {/* Marketplace Overview + Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.25fr_1fr] gap-4 sm:gap-5">
        {/* Marketplace Overview */}
        <section
          aria-labelledby="marketplace-overview-heading"
          className="bg-white rounded-[18px] border border-[#E7EAF2] p-4 sm:p-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 sm:pb-4 border-b border-[#EEF0F6]">
            <div>
              <h2
                id="marketplace-overview-heading"
                className="text-[15.5px] sm:text-[16px] font-bold text-[#0F1633]"
              >
                Marketplace Overview
              </h2>
              <p className="text-[12px] text-[#6E758A] mt-0.5">
                {stats.carsWantedCount} Cars Wanted · {stats.carsForSaleCount} Cars for Sale
              </p>
            </div>

            <div className="grid grid-cols-3 sm:inline-flex items-center p-1 rounded-xl bg-[#F3F5F8] border border-[#E7EAF2] w-full sm:w-auto">
              {(
                [
                  { id: 'opportunities', label: 'Requests' },
                  { id: 'offers', label: 'Offers' },
                  { id: 'connections', label: 'Connections' },
                ] as const
              ).map((tab) => {
                const active = marketplaceTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMarketplaceTab(tab.id)}
                    className={`px-2 sm:px-3 py-1.5 rounded-lg text-[11.5px] sm:text-[12px] font-semibold transition-colors cursor-pointer text-center ${
                      active
                        ? 'bg-[#0F1633] text-white'
                        : 'text-[#5C647A] hover:text-[#0F1633]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 divide-y divide-[#EEF0F6]">
            {marketplaceTab === 'opportunities' &&
              opportunities.slice(0, 5).map((opp) => (
                <div
                  key={opp.id}
                  onClick={() => onNavigate('opportunities')}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-[#FAFBFD] -mx-2 px-2 rounded-xl cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F3F5F8] text-[#0F1633] flex items-center justify-center shrink-0">
                      <Car className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#0F1633] truncate">
                        {opp.title}
                      </div>
                      <div className="text-[11.5px] text-[#6E758A] truncate">
                        {opp.requestType} · {opp.location} · {opp.requesterName}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <div className="text-right tabular-nums">
                      <div className="text-[12px] sm:text-[13px] font-bold text-[#0F1633]">
                        {opp.budgetOrPriceDisplay}
                      </div>
                      <div className="hidden sm:block text-[11px] text-[#0E7A50] font-medium">
                        {opp.suggestedCommissionDisplay} fee
                      </div>
                    </div>
                    <StatusBadge status={opp.status} />
                  </div>
                </div>
              ))}

            {marketplaceTab === 'offers' &&
              offers.slice(0, 5).map((off) => (
                <div
                  key={off.id}
                  onClick={() => onNavigate('offers')}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-[#FAFBFD] -mx-2 px-2 rounded-xl cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#E8FAF3] text-[#0E7A50] flex items-center justify-center shrink-0">
                      <Tag className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#0F1633] truncate">
                        {off.opportunityTitle}
                      </div>
                      <div className="text-[11.5px] text-[#6E758A] truncate">
                        {off.agentName} → {off.requesterName} · {off.location}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <div className="text-right tabular-nums">
                      <div className="text-[12px] sm:text-[13px] font-bold text-[#0F1633]">
                        {off.proposedPriceDisplay}
                      </div>
                      <div className="hidden sm:block text-[11px] text-[#5C647A]">
                        Fee {off.proposedCommissionDisplay}
                      </div>
                    </div>
                    <StatusBadge status={off.status} />
                  </div>
                </div>
              ))}

            {marketplaceTab === 'connections' &&
              connections.slice(0, 5).map((con) => (
                <div
                  key={con.id}
                  onClick={() => onNavigate('connections')}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-[#FAFBFD] -mx-2 px-2 rounded-xl cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#0F1633] text-[#66F7C2] flex items-center justify-center shrink-0">
                      <Link2 className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#0F1633] truncate">
                        {con.vehicleTitle}
                      </div>
                      <div className="text-[11.5px] text-[#6E758A] truncate">
                        {con.counterpartyName} &amp; {con.agentName} · {con.milestone}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <div className="text-right tabular-nums">
                      <div className="text-[12px] sm:text-[13px] font-bold text-[#0F1633]">
                        {con.agreedPriceDisplay}
                      </div>
                      <div className="hidden sm:block text-[11px] text-[#0E7A50] font-medium">
                        {con.agreedCommissionDisplay} agreed
                      </div>
                    </div>
                    <StatusBadge status={con.status} />
                  </div>
                </div>
              ))}
          </div>

          <div className="mt-4 pt-3 border-t border-[#F0F2F7] flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate(marketplaceTab)}
              className="text-[12.5px] font-semibold text-[#0E7A50] hover:text-[#0F1633] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>
                View all {marketplaceTab === 'opportunities' ? 'requests' : marketplaceTab}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Recent Activity Feed */}
        <section
          aria-labelledby="recent-activity-heading"
          className="bg-white rounded-[18px] border border-[#E7EAF2] p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EEF0F6]">
            <div>
              <h2
                id="recent-activity-heading"
                className="text-[16px] font-bold text-[#0F1633]"
              >
                Recent Activity
              </h2>
              <p className="text-[12px] text-[#6E758A] mt-0.5">
                Chronological platform events
              </p>
            </div>
          </div>

          <div className="mt-2">
            <ActivityFeed events={activities.slice(0, 6)} onNavigate={onNavigate} />
          </div>
        </section>
      </div>
    </div>
  );
};
