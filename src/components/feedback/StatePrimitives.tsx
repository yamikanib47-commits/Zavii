import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Ban,
  Coins,
  FileQuestion,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/* 1. Skeleton Loaders (Subtle, shape-matched, never full-screen spinners)    */
/* -------------------------------------------------------------------------- */
export const CardListSkeleton: React.FC<{
  count?: number;
  columns?: 1 | 2;
  darkMode?: boolean;
}> = ({ count = 3, columns = 1, darkMode = false }) => {
  const pulse = darkMode ? 'bg-[#222942]' : 'bg-[#EAEDF5]';
  const pulseSoft = darkMode ? 'bg-[#1B2138]' : 'bg-[#F3F5F8]';
  const cardCls = darkMode
    ? 'bg-[#151A2C] border-[#222942]'
    : 'bg-white border-[#E7EAF2]';

  return (
    <div
      aria-busy="true"
      aria-label="Loading items"
      className={
        columns === 2
          ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
          : 'space-y-3.5'
      }
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`rounded-[20px] border p-4 sm:p-5 space-y-4 animate-pulse ${cardCls}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <div className={`h-4 w-2/3 rounded-full ${pulse}`} />
              <div className={`h-3 w-1/2 rounded-full ${pulseSoft}`} />
            </div>
            <div className={`h-6 w-20 rounded-full shrink-0 ${pulseSoft}`} />
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="space-y-1.5">
              <div className={`h-4 w-20 rounded-full ${pulse}`} />
              <div className={`h-2.5 w-14 rounded-full ${pulseSoft}`} />
            </div>
            <div className="space-y-1.5">
              <div className={`h-4 w-16 rounded-full ${pulse}`} />
              <div className={`h-2.5 w-12 rounded-full ${pulseSoft}`} />
            </div>
            <div className="space-y-1.5 ml-auto text-right">
              <div className={`h-4 w-16 rounded-full ml-auto ${pulse}`} />
              <div className={`h-2.5 w-12 rounded-full ml-auto ${pulseSoft}`} />
            </div>
          </div>

          <div className="pt-3 border-t border-current/5 flex items-center justify-between gap-3">
            <div className={`h-3 w-28 rounded-full ${pulseSoft}`} />
            <div className={`h-8 w-24 rounded-full ${pulse}`} />
          </div>
        </div>
      ))}
    </div>
  );
};

export const WalletSkeleton: React.FC<{ darkMode?: boolean }> = ({
  darkMode = false,
}) => {
  const cardCls = darkMode
    ? 'bg-[#151A2C] border-[#222942]'
    : 'bg-white border-[#E7EAF2]';
  const pulse = darkMode ? 'bg-[#222942]' : 'bg-[#EAEDF5]';
  const pulseSoft = darkMode ? 'bg-[#1B2138]' : 'bg-[#F3F5F8]';

  return (
    <div aria-busy="true" aria-label="Loading wallet" className="space-y-5 animate-pulse">
      <div
        className={`rounded-[24px] p-6 h-44 flex flex-col justify-between ${
          darkMode ? 'bg-[#151A2C] border border-[#222942]' : 'bg-[#121933]/90'
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="h-3 w-24 rounded-full bg-white/15" />
            <div className="h-2.5 w-32 rounded-full bg-white/10" />
          </div>
          <div className="h-6 w-16 rounded-full bg-white/15" />
        </div>
        <div className="flex items-end justify-between">
          <div className="flex gap-8">
            <div className="space-y-2">
              <div className="h-2.5 w-24 rounded-full bg-white/10" />
              <div className="h-8 w-14 rounded-xl bg-white/20" />
            </div>
            <div className="space-y-2">
              <div className="h-2.5 w-20 rounded-full bg-white/10" />
              <div className="h-7 w-16 rounded-xl bg-white/15" />
            </div>
          </div>
          <div className="h-10 w-36 rounded-full bg-white/20" />
        </div>
      </div>

      <div className={`rounded-[22px] border p-5 ${cardCls}`}>
        <div className="grid grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className={`w-12 h-12 rounded-full ${pulseSoft}`} />
              <div className={`h-2.5 w-16 rounded-full ${pulse}`} />
            </div>
          ))}
        </div>
      </div>

      <div className={`rounded-[24px] border p-5 space-y-3 ${cardCls}`}>
        <div className={`h-4 w-36 rounded-full ${pulse}`} />
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className={`rounded-[16px] px-4 py-3.5 flex items-center justify-between ${pulseSoft}`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-full ${pulse}`} />
              <div className="space-y-1.5">
                <div className={`h-3.5 w-36 rounded-full ${pulse}`} />
                <div className={`h-2.5 w-24 rounded-full ${pulse}`} />
              </div>
            </div>
            <div className="space-y-1.5 text-right">
              <div className={`h-3.5 w-14 rounded-full ml-auto ${pulse}`} />
              <div className={`h-4 w-16 rounded-full ml-auto ${pulse}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminTableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div
    aria-busy="true"
    aria-label="Loading records"
    className="bg-white rounded-[20px] border border-[#E7EAF2] p-4 sm:p-5 space-y-3 animate-pulse"
  >
    <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#F0F2F7]">
      <div className="h-3.5 w-32 rounded-full bg-[#EAEDF5]" />
      <div className="h-3.5 w-24 rounded-full bg-[#F3F5F8]" />
    </div>
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="py-2.5 flex items-center justify-between gap-4 border-b border-[#F5F7FB] last:border-0"
      >
        <div className="space-y-1.5 flex-1">
          <div className="h-3.5 w-1/3 rounded-full bg-[#EAEDF5]" />
          <div className="h-2.5 w-1/2 rounded-full bg-[#F3F5F8]" />
        </div>
        <div className="h-6 w-20 rounded-full bg-[#F3F5F8]" />
        <div className="h-8 w-20 rounded-full bg-[#EAEDF5]" />
      </div>
    ))}
  </div>
);

