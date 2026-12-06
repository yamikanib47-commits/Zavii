import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Car,
  CreditCard,
  FileEdit,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Percent,
  RefreshCw,
  Settings,
  ShieldAlert,
  UserCog,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { ZaviiLogo } from '../ZaviiLogo';
import {
  AdminActivityEvent,
  AdminCommissionCase,
  AdminConnectionRecord,
  AdminMembershipPlan,
  AdminModerationReport,
  AdminOfferRecord,
  AdminOpportunityRecord,
  AdminPaymentRecord,
  AdminPlatformSettings,
  AdminSectionId,
  AdminSubscriberRecord,
  AdminUserRecord,
  DateRangePreset,
} from '../../types/admin';
import {
  INITIAL_ADMIN_ACTIVITY,
  INITIAL_ADMIN_CONNECTIONS,
  INITIAL_ADMIN_MEMBERSHIP_PLANS,
  INITIAL_ADMIN_OFFERS,
  INITIAL_ADMIN_OPPORTUNITIES,
  INITIAL_ADMIN_PAYMENTS,
  INITIAL_ADMIN_SUBSCRIBERS,
  INITIAL_ADMIN_USERS,
  INITIAL_COMMISSION_CASES,
  INITIAL_MODERATION_REPORTS,
  INITIAL_PLATFORM_SETTINGS,
} from '../../data/adminMockData';
import {
  AdminConfirmDialog,
  AdminConfirmState,
  AdminToast,
  AdminToastMessage,
} from './AdminPrimitives';
import {
  AdminTableSkeleton,
  DevStatePreviewMenu,
  ErrorStateCard,
} from '../feedback/StatePrimitives';
import { AdminOverviewView } from './AdminOverviewView';
import {
  ConnectionsManagementView,
  OffersManagementView,
  OpportunitiesManagementView,
  UsersManagementView,
} from './AdminMarketplaceViews';
import {
  AdminAccountView,
  CommissionManagementView,
  MembershipsManagementView,
  PlatformSettingsView,
  ReportsModerationView,
  WalletPaymentsView,
} from './AdminOperationsViews';

import { AdminContentView } from './AdminContentViews';
import { LaunchMode } from '../../config/launchConfig';
import { OpportunityRequest } from '../../types/leads';
import { usePublicContent } from '../../context/PublicContentContext';

interface AdminDashboardProps {
  launchMode: LaunchMode;
  onChangeLaunchMode: (mode: LaunchMode) => void;
  opportunities: OpportunityRequest[];
  initialSection?: AdminSectionId;
  onPreviewLanding: () => void;
  onExitAdmin: () => void;
  onOpenHelp?: () => void;
  externalReports?: AdminModerationReport[];
}

interface NavGroup {
  heading: string;
  items: Array<{
    id: AdminSectionId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
  }>;
}

