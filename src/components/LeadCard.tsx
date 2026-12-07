import React from 'react';
import { Bookmark, Car, ShieldCheck } from 'lucide-react';
import { OpportunityRequest } from '../types/leads';

export interface UniformRequestCardProps {
  title: string;
  badgeText: string;
  badgeHighlight?: boolean;
  headerAction?: React.ReactNode;
  leftPrimary: string;
  leftLabel: string;
  leftSecondary: string;
  centerValue: string;
  centerLabel: string;
  rightPrimary: string;
  rightLabel: string;
  rightSecondary: string;
  verified?: boolean;
  verifiedLabel?: string;
  footerBold: string;
  onFooterBoldClick?: () => void;
  footerMuted?: string;
  ctaLabel: string;
  ctaHighlight?: boolean;
  onCtaClick?: () => void;
  secondaryAction?: React.ReactNode;
}

export function formatCompactKwacha(value: string): string {
  return value.replace(
    /\bK\s*(\d{1,3}(?:,\d{3})+|\d{4,})(?:\.\d+)?/gi,
    (_match, rawDigits: string) => {
      const numeric = Number(rawDigits.replace(/,/g, ''));
      if (!Number.isFinite(numeric) || numeric < 1000) {
        return `K${rawDigits}`;
      }
      if (numeric >= 1_000_000) {
        const millions = Math.round((numeric / 1_000_000) * 10) / 10;
        const formatted = Number.isInteger(millions)
          ? String(millions)
          : millions.toFixed(1).replace(/\.0$/, '');
        return `K${formatted}m`;
      }
      const thousands = Math.round((numeric / 1_000) * 10) / 10;
      const formatted = Number.isInteger(thousands)
        ? String(thousands)
        : thousands.toFixed(1).replace(/\.0$/, '');
      return `K${formatted}k`;
    }
  );
}

