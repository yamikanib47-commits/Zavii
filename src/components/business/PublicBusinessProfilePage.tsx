import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Flag,
  Lock,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  BusinessVerificationBadgeDetail,
  OpportunityRequest,
  PerformanceRatingLabel,
  ProfileReportSubmission,
  PublicBusinessProfileData,
} from '../../types/leads';
import {
  getPublicRequestsForBusiness,
  VERIFICATION_SCOPE_DISCLOSURE,
} from '../../data/businessProfiles';
import { UniformRequestCard } from '../LeadCard';
import { CardListSkeleton, EmptyStateCard } from '../feedback/StatePrimitives';
import { ReportProfileModal } from './ReportProfileModal';

type PublicProfileTab = 'overview' | 'requests' | 'offers';

interface PublicBusinessProfilePageProps {
  profile: PublicBusinessProfileData;
  opportunities: OpportunityRequest[];
  isOwnProfile?: boolean;
  isPreviewMode?: boolean;
  connectLabel?: string;
  onBack: () => void;
  onConnect?: (profile: PublicBusinessProfileData) => void;
  onEditProfile?: () => void;
  onSelectOpportunity?: (opportunity: OpportunityRequest) => void;
  onSubmitReport?: (submission: ProfileReportSubmission) => void;
}

const PERFORMANCE_TEXT_STYLES: Record<PerformanceRatingLabel, string> = {
  Excellent: 'text-[#118C5B]',
  Good: 'text-[#0F1633]',
  Average: 'text-[#B45309]',
  'Needs Improvement': 'text-[#B91C1C]',
};

const PERFORMANCE_BAR_WIDTH: Record<PerformanceRatingLabel, string> = {
  Excellent: 'w-full bg-[#118C5B]',
  Good: 'w-4/5 bg-[#0F1633]',
  Average: 'w-3/5 bg-[#D97706]',
  'Needs Improvement': 'w-2/5 bg-[#DC2626]',
};

export const PublicBusinessProfilePage: React.FC<
  PublicBusinessProfilePageProps