const SECTION_LABELS: Record<AdminSectionId, string> = {
  dashboard: 'Dashboard',
  users: 'Users',
  opportunities: 'Requests',
  offers: 'Offers',
  connections: 'Connections',
  'wallet-payments': 'Wallet & Payments',
  memberships: 'Memberships',
  commissions: 'Commission Management',
  reports: 'Reported Issues',
  content: 'Content & Pages',
  settings: 'Platform Settings',
  account: 'Account Settings',
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  launchMode,
  onChangeLaunchMode,
  opportunities: marketplaceOpportunities,
  initialSection = 'dashboard',
  onPreviewLanding,
  onExitAdmin,
  onOpenHelp,
  externalReports = [],
}) => {
  const { hasUnpublishedChanges, syncPublishedAnnouncement } = usePublicContent();
  const [section, setSection] = useState<AdminSectionId>(initialSection);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRangePreset>('30d');

  // Interactive operational state (mock data structured for backend swap)
  const [users, setUsers] = useState<AdminUserRecord[]>(INITIAL_ADMIN_USERS);
  const [opportunities, setOpportunities] = useState<AdminOpportunityRecord[]>(
    INITIAL_ADMIN_OPPORTUNITIES
  );
  const [offers] = useState<AdminOfferRecord[]>(INITIAL_ADMIN_OFFERS);
  const [connections, setConnections] = useState<AdminConnectionRecord[]>(
    INITIAL_ADMIN_CONNECTIONS
  );
  const [payments, setPayments] = useState<AdminPaymentRecord[]>(
    INITIAL_ADMIN_PAYMENTS
  );
  const [plans, setPlans] = useState<AdminMembershipPlan[]>(
    INITIAL_ADMIN_MEMBERSHIP_PLANS
  );
  const [subscribers] = useState<AdminSubscriberRecord[]>(
    INITIAL_ADMIN_SUBSCRIBERS
  );
  const [commissionCases, setCommissionCases] = useState<AdminCommissionCase[]>(
    INITIAL_COMMISSION_CASES
  );
  const [reports, setReports] = useState<AdminModerationReport[]>(() => [
    ...externalReports,
    ...INITIAL_MODERATION_REPORTS,
  ]);

  useEffect(() => {
    if (externalReports.length === 0) return;
    setReports((prev) => {
      const existingIds = new Set(prev.map((r) => r.id));
      const additions = externalReports.filter((r) => !existingIds.has(r.id));
      return additions.length > 0 ? [...additions, ...prev] : prev;
    });
  }, [externalReports]);
  const [settings, setSettings] = useState<AdminPlatformSettings>(
    INITIAL_PLATFORM_SETTINGS
  );
  const [activities, setActivities] = useState<AdminActivityEvent[]>(
    INITIAL_ADMIN_ACTIVITY
  );

  // Global feedback state
  const [confirmState, setConfirmState] = useState<AdminConfirmState | null>(null);
  const [toast, setToast] = useState<AdminToastMessage | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [adminLoadError, setAdminLoadError] = useState<string | null>(null);

  // PHASE 2 (Zo): Replace simulated refresh with live admin section query + error boundary.
  const handleRefreshSection = () => {
    setAdminLoadError(null);
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
    }, 450);
  };

  // PHASE 2 (Zo): Dev/preview-only state demonstrators (hidden in production builds).
  const handlePreviewAdminLoading = () => {
    setAdminLoadError(null);
    setIsRefreshing(true);
  };

  const handlePreviewAdminError = () => {
    setIsRefreshing(false);
    setAdminLoadError('Unable to load admin records right now. Check your connection and try again.');
  };

  const pushToast = (message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ id: Date.now(), message, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const appendActivity = (
    title: string,
    detail: string,
    statusLabel: string,
    tone: AdminActivityEvent['tone'],
    targetSection: AdminSectionId
  ) => {
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        category: 'user',
        title,
        detail,
        timestamp: 'Just now',
        statusLabel,
        tone,
        section: targetSection,
      },
      ...prev,
    ]);
  };

  const pendingVerificationsCount = users.filter(
    (u) => u.status === 'Pending Verification'
  ).length;
  const openReportsCount = reports.filter(
    (r) => r.status === 'Open' || r.status === 'Investigating'
  ).length;
  const flaggedOppsCount = opportunities.filter(
    (o) => o.status === 'Flagged'
  ).length;
  const failedPaymentsCount = payments.filter((p) => p.status === 'Failed').length;
  const totalAttentionCount =
    pendingVerificationsCount +
    openReportsCount +
    flaggedOppsCount +
    failedPaymentsCount;

  const navGroups: NavGroup[] = [
    {
      heading: 'OVERVIEW',
      items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
    },
    {
      heading: 'MARKETPLACE',
      items: [
        {
          id: 'users',
          label: 'Users',
          icon: Users,
          badgeCount: pendingVerificationsCount || undefined,
        },
        {
          id: 'opportunities',
          label: 'Requests',
          icon: Car,
          badgeCount: flaggedOppsCount || undefined,
        },
        { id: 'offers', label: 'Offers', icon: FileText },
        { id: 'connections', label: 'Connections', icon: Link2 },
      ],
    },
    {
      heading: 'FINANCIALS',
      items: [
        {
          id: 'wallet-payments',
          label: 'Wallet & Payments',
          icon: Wallet,
          badgeCount: failedPaymentsCount || undefined,
        },
        { id: 'memberships', label: 'Memberships', icon: CreditCard },
        { id: 'commissions', label: 'Commission Management', icon: Percent },
      ],
    },
    {
      heading: 'MANAGEMENT',
      items: [
        {
          id: 'reports',
          label: 'Reported Issues',
          icon: ShieldAlert,
          badgeCount: openReportsCount || undefined,
        },
        {
          id: 'content',
          label: 'Content & Pages',
          icon: FileEdit,
        },
        { id: 'settings', label: 'Platform Settings', icon: Settings },
      ],
    },
  ];

  const handleSelectSection = (next: AdminSectionId) => {
    setSection(next);
    setMobileDrawerOpen(false);
  };

  /* -------------------- Admin Mutation Handlers -------------------- */
  const handleVerifyUser = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: 'Active', verificationLevel: 'Verified' }
          : u
      )
    );
    if (target) {
      pushToast(`${target.name} verified and activated.`);
      appendActivity(
        `User verified · ${target.refCode}`,
        `${target.name} (${target.accountType}) approved by admin`,
        'Verified',
        'mint',
        'users'
      );
    }
  };

  const handleToggleSuspendUser = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, status: 'Suspended' } : u
      )
    );
    if (target) {
      pushToast(`${target.name} has been suspended.`, 'error');
      appendActivity(
        `User suspended · ${target.refCode}`,
        `${target.name} suspended by administrator`,
        'Suspended',
        'red',
        'users'
      );
    }
  };

  const handleOpportunityStatus = (
    id: string,
    status: AdminOpportunityRecord['status']
  ) => {
    const target = opportunities.find((o) => o.id === id);
    setOpportunities((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              status,
              flagReason:
                status === 'Active' ? undefined : o.flagReason,
            }
          : o
      )
    );
    if (target) {
      pushToast(`${target.title} marked as ${status}.`);
    }
  };

  const handleRemoveOpportunity = (id: string) => {
    const target = opportunities.find((o) => o.id === id);
    setOpportunities((prev) => prev.filter((o) => o.id !== id));
    if (target) {
      pushToast(`${target.refCode} removed from marketplace.`);
    }
  };

  const handleConnectionStatus = (
    id: string,
    status: AdminConnectionRecord['status']
  ) => {
    const target = connections.find((c) => c.id === id);
    setConnections((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status,
              milestone: status === 'Completed' ? 'Completed' : c.milestone,
            }
          : c
      )
    );
    if (target) {
      pushToast(`Connection ${target.refCode} updated to ${status}.`);
    }
  };

  const handleRefundPayment = (id: string) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'Refunded' } : p))
    );
    pushToast('Payment marked as refunded.');
  };

  const handleMarkPaymentResolved = (id: string) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'Successful' } : p))
    );
    pushToast('Payment confirmed as Successful.');
  };

  const handleUpdatePlan = (updated: AdminMembershipPlan) => {
    setPlans((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
    pushToast(`${updated.name} updated.`);
  };

  const handleSaveGuidance = (
    minPct: number,
    maxPct: number,
    floorZmw: number
  ) => {
    setSettings((prev) => ({
      ...prev,
      suggestedCommissionMinPct: minPct,
      suggestedCommissionMaxPct: maxPct,
      minimumCommissionFloorZmw: floorZmw,
    }));
    pushToast('Commission guidance ranges saved.');
  };

  const handleResolveCommissionCase = (id: string) => {
    setCommissionCases((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status: 'Agreed',
              agreedCommissionZmw: c.suggestedCommissionZmw,
              issueNote: undefined,
            }
          : c
      )
    );
    pushToast('Commission case resolved under original agreed terms.');
  };

  const handleUpdateReport = (
    id: string,
    status: AdminModerationReport['status'],
    actionTaken: string
  ) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status, actionTaken } : r))
    );
    pushToast(`Report updated to ${status}.`);
  };

  const handleSaveSettings = (next: AdminPlatformSettings) => {
    setSettings(next);
    syncPublishedAnnouncement({
      enabled: next.announcementEnabled,
      title: next.announcementTitle,
      message: next.announcementMessage,
      audience: next.announcementAudience,
    });
    pushToast('Platform settings saved.');
  };

  const handleRequestSignOut = () => {
    setConfirmState({
      title: 'Sign out of Admin Console?',
      description:
        'You will exit the admin console and return to Zavii.',
      confirmLabel: 'Sign Out',
      onConfirm: onExitAdmin,
    });
  };

  const renderSidebarContent = (collapsed: boolean, isMobile = false) => (
    <div className="flex flex-col h-full bg-[#0F1633] text-white">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        {!collapsed ? (
          <div className="flex items-center gap-2 min-w-0">
            <ZaviiLogo size="sm" className="brightness-0 invert" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#66F7C2]">
              Admin
            </span>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-lg bg-[#66F7C2] text-[#0F1633] font-extrabold text-[14px] flex items-center justify-center mx-auto">
            Z
          </div>
        )}

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Close navigation menu"
            className="w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex w-8 h-8 rounded-lg text-white/60 hover:text-white hover:bg-white/10 items-center justify-center cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Grouped Navigation */}
      <nav
        aria-label="Admin sidebar navigation"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5 no-scrollbar"
      >
        {navGroups.map((group) => (
          <div key={group.heading}>
            {!collapsed && (
              <div className="px-2.5 mb-1.5 text-[10.5px] font-semibold tracking-[0.08em] text-white/45 uppercase">
                {group.heading}
              </div>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={collapsed ? item.label : undefined}
                    onClick={() => handleSelectSection(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#66F7C2] text-[#0F1633] font-semibold'
                        : 'text-white/75 hover:text-white hover:bg-white/8'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      {!collapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>
                    {!collapsed && item.badgeCount && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-bold tabular-nums ${
                          active
                            ? 'bg-[#0F1633] text-[#66F7C2]'
                            : 'bg-white/12 text-[#66F7C2]'
                        }`}
                      >
                        {item.badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Profile + Account Settings + Sign Out */}
      <div className="p-3 border-t border-white/10 space-y-1 shrink-0">
        {!collapsed && (
          <div className="px-2.5 py-2 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#66F7C2] text-[#0F1633] text-[12px] font-bold flex items-center justify-center shrink-0">
              ZO
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] font-semibold text-white truncate">
                Zavii Ops (Demo)
              </div>
              <div className="text-[11px] text-white/55 truncate">
                Platform Admin · Phase 1
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          title={collapsed ? 'Account settings' : undefined}
          onClick={() => handleSelectSection('account')}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[12.5px] font-medium transition-colors cursor-pointer ${
            section === 'account'
              ? 'bg-[#66F7C2] text-[#0F1633] font-semibold'
              : 'text-white/75 hover:text-white hover:bg-white/8'
          }`}
        >
          <UserCog className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Account settings</span>}
        </button>

        <button
          type="button"
          title={collapsed ? 'Sign out' : undefined}
          onClick={handleRequestSignOut}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[12.5px] font-medium text-white/70 hover:text-[#FCA5A5] hover:bg-white/8 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#0F1633] flex">
      {/* Desktop Fixed / Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 ${
          sidebarCollapsed ? 'w-[74px]' : 'w-[256px]'
        }`}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Mobile / Tablet Slide-out Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex bg-[#0F1633]/45 backdrop-blur-[2px]"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-[272px] max-w-[85vw] h-full shadow-2xl"
          >
            {renderSidebarContent(false, true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#E7EAF2] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-9 h-9 rounded-xl bg-[#F3F5F8] border border-[#E7EAF2] text-[#0F1633] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="min-w-0 flex items-center gap-2 text-[13px]">
              <span className="hidden sm:inline text-[#6E758A] font-medium">
                Zavii Admin
              </span>
              <span className="hidden sm:inline text-[#CBD1E1]">/</span>
              <span className="font-bold text-[#0F1633] truncate">
                {SECTION_LABELS[section]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleRefreshSection}
              disabled={isRefreshing}
              aria-label="Refresh section"
              title="Refresh data"
              className="w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] border border-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>

            <DevStatePreviewMenu
              size="md"
              onPreviewLoading={handlePreviewAdminLoading}
              onPreviewError={handlePreviewAdminError}
              onReset={handleRefreshSection}
            />

            {onOpenHelp && (
              <button
                type="button"
                onClick={onOpenHelp}
                aria-label="Help"
                title="Need a hand?"
                className="w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] border border-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => handleSelectSection('reports')}
              aria-label="Open priority alerts and moderation"
              className="relative h-9 px-3 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] border border-[#E7EAF2] text-[#0F1633] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Bell className="w-3.5 h-3.5 text-[#0F1633]" />
              <span className="hidden sm:inline">Alerts</span>
              {totalAttentionCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[11px] font-bold tabular-nums">
                  {totalAttentionCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="h-9 px-3.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to Zavii</span>
              <span className="sm:hidden">Exit</span>
            </button>
          </div>
        </header>

        {/* Active Page Viewport */}
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-10">
          {isRefreshing ? (
            <AdminTableSkeleton rows={6} />
          ) : adminLoadError ? (
            <ErrorStateCard
              title="Unable to load admin records"
              description={adminLoadError}
              retryLabel="Retry"
              onRetry={handleRefreshSection}
            />
          ) : (
            <>
          {section === 'dashboard' && (
            <AdminOverviewView
              dateRange={dateRange}
              onChangeDateRange={setDateRange}
              users={users}
              opportunities={opportunities}
              offers={offers}
              connections={connections}
              payments={payments}
              reports={reports}
              activities={activities}
              onNavigate={handleSelectSection}
            />
          )}

          {section === 'users' && (
            <UsersManagementView
              users={users}
              onVerifyUser={handleVerifyUser}
              onToggleSuspendUser={handleToggleSuspendUser}
              onRequestConfirm={setConfirmState}
            />
          )}

          {section === 'opportunities' && (
            <OpportunitiesManagementView
              opportunities={opportunities}
              onUpdateStatus={handleOpportunityStatus}
              onRemoveOpportunity={handleRemoveOpportunity}
              onRequestConfirm={setConfirmState}
            />
          )}

          {section === 'offers' && <OffersManagementView offers={offers} />}

          {section === 'connections' && (
            <ConnectionsManagementView
              connections={connections}
              onUpdateConnectionStatus={handleConnectionStatus}
              onRequestConfirm={setConfirmState}
            />
          )}

          {section === 'wallet-payments' && (
            <WalletPaymentsView
              payments={payments}
              connections={connections}
              onRefundPayment={handleRefundPayment}
              onMarkPaymentResolved={handleMarkPaymentResolved}
              onRequestConfirm={setConfirmState}
            />
          )}

          {section === 'memberships' && (
            <MembershipsManagementView
              plans={plans}
              subscribers={subscribers}
              onUpdatePlan={handleUpdatePlan}
            />
          )}

          {section === 'commissions' && (
            <CommissionManagementView
              cases={commissionCases}
              settings={settings}
              onSaveGuidance={handleSaveGuidance}
              onResolveCase={handleResolveCommissionCase}
            />
          )}

          {section === 'reports' && (
            <ReportsModerationView
              reports={reports}
              onUpdateReport={handleUpdateReport}
              onRequestConfirm={setConfirmState}
            />
          )}

          {section === 'content' && (
            <AdminContentView
              launchMode={launchMode}
              onChangeLaunchMode={(mode) => {
                onChangeLaunchMode(mode);
                pushToast(`Launch mode switched to ${mode === 'waitlist' ? 'Waitlist' : 'Live'}.`);
              }}
              opportunities={marketplaceOpportunities}
              onPreviewLanding={onPreviewLanding}
              onPublished={(ann) => {
                setSettings((prev) => ({
                  ...prev,
                  announcementEnabled: ann.enabled,
                  announcementTitle: ann.title,
                  announcementMessage: ann.message,
                  announcementAudience: ann.audience,
                }));
                pushToast('Public site content published.');
                appendActivity(
                  'Public content published',
                  hasUnpublishedChanges
                    ? 'Draft copy & SEO updates pushed live'
                    : 'Public content republished',
                  'Published',
                  'mint',
                  'content'
                );
              }}
              onDiscarded={() => pushToast('Unpublished draft discarded.')}
            />
          )}

          {section === 'settings' && (
            <PlatformSettingsView
              settings={settings}
              onSaveSettings={handleSaveSettings}
            />
          )}

          {section === 'account' && (
            <AdminAccountView onSignOut={handleRequestSignOut} />
          )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Compact Bottom Navigation Bar (inspired by mobile reference) */}
      <nav
        aria-label="Mobile admin navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#0F1633] text-white border-t border-white/10 px-2 grid grid-cols-5 items-center"
      >
        {(
          [
            { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'opportunities', label: 'Requests', icon: Car },
            { id: 'wallet-payments', label: 'Finance', icon: Wallet },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectSection(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                active ? 'text-[#66F7C2]' : 'text-white/65'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-semibold">{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-white/75 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span className="text-[10px] font-semibold">More</span>
        </button>
      </nav>

      <AdminConfirmDialog
        state={confirmState}
        onClose={() => setConfirmState(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
};