export const UniformRequestCard: React.FC<UniformRequestCardProps> = ({
  title,
  badgeText,
  badgeHighlight = true,
  headerAction,
  leftPrimary,
  leftLabel,
  leftSecondary,
  centerValue,
  centerLabel,
  rightPrimary,
  rightLabel,
  rightSecondary,
  verified = false,
  verifiedLabel = 'Verified',
  footerBold,
  onFooterBoldClick,
  footerMuted,
  ctaLabel,
  ctaHighlight = false,
  onCtaClick,
  secondaryAction,
}) => {
  const compactBadgeText = formatCompactKwacha(badgeText);
  const compactLeftPrimary = formatCompactKwacha(leftPrimary);
  const compactRightPrimary = formatCompactKwacha(rightPrimary);

  return (
    <article className="bg-white rounded-[20px] border border-[#E7EAF2] shadow-[0_1px_3px_rgba(15,22,51,0.03)] px-4 py-4 sm:px-6 sm:py-5 transition-shadow duration-200 hover:shadow-[0_4px_16px_rgba(15,22,51,0.06)]">
      {/* Top Row: Car Icon + Title + Pill Badge */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Car className="w-[15px] h-[15px] text-[#0F1633] shrink-0" strokeWidth={1.8} />
          <h3 className="text-[13.5px] sm:text-[14px] font-medium text-[#0F1633] truncate">
            {title}
          </h3>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {headerAction}
          <span
            className={`inline-flex items-center px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-[11.5px] font-semibold tabular-nums whitespace-nowrap shrink-0 ${
              badgeHighlight
                ? 'bg-[#66F7C2] text-[#0F1633]'
                : 'bg-[#D8DCEC] text-[#0F1633]'
            }`}
          >
            <span className="sm:hidden">{compactBadgeText}</span>
            <span className="hidden sm:inline">{badgeText}</span>
          </span>
        </div>
      </div>

      {/* Middle Row: Left Metric — Curved Dashed Arc — Right Metric */}
      <div className="mt-4 mb-4 grid grid-cols-[minmax(0,1fr)_minmax(72px,130px)_minmax(0,1fr)] items-center gap-2.5 sm:gap-5">
        {/* Left */}
        <div className="min-w-0">
          <div className="text-[20px] sm:text-[26px] leading-tight font-medium tracking-[-0.02em] text-[#0F1633] tabular-nums truncate">
            <span className="sm:hidden">{compactLeftPrimary}</span>
            <span className="hidden sm:inline">{leftPrimary}</span>
          </div>
          <div className="text-[11px] text-[#6E758A] mt-0.5 truncate">{leftLabel}</div>
          <div className="text-[11.5px] font-medium text-[#0F1633] mt-0.5 truncate">
            {leftSecondary}
          </div>
        </div>

        {/* Center: Curved Dashed Arc with Car Icon */}
        <div className="flex flex-col items-center justify-center px-1">
          <div className="relative w-full max-w-[130px] h-7 flex items-center justify-center">
            <svg
              viewBox="0 0 140 32"
              fill="none"
              className="w-full h-7 overflow-visible"
              aria-hidden="true"
            >
              <path
                d="M 6 26 Q 70 -2 134 26"
                stroke="#B8C0D4"
                strokeWidth="1.3"
                strokeDasharray="3.5 3.5"
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 bg-white px-1.5 flex items-center justify-center">
              <Car className="w-3.5 h-3.5 text-[#0F1633]" strokeWidth={1.8} />
            </span>
          </div>
          <div className="text-[11.5px] font-medium text-[#0F1633] tabular-nums -mt-1 text-center whitespace-nowrap">
            {centerValue}
          </div>
          <div className="text-[10.5px] text-[#6E758A] text-center whitespace-nowrap">
            {centerLabel}
          </div>
        </div>

        {/* Right */}
        <div className="text-right min-w-0">
          <div className="text-[20px] sm:text-[26px] leading-tight font-medium tracking-[-0.02em] text-[#0F1633] tabular-nums truncate">
            <span className="sm:hidden">{compactRightPrimary}</span>
            <span className="hidden sm:inline">{rightPrimary}</span>
          </div>
          <div className="text-[11px] text-[#6E758A] mt-0.5 truncate">{rightLabel}</div>
          <div className="text-[11.5px] font-medium text-[#0F1633] mt-0.5 truncate">
            {rightSecondary}
          </div>
        </div>
      </div>

      {/* Bottom Row: Compact Verified Shield + Meta + CTA */}
      <div className="pt-3 border-t border-[#F0F2F7] flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-[11.5px] min-w-0">
          {verified && (
            <span
              className="relative group/verified inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#E8FAF3] text-[#118C5B] shrink-0 cursor-default"
              title={verifiedLabel}
              aria-label={verifiedLabel}
            >
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2.2} />
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-0.5 rounded-md bg-[#0F1633] text-white text-[10.5px] font-medium whitespace-nowrap opacity-0 group-hover/verified:opacity-100 transition-opacity duration-150 shadow-sm z-10"
              >
                {verifiedLabel}
              </span>
            </span>
          )}
          {onFooterBoldClick ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFooterBoldClick();
              }}
              className="font-semibold text-[#0F1633] hover:text-[#118C5B] hover:underline truncate cursor-pointer text-left"
              title={`View ${footerBold} business profile`}
            >
              {footerBold}
            </button>
          ) : (
            <span className="font-semibold text-[#0F1633] truncate">{footerBold}</span>
          )}
          {footerMuted && (
            <>
              <span className="text-[#8E95A8] shrink-0" aria-hidden="true">
                ·
              </span>
              <span className="text-[#6E758A] whitespace-nowrap shrink-0">
                {footerMuted}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {secondaryAction}
          {onCtaClick ? (
            <button
              type="button"
              onClick={onCtaClick}
              className={`px-5 py-2 rounded-full text-[12px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633] ${
                ctaHighlight
                  ? 'bg-[#66F7C2] text-[#0F1633] hover:bg-[#52ebb2]'
                  : 'bg-[#0F1633] text-white hover:bg-[#1B254F]'
              }`}
            >
              {ctaLabel}
            </button>
          ) : (
            <span
              className={`px-5 py-2 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 ${
                ctaHighlight
                  ? 'bg-[#66F7C2] text-[#0F1633]'
                  : 'bg-[#EEF0F6] text-[#0F1633]'
              }`}
            >
              {ctaLabel}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

interface LeadCardProps {
  opportunity: OpportunityRequest;
  hasOffer: boolean;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  onViewOpportunity: (opportunity: OpportunityRequest) => void;
}

export const LeadCard: React.FC<LeadCardProps> = ({
  opportunity,
  hasOffer,
  isSaved = false,
  onToggleSave,
  onViewOpportunity,
}) => {
  const isSeller = opportunity.direction === 'seller';
  const status = opportunity.status || 'Active';
  const isInactive = status !== 'Active';

  const badgeFeeLabel =
    opportunity.feeDisplay === 'Not specified' ||
    opportunity.feeDisplay === 'None'
      ? 'Open terms'
      : opportunity.feeDisplay === 'Negotiable'
      ? 'Negotiable'
      : `${opportunity.feeDisplay} fee`;

  return (
    <UniformRequestCard
      title={opportunity.title}
      badgeText={
        isInactive
          ? status
          : opportunity.approachingExpiry
          ? 'Expiring soon'
          : badgeFeeLabel
      }
      badgeHighlight={!isInactive && !opportunity.approachingExpiry}
      headerAction={
        onToggleSave ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(opportunity.id);
            }}
            aria-label={isSaved ? 'Remove saved opportunity' : 'Save opportunity'}
            aria-pressed={isSaved}
            title={isSaved ? 'Saved' : 'Save opportunity'}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#E8FAF3] text-[#118C5B]'
                : 'text-[#8E95A8] hover:text-[#0F1633] hover:bg-[#F3F5F8]'
            }`}
          >
            <Bookmark
              className="w-3.5 h-3.5"
              strokeWidth={2}
              fill={isSaved ? '#118C5B' : 'none'}
            />
          </button>
        ) : undefined
      }
      leftPrimary={opportunity.budgetDisplay}
      leftLabel={isSeller ? 'Asking price' : 'Buyer budget'}
      leftSecondary={opportunity.yearLabel}
      centerValue={
        isInactive
          ? status
          : opportunity.expiresAtLabel || `${opportunity.timeframeDays} days`
      }
      centerLabel={isInactive ? 'Status' : isSeller ? 'To sell' : 'To source'}
      rightPrimary={opportunity.feeDisplay}
      rightLabel="Compensation"
      rightSecondary={opportunity.termsSummary}
      verified
      verifiedLabel="Verified"
      footerBold={opportunity.location}
      footerMuted={isSeller ? 'Seller request' : 'Buyer request'}
      ctaLabel={
        isInactive
          ? 'View details'
          : hasOffer
          ? 'Offer sent'
          : 'View request'
      }
      ctaHighlight={!isInactive && hasOffer}
      onCtaClick={() => onViewOpportunity(opportunity)}
    />
  );
};
