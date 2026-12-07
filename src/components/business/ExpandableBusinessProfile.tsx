import React, { useEffect, useId, useRef, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronUp,
  MapPin,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { PublicBusinessProfileData } from '../../types/leads';

interface ExpandableBusinessProfileProps {
  profile: PublicBusinessProfileData | null;
  isBusinessAccount: boolean;
  roleContextLabel?: string;
  onViewFullProfile: (profile: PublicBusinessProfileData) => void;
  defaultExpanded?: boolean;
}

export const ExpandableBusinessProfile: React.FC<
  ExpandableBusinessProfileProps
> = ({
  profile,
  isBusinessAccount,
  roleContextLabel,
  onViewFullProfile,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const layoutScopeId = useId();

  useEffect(() => {
    if (!expanded) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setExpanded(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [expanded]);

  // Strict privacy & account-type boundary: Personal Accounts NEVER expose a public profile or Stage 1/2 card
  if (!isBusinessAccount || !profile || profile.accountType !== 'BUSINESS') {
    return null;
  }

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

  const isIdentityVerified =
    profile.verificationBadges.identity.state === 'verified';
  const hasScore =
    profile.peoplesExperience.hasSufficientData &&
    profile.peoplesExperience.scores !== null;

  const morphTransition = shouldReduceMotion
    ? { duration: 0.01 }
    : { duration: 0.24, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <div ref={containerRef} className="w-full">
      <LayoutGroup id={`biz-profile-${layoutScopeId}`}>
        {!expanded ? (
          /* ================================================================ */
          /* REDESIGNED STAGE 1: SLIM COLLAPSED PROFILE BAR                   */
          /* ================================================================ */
          <motion.button
            layout="position"
            layoutId={`card-${layoutScopeId}`}
            type="button"
            transition={morphTransition}
            onClick={() => setExpanded(true)}
            aria-expanded={false}
            aria-label={`Expand profile card for ${primaryName}`}
            className="w-full text-left bg-white hover:bg-[#FAFBFD] rounded-[18px] border border-[#E7EAF2] hover:border-[#118C5B]/45 px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3 shadow-[0_1px_2px_rgba(15,22,51,0.03)] transition-colors cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <motion.div
                layoutId={`avatar-${layoutScopeId}`}
                transition={morphTransition}
                className="shrink-0"
              >
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={primaryName}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border border-[#DCE0EE]"
                  />
                ) : (
                  <span className="w-10 h-10 rounded-full bg-[#0F1633] text-white text-[12.5px] font-semibold flex items-center justify-center">
                    {initials}
                  </span>
                )}
              </motion.div>

              <motion.div
                layoutId={`identity-${layoutScopeId}`}
                transition={morphTransition}
                className="min-w-0"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-[13.5px] font-semibold text-[#0F1633] truncate">
                    {primaryName}
                  </span>
                  {isIdentityVerified && (
                    <ShieldCheck
                      className="w-3.5 h-3.5 text-[#118C5B] shrink-0"
                      strokeWidth={2.2}
                    />
                  )}
                  {secondaryBusinessName && (
                    <span className="hidden sm:inline text-[12px] font-medium text-[#4C5570] truncate">
                      · {secondaryBusinessName}
                    </span>
                  )}
                  <span className="hidden md:inline-flex items-center gap-1 text-[11.5px] font-medium text-[#6E758A] tabular-nums shrink-0">
                    <span aria-hidden="true">·</span>
                    <span>{profile.rank}</span>
                    {hasScore && profile.peoplesExperience.scores && (
                      <>
                        <span aria-hidden="true">·</span>
                        <Star className="w-3 h-3 text-[#118C5B] fill-[#118C5B]" />
                        <span>
                          {profile.peoplesExperience.scores.overallExperience.toFixed(
                            1
                          )}
                        </span>
                      </>
                    )}
                  </span>
                </div>

                <div className="text-[11.5px] text-[#6E758A] truncate mt-0.5">
                  {profile.classificationLabel}
                  <span className="mx-1" aria-hidden="true">
                    ·
                  </span>
                  {profile.primaryCity}
                  {roleContextLabel ? ` · ${roleContextLabel}` : ''}
                </div>
              </motion.div>
            </div>

            <span className="inline-flex items-center gap-1 min-h-[36px] pl-2 text-[12px] font-semibold text-[#4C5570] group-hover:text-[#118C5B] whitespace-nowrap shrink-0 transition-colors">
              <span>Profile</span>
              <ChevronDown
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-y-0.5"
                strokeWidth={2.1}
              />
            </span>
          </motion.button>
        ) : (
          /* ================================================================ */
          /* PRESERVED STAGE 2: EXPANDED GREEN PROFILE CARD                   */
          /* ================================================================ */
          <motion.div
            layout
            layoutId={`card-${layoutScopeId}`}
            transition={morphTransition}
            className="relative overflow-hidden rounded-[24px] p-4 sm:p-5 text-white shadow-[0_14px_34px_rgba(11,59,46,0.22)]"
            style={{
              background:
                'radial-gradient(circle at 12% 14%, rgba(102, 247, 194, 0.34) 0%, transparent 46%), radial-gradient(circle at 90% 10%, rgba(15, 22, 51, 0.52) 0%, transparent 52%), radial-gradient(circle at 82% 86%, rgba(16, 185, 129, 0.36) 0%, transparent 50%), linear-gradient(135deg, #0B3B2E 0%, #118C5B 55%, #0B4F3E 100%)',
            }}
          >
            {/* Top Band: Overlapping Avatar + Collapse Button */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <motion.div
                  layoutId={`avatar-${layoutScopeId}`}
                  transition={morphTransition}
                  className="shrink-0"
                >
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={primaryName}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover ring-4 ring-white/25 shadow-md"
                    />
                  ) : (
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#0F1633] text-white text-[18px] font-semibold flex items-center justify-center ring-4 ring-white/25 shadow-md">
                      {initials}
                    </div>
                  )}
                </motion.div>

                <motion.div
                  layoutId={`identity-${layoutScopeId}`}
                  transition={morphTransition}
                  className="min-w-0 pt-0.5"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h3 className="text-[17px] sm:text-[18px] font-semibold text-white truncate">
                      {primaryName}
                    </h3>
                    {isIdentityVerified && (
                      <ShieldCheck
                        className="w-4 h-4 text-[#66F7C2] shrink-0"
                        strokeWidth={2.3}
                      />
                    )}
                  </div>
                  {secondaryBusinessName && (
                    <div className="text-[12.5px] font-medium text-white/90 truncate flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3.5 h-3.5 text-[#66F7C2] shrink-0" />
                      <span className="truncate">{secondaryBusinessName}</span>
                    </div>
                  )}
                  <div className="text-[12px] text-white/75 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5">
                    <span>{profile.classificationLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {profile.primaryCity}
                    </span>
                  </div>
                </motion.div>
              </div>

              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Collapse profile preview"
                className="min-h-[36px] px-3 rounded-full bg-white/15 hover:bg-white/25 text-white text-[12px] font-medium inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
              >
                <span>Collapse</span>
                <ChevronUp className="w-3.5 h-3.5" strokeWidth={2.2} />
              </button>
            </div>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.01 }
                  : { duration: 0.18, delay: 0.05, ease: [0.16, 1, 0.3, 1] }
              }
            >
              {/* Key Metrics Row (4 compact, scannable stats) */}
              <div className="mt-4 pt-3.5 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <div className="text-[10.5px] text-white/70">Zavii Rank</div>
                  <div className="text-[15px] font-semibold text-white mt-0.5">
                    {profile.rank}
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px] text-white/70">
                    Successful Offers
                  </div>
                  <div className="text-[15px] font-semibold text-white tabular-nums mt-0.5">
                    {profile.successfulOffersCount}
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px] text-white/70">
                    Confirmed Deals
                  </div>
                  <div className="text-[15px] font-semibold text-white tabular-nums mt-0.5">
                    {profile.platformActivity.confirmedTransactionsCount}
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px] text-white/70">Member Since</div>
                  <div className="text-[15px] font-semibold text-white tabular-nums mt-0.5">
                    {profile.memberSinceYear}
                  </div>
                </div>
              </div>

              {/* Compact People's Experience Line */}
              <div className="mt-3.5 flex items-center justify-between gap-2 text-[12px] text-white/85">
                <div className="inline-flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-[#66F7C2] fill-[#66F7C2] shrink-0" />
                  {hasScore && profile.peoplesExperience.scores ? (
                    <span className="font-medium tabular-nums">
                      {profile.peoplesExperience.scores.overallExperience.toFixed(
                        1
                      )}{' '}
                      / 5 · {profile.peoplesExperience.contributingCount}{' '}
                      experiences
                    </span>
                  ) : (
                    <span className="font-medium">Building Reputation</span>
                  )}
                </div>
                <span className="text-[11px] text-white/70 truncate">
                  {profile.platformActivity.recentActivityLabel}
                </span>
              </div>

              {/* Primary Pill CTA (Preserved signature button) */}
              <button
                type="button"
                onClick={() => onViewFullProfile(profile)}
                className="mt-4 w-full min-h-[48px] rounded-full bg-white hover:bg-[#F3F5F8] text-[#0F1633] p-1.5 pr-5 flex items-center justify-between gap-3 shadow-sm transition-colors cursor-pointer"
              >
                <span className="w-9 h-9 rounded-full bg-[#0F1633] text-white flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                </span>
                <span className="text-[14px] font-semibold tracking-[-0.01em]">
                  View Full Profile
                </span>
                <span className="w-5 shrink-0" aria-hidden="true" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </LayoutGroup>
    </div>
  );
};
