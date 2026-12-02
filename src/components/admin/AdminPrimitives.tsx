import React, { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Inbox,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { AdminActivityEvent, AdminSectionId } from '../../types/admin';
import { AdminTableSkeleton, ErrorStateCard } from '../feedback/StatePrimitives';

/* -------------------------------------------------------------------------- */
/* 1. STATUS BADGE (Semantic tint + explicit label)                           */
/* -------------------------------------------------------------------------- */
const STATUS_STYLES: Record<string, string> = {
  // Positive / Verified / Active
  Active: 'bg-[#E8FAF3] text-[#0E7A50] border-[#BCEFD9]',
  Verified: 'bg-[#E8FAF3] text-[#0E7A50] border-[#BCEFD9]',
  Completed: 'bg-[#E8FAF3] text-[#0E7A50] border-[#BCEFD9]',
  Successful: 'bg-[#E8FAF3] text-[#0E7A50] border-[#BCEFD9]',
  Accepted: 'bg-[#E8FAF3] text-[#0E7A50] border-[#BCEFD9]',
  Agreed: 'bg-[#E8FAF3] text-[#0E7A50] border-[#BCEFD9]',
  Resolved: 'bg-[#E8FAF3] text-[#0E7A50] border-[#BCEFD9]',
  Featured: 'bg-[#0F1633] text-[#66F7C2] border-[#0F1633]',

  // Pending / Warning / Negotiating
  Pending: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  'Pending Verification': 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  Negotiating: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  Investigating: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  'Expiring Soon': 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  Medium: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',

  // Danger / Flagged / Suspended / Failed
  Suspended: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  Flagged: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  Failed: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  Unresolved: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  'Issue Reported': 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  Open: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  High: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',

  // Neutral / Closed / Withdrawn
  Closed: 'bg-[#F3F5F8] text-[#4C5570] border-[#DCE0EE]',
  Declined: 'bg-[#F3F5F8] text-[#4C5570] border-[#DCE0EE]',
  Withdrawn: 'bg-[#F3F5F8] text-[#4C5570] border-[#DCE0EE]',
  Cancelled: 'bg-[#F3F5F8] text-[#4C5570] border-[#DCE0EE]',
  Expired: 'bg-[#F3F5F8] text-[#4C5570] border-[#DCE0EE]',
  Paused: 'bg-[#F3F5F8] text-[#4C5570] border-[#DCE0EE]',
  Dismissed: 'bg-[#F3F5F8] text-[#4C5570] border-[#DCE0EE]',
  Refunded: 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]',
  Low: 'bg-[#F3F5F8] text-[#4C5570] border-[#DCE0EE]',
  Unverified: 'bg-[#F3F5F8] text-[#4C5570] border-[#DCE0EE]',
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cls =
    STATUS_STYLES[status] || 'bg-[#F3F5F8] text-[#4C5570] border-[#DCE0EE]';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-[11.5px] font-semibold whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. METRIC CARD                                                             */
/* -------------------------------------------------------------------------- */
export interface MetricCardProps {
  label: string;
  value: string;
  changeLabel: string;
  positive?: boolean;
  context: string;
  featured?: boolean;
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  changeLabel,
  positive = true,
  context,
  featured = false,
  onClick,
}) => {
  const Wrapper = onClick ? 'button' : 'div';
  const progressWidth = featured
    ? 'w-[72%]'
    : positive
      ? 'w-[64%]'
      : 'w-[42%]';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left rounded-[16px] sm:rounded-[18px] p-3.5 sm:p-5 border transition-colors ${
        featured
          ? 'bg-[#0F1633] text-white border-[#0F1633]'
          : 'bg-white text-[#0F1633] border-[#E7EAF2]'
      } ${
        onClick
          ? featured
            ? 'hover:bg-[#172047] cursor-pointer'
            : 'hover:border-[#CBD1E1] cursor-pointer'
          : ''
      }`}
    >
      <div className="flex items-center justify-between gap-1.5">
        <span
          className={`text-[11.5px] sm:text-[12.5px] font-medium truncate ${
            featured ? 'text-white/75' : 'text-[#5C647A]'
          }`}
        >
          {label}
        </span>
        {onClick && (
          <ArrowUpRight
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
              featured ? 'text-[#66F7C2]' : 'text-[#8E95A8]'
            }`}
          />
        )}
      </div>

      <div className="mt-2 sm:mt-2.5 flex items-baseline justify-between gap-2 flex-wrap">
        <span className="text-[20px] sm:text-[26px] font-bold tracking-tight tabular-nums leading-none">
          {value}
        </span>
        <span
          className={`hidden sm:inline-flex items-center gap-0.5 text-[11.5px] font-semibold tabular-nums ${
            featured
              ? positive
                ? 'text-[#66F7C2]'
                : 'text-[#FCA5A5]'
              : positive
                ? 'text-[#0E7A50]'
                : 'text-[#B91C1C]'
          }`}
        >
          {positive ? (
            <ArrowUp className="w-3 h-3" />
          ) : (
            <ArrowDown className="w-3 h-3" />
          )}
          {changeLabel}
        </span>
      </div>

      {/* Mobile minimalist progress + delta strip */}
      <div className="mt-2.5 sm:hidden space-y-1.5">
        <div className="flex items-center justify-between text-[10.5px] font-semibold tabular-nums">
          <span className={featured ? 'text-white/55' : 'text-[#8E95A8]'}>
            Trend
          </span>
          <span
            className={`inline-flex items-center gap-0.5 ${
              featured
                ? positive
                  ? 'text-[#66F7C2]'
                  : 'text-[#FCA5A5]'
                : positive
                  ? 'text-[#0E7A50]'
                  : 'text-[#B91C1C]'
            }`}
          >
            {positive ? (
              <ArrowUp className="w-2.5 h-2.5" />
            ) : (
              <ArrowDown className="w-2.5 h-2.5" />
            )}
            {changeLabel}
          </span>
        </div>
        <div
          className={`h-1.5 w-full rounded-full overflow-hidden ${
            featured ? 'bg-white/15' : 'bg-[#EEF0F6]'
          }`}
        >
          <div
            className={`h-full rounded-full ${progressWidth} ${
              featured
                ? 'bg-[#66F7C2]'
                : positive
                  ? 'bg-[#0E7A50]/75'
                  : 'bg-[#B91C1C]/75'
            }`}
          />
        </div>
      </div>

      <div
        className={`hidden sm:block mt-2 text-[11.5px] truncate ${
          featured ? 'text-white/60' : 'text-[#6E758A]'
        }`}
      >
        {context}
      </div>
    </Wrapper>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. SEARCH & FILTER BAR                                                     */
