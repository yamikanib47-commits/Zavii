import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  Flag,
  Info,
  Lock,
  MapPin,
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
  ZaviiRank,
} from '../../types/leads';
import {
  getPublicRequestsForBusiness,
  REPUTATION_FAIRNESS_DISCLOSURE,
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

const RANK_BADGE_STYLES: Record<ZaviiRank, string> = {
  Newcomer: 'bg-[#F3F5F8] text-[#4C5570] border-[#DCE0EE]',
  Bronze: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  Silver: 'bg-[#EEF0F6] text-[#0F1633] border-[#CBD1E1]',
  Gold: 'bg-[#FEF9C3] text-[#854D0E] border-[#FDE047]',
  Platinum: 'bg-[#0F1633] text-[#66F7C2] border-[#0F1633]',
};

const PERFORMANCE_BADGE_STYLES: Record<PerformanceRatingLabel, string> = {
  Excellent: 'bg-[#E8FAF3] text-[#118C5B]',
  Good: 'bg-[#EEF0F6] text-[#0F1633]',
  Average: 'bg-[#FEF3C7] text-[#B45309]',
  'Needs Improvement': 'bg-[#FEE2E2] text-[#B91C1C]',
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
      window.setTimeout(() => setIsTabLoading(false), 180);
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

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#0F1633] flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E7EAF2]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] inline-flex items-center gap-2 pr-3 text-[13.5px] font-semibold text-[#0F1633] hover:text-[#118C5B] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="text-[13px] sm:text-[14px] font-semibold text-[#0F1633] truncate">
            {isPreviewMode ? 'Public Profile Preview' : 'Business Profile'}
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-semibold shrink-0 ${
              RANK_BADGE_STYLES[profile.rank]
            }`}
          >
            <Award className="w-3 h-3" />
            <span>{profile.rank}</span>
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5">
        {isPreviewMode && (
          <div className="rounded-[18px] bg-[#121933] text-white px-4 py-3 text-[12.5px] flex items-center justify-between gap-3">
            <span>
              Previewing how buyers and sellers see your Business Account.
            </span>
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
          <div className="rounded-[18px] bg-[#FEF3C7] border border-[#FDE68A] px-4 py-3 flex items-start gap-2.5 text-[12.5px] text-[#92400E]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">
                Account currently under review
              </span>
              <span>
                {profile.restrictionReason ||
                  'New connections are paused until verification is updated.'}
              </span>
            </div>
          </div>
        )}

        {/* A. Profile Header (Reference 2 inspired) */}
        <section className="bg-white rounded-[24px] border border-[#E7EAF2] p-5 sm:p-7 space-y-5">
          {/* Identity Row */}
          <div className="flex items-start gap-4">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={primaryName}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-[#DCE0EE] shrink-0"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#121933] text-white text-[20px] sm:text-[22px] font-semibold flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0F1633] leading-tight">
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
                <div className="text-[14px] font-medium text-[#353D56] mt-0.5 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#118C5B] shrink-0" />
                  <span className="truncate">{secondaryBusinessName}</span>
                </div>
              )}

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-[#6E758A]">
                <span className="font-medium text-[#0F1633]">
                  {profile.classificationLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  {profile.primaryCity}, {profile.primaryProvince}
                </span>
              </div>
            </div>
          </div>

          {/* Metrics Row (3 crisp stats inspired by Reference 2) */}
          <div className="grid grid-cols-3 divide-x divide-[#F0F2F7] rounded-[18px] bg-[#F8F9FC] border border-[#E7EAF2] py-3.5 px-2 text-center">
            <div className="px-2">
              <div className="text-[18px] sm:text-[20px] font-semibold text-[#0F1633] tabular-nums">
                {profile.successfulOffersCount}
              </div>
              <div className="text-[11px] text-[#6E758A] mt-0.5">
                Successful Offers
              </div>
            </div>
            <div className="px-2">
              <div className="text-[18px] sm:text-[20px] font-semibold text-[#0F1633] tabular-nums">
                {profile.platformActivity.confirmedTransactionsCount}
              </div>
              <div className="text-[11px] text-[#6E758A] mt-0.5">
                Confirmed Deals
              </div>
            </div>
            <div className="px-2">
              <div className="text-[18px] sm:text-[20px] font-semibold text-[#0F1633] tabular-nums">
                {profile.memberSinceYear}
              </div>
              <div className="text-[11px] text-[#6E758A] mt-0.5">
                Member Since
              </div>
            </div>
          </div>

          {/* 2 Side-by-Side Action Buttons (Zero social actions) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {isOwnProfile ? (
              <button
                type="button"
                onClick={onEditProfile}
                className="min-h-[44px] px-5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Pencil className="w-4 h-4" />
                Edit Profile
              </button>
            ) : (
              <button
                type="button"
                disabled={Boolean(profile.isRestricted) || !onConnect}
                onClick={() => onConnect?.(profile)}
                className="min-h-[44px] px-5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {connectLabel}
              </button>
            )}

            {!isOwnProfile && onSubmitReport ? (
              <button
                type="button"
                onClick={() => setReportTrigger('profile')}
                className="min-h-[44px] px-5 rounded-full bg-white border border-[#DCE0EE] hover:border-[#0F1633] text-[#0F1633] text-[13.5px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Flag className="w-4 h-4 text-[#6E758A]" />
                Report Profile
              </button>
            ) : (
              <div className="min-h-[44px] px-4 rounded-full bg-[#F3F5F8] text-[#4C5570] text-[12.5px] font-medium inline-flex items-center justify-center gap-2">
                <Lock className="w-3.5 h-3.5 text-[#0F1633]" />
                <span>Reputation is read-only</span>
              </div>
            )}
          </div>

          {/* Interactive Verification Badges (Distinct from Rank & Reputation) */}
          <div className="pt-4 border-t border-[#F0F2F7] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
                Verification checks
              </span>
              <span className="text-[11px] text-[#8E95A8]">
                Tap to see scope
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {badgeList.map((badge) => {
                const isSelected = selectedBadgeKey === badge.key;
                const base =
                  'inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-xl text-[12px] font-medium border transition-colors cursor-pointer';

                if (badge.state === 'verified') {
                  return (
                    <button
                      key={badge.key}
                      type="button"
                      onClick={() =>
                        setSelectedBadgeKey(isSelected ? null : badge.key)
                      }
                      className={`${base} ${
                        isSelected
                          ? 'bg-[#118C5B] text-white border-[#118C5B]'
                          : 'bg-[#E8FAF3] text-[#118C5B] border-[#BBEFD9] hover:border-[#118C5B]'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>{badge.label}</span>
                      <Info className="w-3 h-3 opacity-75 shrink-0" />
                    </button>
                  );
                }

                if (badge.state === 'pending') {
                  return (
                    <button
                      key={badge.key}
                      type="button"
                      onClick={() =>
                        setSelectedBadgeKey(isSelected ? null : badge.key)
                      }
                      className={`${base} ${
                        isSelected
                          ? 'bg-[#92400E] text-white border-[#92400E]'
                          : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{badge.label}: Pending</span>
                      <Info className="w-3 h-3 opacity-75 shrink-0" />
                    </button>
                  );
                }

                return (
                  <button
                    key={badge.key}
                    type="button"
                    onClick={() =>
                      setSelectedBadgeKey(isSelected ? null : badge.key)
                    }
                    className={`${base} ${
                      isSelected
                        ? 'bg-[#0F1633] text-white border-[#0F1633]'
                        : 'bg-[#F3F5F8] text-[#6E758A] border-[#E7EAF2] hover:border-[#B8C0D4]'
                    }`}
                  >
                    <span>{badge.label}: Not verified</span>
                    <Info className="w-3 h-3 opacity-75 shrink-0" />
                  </button>
                );
              })}
            </div>

            {activeBadge && (
              <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] px-3.5 py-3 text-[12px] space-y-1">
                <div className="font-semibold text-[#0F1633]">
                  {activeBadge.label} — {activeBadge.scopeSummary}
                </div>
                <p className="text-[#4C5570] leading-relaxed">
                  {activeBadge.detailNote}
                </p>
                <p className="text-[11px] text-[#6E758A] pt-1">
                  {VERIFICATION_SCOPE_DISCLOSURE}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* B. Segmented 3-Tab Navigation (Overview | Requests | Offers) */}
        <div
          role="tablist"
          aria-label="Business profile sections"
          className="bg-white rounded-full p-1.5 border border-[#E7EAF2] grid grid-cols-3 gap-1 shadow-[0_1px_3px_rgba(15,22,51,0.03)]"
        >
          {(
            [
              { id: 'overview', label: 'Overview' },
              {
                id: 'requests',
                label:
                  businessRequests.length > 0
                    ? `Requests (${businessRequests.length})`
                    : 'Requests',
              },
              {
                id: 'offers',
                label:
                  publicOffers.length > 0
                    ? `Offers (${publicOffers.length})`
                    : 'Offers',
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
                className={`min-h-[44px] px-3 rounded-full text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0F1633] text-white'
                    : 'text-[#6E758A] hover:text-[#0F1633]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* C. Tab Panels */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* About + Business Info */}
            <section className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
              {(profile.about || isOwnProfile) && (
                <div className="space-y-1.5 pb-4 border-b border-[#F0F2F7]">
                  <h2 className="text-[14px] font-semibold text-[#0F1633]">
                    About
                  </h2>
                  {profile.about ? (
                    <p className="text-[13.5px] text-[#353D56] leading-relaxed">
                      {profile.about}
                    </p>
                  ) : (
                    <p className="text-[13px] text-[#8E95A8] italic">
                      Add a short About summary in Business Profile so buyers
                      and sellers know what you focus on.
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 text-[13px]">
                {profile.classification === 'INDEPENDENT_AGENT' && (
                  <>
                    <div>
                      <div className="text-[11.5px] text-[#6E758A]">
                        Operating mode
                      </div>
                      <div className="font-medium text-[#0F1633] mt-0.5">
                        {profile.operatingMode === 'representing_business'
                          ? 'Representing a vehicle business'
                          : 'Independent agent'}
                      </div>
                    </div>
                    {profile.experienceDuration && (
                      <div>
                        <div className="text-[11.5px] text-[#6E758A]">
                          Experience
                        </div>
                        <div className="font-medium text-[#0F1633] mt-0.5">
                          {profile.experienceDuration}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {profile.classification === 'DEALERSHIP' && (
                  <>
                    {profile.dealershipLocation && (
                      <div>
                        <div className="text-[11.5px] text-[#6E758A]">
                          Showroom / yard
                        </div>
                        <div className="font-medium text-[#0F1633] mt-0.5">
                          {profile.dealershipLocation}
                        </div>
                      </div>
                    )}
                    {profile.dealershipKind && (
                      <div>
                        <div className="text-[11.5px] text-[#6E758A]">
                          Dealership type
                        </div>
                        <div className="font-medium text-[#0F1633] mt-0.5">
                          {profile.dealershipKind === 'authorised'
                            ? 'Authorised dealership'
                            : 'Independent dealership'}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {profile.classification === 'OTHER' && (
                  <>
                    {profile.otherBusinessDescription && (
                      <div className="sm:col-span-2">
                        <div className="text-[11.5px] text-[#6E758A]">
                          Service focus
                        </div>
                        <div className="font-medium text-[#0F1633] mt-0.5">
                          {profile.otherBusinessDescription}
                        </div>
                      </div>
                    )}
                    {profile.otherServices &&
                      profile.otherServices.length > 0 && (
                        <div className="sm:col-span-2">
                          <div className="text-[11.5px] text-[#6E758A]">
                            Services
                          </div>
                          <div className="font-medium text-[#0F1633] mt-0.5">
                            {profile.otherServices.join(' · ')}
                          </div>
                        </div>
                      )}
                  </>
                )}

                {profile.areasServed.length > 0 && (
                  <div>
                    <div className="text-[11.5px] text-[#6E758A]">
                      Areas served
                    </div>
                    <div className="font-medium text-[#0F1633] mt-0.5">
                      {profile.areasServed.join(', ')}
                    </div>
                  </div>
                )}

                {(profile.availabilityDays.length > 0 ||
                  profile.availabilityWindow) && (
                  <div>
                    <div className="text-[11.5px] text-[#6E758A]">
                      Availability
                    </div>
                    <div className="font-medium text-[#0F1633] mt-0.5 flex items-start gap-1.5">
                      <CalendarClock className="w-3.5 h-3.5 text-[#6E758A] shrink-0 mt-0.5" />
                      <span>
                        {profile.availabilityDays.join(', ')}
                        {profile.availabilityWindow
                          ? ` · ${profile.availabilityWindow}`
                          : ''}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {(profile.vehicleCategories.length > 0 ||
                profile.vehicleMakes.length > 0) && (
                <div className="pt-4 border-t border-[#F0F2F7] space-y-2.5">
                  <div className="text-[12px] font-semibold text-[#6E758A]">
                    Vehicle specialisations
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.vehicleCategories.map((cat) => (
                      <span
                        key={cat}
                        className="px-2.5 py-1 rounded-lg bg-[#EEF0F6] text-[#0F1633] text-[12px] font-medium"
                      >
                        {cat}
                      </span>
                    ))}
                    {profile.vehicleMakes.map((make) => (
                      <span
                        key={make}
                        className="px-2.5 py-1 rounded-lg border border-[#DCE0EE] bg-white text-[#353D56] text-[12px] font-medium"
                      >
                        {make}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Reputation Section 1: People's Experience */}
            <section className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#0F1633]">
                    People&apos;s Experience
                  </h2>
                  <p className="text-[12px] text-[#6E758A] mt-0.5">
                    Feedback from verified buyers and sellers after completed
                    deals.
                  </p>
                </div>

                {profile.peoplesExperience.hasSufficientData &&
                profile.peoplesExperience.scores ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8FAF3] text-[#118C5B] text-[12.5px] font-semibold tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#118C5B]" />
                    {profile.peoplesExperience.scores.overallExperience.toFixed(
                      1
                    )}{' '}
                    / 5 · {profile.peoplesExperience.contributingCount} reviews
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-[#F3F5F8] text-[#4C5570] text-[12px] font-semibold">
                    Building Reputation
                  </span>
                )}
              </div>

              {profile.peoplesExperience.hasSufficientData &&
              profile.peoplesExperience.scores ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {experienceDimensions.map((dim) => (
                      <div
                        key={dim.label}
                        className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-[12.5px]">
                          <span className="font-medium text-[#4C5570]">
                            {dim.label}
                          </span>
                          <span className="font-semibold text-[#0F1633] tabular-nums">
                            {dim.value.toFixed(1)}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#E7EAF2] overflow-hidden">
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
                      </div>
                    ))}
                  </div>

                  {profile.peoplesExperience.recentFeedback.length > 0 && (
                    <div className="space-y-2.5 pt-2">
                      <div className="text-[12px] font-semibold text-[#6E758A]">
                        Verified feedback (
                        {profile.peoplesExperience.recentFeedback.length})
                      </div>
                      <div className="space-y-2.5">
                        {profile.peoplesExperience.recentFeedback.map((fb) => (
                          <div
                            key={fb.id}
                            className="rounded-[14px] border border-[#E7EAF2] bg-[#FAFBFD] p-3.5 space-y-1.5"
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
                            <p className="text-[12.5px] text-[#353D56] leading-snug">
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
                <div className="rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4 text-[12.5px] text-[#4C5570]">
                  <strong className="text-[#0F1633]">
                    Building Reputation:
                  </strong>{' '}
                  Ratings appear after at least 3 verified buyer or seller
                  experiences are recorded.
                </div>
              )}
            </section>

            {/* Reputation Section 2: Zavii Performance */}
            <section className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#0F1633]">
                    Zavii Performance
                  </h2>
                  <p className="text-[12px] text-[#6E758A] mt-0.5">
                    Measured automatically from platform behaviour.
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[12px] font-semibold ${
                    profile.zaviiPerformance.hasSufficientData
                      ? 'bg-[#E8FAF3] text-[#118C5B]'
                      : 'bg-[#F3F5F8] text-[#4C5570]'
                  }`}
                >
                  {profile.zaviiPerformance.hasSufficientData
                    ? 'Active record'
                    : 'Building record'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {zaviiPerformanceIndicators.map((indicator) => (
                  <div
                    key={indicator.id}
                    className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#0F1633]">
                        {indicator.label}
                      </div>
                      <div className="text-[11.5px] text-[#6E758A] mt-0.5">
                        {indicator.summaryText}
                      </div>
                    </div>

                    {indicator.hasData && indicator.rating ? (
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                          PERFORMANCE_BADGE_STYLES[indicator.rating]
                        }`}
                      >
                        {indicator.rating}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-[#EEF0F6] text-[#6E758A] text-[11px] font-medium whitespace-nowrap shrink-0">
                        Building record
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] px-3.5 py-2.5 flex items-start gap-2 text-[11.5px] text-[#6E758A]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#118C5B] shrink-0 mt-0.5" />
                <span>{REPUTATION_FAIRNESS_DISCLOSURE}</span>
              </div>
            </section>

            {/* Contact Privacy & Private Reporting Footer */}
            <section className="rounded-[18px] bg-white border border-[#E7EAF2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-[12px] text-[#4C5570]">
                <Lock className="w-4 h-4 text-[#0F1633] shrink-0 mt-0.5" />
                <span>
                  Phone and WhatsApp numbers stay private until both sides
                  accept terms and connect.
                </span>
              </div>

              {!isOwnProfile && onSubmitReport && (
                <button
                  type="button"
                  onClick={() => setReportTrigger('suspicious_activity')}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[12px] font-medium text-[#991B1B] inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Report Suspicious Activity
                </button>
              )}
            </section>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="space-y-3.5">
            {isTabLoading ? (
              <CardListSkeleton count={2} />
            ) : businessRequests.length === 0 ? (
              <EmptyStateCard
                icon={<FileText className="w-5 h-5" />}
                title="No active requests"
                description={`${profile.businessName} has no open buying or selling requests right now.`}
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
          <div className="space-y-3.5">
            {isTabLoading ? (
              <CardListSkeleton count={2} />
            ) : publicOffers.length === 0 ? (
              <EmptyStateCard
                icon={<Building2 className="w-5 h-5" />}
                title="No active public offers"
                description={`${profile.businessName} has not listed any open vehicle offers right now.`}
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
