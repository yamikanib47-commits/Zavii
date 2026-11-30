import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Flag,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Trash2,
  UserCheck,
  UserX,
  XCircle,
} from 'lucide-react';
import {
  AdminConnectionRecord,
  AdminOfferRecord,
  AdminOpportunityRecord,
  AdminUserRecord,
} from '../../types/admin';
import {
  AdminConfirmState,
  DataTable,
  DetailDrawer,
  SearchFilterBar,
  StatusBadge,
  TableColumn,
} from './AdminPrimitives';

/* -------------------------------------------------------------------------- */
/* 1. USERS MANAGEMENT                                                        */
/* -------------------------------------------------------------------------- */
export const UsersManagementView: React.FC<{
  users: AdminUserRecord[];
  onVerifyUser: (userId: string) => void;
  onToggleSuspendUser: (userId: string) => void;
  onRequestConfirm: (state: AdminConfirmState) => void;
}> = ({ users, onVerifyUser, onToggleSuspendUser, onRequestConfirm }) => {
  const [search, setSearch] = useState('');
  const [accountTab, setAccountTab] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const selectedUser = useMemo(
    () => users.find((u) => u.id === selectedUserId) || null,
    [users, selectedUserId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (accountTab !== 'All' && u.accountType !== accountTab) return false;
      if (statusFilter !== 'All Statuses' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.refCode.toLowerCase().includes(q)
      );
    });
  }, [users, search, accountTab, statusFilter]);

  const resetFilters = () => {
    setSearch('');
    setAccountTab('All');
    setStatusFilter('All Statuses');
  };

  const columns: TableColumn<AdminUserRecord>[] = [
    {
      key: 'name',
      header: 'User',
      sortValue: (u) => u.name,
      render: (u) => (
        <div>
          <div className="font-semibold text-[#0F1633]">{u.name}</div>
          <div className="text-[11.5px] text-[#6E758A] tabular-nums">
            {u.refCode} · {u.city}
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (u) => (
        <div>
          <div className="text-[#0F1633] tabular-nums">{u.phone}</div>
          <div className="text-[11.5px] text-[#6E758A] truncate max-w-[190px]">
            {u.email}
          </div>
        </div>
      ),
    },
    {
      key: 'accountType',
      header: 'Account Type',
      sortValue: (u) => u.accountType,
      render: (u) => (
        <span className="font-medium text-[#0F1633]">{u.accountType}</span>
      ),
    },
    {
      key: 'registrationDate',
      header: 'Registered',
      sortValue: (u) => u.registrationDate,
      render: (u) => (
        <span className="text-[#5C647A] tabular-nums">{u.registrationDate}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (u) => u.status,
      render: (u) => <StatusBadge status={u.status} />,
    },
    {
      key: 'action',
      header: 'Manage',
      align: 'right',
      render: (u) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedUserId(u.id);
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[12px] font-semibold text-[#0F1633] cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-[#0F1633]">
          Users
        </h1>
        <p className="text-[13px] text-[#5C647A] mt-0.5">
          Manage buyers, sellers, dealerships, and independent vehicle agents.
        </p>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, phone, email, city, or ID..."
        tabs={[
          { id: 'All', label: 'All Users', count: users.length },
          {
            id: 'Buyer',
            label: 'Buyers',
            count: users.filter((u) => u.accountType === 'Buyer').length,
          },
          {
            id: 'Seller',
            label: 'Sellers',
            count: users.filter((u) => u.accountType === 'Seller').length,
          },
          {
            id: 'Dealer',
            label: 'Dealers',
            count: users.filter((u) => u.accountType === 'Dealer').length,
          },
          {
            id: 'Independent Agent',
            label: 'Agents',
            count: users.filter((u) => u.accountType === 'Independent Agent').length,
          },
        ]}
        activeTab={accountTab}
        onTabChange={setAccountTab}
        selects={[
          {
            id: 'user-status',
            label: 'Status filter',
            value: statusFilter,
            options: ['All Statuses', 'Active', 'Pending Verification', 'Suspended'],
            onChange: setStatusFilter,
          },
        ]}
        hasActiveFilters={
          Boolean(search) || accountTab !== 'All' || statusFilter !== 'All Statuses'
        }
        onReset={resetFilters}
      />

      <DataTable
        rows={filtered}
        columns={columns}
        getRowKey={(u) => u.id}
        onRowClick={(u) => setSelectedUserId(u.id)}
        onResetFilters={resetFilters}
        renderMobileCard={(u) => (
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-[14px] text-[#0F1633]">
                  {u.name}
                </div>
                <div className="text-[12px] text-[#5C647A]">
                  {u.accountType} · {u.city}
                </div>
              </div>
              <StatusBadge status={u.status} />
            </div>
            <div className="flex items-center justify-between text-[12px] text-[#6E758A] tabular-nums">
              <span>{u.phone}</span>
              <span>{u.registrationDate}</span>
            </div>
          </div>
        )}
      />

      <DetailDrawer
        isOpen={Boolean(selectedUser)}
        title={selectedUser?.name || ''}
        subtitle={
          selectedUser
            ? `${selectedUser.refCode} · ${selectedUser.accountType}`
            : undefined
        }
        onClose={() => setSelectedUserId(null)}
      >
        {selectedUser && (
          <>
            <div className="flex items-center justify-between gap-3">
              <StatusBadge status={selectedUser.status} />
              <span className="text-[12px] text-[#6E758A]">
                Last active {selectedUser.lastActive}
              </span>
            </div>

            <dl className="rounded-[16px] bg-[#F3F5F8] border border-[#E7EAF2] p-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Phone</dt>
                <dd className="font-semibold text-[#0F1633] tabular-nums">
                  {selectedUser.phone}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Email</dt>
                <dd className="font-medium text-[#0F1633] truncate">
                  {selectedUser.email}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Location</dt>
                <dd className="font-medium text-[#0F1633]">
                  {selectedUser.city}, {selectedUser.province}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Verification</dt>
                <dd className="font-semibold text-[#0F1633]">
                  {selectedUser.verificationLevel}
                  {selectedUser.nrcNumber ? ` (${selectedUser.nrcNumber})` : ''}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Registered</dt>
                <dd className="font-medium text-[#0F1633] tabular-nums">
                  {selectedUser.registrationDate}
                </dd>
              </div>
            </dl>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-[#E7EAF2] p-3">
                <div className="text-[18px] font-bold text-[#0F1633] tabular-nums">
                  {selectedUser.requestsCount}
                </div>
                <div className="text-[11px] text-[#6E758A]">Requests</div>
              </div>
              <div className="rounded-xl border border-[#E7EAF2] p-3">
                <div className="text-[18px] font-bold text-[#0F1633] tabular-nums">
                  {selectedUser.offersCount}
                </div>
                <div className="text-[11px] text-[#6E758A]">Offers</div>
              </div>
              <div className="rounded-xl border border-[#E7EAF2] p-3">
                <div className="text-[18px] font-bold text-[#0F1633] tabular-nums">
                  {selectedUser.connectionsCount}
                </div>
                <div className="text-[11px] text-[#6E758A]">Connections</div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#EEF0F6] space-y-2.5">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[#6E758A]">
                Administrator Actions
              </div>

              {selectedUser.status !== 'Active' && (
                <button
                  type="button"
                  onClick={() => onVerifyUser(selectedUser.id)}
                  className="w-full h-11 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" />
                  {selectedUser.status === 'Suspended'
                    ? 'Reactivate & Verify Account'
                    : 'Approve & Verify Account'}
                </button>
              )}

              {selectedUser.status !== 'Suspended' ? (
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Suspend this user account?',
                      description: `${selectedUser.name} will lose access to submitting offers and creating new connections until reinstated.`,
                      confirmLabel: 'Suspend Account',
                      tone: 'danger',
                      details: [
                        { label: 'Account', value: selectedUser.name },
                        { label: 'Role', value: selectedUser.accountType },
                        { label: 'Phone', value: selectedUser.phone },
                      ],
                      onConfirm: () => onToggleSuspendUser(selectedUser.id),
                    })
                  }
                  className="w-full h-11 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA] text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserX className="w-4 h-4" />
                  Suspend User
                </button>
              ) : null}
            </div>
          </>
        )}
      </DetailDrawer>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. OPPORTUNITIES MANAGEMENT                                                */
/* -------------------------------------------------------------------------- */
export const OpportunitiesManagementView: React.FC<{
  opportunities: AdminOpportunityRecord[];
  onUpdateStatus: (
    id: string,
    status: AdminOpportunityRecord['status']
  ) => void;
  onRemoveOpportunity: (id: string) => void;
  onRequestConfirm: (state: AdminConfirmState) => void;
}> = ({ opportunities, onUpdateStatus, onRemoveOpportunity, onRequestConfirm }) => {
  const [search, setSearch] = useState('');
  const [typeTab, setTypeTab] = useState('All');
  const [makeFilter, setMakeFilter] = useState('All Makes');
  const [locationFilter, setLocationFilter] = useState('All Locations');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedOpp = useMemo(
    () => opportunities.find((o) => o.id === selectedId) || null,
    [opportunities, selectedId]
  );

  const makeOptions = useMemo(
    () => ['All Makes', ...Array.from(new Set(opportunities.map((o) => o.make)))],
    [opportunities]
  );
  const locationOptions = useMemo(
    () => [
      'All Locations',
      ...Array.from(new Set(opportunities.map((o) => o.location))),
    ],
    [opportunities]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return opportunities.filter((o) => {
      if (typeTab !== 'All' && o.requestType !== typeTab) return false;
      if (makeFilter !== 'All Makes' && o.make !== makeFilter) return false;
      if (locationFilter !== 'All Locations' && o.location !== locationFilter)
        return false;
      if (statusFilter !== 'All Statuses' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q) ||
        o.refCode.toLowerCase().includes(q) ||
        o.requesterName.toLowerCase().includes(q) ||
        o.location.toLowerCase().includes(q)
      );
    });
  }, [opportunities, search, typeTab, makeFilter, locationFilter, statusFilter]);

  const resetFilters = () => {
    setSearch('');
    setTypeTab('All');
    setMakeFilter('All Makes');
    setLocationFilter('All Locations');
    setStatusFilter('All Statuses');
  };

  const columns: TableColumn<AdminOpportunityRecord>[] = [
    {
      key: 'title',
      header: 'Vehicle Request',
      sortValue: (o) => o.title,
      render: (o) => (
        <div>
          <div className="font-semibold text-[#0F1633]">{o.title}</div>
          <div className="text-[11.5px] text-[#6E758A]">
            {o.refCode} · {o.requestType} · {o.yearLabel}
          </div>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      sortValue: (o) => o.location,
      render: (o) => <span className="text-[#0F1633]">{o.location}</span>,
    },
    {
      key: 'budget',
      header: 'Budget / Price',
      align: 'right',
      sortValue: (o) => o.budgetOrPriceZmw,
      render: (o) => (
        <span className="font-semibold text-[#0F1633] tabular-nums">
          {o.budgetOrPriceDisplay}
        </span>
      ),
    },
    {
      key: 'commission',
      header: 'Commission',
      align: 'right',
      sortValue: (o) => o.suggestedCommissionZmw,
      render: (o) => (
        <span className="font-semibold text-[#0E7A50] tabular-nums">
          {o.suggestedCommissionDisplay}
        </span>
      ),
    },
    {
      key: 'offers',
      header: 'Offers',
      align: 'right',
      sortValue: (o) => o.offersCount,
      render: (o) => (
        <span className="text-[#4C5570] tabular-nums">{o.offersCount}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (o) => o.status,
      render: (o) => <StatusBadge status={o.status} />,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-[#0F1633]">
          Opportunities
        </h1>
        <p className="text-[13px] text-[#5C647A] mt-0.5">
          Monitor cars wanted by buyers and vehicles put forward by sellers.
        </p>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by vehicle, requester, reference, or city..."
        tabs={[
          { id: 'All', label: 'All Requests', count: opportunities.length },
          {
            id: 'Cars Wanted',
            label: 'Cars Wanted',
            count: opportunities.filter((o) => o.requestType === 'Cars Wanted')
              .length,
          },
          {
            id: 'Cars for Sale',
            label: 'Cars for Sale',
            count: opportunities.filter((o) => o.requestType === 'Cars for Sale')
              .length,
          },
        ]}
        activeTab={typeTab}
        onTabChange={setTypeTab}
        selects={[
          {
            id: 'opp-make',
            label: 'Vehicle make',
            value: makeFilter,
            options: makeOptions,
            onChange: setMakeFilter,
          },
          {
            id: 'opp-loc',
            label: 'Location',
            value: locationFilter,
            options: locationOptions,
            onChange: setLocationFilter,
          },
          {
            id: 'opp-status',
            label: 'Status',
            value: statusFilter,
            options: ['All Statuses', 'Active', 'Featured', 'Flagged', 'Closed'],
            onChange: setStatusFilter,
          },
        ]}
        hasActiveFilters={
          Boolean(search) ||
          typeTab !== 'All' ||
          makeFilter !== 'All Makes' ||
          locationFilter !== 'All Locations' ||
          statusFilter !== 'All Statuses'
        }
        onReset={resetFilters}
      />

      <DataTable
        rows={filtered}
        columns={columns}
        getRowKey={(o) => o.id}
        onRowClick={(o) => setSelectedId(o.id)}
        onResetFilters={resetFilters}
        renderMobileCard={(o) => (
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-[14px] text-[#0F1633]">
                  {o.title}
                </div>
                <div className="text-[12px] text-[#5C647A]">
                  {o.requestType} · {o.location}
                </div>
              </div>
              <StatusBadge status={o.status} />
            </div>
            <div className="flex items-center justify-between text-[12.5px] tabular-nums">
              <span className="font-bold text-[#0F1633]">
                {o.budgetOrPriceDisplay}
              </span>
              <span className="font-semibold text-[#0E7A50]">
                {o.suggestedCommissionDisplay} commission
              </span>
            </div>
          </div>
        )}
      />

      <DetailDrawer
        isOpen={Boolean(selectedOpp)}
        title={selectedOpp?.title || ''}
        subtitle={
          selectedOpp
            ? `${selectedOpp.refCode} · ${selectedOpp.requestType}`
            : undefined
        }
        onClose={() => setSelectedId(null)}
      >
        {selectedOpp && (
          <>
            <div className="flex items-center justify-between gap-2">
              <StatusBadge status={selectedOpp.status} />
              <span className="text-[12px] text-[#6E758A]">
                Posted {selectedOpp.submittedAt}
              </span>
            </div>

            {selectedOpp.flagReason && (
              <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 text-[12.5px] text-[#991B1B] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{selectedOpp.flagReason}</span>
              </div>
            )}

            <dl className="rounded-[16px] bg-[#F3F5F8] border border-[#E7EAF2] p-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">
                  {selectedOpp.requestType === 'Cars for Sale'
                    ? 'Asking price'
                    : "Buyer's budget"}
                </dt>
                <dd className="font-bold text-[#0F1633] tabular-nums">
                  {selectedOpp.budgetOrPriceDisplay}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Suggested commission</dt>
                <dd className="font-bold text-[#0E7A50] tabular-nums">
                  {selectedOpp.suggestedCommissionDisplay}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Requester</dt>
                <dd className="font-semibold text-[#0F1633]">
                  {selectedOpp.requesterName}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Location</dt>
                <dd className="font-medium text-[#0F1633]">
                  {selectedOpp.location}, {selectedOpp.province}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Offers received</dt>
                <dd className="font-semibold text-[#0F1633] tabular-nums">
                  {selectedOpp.offersCount}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl border border-[#E7EAF2] p-3.5 text-[12.5px] text-[#4C5570]">
              <div className="font-semibold text-[#0F1633] mb-1">
                Vehicle Specifications
              </div>
              {selectedOpp.specsSummary}
            </div>

            <div className="pt-2 border-t border-[#EEF0F6] space-y-2">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[#6E758A]">
                Administrator Actions
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateStatus(
                      selectedOpp.id,
                      selectedOpp.status === 'Featured' ? 'Active' : 'Featured'
                    )
                  }
                  className="h-10 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Star className="w-3.5 h-3.5 text-[#66F7C2]" />
                  {selectedOpp.status === 'Featured' ? 'Unfeature' : 'Feature'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateStatus(
                      selectedOpp.id,
                      selectedOpp.status === 'Flagged' ? 'Active' : 'Flagged'
                    )
                  }
                  className="h-10 rounded-full bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  {selectedOpp.status === 'Flagged' ? 'Clear Flag' : 'Flag Review'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateStatus(
                      selectedOpp.id,
                      selectedOpp.status === 'Closed' ? 'Active' : 'Closed'
                    )
                  }
                  className="h-10 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  {selectedOpp.status === 'Closed' ? 'Reopen' : 'Close Request'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Remove this opportunity?',
                      description:
                        'Removing this vehicle request deletes it from the active marketplace feed.',
                      confirmLabel: 'Remove Request',
                      tone: 'danger',
                      details: [
                        { label: 'Reference', value: selectedOpp.refCode },
                        { label: 'Vehicle', value: selectedOpp.title },
                      ],
                      onConfirm: () => {
                        onRemoveOpportunity(selectedOpp.id);
                        setSelectedId(null);
                      },
                    })
                  }
                  className="h-10 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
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
/* 3. OFFERS MANAGEMENT                                                       */
/* -------------------------------------------------------------------------- */
export const OffersManagementView: React.FC<{
  offers: AdminOfferRecord[];
}> = ({ offers }) => {
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedOffer = useMemo(
    () => offers.find((o) => o.id === selectedId) || null,
    [offers, selectedId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return offers.filter((o) => {
      if (statusTab !== 'All' && o.status !== statusTab) return false;
      if (!q) return true;
      return (
        o.opportunityTitle.toLowerCase().includes(q) ||
        o.agentName.toLowerCase().includes(q) ||
        o.requesterName.toLowerCase().includes(q) ||
        o.refCode.toLowerCase().includes(q)
      );
    });
  }, [offers, search, statusTab]);

  const columns: TableColumn<AdminOfferRecord>[] = [
    {
      key: 'opportunity',
      header: 'Vehicle / Request',
      sortValue: (o) => o.opportunityTitle,
      render: (o) => (
        <div>
          <div className="font-semibold text-[#0F1633]">{o.opportunityTitle}</div>
          <div className="text-[11.5px] text-[#6E758A]">
            {o.refCode} · {o.requestType}
          </div>
        </div>
      ),
    },
    {
      key: 'parties',
      header: 'Parties Involved',
      render: (o) => (
        <div>
          <div className="font-medium text-[#0F1633]">{o.agentName}</div>
          <div className="text-[11.5px] text-[#6E758A]">
            For {o.requesterName} · {o.location}
          </div>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Proposed Price',
      align: 'right',
      sortValue: (o) => o.proposedPriceZmw,
      render: (o) => (
        <span className="font-semibold text-[#0F1633] tabular-nums">
          {o.proposedPriceDisplay}
        </span>
      ),
    },
    {
      key: 'commission',
      header: 'Proposed Fee',
      align: 'right',
      sortValue: (o) => o.proposedCommissionZmw,
      render: (o) => (
        <span className="font-semibold text-[#0E7A50] tabular-nums">
          {o.proposedCommissionDisplay}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (o) => o.status,
      render: (o) => <StatusBadge status={o.status} />,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-[#0F1633]">
          Offers
        </h1>
        <p className="text-[13px] text-[#5C647A] mt-0.5">
          Track dealer and independent agent offers submitted against marketplace requests.
        </p>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by vehicle, agent, requester, or offer ref..."
        tabs={[
          { id: 'All', label: 'All Offers', count: offers.length },
          {
            id: 'Pending',
            label: 'Pending',
            count: offers.filter((o) => o.status === 'Pending').length,
          },
          {
            id: 'Accepted',
            label: 'Accepted',
            count: offers.filter((o) => o.status === 'Accepted').length,
          },
          {
            id: 'Declined',
            label: 'Declined',
            count: offers.filter((o) => o.status === 'Declined').length,
          },
          {
            id: 'Withdrawn',
            label: 'Withdrawn',
            count: offers.filter((o) => o.status === 'Withdrawn').length,
          },
        ]}
        activeTab={statusTab}
        onTabChange={setStatusTab}
        hasActiveFilters={Boolean(search) || statusTab !== 'All'}
        onReset={() => {
          setSearch('');
          setStatusTab('All');
        }}
      />

      <DataTable
        rows={filtered}
        columns={columns}
        getRowKey={(o) => o.id}
        onRowClick={(o) => setSelectedId(o.id)}
        onResetFilters={() => {
          setSearch('');
          setStatusTab('All');
        }}
        renderMobileCard={(o) => (
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-[14px] text-[#0F1633]">
                  {o.opportunityTitle}
                </div>
                <div className="text-[12px] text-[#5C647A]">
                  {o.agentName} → {o.requesterName}
                </div>
              </div>
              <StatusBadge status={o.status} />
            </div>
            <div className="flex items-center justify-between text-[12.5px] tabular-nums">
              <span className="font-bold text-[#0F1633]">
                {o.proposedPriceDisplay}
              </span>
              <span className="font-semibold text-[#0E7A50]">
                {o.proposedCommissionDisplay} commission
              </span>
            </div>
          </div>
        )}
      />

      <DetailDrawer
        isOpen={Boolean(selectedOffer)}
        title={selectedOffer?.opportunityTitle || ''}
        subtitle={
          selectedOffer
            ? `${selectedOffer.refCode} · Submitted ${selectedOffer.submittedAt}`
            : undefined
        }
        onClose={() => setSelectedId(null)}
      >
        {selectedOffer && (
          <>
            <StatusBadge status={selectedOffer.status} />
            <dl className="rounded-[16px] bg-[#F3F5F8] border border-[#E7EAF2] p-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Submitting Agent / Dealer</dt>
                <dd className="font-semibold text-[#0F1633]">
                  {selectedOffer.agentName}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Requester</dt>
                <dd className="font-medium text-[#0F1633]">
                  {selectedOffer.requesterName}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Proposed Vehicle Price</dt>
                <dd className="font-bold text-[#0F1633] tabular-nums">
                  {selectedOffer.proposedPriceDisplay}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Proposed Commission</dt>
                <dd className="font-bold text-[#0E7A50] tabular-nums">
                  {selectedOffer.proposedCommissionDisplay}
                </dd>
              </div>
            </dl>
            <div className="rounded-xl border border-[#E7EAF2] p-3.5 text-[13px] text-[#4C5570]">
              <div className="font-semibold text-[#0F1633] mb-1">Offer Note</div>
              {selectedOffer.note}
            </div>
          </>
        )}
      </DetailDrawer>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. CONNECTIONS MANAGEMENT                                                  */
/* -------------------------------------------------------------------------- */
export const ConnectionsManagementView: React.FC<{
  connections: AdminConnectionRecord[];
  onUpdateConnectionStatus: (
    id: string,
    status: AdminConnectionRecord['status']
  ) => void;
  onRequestConfirm: (state: AdminConfirmState) => void;
}> = ({ connections, onUpdateConnectionStatus, onRequestConfirm }) => {
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedConn = useMemo(
    () => connections.find((c) => c.id === selectedId) || null,
    [connections, selectedId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return connections.filter((c) => {
      if (statusTab !== 'All' && c.status !== statusTab) return false;
      if (!q) return true;
      return (
        c.vehicleTitle.toLowerCase().includes(q) ||
        c.counterpartyName.toLowerCase().includes(q) ||
        c.agentName.toLowerCase().includes(q) ||
        c.refCode.toLowerCase().includes(q)
      );
    });
  }, [connections, search, statusTab]);

  const columns: TableColumn<AdminConnectionRecord>[] = [
    {
      key: 'vehicle',
      header: 'Vehicle & Ref',
      sortValue: (c) => c.vehicleTitle,
      render: (c) => (
        <div>
          <div className="font-semibold text-[#0F1633]">{c.vehicleTitle}</div>
          <div className="text-[11.5px] text-[#6E758A]">
            {c.refCode} · {c.location}
          </div>
        </div>
      ),
    },
    {
      key: 'parties',
      header: 'Connected Parties',
      render: (c) => (
        <div>
          <div className="font-medium text-[#0F1633]">
            {c.counterpartyName} ↔ {c.agentName}
          </div>
          <div className="text-[11.5px] text-[#6E758A]">Stage: {c.milestone}</div>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Agreed Price',
      align: 'right',
      sortValue: (c) => c.agreedPriceZmw,
      render: (c) => (
        <span className="font-semibold text-[#0F1633] tabular-nums">
          {c.agreedPriceDisplay}
        </span>
      ),
    },
    {
      key: 'commission',
      header: 'Agreed Fee',
      align: 'right',
      sortValue: (c) => c.agreedCommissionZmw,
      render: (c) => (
        <span className="font-semibold text-[#0E7A50] tabular-nums">
          {c.agreedCommissionDisplay}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (c) => c.status,
      render: (c) => <StatusBadge status={c.status} />,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-[#0F1633]">
          Connections
        </h1>
        <p className="text-[13px] text-[#5C647A] mt-0.5">
          Monitor accepted offers, agreed commission terms, and transaction progress.
        </p>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by vehicle, buyer, seller, agent, or ref..."
        tabs={[
          { id: 'All', label: 'All Connections', count: connections.length },
          {
            id: 'Active',
            label: 'Active',
            count: connections.filter((c) => c.status === 'Active').length,
          },
          {
            id: 'Completed',
            label: 'Completed',
            count: connections.filter((c) => c.status === 'Completed').length,
          },
          {
            id: 'Unresolved',
            label: 'Unresolved',
            count: connections.filter((c) => c.status === 'Unresolved').length,
          },
          {
            id: 'Cancelled',
            label: 'Cancelled',
            count: connections.filter((c) => c.status === 'Cancelled').length,
          },
        ]}
        activeTab={statusTab}
        onTabChange={setStatusTab}
        hasActiveFilters={Boolean(search) || statusTab !== 'All'}
        onReset={() => {
          setSearch('');
          setStatusTab('All');
        }}
      />

      <DataTable
        rows={filtered}
        columns={columns}
        getRowKey={(c) => c.id}
        onRowClick={(c) => setSelectedId(c.id)}
        onResetFilters={() => {
          setSearch('');
          setStatusTab('All');
        }}
        renderMobileCard={(c) => (
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-[14px] text-[#0F1633]">
                  {c.vehicleTitle}
                </div>
                <div className="text-[12px] text-[#5C647A]">
                  {c.counterpartyName} ↔ {c.agentName}
                </div>
              </div>
              <StatusBadge status={c.status} />
            </div>
            <div className="flex items-center justify-between text-[12.5px] tabular-nums">
              <span className="font-bold text-[#0F1633]">
                {c.agreedPriceDisplay}
              </span>
              <span className="font-semibold text-[#0E7A50]">
                {c.agreedCommissionDisplay} agreed
              </span>
            </div>
          </div>
        )}
      />

      <DetailDrawer
        isOpen={Boolean(selectedConn)}
        title={selectedConn?.vehicleTitle || ''}
        subtitle={
          selectedConn
            ? `${selectedConn.refCode} · Created ${selectedConn.createdAt}`
            : undefined
        }
        onClose={() => setSelectedId(null)}
      >
        {selectedConn && (
          <>
            <div className="flex items-center justify-between gap-2">
              <StatusBadge status={selectedConn.status} />
              <span className="text-[12px] font-medium text-[#0F1633] inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#0E7A50]" />
                {selectedConn.location}
              </span>
            </div>

            {selectedConn.issueNote && (
              <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3.5 text-[12.5px] text-[#92400E] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{selectedConn.issueNote}</span>
              </div>
            )}

            <dl className="rounded-[16px] bg-[#F3F5F8] border border-[#E7EAF2] p-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Buyer / Seller</dt>
                <dd className="font-semibold text-[#0F1633]">
                  {selectedConn.counterpartyName}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Dealer / Agent</dt>
                <dd className="font-semibold text-[#0F1633]">
                  {selectedConn.agentName}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Agreed Vehicle Price</dt>
                <dd className="font-bold text-[#0F1633] tabular-nums">
                  {selectedConn.agreedPriceDisplay}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Agreed Commission (Direct)</dt>
                <dd className="font-bold text-[#0E7A50] tabular-nums">
                  {selectedConn.agreedCommissionDisplay}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#6E758A]">Current Milestone</dt>
                <dd className="font-medium text-[#0F1633]">
                  {selectedConn.milestone}
                </dd>
              </div>
            </dl>

            <div className="pt-2 border-t border-[#EEF0F6] space-y-2">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[#6E758A]">
                Administrator Actions
              </div>
              {selectedConn.status !== 'Completed' && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateConnectionStatus(selectedConn.id, 'Completed')
                  }
                  className="w-full h-11 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark Connection Completed
                </button>
              )}
              {selectedConn.status !== 'Cancelled' && (
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Cancel this connection?',
                      description:
                        'Cancelling closes active coordination between the connected parties.',
                      confirmLabel: 'Cancel Connection',
                      tone: 'danger',
                      details: [
                        { label: 'Reference', value: selectedConn.refCode },
                        { label: 'Vehicle', value: selectedConn.vehicleTitle },
                      ],
                      onConfirm: () =>
                        onUpdateConnectionStatus(selectedConn.id, 'Cancelled'),
                    })
                  }
                  className="w-full h-11 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  Cancel Connection
                </button>
              )}
            </div>
          </>
        )}
      </DetailDrawer>
    </div>
  );
};