> = ({
  profile,
  opportunities,
  isOwnProfile = false,
  isPreviewMode = false,
  connectLabel = 'Connect',
  onBack,
  onConnect,
  onEditProfile,
  onSelectOpportunity,
  onSubmitReport,
}) => {
  const [activeTab, setActiveTab] = useState<PublicProfileTab>('overview');
  const [isTabLoading, setIsTabLoading] = useState(false);
  const [selectedBadgeKey, setSelectedBadgeKey] = useState<
    'identity' | 'business' | 'dealership' | null
  >(null);
  const [reportTrigger, setReportTrigger] = useState<
    'profile' | 'suspicious_activity' | null
  >(null);

  const badgeList: BusinessVerificationBadgeDetail[] = [
    profile.verificationBadges.identity,
    profile.verificationBadges.business,
    ...(profile.classification === 'DEALERSHIP'
      ? [profile.verificationBadges.dealership]
      : []),
  ];

  const activeBadge =
    badgeList.find((b) => b.key === selectedBadgeKey) || null;

  const primaryName = profile.displayName || profile.businessName;
  const secondaryBusinessName =
    profile.businessName &&
    profile.businessName.trim().toLowerCase() !== primaryName.trim().toLowerCase()
      ? profile.businessName
      : null;

  const initials = (profile.businessName || profile.displayName || 'ZB')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const businessRequests = useMemo(
    () => getPublicRequestsForBusiness(profile.businessName, opportunities),
    [profile.businessName, opportunities]
  );

  const publicOffers = profile.publicOffers || [];

  const handleSwitchTab = (nextTab: PublicProfileTab) => {
    if (nextTab === activeTab) return;
    setActiveTab(nextTab);
    if (nextTab === 'requests' || nextTab === 'offers') {
      setIsTabLoading(true);
      window.setTimeout(() => setIsTabLoading(false), 160);
    }
  };

  const experienceDimensions = profile.peoplesExperience.scores
    ? [
        {
          label: 'Honesty & Transparency',
          value: profile.peoplesExperience.scores.honestyTransparency,
        },
        {
          label: 'Professionalism',
          value: profile.peoplesExperience.scores.professionalism,
        },
        {
          label: 'Reliability',
          value: profile.peoplesExperience.scores.reliability,
        },
        {
          label: 'Fairness',
          value: profile.peoplesExperience.scores.fairness,
        },
        {
          label: 'Overall Experience',
          value: profile.peoplesExperience.scores.overallExperience,
        },
      ]
    : [];

  const zaviiPerformanceIndicators = [
    profile.zaviiPerformance.responsiveness,
    profile.zaviiPerformance.activity,
    profile.zaviiPerformance.offerAccuracy,
    profile.zaviiPerformance.connectionReliability,
    profile.zaviiPerformance.platformConduct,
  ];

  const businessDetailRows: { label: string; value: string }[] = [
    { label: 'Classification', value: profile.classificationLabel },
    ...(profile.classification === 'INDEPENDENT_AGENT'
      ? [
          {
            label: 'Operating mode',
            value:
              profile.operatingMode === 'representing_business'
                ? 'Representing a vehicle business'
                : 'Independent agent',
          },
          ...(profile.experienceDuration
            ? [{ label: 'Experience', value: profile.experienceDuration }]
            : []),
        ]
      : []),
    ...(profile.classification === 'DEALERSHIP'
      ? [
          ...(profile.dealershipLocation
            ? [{ label: 'Showroom', value: profile.dealershipLocation }]
            : []),
          ...(profile.dealershipKind
            ? [
                {
                  label: 'Dealership type',
                  value:
                    profile.dealershipKind === 'authorised'
                      ? 'Authorised dealership'
                      : 'Independent dealership',
                },
              ]
            : []),
        ]
      : []),
    ...(profile.classification === 'OTHER'
      ? [
          ...(profile.otherBusinessDescription
            ? [{ label: 'Focus', value: profile.otherBusinessDescription }]
            : []),
          ...(profile.otherServices && profile.otherServices.length > 0
            ? [{ label: 'Services', value: profile.otherServices.join(' · ') }]
            : []),
        ]
      : []),
    {
      label: 'Location',
      value: `${profile.primaryCity}, ${profile.primaryProvince}`,
    },
    ...(profile.areasServed.length > 0
      ? [{ label: 'Areas served', value: profile.areasServed.join(', ') }]
      : []),
    ...(profile.availabilityDays.length > 0 || profile.availabilityWindow
      ? [
          {
            label: 'Availability',
            value: `${profile.availabilityDays.join(', ')}${
              profile.availabilityWindow ? ` · ${profile.availabilityWindow}` : ''
            }`,
          },
        ]
      : []),
    { label: 'Member since', value: profile.platformActivity.activeSinceLabel },
  ];

  const specialisations = [
    ...profile.vehicleCategories,
    ...profile.vehicleMakes,
  ];

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#0F1633] flex flex-col">
      {/* Minimal Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E7EAF2]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] inline-flex items-center gap-2 pr-3 text-[13.5px] font-semibold text-[#0F1633] hover:text-[#118C5B] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <span className="text-[13.5px] font-semibold text-[#0F1633] truncate">
            {isPreviewMode ? 'Public Profile Preview' : primaryName}
          </span>

          <div className="min-w-[60px] flex justify-end shrink-0">
            {isOwnProfile && onEditProfile ? (
              <button
                type="button"
                onClick={onEditProfile}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#118C5B] hover:text-[#0F1633] cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            ) : !isOwnProfile && onSubmitReport ? (
              <button
                type="button"
                onClick={() => setReportTrigger('profile')}
                aria-label="Report profile"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-end text-[#6E758A] hover:text-[#991B1B] cursor-pointer"
              >
                <Flag className="w-4 h-4" />
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5">
        {isPreviewMode && (
          <div className="rounded-[16px] bg-[#0F1633] text-white px-4 py-2.5 text-[12.5px] flex items-center justify-between gap-3">
            <span>Previewing your live public Business profile.</span>
            {onEditProfile && (
              <button
                type="button"
                onClick={onEditProfile}
                className="font-semibold text-[#66F7C2] hover:underline shrink-0 cursor-pointer"
              >
                Edit details
              </button>
            )}
          </div>
        )}

        {profile.isRestricted && (
          <div className="rounded-[16px] bg-[#FEF3C7] border border-[#FDE68A] px-4 py-3 flex items-start gap-2.5 text-[12.5px] text-[#92400E]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Account under review · </span>
              <span>
                {profile.restrictionReason ||
                  'New connections paused pending verification.'}
              </span>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* COMPACT PROFILE HEADER (Reference 2 structure, Zavii identity)   */}
        {/* ================================================================ */}
        <section className="bg-white rounded-[24px] border border-[#E7EAF2] p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={primaryName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-[#DCE0EE] shrink-0"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#0F1633] text-white text-[20px] sm:text-[22px] font-semibold flex items-center justify-center shrink-0">
                  {initials}
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1633] leading-tight truncate">
                    {primaryName}
                  </h1>
                  {profile.verificationBadges.identity.state === 'verified' && (
                    <ShieldCheck
                      className="w-4 h-4 text-[#118C5B] shrink-0"
                      strokeWidth={2.2}
                    />
                  )}
                </div>

                {secondaryBusinessName && (
                  <div className="text-[14px] font-medium text-[#353D56] truncate">
                    {secondaryBusinessName}
                  </div>
                )}

                <div className="text-[12.5px] text-[#6E758A] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-medium text-[#0F1633]">
                    {profile.classificationLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {profile.primaryCity}, {profile.primaryProvince}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#0F1633]">
                    <Award className="w-3.5 h-3.5 text-[#118C5B]" />
                    {profile.rank}
                  </span>
                </div>
              </div>
            </div>

            {/* Primary Actions (Max 2, zero social actions) */}
            <div className="flex items-center gap-2.5 sm:shrink-0">
              {isOwnProfile ? (
                <button
                  type="button"
                  onClick={onEditProfile}
                  className="flex-1 sm:flex-initial min-h-[44px] px-5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit Profile
                </button>
              ) : (
                <button
                  type="button"
                  disabled={Boolean(profile.isRestricted) || !onConnect}
                  onClick={() => onConnect?.(profile)}
                  className="flex-1 sm:flex-initial min-h-[44px] px-6 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold inline-flex items-center justify-center cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {connectLabel}
                </button>
              )}

              {!isOwnProfile && onSubmitReport && (
                <button
                  type="button"
                  onClick={() => setReportTrigger('profile')}
                  className="min-h-[44px] px-4 rounded-full bg-white border border-[#DCE0EE] hover:border-[#0F1633] text-[#0F1633] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Flag className="w-3.5 h-3.5 text-[#6E758A]" />
                  <span>Report</span>
                </button>
              )}
            </div>
          </div>

          {/* 3-Column Metrics Strip */}
          <div className="grid grid-cols-3 divide-x divide-[#E7EAF2] border-y border-[#F0F2F7] py-3.5 text-center">
            <div className="px-2">
              <div className="text-[18px] sm:text-[20px] font-semibold text-[#0F1633] tabular-nums">
                {profile.successfulOffersCount}
              </div>
              <div className="text-[11.5px] text-[#6E758A] mt-0.5">
                Successful Offers
              </div>
            </div>
            <div className="px-2">
              <div className="text-[18px] sm:text-[20px] font-semibold text-[#0F1633] tabular-nums">
                {profile.platformActivity.confirmedTransactionsCount}
              </div>
              <div className="text-[11.5px] text-[#6E758A] mt-0.5">
                Confirmed Deals
              </div>
            </div>
            <div className="px-2">
              <div className="text-[18px] sm:text-[20px] font-semibold text-[#0F1633] tabular-nums">
                {profile.peoplesExperience.hasSufficientData &&
                profile.peoplesExperience.scores
                  ? `${profile.peoplesExperience.scores.overallExperience.toFixed(1)} / 5`
                  : 'Building'}
              </div>
              <div className="text-[11.5px] text-[#6E758A] mt-0.5">
                Experience
              </div>
            </div>
          </div>

          {/* Verification Checks (Interactive tap-for-scope, strictly separate from Rank & Reputation) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="text-[12px] font-medium text-[#6E758A]">
                Verified by Zavii:
              </span>
              {badgeList.map((badge) => {
                const selected = selectedBadgeKey === badge.key;
                const isVerified = badge.state === 'verified';
                const isPending = badge.state === 'pending';

                return (
                  <button
                    key={badge.key}
                    type="button"
                    onClick={() =>
                      setSelectedBadgeKey(selected ? null : badge.key)
                    }
                    className={`min-h-[36px] inline-flex items-center gap-1.5 text-[12.5px] font-medium cursor-pointer transition-colors ${
                      selected
                        ? 'text-[#0F1633] underline underline-offset-4'
                        : isVerified
                        ? 'text-[#118C5B] hover:text-[#0B3B2E]'
                        : isPending
                        ? 'text-[#92400E]'
                        : 'text-[#8E95A8]'
                    }`}
                  >
                    {isVerified ? (
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    ) : isPending ? (
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border border-current inline-flex items-center justify-center text-[9px] shrink-0">
                        –
                      </span>
                    )}
                    <span>
                      {badge.label}
                      {!isVerified && (isPending ? ' (Pending)' : ' (Unchecked)')}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeBadge && (
              <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] px-3.5 py-2.5 text-[12px] text-[#4C5570] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <span>
                  <strong className="text-[#0F1633]">{activeBadge.label}:</strong>{' '}
                  {activeBadge.scopeSummary} — {activeBadge.detailNote}
                </span>
                <span className="text-[11px] text-[#8E95A8] shrink-0">
                  {VERIFICATION_SCOPE_DISCLOSURE.split('.')[0]}.
                </span>
              </div>
            )}
          </div>
        </section>

        {/* ================================================================ */}
        {/* CLEAN PROFILE NAVIGATION (Overview | Requests | Offers)          */}
        {/* ================================================================ */}
        <nav
          role="tablist"
          aria-label="Business profile sections"
          className="bg-white rounded-[18px] border border-[#E7EAF2] px-3 sm:px-5 grid grid-cols-3"
        >
          {(
            [
              { id: 'overview', label: 'Overview', count: null },
              {
                id: 'requests',
                label: 'Requests',
                count: businessRequests.length,
              },
              {
                id: 'offers',
                label: 'Offers',
                count: publicOffers.length,
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitchTab(tab.id)}
                className={`relative min-h-[48px] px-2 text-[13.5px] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'font-semibold text-[#0F1633]'
                    : 'font-medium text-[#6E758A] hover:text-[#0F1633]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== null && tab.count > 0 && (
                  <span className="text-[11.5px] font-medium text-[#6E758A] tabular-nums">
                    ({tab.count})
                  </span>
                )}
                {active && (
                  <span className="absolute bottom-0 left-4 right-4 h-[2px] bg-[#0F1633] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* ================================================================ */}
        {/* TAB PANELS                                                       */}
        {/* ================================================================ */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-5 items-start">
            {/* LEFT COLUMN: TWO DISTINCT REPUTATION DIMENSIONS */}
            <div className="space-y-5">
              {/* A. People's Experience */}
              <section className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[15.5px] font-semibold text-[#0F1633]">
                      People&apos;s Experience
                    </h2>
                    <p className="text-[12px] text-[#6E758A] mt-0.5">
                      How buyers and sellers rated dealing with them
                    </p>
                  </div>

                  {profile.peoplesExperience.hasSufficientData &&
                  profile.peoplesExperience.scores ? (
                    <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#118C5B] tabular-nums">
                      <Star className="w-4 h-4 fill-[#118C5B]" />
                      <span>
                        {profile.peoplesExperience.scores.overallExperience.toFixed(
                          1
                        )}{' '}
                        / 5
                      </span>
                      <span className="text-[#6E758A] font-medium">
                        ({profile.peoplesExperience.contributingCount})
                      </span>
                    </div>
                  ) : (
                    <span className="text-[12px] font-semibold text-[#4C5570]">
                      Building Reputation
                    </span>
                  )}
                </div>

                {profile.peoplesExperience.hasSufficientData &&
                profile.peoplesExperience.scores ? (
                  <>
                    <div className="divide-y divide-[#F0F2F7]">
                      {experienceDimensions.map((dim) => (
                        <div
                          key={dim.label}
                          className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                        >
                          <span className="text-[13px] text-[#353D56] min-w-[155px]">
                            {dim.label}
                          </span>
                          <div className="flex-1 max-w-[160px] h-1.5 rounded-full bg-[#EEF0F6] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#118C5B]"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.round((dim.value / 5) * 100)
                                )}%`,
                              }}
                            />
                          </div>
                          <span className="text-[13px] font-semibold text-[#0F1633] tabular-nums w-8 text-right">
                            {dim.value.toFixed(1)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {profile.peoplesExperience.recentFeedback.length > 0 && (
                      <div className="pt-4 border-t border-[#F0F2F7] space-y-3">
                        <div className="text-[12px] font-semibold text-[#6E758A]">
                          Recent Feedback
                        </div>
                        <div className="divide-y divide-[#F0F2F7]">
                          {profile.peoplesExperience.recentFeedback.map((fb) => (
                            <div
                              key={fb.id}
                              className="py-3 first:pt-0 last:pb-0 space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2 text-[12px]">
                                <span className="font-semibold text-[#0F1633]">
                                  {fb.authorLabel}
                                </span>
                                <span className="inline-flex items-center gap-1 font-semibold text-[#118C5B] tabular-nums">
                                  <Star className="w-3 h-3 fill-[#118C5B]" />
                                  {fb.rating.toFixed(1)}
                                </span>
                              </div>
                              <p className="text-[13px] text-[#353D56] leading-snug">
                                &ldquo;{fb.comment}&rdquo;
                              </p>
                              <div className="text-[11px] text-[#8E95A8]">
                                {fb.contextLabel} · {fb.dateLabel}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-[12.5px] text-[#6E758A] pt-1">
                    Ratings appear after 3 verified buyer or seller reviews.
                  </p>
                )}
              </section>

              {/* B. Zavii Performance (Visually distinct platform-behaviour signals) */}
              <section className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[15.5px] font-semibold text-[#0F1633]">
                      Zavii Performance
                    </h2>
                    <p className="text-[12px] text-[#6E758A] mt-0.5">
                      Observable platform behaviour
                    </p>
                  </div>

                  <span className="text-[12px] font-semibold text-[#4C5570]">
                    {profile.zaviiPerformance.hasSufficientData
                      ? 'Active record'
                      : 'Building record'}
                  </span>
                </div>

                <div className="divide-y divide-[#F0F2F7]">
                  {zaviiPerformanceIndicators.map((indicator) => (
                    <div
                      key={indicator.id}
                      className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-[#0F1633]">
                          {indicator.label}
                        </div>
                        <div className="text-[11.5px] text-[#6E758A] truncate">
                          {indicator.summaryText}
                        </div>
                      </div>

                      <div className="shrink-0 text-right space-y-1">
                        {indicator.hasData && indicator.rating ? (
                          <>
                            <div
                              className={`text-[12.5px] font-semibold whitespace-nowrap ${
                                PERFORMANCE_TEXT_STYLES[indicator.rating]
                              }`}
                            >
                              {indicator.rating}
                            </div>
                            <div className="w-16 h-1 rounded-full bg-[#EEF0F6] ml-auto overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  PERFORMANCE_BAR_WIDTH[indicator.rating]
                                }`}
                              />
                            </div>
                          </>
                        ) : (
                          <span className="text-[12px] font-medium text-[#8E95A8] whitespace-nowrap">
                            Building
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#F0F2F7] flex items-center gap-2 text-[11.5px] text-[#6E758A]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#118C5B] shrink-0" />
                  <span>
                    Unavailable cars or open disputes do not auto-penalise standing.
                  </span>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN: BUSINESS INFO & TRUST PRIVACY */}
            <aside className="space-y-4 lg:sticky lg:top-20">
              <section className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
                <h2 className="text-[15.5px] font-semibold text-[#0F1633]">
                  Business Details
                </h2>

                {(profile.about || isOwnProfile) && (
                  <p className="text-[13px] text-[#353D56] leading-relaxed pb-3 border-b border-[#F0F2F7]">
                    {profile.about || (
                      <span className="text-[#8E95A8] italic">
                        Add a short About summary in Business Profile.
                      </span>
                    )}
                  </p>
                )}

                <dl className="divide-y divide-[#F0F2F7] text-[13px]">
                  {businessDetailRows.map((row) => (
                    <div
                      key={row.label}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                    >
                      <dt className="text-[#6E758A] shrink-0">{row.label}</dt>
                      <dd className="font-medium text-[#0F1633] text-right">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                {specialisations.length > 0 && (
                  <div className="pt-3 border-t border-[#F0F2F7] space-y-1.5">
                    <div className="text-[12px] text-[#6E758A]">
                      Specialisations
                    </div>
                    <div className="text-[13px] font-medium text-[#0F1633]">
                      {specialisations.join(' · ')}
                    </div>
                  </div>
                )}
              </section>

              <section className="bg-white rounded-[18px] border border-[#E7EAF2] p-4 space-y-2.5">
                <div className="flex items-start gap-2 text-[12px] text-[#4C5570]">
                  <Lock className="w-3.5 h-3.5 text-[#0F1633] shrink-0 mt-0.5" />
                  <span>
                    Phone &amp; WhatsApp stay private until you accept and connect.
                  </span>
                </div>

                {!isOwnProfile && onSubmitReport && (
                  <button
                    type="button"
                    onClick={() => setReportTrigger('suspicious_activity')}
                    className="w-full min-h-[40px] px-3.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[12px] font-semibold text-[#991B1B] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Report Suspicious Activity
                  </button>
                )}
              </section>
            </aside>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="max-w-3xl space-y-3.5">
            {isTabLoading ? (
              <CardListSkeleton count={2} />
            ) : businessRequests.length === 0 ? (
              <EmptyStateCard
                icon={<FileText className="w-5 h-5" />}
                title="No active requests"
                description={`${profile.businessName} has no open vehicle requests right now.`}
                primaryLabel="View Overview"
                onPrimary={() => setActiveTab('overview')}
              />
            ) : (
              businessRequests.map((req) => (
                <UniformRequestCard
                  key={req.id}
                  title={req.title}
                  badgeText={
                    req.status && req.status !== 'Active'
                      ? req.status
                      : `${req.feeDisplay} fee`
                  }
                  badgeHighlight={!req.status || req.status === 'Active'}
                  leftPrimary={req.budgetDisplay}
                  leftLabel={
                    req.direction === 'seller' ? 'Asking price' : 'Buyer budget'
                  }
                  leftSecondary={req.yearLabel}
                  centerValue={req.expiresAtLabel || `${req.timeframeDays} days`}
                  centerLabel={req.direction === 'seller' ? 'To sell' : 'To source'}
                  rightPrimary={req.feeDisplay}
                  rightLabel="Commission"
                  rightSecondary={req.termsSummary}
                  verified={
                    profile.verificationBadges.identity.state === 'verified'
                  }
                  verifiedLabel="Verified Business"
                  footerBold={req.location}
                  footerMuted={
                    req.direction === 'seller' ? 'Seller request' : 'Buyer request'
                  }
                  ctaLabel={onSelectOpportunity ? 'View request' : 'Open'}
                  onCtaClick={
                    onSelectOpportunity
                      ? () => onSelectOpportunity(req)
                      : undefined
                  }
                />
              ))
            )}
          </div>
        )}

        {activeTab === 'offers' && (
          <div className="max-w-3xl space-y-3.5">
            {isTabLoading ? (
              <CardListSkeleton count={2} />
            ) : publicOffers.length === 0 ? (
              <EmptyStateCard
                icon={<Building2 className="w-5 h-5" />}
                title="No active offers"
                description={`${profile.businessName} has no active selling offers listed right now.`}
                primaryLabel="View Overview"
                onPrimary={() => setActiveTab('overview')}
              />
            ) : (
              publicOffers.map((offer) => (
                <UniformRequestCard
                  key={offer.id}
                  title={offer.title}
                  badgeText={offer.status}
                  badgeHighlight={offer.status === 'Available'}
                  leftPrimary={offer.askingPriceDisplay}
                  leftLabel="Asking price"
                  leftSecondary={offer.yearLabel}
                  centerValue={offer.postedLabel}
                  centerLabel="Updated"
                  rightPrimary={offer.feeSummary}
                  rightLabel="Service fee"
                  rightSecondary={offer.vehicleSpecsSummary}
                  verified={
                    profile.verificationBadges.identity.state === 'verified'
                  }
                  verifiedLabel="Verified Business"
                  footerBold={offer.location}
                  footerMuted={profile.classificationLabel}
                  ctaLabel={isOwnProfile ? 'Preview' : connectLabel}
                  ctaHighlight={!isOwnProfile && !profile.isRestricted}
                  onCtaClick={
                    !isOwnProfile && onConnect && !profile.isRestricted
                      ? () => onConnect(profile)
                      : undefined
                  }
                />
              ))
            )}
          </div>
        )}
      </main>

      {reportTrigger && onSubmitReport && (
        <ReportProfileModal
          isOpen
          targetBusinessId={profile.id}
          targetBusinessName={profile.businessName}
          initialTriggerSource={reportTrigger}
          onClose={() => setReportTrigger(null)}
          onSubmitReport={(submission) => {
            onSubmitReport(submission);
          }}
        />
      )}
    </div>
  );
};