/* -------------------------------------------------------------------------- */
export interface FilterSelectOption {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

interface SearchFilterBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  selects?: FilterSelectOption[];
  tabs?: Array<{ id: string; label: string; count?: number }>;
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  hasActiveFilters?: boolean;
  onReset?: () => void;
}

export const SearchFilterBar: React.FC<SearchFilterBarProps> = ({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  selects = [],
  tabs,
  activeTab,
  onTabChange,
  hasActiveFilters,
  onReset,
}) => {
  return (
    <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-3.5 sm:p-4 space-y-3">
      {tabs && tabs.length > 0 && onTabChange && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0F1633] text-white'
                    : 'bg-[#F3F5F8] text-[#4C5570] hover:text-[#0F1633]'
                }`}
              >
                {tab.label}
                {typeof tab.count === 'number' && (
                  <span
                    className={`ml-1.5 tabular-nums text-[11px] ${
                      isActive ? 'text-[#66F7C2]' : 'text-[#8E95A8]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#8E95A8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full h-10 pl-9 pr-3.5 rounded-xl border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
          />
        </div>

        {selects.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {selects.map((sel) => (
              <select
                key={sel.id}
                aria-label={sel.label}
                value={sel.value}
                onChange={(e) => sel.onChange(e.target.value)}
                className="h-10 px-3 rounded-xl border border-[#DCE0EE] bg-white text-[12.5px] font-medium text-[#0F1633] focus:outline-none focus:border-[#0F1633] cursor-pointer"
              >
                {sel.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ))}

            {hasActiveFilters && onReset && (
              <button
                type="button"
                onClick={onReset}
                className="h-10 px-3.5 rounded-xl bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[12.5px] font-semibold text-[#0F1633] whitespace-nowrap cursor-pointer transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. EMPTY STATE                                                             */
/* -------------------------------------------------------------------------- */
export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-10 text-center">
    <div className="w-11 h-11 rounded-full bg-[#F3F5F8] text-[#5C647A] flex items-center justify-center mx-auto">
      <Inbox className="w-5 h-5" />
    </div>
    <h3 className="mt-3 text-[15px] font-semibold text-[#0F1633]">{title}</h3>
    <p className="mt-1 text-[13px] text-[#6E758A] max-w-sm mx-auto">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-4 h-9 px-4 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold cursor-pointer transition-colors"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

/* -------------------------------------------------------------------------- */
/* 5. REUSABLE SORTABLE + PAGINATED DATA TABLE                                */
/* -------------------------------------------------------------------------- */
export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  rows: T[];
  columns: TableColumn<T>[];
  getRowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  renderMobileCard?: (row: T) => React.ReactNode;
  pageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  onResetFilters?: () => void;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function DataTable<T>({
  rows,
  columns,
  getRowKey,
  onRowClick,
  renderMobileCard,
  pageSize = 6,
  emptyTitle = 'No matching records',
  emptyDescription = 'Try adjusting your search query or clearing active filters.',
  onResetFilters,
  isLoading = false,
  error = null,
  onRetry,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = React.useState<string | null>(null);
  const [sortDir, setSortDir] = React.useState<'asc' | 'desc'>('asc');
  const [page, setPage] = React.useState(1);

  useEffect(() => {
    setPage(1);
  }, [rows.length]);

  const sortedRows = React.useMemo(() => {
    if (!sortKey) return rows;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return rows;
    const getter = col.sortValue;
    return [...rows].sort((a, b) => {
      const av = getter(a);
      const bv = getter(b);
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [rows, columns, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = sortedRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  if (isLoading) {
    return <AdminTableSkeleton rows={pageSize} />;
  }

  if (error) {
    return (
      <ErrorStateCard
        title="Couldn't load records"
        description={error}
        retryLabel="Retry"
        onRetry={onRetry}
      />
    );
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={onResetFilters ? 'Reset filters' : undefined}
        onAction={onResetFilters}
      />
    );
  }

  return (
    <div className="bg-white rounded-[18px] border border-[#E7EAF2] overflow-hidden">
      {/* Mobile card list view when provided */}
      {renderMobileCard && (
        <div className="md:hidden divide-y divide-[#EEF0F6]">
          {pageRows.map((row) => (
            <div
              key={getRowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`p-4 ${
                onRowClick ? 'hover:bg-[#F9FAFC] cursor-pointer' : ''
              }`}
            >
              {renderMobileCard(row)}
            </div>
          ))}
        </div>
      )}

      {/* Tablet / Desktop Data Table */}
      <div
        className={`${
          renderMobileCard ? 'hidden md:block' : 'block'
        } overflow-x-auto`}
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#EEF0F6] bg-[#F9FAFC]">
              {columns.map((col) => {
                const sortable = Boolean(col.sortValue);
                const isSorted = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    className={`px-4 py-3 text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#6E758A] whitespace-nowrap ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className="inline-flex items-center gap-1 hover:text-[#0F1633] cursor-pointer"
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sortDir === 'asc' ? (
                            <ArrowUp className="w-3 h-3 text-[#0F1633]" />
                          ) : (
                            <ArrowDown className="w-3 h-3 text-[#0F1633]" />
                          )
                        ) : null}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF0F6] text-[13px]">
            {pageRows.map((row) => (
              <tr
                key={getRowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors ${
                  onRowClick
                    ? 'hover:bg-[#F7F9FC] cursor-pointer'
                    : 'hover:bg-[#FAFBFD]'
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 align-middle ${
                      col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="px-4 py-3 border-t border-[#EEF0F6] flex items-center justify-between gap-4 text-[12px] text-[#5C647A]">
          <span className="tabular-nums">
            Showing {(safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, sortedRows.length)} of{' '}
            {sortedRows.length}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="w-8 h-8 rounded-lg border border-[#DCE0EE] bg-white hover:bg-[#F3F5F8] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-[#0F1633] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-medium text-[#0F1633] tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
              className="w-8 h-8 rounded-lg border border-[#DCE0EE] bg-white hover:bg-[#F3F5F8] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-[#0F1633] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. DETAIL DRAWER (Desktop side drawer / Mobile bottom sheet)               */
/* -------------------------------------------------------------------------- */
export const DetailDrawer: React.FC<{
  isOpen: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ isOpen, title, subtitle, onClose, children }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-[#0F1633]/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[480px] bg-white rounded-t-[24px] sm:rounded-none sm:rounded-l-[24px] shadow-2xl border-l border-[#E7EAF2] flex flex-col max-h-[90vh] sm:max-h-full"
      >
        <div className="px-5 py-4 border-b border-[#EEF0F6] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold text-[#0F1633] truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[12px] text-[#6E758A] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail drawer"
            className="w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">{children}</div>
      </aside>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. CONFIRMATION DIALOG                                                     */
/* -------------------------------------------------------------------------- */
export interface AdminConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'default' | 'danger';
  details?: Array<{ label: string; value: string }>;
  onConfirm: () => void;
}

export const AdminConfirmDialog: React.FC<{
  state: AdminConfirmState | null;
  onClose: () => void;
}> = ({ state, onClose }) => {
  if (!state) return null;
  const isDanger = state.tone === 'danger';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-[#0F1633]/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={state.title}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[430px] bg-white rounded-t-[24px] sm:rounded-[22px] border border-[#E7EAF2] shadow-2xl p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <span
            className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
              isDanger
                ? 'bg-[#FEF2F2] text-[#B91C1C]'
                : 'bg-[#E8FAF3] text-[#0E7A50]'
            }`}
          >
            {isDanger ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <CheckCircle2 className="w-5 h-5" />
            )}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cancel action"
            className="w-8 h-8 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h3 className="text-[18px] font-bold text-[#0F1633]">{state.title}</h3>
          <p className="mt-1 text-[13.5px] text-[#5C647A] leading-relaxed">
            {state.description}
          </p>
        </div>

        {state.details && state.details.length > 0 && (
          <dl className="rounded-xl bg-[#F3F5F8] border border-[#E7EAF2] p-3.5 space-y-2 text-[12.5px]">
            {state.details.map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3">
                <dt className="text-[#6E758A]">{row.label}</dt>
                <dd className="font-semibold text-[#0F1633] text-right tabular-nums">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="sm:flex-1 h-11 px-4 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[13px] font-semibold cursor-pointer transition-colors"
          >
            Go Back
          </button>
          <button
            type="button"
            onClick={() => {
              state.onConfirm();
              onClose();
            }}
            className={`sm:flex-1 h-11 px-4 rounded-full text-[13px] font-semibold cursor-pointer transition-colors ${
              isDanger
                ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white'
                : 'bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633]'
            }`}
          >
            {state.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 8. TOAST NOTIFICATION                                                      */
/* -------------------------------------------------------------------------- */
export interface AdminToastMessage {
  id: number;
  tone: 'success' | 'error';
  message: string;
}

export const AdminToast: React.FC<{
  toast: AdminToastMessage | null;
  onDismiss: () => void;
}> = ({ toast, onDismiss }) => {
  if (!toast) return null;
  const isErr = toast.tone === 'error';

  return (
    <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-[70] max-w-sm">
      <div
        role="status"
        className={`rounded-2xl border px-4 py-3 shadow-lg flex items-center gap-3 text-[13px] font-medium ${
          isErr
            ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            : 'bg-[#0F1633] border-[#0F1633] text-white'
        }`}
      >
        {isErr ? (
          <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-[#66F7C2] shrink-0" />
        )}
        <span className="flex-1">{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="opacity-70 hover:opacity-100 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 9. ACTIVITY FEED                                                           */
/* -------------------------------------------------------------------------- */
export const ActivityFeed: React.FC<{
  events: AdminActivityEvent[];
  onNavigate?: (section: AdminSectionId) => void;
}> = ({ events, onNavigate }) => {
  const toneDotCls: Record<AdminActivityEvent['tone'], string> = {
    mint: 'bg-[#66F7C2] text-[#0F1633]',
    navy: 'bg-[#0F1633] text-white',
    amber: 'bg-[#FEF3C7] text-[#B45309]',
    red: 'bg-[#FEE2E2] text-[#B91C1C]',
    neutral: 'bg-[#F3F5F8] text-[#4C5570]',
  };

  return (
    <div className="divide-y divide-[#EEF0F6]">
      {events.map((ev) => (
        <div
          key={ev.id}
          onClick={onNavigate ? () => onNavigate(ev.section) : undefined}
          className={`py-3 flex items-start justify-between gap-3 ${
            onNavigate ? 'hover:bg-[#FAFBFD] -mx-2 px-2 rounded-xl cursor-pointer' : ''
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold ${
                toneDotCls[ev.tone]
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-[#0F1633] truncate">
                {ev.title}
              </div>
              <div className="text-[12px] text-[#5C647A] line-clamp-1 mt-0.5">
                {ev.detail}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <StatusBadge status={ev.statusLabel} />
            <div className="text-[11px] text-[#8E95A8] mt-1 tabular-nums">
              {ev.timestamp}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
