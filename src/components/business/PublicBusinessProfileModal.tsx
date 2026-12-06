import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Flag,
  Info,
  Lock,
  MapPin,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BusinessVerificationBadgeDetail,
  ProfileReportSubmission,
  PublicBusinessProfileData,
} from '../../types/leads';
import { ReportProfileModal } from './ReportProfileModal';

interface PublicBusinessProfileModalProps {
  profile: PublicBusinessProfileData | null;
  isOwnProfile?: boolean;
  isPreviewMode?: boolean;
  connectLabel?: string;
  onClose: () => void;
  onConnect?: (profile: PublicBusinessProfileData) => void;
  onEditProfile?: () => void;
  onSubmitReport?: (submission: ProfileReportSubmission) => void;
}

export const PublicBusinessProfileModal: React.FC<
  PublicBusinessProfileModalProps
> = ({
  profile,
  isOwnProfile = false,
  isPreviewMode = false,
  connectLabel = 'Connect',
  onClose,
  onConnect,
  onEditProfile,
  onSubmitReport,
}) => {
  const [selectedBadgeKey, setSelectedBadgeKey] = useState<
    'identity' | 'business' | 'dealership' | null
  >(null);
  const [reportTrigger, setReportTrigger] = useState<
    'profile' | 'suspicious_activity' | null
  >(null);

  if (!profile) return null;

  const badgeList: BusinessVerificationBadgeDetail[] = [
    profile.verificationBadges.identity,
    profile.verificationBadges.business,
    ...(profile.classification === 'DEALERSHIP'
      ? [profile.verificationBadges.dealership]
      : []),
  ];

  const activeBadge =
    badgeList.find((b) => b.key === selectedBadgeKey) || null;

  const initials = (profile.businessName || profile.displayName)
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const reputationIndicators = [
    profile.reputation.responseReliability,
    ...(profile.reputation.meetingReliability
      ? [profile.reputation.meetingReliability]
      : []),
    profile.reputation.offerAccuracy,
  ];

  const maxProgressionCount = Math.max(
    1,
    ...profile.reputation.connectionProgression.stages.map((s) => s.count)
  );

  const renderVerificationStatePill = (badge: BusinessVerificationBadgeDetail) => {
    const isSelected = selectedBadgeKey === badge.key;
    const baseClasses =
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-medium border transition-colors cursor-pointer';

    if (badge.state === 'verified') {
      return (
        <button
          key={badge.key}
          type="button"
          onClick={() =>
            setSelectedBadgeKey(isSelected ? null : badge.key)
          }
          className={`${baseClasses} ${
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
          className={`${baseClasses} ${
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
        onClick={() => setSelectedBadgeKey(isSelected ? null : badge.key)}
        className={`${baseClasses} ${
          isSelected
            ? 'bg-[#0F1633] text-white border-[#0F1633]'
            : 'bg-[#F3F5F8] text-[#6E758A] border-[#E7EAF2] hover:border-[#B8C0D4]'
        }`}
      >
        <span>{badge.label}: Not verified</span>
        <Info className="w-3 h-3 opacity-75 shrink-0" />
      </button>
    );
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1633]/50 backdrop-blur-[2px] p-0 sm:p-4"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="public-business-profile-title"
          onClick={(e) => e.stopPropagation()}
          className="w-full sm:max-w-[660px] max-h-[92vh] bg-[#F7F8FC] rounded-t-[24px] sm:rounded-[24px] border border-[#E5E8F0] shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Sticky Top Bar */}
          <div className="bg-white border-b border-[#E7EAF2] px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Building2 className="w-4 h-4 text-[#0F1633] shrink-0" />
              <span className="text-[12.5px] font-semibold text-[#0F1633] truncate">
                {isPreviewMode
                  ? 'Public Profile Preview'
                  : 'Business Profile'}
              </span>
              <span className="text-[#B8C0D4]" aria-hidden="true">
                ·
              </span>
              <span className="text-[12px] text-[#6E758A] truncate">
                {profile.classificationLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close business profile"
              className="w-10 h-10 -mr-1.5 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="overflow-y-auto p-4 sm:p-6 space-y-4">
            {isPreviewMode && (
              <div className="rounded-[14px] bg-[#121933] text-white px-4 py-2.5 text-[12px] flex items-center justify-between gap-3">
                <span>
                  Previewing how buyers and sellers see your Business Account.
                </span>
                {onEditProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEditProfile();
                    }}
                    className="font-semibold text-[#66F7C2] hover:underline shrink-0 cursor-pointer"
                  >
                    Edit details
                  </button>
                )}
              </div>
            )}

            {profile.isRestricted && (
              <div className="rounded-[14px] bg-[#FEF3C7] border border-[#FDE68A] px-4 py-3 flex items-start gap-2.5 text-[12.5px] text-[#92400E]">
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

            {/* A. Profile Header */}
            <section className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.businessName}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border border-[#DCE0EE] shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#121933] text-white text-[18px] font-semibold flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h2
                      id="public-business-profile-title"
                      className="text-[19px] sm:text-[21px] font-semibold text-[#0F1633] leading-snug"
                    >
                      {profile.businessName}
                    </h2>
                    {profile.displayName &&
                      profile.displayName.toLowerCase() !==
                        profile.businessName.toLowerCase() && (
                        <div className="text-[13px] font-medium text-[#4C5570] mt-0.5">
                          Contact person: {profile.displayName}
                        </div>
                      )}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-[#6E758A] mt-1">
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

                {/* Primary CTA */}
                <div className="shrink-0">
                  {isOwnProfile ? (
                    onEditProfile && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onEditProfile();
                        }}
                        className="w-full sm:w-auto px-4 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit Profile
                      </button>
                    )
                  ) : (
                    onConnect && (
                      <button
                        type="button"
                        disabled={Boolean(profile.isRestricted)}
                        onClick={() => onConnect(profile)}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {connectLabel}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Reputation Summary Line */}
              <div className="pt-3 border-t border-[#F0F2F7] flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-semibold ${
                      profile.reputation.hasSufficientData
                        ? 'text-[#118C5B]'
                        : 'text-[#0F1633]'
                    }`}
                  >
                    {profile.reputation.summaryHeadline}
                  </span>
                  <span className="text-[#8E95A8]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#6E758A]">
                    {profile.reputation.summarySubline}
                  </span>
                </div>
              </div>

              {/* Verification Badges ("What has Zavii checked?") */}
              <div className="pt-3 border-t border-[#F0F2F7] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
                    What Zavii has checked
                  </span>
                  <span className="text-[11px] text-[#8E95A8]">
                    Tap a badge for scope
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {badgeList.map((badge) => renderVerificationStatePill(badge))}
                </div>

                {activeBadge && (
                  <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E7EAF2] px-3.5 py-2.5 text-[12px] space-y-1">
                    <div className="font-semibold text-[#0F1633]">
                      {activeBadge.label} — {activeBadge.scopeSummary}
                    </div>
                    <p className="text-[#4C5570] leading-relaxed">
                      {activeBadge.detailNote}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* B. About Section (cleanly omitted if empty on public view) */}
            {(profile.about || isOwnProfile) && (
              <section className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[14px] font-semibold text-[#0F1633]">
                    About
                  </h3>
                  <span className="text-[11px] text-[#8E95A8]">
                    Business description
                  </span>
                </div>
                {profile.about ? (
                  <p className="text-[13.5px] text-[#353D56] leading-relaxed">
                    {profile.about}
                  </p>
                ) : (
                  <p className="text-[13px] text-[#8E95A8] italic">
                    Add a short About summary in Professional Profile so people
                    know what you focus on.
                  </p>
                )}
              </section>
            )}

            {/* C. Business Information (Conditional by classification) */}
            <section className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14px] font-semibold text-[#0F1633]">
                  Business Information
                </h3>
                <span className="text-[11px] text-[#8E95A8]">
                  Self-reported details
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-[13px]">
                {profile.classification === 'INDEPENDENT_AGENT' && (
                  <>
                    <div>
                      <dt className="text-[11.5px] text-[#6E758A]">
                        Operating mode
                      </dt>
                      <dd className="font-medium text-[#0F1633] mt-0.5">
                        {profile.operatingMode === 'representing_business'
                          ? 'Representing a vehicle business'
                          : 'Independent agent'}
                      </dd>
                    </div>
                    {profile.experienceDuration && (
                      <div>
                        <dt className="text-[11.5px] text-[#6E758A]">
                          Experience
                        </dt>
                        <dd className="font-medium text-[#0F1633] mt-0.5">
                          {profile.experienceDuration}
                        </dd>
                      </div>
                    )}
                  </>
                )}

                {profile.classification === 'DEALERSHIP' && (
                  <>
                    {profile.dealershipLocation && (
                      <div>
                        <dt className="text-[11.5px] text-[#6E758A]">
                          Showroom / yard location
                        </dt>
                        <dd className="font-medium text-[#0F1633] mt-0.5">
                          {profile.dealershipLocation}
                        </dd>
                      </div>
                    )}
                    {profile.dealershipKind && (
                      <div>
                        <dt className="text-[11.5px] text-[#6E758A]">
                          Dealership type
                        </dt>
                        <dd className="font-medium text-[#0F1633] mt-0.5">
                          {profile.dealershipKind === 'authorised'
                            ? 'Authorised dealership'
                            : 'Independent dealership'}
                        </dd>
                      </div>
                    )}
                  </>
                )}

                {profile.classification === 'OTHER' && (
                  <>
                    {profile.otherBusinessDescription && (
                      <div className="sm:col-span-2">
                        <dt className="text-[11.5px] text-[#6E758A]">
                          Service focus
                        </dt>
                        <dd className="font-medium text-[#0F1633] mt-0.5">
                          {profile.otherBusinessDescription}
                        </dd>
                      </div>
                    )}
                    {profile.otherServices && profile.otherServices.length > 0 && (
                      <div className="sm:col-span-2">
                        <dt className="text-[11.5px] text-[#6E758A]">
                          Services offered
                        </dt>
                        <dd className="font-medium text-[#0F1633] mt-0.5">
                          {profile.otherServices.join(' · ')}
                        </dd>
                      </div>
                    )}
                  </>
                )}

                {profile.areasServed.length > 0 && (
                  <div>
                    <dt className="text-[11.5px] text-[#6E758A]">
                      Areas served
                    </dt>
                    <dd className="font-medium text-[#0F1633] mt-0.5">
                      {profile.areasServed.join(', ')}
                    </dd>
                  </div>
                )}

                {(profile.availabilityDays.length > 0 ||
                  profile.availabilityWindow) && (
                  <div>
                    <dt className="text-[11.5px] text-[#6E758A]">
                      Operating availability
                    </dt>
                    <dd className="font-medium text-[#0F1633] mt-0.5 flex items-start gap-1.5">
                      <CalendarClock className="w-3.5 h-3.5 text-[#6E758A] shrink-0 mt-0.5" />
                      <span>
                        {profile.availabilityDays.join(', ')}
                        {profile.availabilityWindow
                          ? ` · ${profile.availabilityWindow}`
                          : ''}
                      </span>
                    </dd>
                  </div>
                )}
              </dl>
            </section>

            {/* D. Specialisations (Compact Tags) */}
            {(profile.vehicleCategories.length > 0 ||
              profile.vehicleMakes.length > 0) && (
              <section className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 space-y-3">
                <h3 className="text-[14px] font-semibold text-[#0F1633]">
                  Specialisations
                </h3>
                <div className="space-y-2.5">
                  {profile.vehicleCategories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {profile.vehicleCategories.map((cat) => (
                        <span
                          key={cat}
                          className="px-2.5 py-1 rounded-lg bg-[#EEF0F6] text-[#0F1633] text-[12px] font-medium"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  )}
                  {profile.vehicleMakes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {profile.vehicleMakes.map((make) => (
                        <span
                          key={make}
                          className="px-2.5 py-1 rounded-lg border border-[#DCE0EE] bg-white text-[#353D56] text-[12px] font-medium"
                        >
                          {make}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* E. Reputation Summary (Behaviour-based only — never 5-star ratings) */}
            <section className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-[14px] font-semibold text-[#0F1633]">
                    Reputation Summary
                  </h3>
                  <p className="text-[12px] text-[#6E758A] mt-0.5">
                    Based on platform behaviour, never arbitrary star ratings.
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold ${
                    profile.reputation.hasSufficientData
                      ? 'bg-[#E8FAF3] text-[#118C5B]'
                      : 'bg-[#F3F5F8] text-[#4C5570]'
                  }`}
                >
                  {profile.reputation.hasSufficientData
                    ? 'Verified behaviour record'
                    : 'Building reputation'}
                </span>
              </div>

              {/* Behaviour indicators grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {reputationIndicators.map((indicator) => (
                  <div
                    key={indicator.id}
                    className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-medium text-[#6E758A]">
                        {indicator.label}
                      </span>
                      <span
                        className={`text-[12.5px] font-semibold tabular-nums ${
                          indicator.hasData ? 'text-[#0F1633]' : 'text-[#6E758A]'
                        }`}
                      >
                        {indicator.statusText}
                      </span>
                    </div>
                    {indicator.hasData &&
                      typeof indicator.percentage === 'number' && (
                        <div className="h-1.5 rounded-full bg-[#E7EAF2] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#118C5B]"
                            style={{ width: `${indicator.percentage}%` }}
                          />
                        </div>
                      )}
                    <p className="text-[11.5px] text-[#6E758A] leading-snug">
                      {indicator.detailText}
                    </p>
                  </div>
                ))}

                {/* Confirmed Transactions */}
                <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-[#6E758A]">
                      Confirmed transactions
                    </span>
                    <span className="text-[15px] font-semibold text-[#0F1633] tabular-nums inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#118C5B]" />
                      {profile.reputation.confirmedTransactionsCount}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#6E758A] leading-snug">
                    Counts vehicle handovers mutually confirmed by both sides.
                  </p>
                </div>
              </div>

              {/* Connection Progression */}
              <div className="rounded-[14px] border border-[#E7EAF2] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-[#0F1633]">
                    Connection progression
                  </span>
                  <span className="text-[11.5px] text-[#6E758A]">
                    {profile.reputation.connectionProgression.summaryText}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {profile.reputation.connectionProgression.stages.map((s) => (
                    <div
                      key={s.stage}
                      className="rounded-[10px] bg-[#F8F9FC] px-2.5 py-2 space-y-1"
                    >
                      <div className="text-[10.5px] text-[#6E758A] truncate">
                        {s.stage}
                      </div>
                      <div className="text-[15px] font-semibold text-[#0F1633] tabular-nums">
                        {s.count}
                      </div>
                      <div className="h-1 rounded-full bg-[#E7EAF2] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0F1633]"
                          style={{
                            width: `${Math.round(
                              (s.count / maxProgressionCount) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-[11.5px] text-[#6E758A] leading-relaxed">
                {profile.reputation.noteOnFairness}
              </p>
            </section>

            {/* F. Platform Activity */}
            <section className="bg-white rounded-[20px] border border-[#E7EAF2] p-5">
              <h3 className="text-[14px] font-semibold text-[#0F1633] mb-3">
                Platform Activity
              </h3>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12.5px]">
                <div className="rounded-[12px] bg-[#F8F9FC] px-3 py-2.5">
                  <dt className="text-[11px] text-[#6E758A]">
                    Completed connections
                  </dt>
                  <dd className="text-[16px] font-semibold text-[#0F1633] tabular-nums mt-0.5">
                    {profile.platformActivity.completedConnectionsCount}
                  </dd>
                </div>
                <div className="rounded-[12px] bg-[#F8F9FC] px-3 py-2.5">
                  <dt className="text-[11px] text-[#6E758A]">
                    Confirmed deals
                  </dt>
                  <dd className="text-[16px] font-semibold text-[#0F1633] tabular-nums mt-0.5">
                    {profile.platformActivity.confirmedTransactionsCount}
                  </dd>
                </div>
                <div className="rounded-[12px] bg-[#F8F9FC] px-3 py-2.5">
                  <dt className="text-[11px] text-[#6E758A]">Time on Zavii</dt>
                  <dd className="text-[13px] font-semibold text-[#0F1633] mt-1">
                    Since {profile.platformActivity.activeSinceLabel}
                  </dd>
                </div>
                <div className="rounded-[12px] bg-[#F8F9FC] px-3 py-2.5">
                  <dt className="text-[11px] text-[#6E758A]">
                    Recent activity
                  </dt>
                  <dd className="text-[13px] font-semibold text-[#118C5B] mt-1">
                    {profile.platformActivity.recentActivityLabel}
                  </dd>
                </div>
              </dl>
            </section>

            {/* G. Contact Privacy & Private Reporting Footer */}
            <section className="rounded-[18px] bg-white border border-[#E7EAF2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-[12px] text-[#4C5570]">
                <Lock className="w-4 h-4 text-[#0F1633] shrink-0 mt-0.5" />
                <span>
                  Phone and WhatsApp numbers stay private until both sides
                  accept terms and connect.
                </span>
              </div>

              {!isOwnProfile && onSubmitReport && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setReportTrigger('profile')}
                    className="px-3 py-1.5 rounded-full border border-[#DCE0EE] hover:border-[#0F1633] text-[11.5px] font-medium text-[#4C5570] hover:text-[#0F1633] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Report Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportTrigger('suspicious_activity')}
                    className="px-3 py-1.5 rounded-full border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[11.5px] font-medium text-[#991B1B] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Report Suspicious Activity
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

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
    </>
  );
};