/* -------------------------------------------------------------------------- */
/* 2. Empty States (Heading + 1 concise sentence + clear action)              */
/* -------------------------------------------------------------------------- */
interface EmptyStateCardProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  primaryLabel?: string;
  onPrimary?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  darkMode?: boolean;
}

export const EmptyStateCard: React.FC<EmptyStateCardProps> = ({
  title,
  description,
  icon,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  darkMode = false,
}) => (
  <div
    className={`rounded-[22px] border p-7 sm:p-8 text-center space-y-3 ${
      darkMode
        ? 'bg-[#151A2C] border-[#222942] text-white'
        : 'bg-white border-[#E7EAF2] text-[#0F1633]'
    }`}
  >
    {icon && (
      <div
        className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center border ${
          darkMode
            ? 'bg-[#1B2138] border-[#293252] text-[#66F7C2]'
            : 'bg-[#F8F9FC] border-[#E7EAF2] text-[#0F1633]'
        }`}
      >
        {icon}
      </div>
    )}
    <div className="space-y-1">
      <h3 className="text-[15px] sm:text-[16px] font-semibold">{title}</h3>
      <p
        className={`text-[12.5px] max-w-sm mx-auto leading-relaxed ${
          darkMode ? 'text-white/65' : 'text-[#6E758A]'
        }`}
      >
        {description}
      </p>
    </div>

    {(primaryLabel || secondaryLabel) && (
      <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
        {primaryLabel && onPrimary && (
          <button
            type="button"
            onClick={onPrimary}
            className="min-h-[40px] px-5 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold cursor-pointer transition-colors"
          >
            {primaryLabel}
          </button>
        )}
        {secondaryLabel && onSecondary && (
          <button
            type="button"
            onClick={onSecondary}
            className={`min-h-[40px] px-4 py-2 rounded-full text-[12.5px] font-medium cursor-pointer transition-colors ${
              darkMode
                ? 'bg-[#1B2138] hover:bg-[#242C4A] text-white'
                : 'bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633]'
            }`}
          >
            {secondaryLabel}
          </button>
        )}
      </div>
    )}
  </div>
);

/* -------------------------------------------------------------------------- */
/* 3. Plain-Language Error & Recovery States                                  */
/* -------------------------------------------------------------------------- */
interface InlineErrorAlertProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}

export const InlineErrorAlert: React.FC<InlineErrorAlertProps> = ({
  message,
  actionLabel,
  onAction,
  onDismiss,
}) => (
  <div
    role="alert"
    className="rounded-[14px] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#991B1B]"
  >
    <span className="inline-flex items-start gap-2 min-w-0">
      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
      <span className="leading-snug">{message}</span>
    </span>
    <div className="flex items-center gap-2 shrink-0 ml-auto">
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-3 py-1 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[11.5px] font-semibold cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-[11.5px] font-medium text-[#991B1B] hover:underline cursor-pointer"
        >
          Dismiss
        </button>
      )}
    </div>
  </div>
);

interface ErrorStateCardProps {
  title?: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  darkMode?: boolean;
}

export const ErrorStateCard: React.FC<ErrorStateCardProps> = ({
  title = 'Unable to load right now',
  description,
  retryLabel = 'Try again',
  onRetry,
  secondaryLabel,
  onSecondary,
  darkMode = false,
}) => (
  <div
    role="alert"
    className={`rounded-[22px] border p-7 text-center space-y-3.5 ${
      darkMode
        ? 'bg-[#151A2C] border-[#7F1D1D]/60 text-white'
        : 'bg-white border-[#FECACA] text-[#0F1633]'
    }`}
  >
    <div className="w-11 h-11 rounded-full bg-[#FEE2E2] text-[#B91C1C] mx-auto flex items-center justify-center">
      <AlertTriangle className="w-5 h-5" />
    </div>
    <div className="space-y-1">
      <h3 className="text-[16px] font-semibold">{title}</h3>
      <p
        className={`text-[12.5px] max-w-sm mx-auto leading-relaxed ${
          darkMode ? 'text-white/65' : 'text-[#6E758A]'
        }`}
      >
        {description}
      </p>
    </div>
    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[40px] px-5 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {retryLabel}
        </button>
      )}
      {secondaryLabel && onSecondary && (
        <button
          type="button"
          onClick={onSecondary}
          className="min-h-[40px] px-4 py-2 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[12.5px] font-medium cursor-pointer"
        >
          {secondaryLabel}
        </button>
      )}
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* 4. Account Restrictions, Credits, Membership & Verification Notices        */
/* -------------------------------------------------------------------------- */
export type AccessRestrictionKind =
  | 'unverified'
  | 'restricted'
  | 'suspended'
  | 'pending-agent'
  | 'zero-credits'
  | 'inactive-membership';

interface AccessRestrictionBannerProps {
  kind: AccessRestrictionKind;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  darkMode?: boolean;
}

const DEFAULT_RESTRICTION_COPY: Record<
  AccessRestrictionKind,
  { title: string; description: string; tone: 'amber' | 'red' }
> = {
  unverified: {
    title: 'Verification required',
    description:
      'Complete phone or identity verification before connecting or submitting restricted actions.',
    tone: 'amber',
  },
  restricted: {
    title: 'Account partially restricted',
    description:
      'New requests or offers are temporarily limited while we review your account.',
    tone: 'amber',
  },
  suspended: {
    title: 'Account suspended',
    description:
      'Marketplace actions are paused on this account. Existing connections remain viewable.',
    tone: 'red',
  },
  'pending-agent': {
    title: 'Agent approval pending',
    description:
      'Your application is under review. Opportunity contact and offer tools unlock once approved.',
    tone: 'amber',
  },
  'zero-credits': {
    title: 'No connection credits left',
    description:
      'You can still browse and send offers, but accepting a buyer or seller connection requires 1 credit.',
    tone: 'amber',
  },
  'inactive-membership': {
    title: 'Membership inactive or expired',
    description:
      'Renew or activate a ZAVII plan to restore your daily connection allowance.',
    tone: 'amber',
  },
};

export const AccessRestrictionBanner: React.FC<AccessRestrictionBannerProps> = ({
  kind,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  darkMode = false,
}) => {
  const defaults = DEFAULT_RESTRICTION_COPY[kind];
  const isRed = defaults.tone === 'red';

  const containerCls = darkMode
    ? isRed
      ? 'bg-[#2A151B] border-[#7F1D1D] text-white'
      : 'bg-[#272013] border-[#78350F] text-white'
    : isRed
    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
    : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]';

  const iconEl =
    kind === 'suspended' ? (
      <Ban className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" />
    ) : kind === 'zero-credits' ? (
      <Coins className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" />
    ) : kind === 'inactive-membership' ? (
      <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" />
    ) : (
      <ShieldAlert
        className={`w-4 h-4 shrink-0 mt-0.5 ${
          isRed ? 'text-[#B91C1C]' : 'text-[#B45309]'
        }`}
      />
    );

  return (
    <div
      role="status"
      className={`rounded-[18px] border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${containerCls}`}
    >
      <div className="flex items-start gap-2.5 min-w-0 flex-1">
        {iconEl}
        <div className="text-[12.5px] leading-snug">
          <span className="font-semibold block">{title || defaults.title}</span>
          <span className={darkMode ? 'text-white/75' : 'opacity-90'}>
            {description || defaults.description}
          </span>
        </div>
      </div>

      {(actionLabel || secondaryLabel) && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {secondaryLabel && onSecondary && (
            <button
              type="button"
              onClick={onSecondary}
              className="px-3.5 py-1.5 rounded-full bg-white border border-[#DCE0EE] text-[#0F1633] text-[12px] font-medium hover:bg-[#F8F9FC] cursor-pointer"
            >
              {secondaryLabel}
            </button>
          )}
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="px-4 py-1.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12px] font-semibold cursor-pointer"
            >
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

interface AccessRestrictedCardProps {
  kind: AccessRestrictionKind;
  title?: string;
  description?: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export const AccessRestrictedCard: React.FC<AccessRestrictedCardProps> = ({
  kind,
  title,
  description,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}) => {
  const defaults = DEFAULT_RESTRICTION_COPY[kind];
  const isRed = defaults.tone === 'red';

  return (
    <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-6 sm:p-7 text-center space-y-4">
      <div
        className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center ${
          isRed
            ? 'bg-[#FEE2E2] text-[#B91C1C]'
            : 'bg-[#FEF3C7] text-[#B45309]'
        }`}
      >
        {kind === 'suspended' ? (
          <Ban className="w-5 h-5" />
        ) : (
          <Lock className="w-5 h-5" />
        )}
      </div>
      <div className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[#0F1633]">
          {title || defaults.title}
        </h2>
        <p className="text-[13px] text-[#6E758A] max-w-md mx-auto leading-relaxed">
          {description || defaults.description}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={onPrimary}
          className="min-h-[42px] px-5 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold cursor-pointer"
        >
          {primaryLabel}
        </button>
        {secondaryLabel && onSecondary && (
          <button
            type="button"
            onClick={onSecondary}
            className="min-h-[42px] px-5 py-2 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[13px] font-medium cursor-pointer"
          >
            {secondaryLabel}
          </button>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Unavailable / Deleted / Expired Record Recovery Card                    */
/* -------------------------------------------------------------------------- */
interface UnavailableContentCardProps {
  title: string;
  description: string;
  backLabel: string;
  onBack: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export const UnavailableContentCard: React.FC<UnavailableContentCardProps> = ({
  title,
  description,
  backLabel,
  onBack,
  secondaryLabel,
  onSecondary,
}) => (
  <div className="max-w-xl mx-auto bg-white rounded-[22px] border border-[#E7EAF2] p-6 sm:p-7 text-center space-y-4">
    <div className="w-11 h-11 rounded-full bg-[#F3F5F8] text-[#0F1633] mx-auto flex items-center justify-center border border-[#E7EAF2]">
      <FileQuestion className="w-5 h-5" />
    </div>
    <div className="space-y-1">
      <h2 className="text-[17px] font-semibold text-[#0F1633]">{title}</h2>
      <p className="text-[13px] text-[#6E758A] max-w-md mx-auto leading-relaxed">
        {description}
      </p>
    </div>
    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[42px] px-5 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        {backLabel}
      </button>
      {secondaryLabel && onSecondary && (
        <button
          type="button"
          onClick={onSecondary}
          className="min-h-[42px] px-4 py-2 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[13px] font-medium cursor-pointer"
        >
          {secondaryLabel}
        </button>
      )}
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* 6. Dev / Prototype-Only State Preview Control (Hidden in Production)       */
/* -------------------------------------------------------------------------- */
// PHASE 2 (Zo): Remove preview trigger once live API loading and error states are active.
export const isStatePreviewEnabled = (): boolean =>
  import.meta.env.DEV ||
  (typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).has('previewStates'));

interface DevStatePreviewMenuProps {
  onPreviewLoading: () => void;
  onPreviewError: () => void;
  onReset: () => void;
  size?: 'sm' | 'md';
}

export const DevStatePreviewMenu: React.FC<DevStatePreviewMenuProps> = ({
  onPreviewLoading,
  onPreviewError,
  onReset,
  size = 'sm',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!isStatePreviewEnabled()) return null;

  const btnHeight = size === 'md' ? 'h-9 px-3 text-[12px]' : 'h-7 px-2.5 text-[11.5px]';

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Preview loading and error states"
        title="Preview states (dev only)"
        className={`${btnHeight} rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] border border-[#DCE0EE] text-[#4C5570] hover:text-[#0F1633] font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors`}
      >
        <SlidersHorizontal className="w-3 h-3 shrink-0" />
        <span className="hidden sm:inline">Preview</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-1.5 w-40 rounded-[16px] bg-white border border-[#E7EAF2] shadow-lg p-1.5 z-50"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onPreviewLoading();
            }}
            className="w-full px-2.5 py-1.5 rounded-[10px] text-left text-[12px] font-medium text-[#0F1633] hover:bg-[#F3F5F8] flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#4C5570]" />
            Loading
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onPreviewError();
            }}
            className="w-full px-2.5 py-1.5 rounded-[10px] text-left text-[12px] font-medium text-[#B91C1C] hover:bg-[#FEF2F2] flex items-center gap-2 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Load error
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onReset();
            }}
            className="w-full px-2.5 py-1.5 rounded-[10px] text-left text-[12px] font-medium text-[#4C5570] hover:bg-[#F3F5F8] hover:text-[#0F1633] flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retry / Reset
          </button>
        </div>
      )}
    </div>
  );
};

