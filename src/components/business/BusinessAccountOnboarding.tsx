import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Loader2,
  MapPin,
  Pencil,
  Phone,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  AuthSession,
  BusinessAccountProfile,
  BusinessActivityPreference,
  BusinessClassification,
  DiscoverySourceOption,
  ZambianCity,
} from '../../types/leads';
import { ZaviiLogo } from '../ZaviiLogo';
import { GoogleSignInButton } from '../GoogleSignInButton';
import { InlineErrorAlert } from '../feedback/StatePrimitives';
import {
  buildBusinessSession,
  buildMockSession,
  classificationDisplayLabel,
} from '../auth/mockAuthStore';
import {
  formatZambianLocalDigits,
  isValidZambianMobileDigits,
  normalizeZambianMobileDigits,
} from '../../utils/phoneValidation';
import { useLegal } from '../../context/LegalContext';
import {
  CITY_TO_PROVINCE,
  ZAMBIAN_PROVINCES,
} from '../profile/profileDefaults';

interface BusinessAccountOnboardingProps {
  existingSession: AuthSession | null;
  onComplete: (businessSession: AuthSession) => void;
  onReturningBusinessLogin: (existingBusinessSession: AuthSession) => void;
  onGoToLogin: () => void;
  onBackHome: () => void;
  onOpenHelp?: () => void;
}

const TOTAL_STEPS = 9;

const CITIES: Exclude<ZambianCity, 'All Zambia'>[] = [
  'Lusaka',
  'Kitwe',
  'Ndola',
  'Kabwe',
  'Livingstone',
];

const ALL_SERVICE_CITIES = [
  'Lusaka',
  'Kitwe',
  'Ndola',
  'Kabwe',
  'Livingstone',
  'Chingola',
  'Mufulira',
  'Solwezi',
  'Chipata',
  'Kasama',
];

const ACTIVITY_OPTIONS: {
  id: BusinessActivityPreference;
  label: string;
  hint: string;
}[] = [
  {
    id: 'BUY',
    label: 'I buy vehicles',
    hint: 'Source cars for clients, stock, or trade buyers.',
  },
  {
    id: 'SELL',
    label: 'I sell vehicles',
    hint: 'Market stock or bring buyers to private sellers.',
  },
  {
    id: 'BOTH',
    label: 'I buy and sell vehicles',
    hint: 'Work across both buyer requests and seller listings.',
  },
];

const CLASSIFICATION_OPTIONS: {
  id: BusinessClassification;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'INDEPENDENT_AGENT',
    title: 'Independent Agent',
    description:
      'Connect buyers and sellers independently or represent a trading partner.',
    icon: Briefcase,
  },
  {
    id: 'DEALERSHIP',
    title: 'Dealership',
    description:
      'Represent a vehicle dealership, car yard, or showroom inventory.',
    icon: Building2,
  },
  {
    id: 'OTHER',
    title: 'Other vehicle-related business',
    description:
      'Vehicle import specialist, fleet broker, or automotive partner.',
    icon: Wrench,
  },
];

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const AVAILABILITY_WINDOWS = [
  'Business hours (08:00–17:00)',
  'Extended hours (07:00–20:00)',
  'Weekends & evenings',
  'Flexible / By appointment',
];

const DISCOVERY_SOURCES: DiscoverySourceOption[] = [
  'TikTok',
  'Facebook',
  'Instagram',
  'WhatsApp',
  'Google Search',
  'Referral',
  'Another agent',
  'Other',
];

const EXPERIENCE_OPTIONS = [
  'Less than 1 year',
  '1–2 years',
  '3–5 years',
  '5+ years',
];

const VEHICLE_TYPE_OPTIONS = [
  'SUVs',
  'Saloons',
  'Hatchbacks',
  'Pickup Trucks',
  'Commercial / Vans',
  'Luxury',
];

export const BusinessAccountOnboarding: React.FC<
  BusinessAccountOnboardingProps
> = ({
  existingSession,
  onComplete,
  onReturningBusinessLogin,
  onGoToLogin,
  onBackHome,
  onOpenHelp,
}) => {
  const { openDocument } = useLegal();

  // Step 1: Google OAuth identity (Clerk Phase 2)
  const [step, setStep] = useState<number>(1);
  const [returnToReview, setReturnToReview] = useState<boolean>(false);
  const [googleAuthenticated, setGoogleAuthenticated] = useState<boolean>(false);
  const [googleEmail, setGoogleEmail] = useState<string>('');
  const [isGoogleLoading, setIsGoogleLoading] = useState<boolean>(false);
  const [showGooglePreview, setShowGooglePreview] = useState<boolean>(false);

  // Step 2: Business Direction (multi-select)
  const [activityPreferences, setActivityPreferences] = useState<
    BusinessActivityPreference[]
  >(['BOTH']);

  // Step 3: Personal Information (prefilled from Google)
  const [fullName, setFullName] = useState<string>(
    existingSession?.fullName || ''
  );
  const [phoneDigits, setPhoneDigits] = useState<string>(
    existingSession?.phone
      ? normalizeZambianMobileDigits(existingSession.phone)
      : ''
  );
  const [preferredContact, setPreferredContact] = useState<
    'WhatsApp' | 'Phone call'
  >(existingSession?.preferredContact || 'WhatsApp');

  // Step 4: Location Information
  const [country, setCountry] = useState<string>(
    existingSession?.country || 'Zambia'
  );
  const [province, setProvince] = useState<string>(
    existingSession?.province || 'Lusaka Province'
  );
  const [city, setCity] = useState<Exclude<ZambianCity, 'All Zambia'>>(
    existingSession?.city || 'Lusaka'
  );
  const [additionalServiceArea, setAdditionalServiceArea] =
    useState<string>('');

  // Step 5: Business Classification
  const [classification, setClassification] =
    useState<BusinessClassification | null>(null);

  // Step 6A: Independent Agent
  const [agentOperatingMode, setAgentOperatingMode] = useState<
    'independent' | 'representing_business'
  >('independent');
  const [agentTradingName, setAgentTradingName] = useState<string>('');
  const [agentExperience, setAgentExperience] = useState<string>('1–2 years');
  const [agentLocations, setAgentLocations] = useState<string[]>(['Lusaka']);

  // Step 6B: Dealership
  const [dealershipName, setDealershipName] = useState<string>('');
  const [dealershipLocation, setDealershipLocation] = useState<string>('');
  const [dealershipKind, setDealershipKind] = useState<
    'independent' | 'authorised'
  >('independent');
  const [dealershipVehicleTypes, setDealershipVehicleTypes] = useState<
    string[]
  >(['SUVs', 'Saloons']);
  const [dealershipLocations, setDealershipLocations] = useState<string[]>([
    'Lusaka',
  ]);

  // Step 6C: Other vehicle business
  const [otherBusinessName, setOtherBusinessName] = useState<string>('');
  const [otherDescription, setOtherDescription] = useState<string>('');
  const [otherLocations, setOtherLocations] = useState<string[]>(['Lusaka']);

  // Step 7: Availability & Coverage
  const [daysAvailable, setDaysAvailable] = useState<string[]>([
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
  ]);
  const [generalAvailability, setGeneralAvailability] = useState<string>(
    'Business hours (08:00–17:00)'
  );
  const [responseAreas, setResponseAreas] = useState<string[]>(['Lusaka']);

  // Step 8: Discovery Source
  const [discoverySource, setDiscoverySource] =
    useState<DiscoverySourceOption | null>(null);
  const [discoveryOtherDetail, setDiscoveryOtherDetail] = useState<string>('');

  // Step 9: Terms & Submit
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState<boolean>(false);
  const [acceptedCommission, setAcceptedCommission] = useState<boolean>(false);
  const [isCompleting, setIsCompleting] = useState<boolean>(false);
  const [stepError, setStepError] = useState<string | null>(null);

  const isUpgradingFromPersonal = existingSession?.accountType === 'PERSONAL';

  const normalizedPhoneDigits = useMemo(
    () => normalizeZambianMobileDigits(phoneDigits),
    [phoneDigits]
  );

  const toggleMultiItem = <T extends string>(
    list: T[],
    value: T,
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    setStepError(null);
    if (list.includes(value)) {
      setter(list.filter((item) => item !== value));
    } else {
      setter([...list, value]);
    }
  };

  const handleCityChange = (nextCity: Exclude<ZambianCity, 'All Zambia'>) => {
    setCity(nextCity);
    setProvince(CITY_TO_PROVINCE[nextCity] || province);
    if (!responseAreas.includes(nextCity)) {
      setResponseAreas((prev) => [...prev, nextCity]);
    }
    if (!agentLocations.includes(nextCity)) {
      setAgentLocations((prev) => [...prev, nextCity]);
    }
    if (!dealershipLocations.includes(nextCity)) {
      setDealershipLocations((prev) => [...prev, nextCity]);
    }
    if (!otherLocations.includes(nextCity)) {
      setOtherLocations((prev) => [...prev, nextCity]);
    }
  };

  const handleGoogleAuthStep = async (
    previewMode?: 'new-business' | 'existing-business' | 'cancelled' | 'network-error'
  ) => {
    setStepError(null);
    setIsGoogleLoading(true);
    // PHASE 2 (Zo): Execute Clerk Google OAuth (oauth_google) and check whether clerk_user_id already owns a Business Account.
    await new Promise((r) => setTimeout(r, 380));
    setIsGoogleLoading(false);

    if (previewMode === 'cancelled') {
      setStepError('Google sign-in was cancelled. No account was created.');
      return;
    }
    if (previewMode === 'network-error') {
      setStepError(
        'Could not reach Google right now. Check your connection and try again.'
      );
      return;
    }
    if (previewMode === 'existing-business') {
      onReturningBusinessLogin(
        buildMockSession('returning-business-agent', { authProvider: 'google' })
      );
      return;
    }

    const simulatedGoogleEmail = 'mutale.motors@gmail.com';
    const simulatedGoogleName = 'Mutale Banda';
    setGoogleAuthenticated(true);
    setGoogleEmail(simulatedGoogleEmail);
    if (!fullName.trim()) {
      setFullName(simulatedGoogleName);
    }
    setStep(2);
  };

  const validateAndAdvance = () => {
    setStepError(null);

    if (step === 2) {
      if (activityPreferences.length === 0) {
        setStepError('Select at least one activity option to continue.');
        return;
      }
    }

    if (step === 3) {
      if (fullName.trim().length < 2) {
        setStepError('Enter your full name.');
        return;
      }
      if (!isValidZambianMobileDigits(normalizedPhoneDigits)) {
        setStepError(
          'Enter a valid 9-digit Zambian mobile number without the leading 0 (e.g. 97 123 4567).'
        );
        return;
      }
      setPhoneDigits(formatZambianLocalDigits(normalizedPhoneDigits));
    }

    if (step === 4) {
      if (!country.trim() || !province.trim() || !city) {
        setStepError('Complete your country, province, and city or town.');
        return;
      }
    }

    if (step === 5) {
      if (!classification) {
        setStepError('Choose the option that best describes your business.');
        return;
      }
    }

    if (step === 6) {
      if (classification === 'INDEPENDENT_AGENT') {
        if (
          agentOperatingMode === 'representing_business' &&
          agentTradingName.trim().length < 2
        ) {
          setStepError('Enter the business or trading name you represent.');
          return;
        }
        if (agentLocations.length === 0) {
          setStepError('Select at least one location you serve.');
          return;
        }
      } else if (classification === 'DEALERSHIP') {
        if (dealershipName.trim().length < 2) {
          setStepError('Enter your dealership name.');
          return;
        }
        if (dealershipLocation.trim().length < 2) {
          setStepError('Enter your dealership address or area.');
          return;
        }
        if (dealershipVehicleTypes.length === 0) {
          setStepError('Select at least one vehicle type you deal in.');
          return;
        }
        if (dealershipLocations.length === 0) {
          setStepError('Select at least one location served.');
          return;
        }
      } else if (classification === 'OTHER') {
        if (otherBusinessName.trim().length < 2) {
          setStepError('Enter your business name.');
          return;
        }
        if (otherDescription.trim().length < 6) {
          setStepError('Add a short description of your vehicle business.');
          return;
        }
        if (otherLocations.length === 0) {
          setStepError('Select at least one operating location.');
          return;
        }
      }
    }

    if (step === 7) {
      if (daysAvailable.length === 0) {
        setStepError('Select at least one day you are available.');
        return;
      }
      if (!generalAvailability) {
        setStepError('Select your general availability.');
        return;
      }
      if (responseAreas.length === 0) {
        setStepError('Select at least one response area.');
        return;
      }
    }

    if (step === 8) {
      if (!discoverySource) {
        setStepError('Let us know how you heard about Zavii.');
        return;
      }
      if (
        (discoverySource === 'Other' ||
          discoverySource === 'Referral' ||
          discoverySource === 'Another agent') &&
        discoveryOtherDetail.trim().length < 2
      ) {
        setStepError(
          discoverySource === 'Referral'
            ? 'Please enter who referred you.'
            : discoverySource === 'Another agent'
            ? 'Please enter the agent or dealership name.'
            : 'Please tell us briefly where you heard about Zavii.'
        );
        return;
      }
    }

    if (returnToReview) {
      setReturnToReview(false);
      setStep(9);
      return;
    }

    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const handleCompleteRegistration = async () => {
    setStepError(null);
    if (!acceptedTerms || !acceptedPrivacy || !acceptedCommission) {
      setStepError(
        'Please confirm all three policy agreements before completing registration.'
      );
      return;
    }
    if (!classification || !discoverySource) {
      setStepError('Please complete all required onboarding sections first.');
      return;
    }

    setIsCompleting(true);
    // PHASE 2 (Zo): Persist Business Account record in Neon linked to verified Clerk Google user_id,
    // plus optional upgradeClaimPending linkage if upgrading from an authenticated Personal session.
    await new Promise((r) => setTimeout(r, 420));
    setIsCompleting(false);

    const formattedPhone = `+260 ${formatZambianLocalDigits(
      normalizedPhoneDigits
    )}`;

    const resolvedBusinessName =
      classification === 'DEALERSHIP'
        ? dealershipName.trim()
        : classification === 'OTHER'
        ? otherBusinessName.trim()
        : agentTradingName.trim() || `${fullName.trim()} Auto`;

    const businessProfile: BusinessAccountProfile = {
      clerkUserId: `clerk_bus_${Date.now()}`,
      classification,
      activityPreferences,
      country: country.trim(),
      province: province.trim(),
      city,
      additionalServiceArea: additionalServiceArea.trim() || undefined,
      independentAgentDetails:
        classification === 'INDEPENDENT_AGENT'
          ? {
              operatingMode: agentOperatingMode,
              tradingName: agentTradingName.trim() || undefined,
              experienceDuration: agentExperience,
              locationsServed: agentLocations,
            }
          : undefined,
      dealershipDetails:
        classification === 'DEALERSHIP'
          ? {
              dealershipName: dealershipName.trim(),
              dealershipLocation: dealershipLocation.trim(),
              dealershipKind,
              vehicleTypes: dealershipVehicleTypes,
              locationsServed: dealershipLocations,
            }
          : undefined,
      otherBusinessDetails:
        classification === 'OTHER'
          ? {
              businessName: otherBusinessName.trim(),
              description: otherDescription.trim(),
              operatingLocations: otherLocations,
            }
          : undefined,
      availability: {
        daysAvailable,
        generalAvailability,
        responseAreas,
      },
      discoverySource: {
        source: discoverySource,
        otherDetail: discoveryOtherDetail.trim() || undefined,
      },
    };

    const upgradeClaimPending =
      isUpgradingFromPersonal && existingSession.personalParticipation
        ? {
            personalAccountId:
              existingSession.personalParticipation.personalAccountId,
            referenceCode: existingSession.personalParticipation.referenceCode,
            submissionId:
              existingSession.personalParticipation.associatedSubmissionId,
            submissionType:
              existingSession.personalParticipation.associatedSubmissionType,
          }
        : undefined;

    const businessSession = buildBusinessSession({
      fullName: fullName.trim(),
      email: googleEmail || 'mutale.motors@gmail.com',
      phoneDisplay: formattedPhone,
      city,
      country: country.trim(),
      province: province.trim(),
      preferredContact,
      businessName: resolvedBusinessName,
      businessProfile,
      agentStatus: 'approved',
      upgradeClaimPending,
    });

    onComplete(businessSession);
  };

  const jumpToEditStep = (targetStep: number) => {
    setStepError(null);
    setReturnToReview(true);
    setStep(targetStep);
  };

  const handleBack = () => {
    setStepError(null);
    if (returnToReview) {
      setReturnToReview(false);
      setStep(9);
      return;
    }
    if (step === 1) {
      onBackHome();
      return;
    }
    setStep((s) => Math.max(1, s - 1));
  };

  const stepLabels = [
    'Google Sign-In',
    'Business Activity',
    'Personal Details',
    'Location',
    'Business Type',
    'Business Details',
    'Availability',
    'Discovery',
    'Review & Submit',
  ];

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#0F1633] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E7EAF2]">
        <div className="max-w-[780px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back"
              className="w-10 h-10 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="cursor-pointer shrink-0"
            >
              <ZaviiLogo size="sm" />
            </button>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#6E758A] tabular-nums">
              Step {step} of {TOTAL_STEPS}
            </span>
            {onOpenHelp && (
              <button
                type="button"
                onClick={onOpenHelp}
                aria-label="Help"
                className="w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer"
              >
                <HelpCircle className="w-[17px] h-[17px]" />
              </button>
            )}
          </div>
        </div>

        {/* 9-Segment Progress Bar */}
        <div className="max-w-[780px] mx-auto px-4 sm:px-6 pb-3">
          <div className="grid grid-cols-9 gap-1.5" aria-hidden="true">
            {Array.from({ length: TOTAL_STEPS }).map((_, idx) => {
              const sNum = idx + 1;
              const filled = sNum <= step;
              return (
                <div
                  key={sNum}
                  className={`h-1.5 rounded-full transition-colors duration-200 ${
                    sNum === step
                      ? 'bg-[#0F1633]'
                      : filled
                      ? 'bg-[#66F7C2]'
                      : 'bg-[#E7EAF2]'
                  }`}
                />
              );
            })}
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#6E758A]">
            <span className="font-medium text-[#0F1633]">
              {stepLabels[step - 1]}
            </span>
            {googleAuthenticated && googleEmail && (
              <span className="truncate max-w-[220px]">{googleEmail}</span>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[600px] mx-auto px-4 sm:px-6 py-7 sm:py-10">
        {isUpgradingFromPersonal && (
          <div className="mb-4 rounded-[18px] border border-[#BDEFD9] bg-[#E8FAF3] p-4 flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-[#0E7A50] shrink-0 mt-0.5" />
            <div className="text-[12.5px] text-[#0F1633] leading-relaxed">
              <strong>Upgrading from Personal Account:</strong> Sign in with Google and optionally carry over {existingSession.personalParticipation?.referenceCode}.
            </div>
          </div>
        )}

        <div className="bg-white rounded-[24px] border border-[#E7EAF2] shadow-[0_8px_28px_rgba(15,22,51,0.05)] p-6 sm:p-8 space-y-6">
          {/* ================================================================ */}
          {/* STEP 1: GOOGLE AUTHENTICATION                                    */}
          {/* ================================================================ */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#0F1633]">
                  Create your Business Account
                </h1>
                <p className="mt-2 text-[14px] text-[#4C5570] leading-relaxed">
                  Sign in with Google, then finish a quick business profile.
                </p>
              </div>

              {googleAuthenticated ? (
                <div className="rounded-[16px] border border-[#BDEFD9] bg-[#E8FAF3] p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <CheckCircle2 className="w-5 h-5 text-[#118C5B] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#0F1633]">
                        Google account connected
                      </div>
                      <div className="text-[12.5px] text-[#4C5B63] truncate">
                        {googleEmail}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-4 py-2 rounded-full bg-[#0F1633] text-white text-[12.5px] font-semibold shrink-0 cursor-pointer"
                  >
                    Continue
                  </button>
                </div>
              ) : (
                <GoogleSignInButton
                  onClick={() => handleGoogleAuthStep('new-business')}
                  loading={isGoogleLoading}
                  label="Continue with Google"
                  loadingLabel="Connecting Google..."
                />
              )}

              {stepError && (
                <InlineErrorAlert
                  message={stepError}
                  onDismiss={() => setStepError(null)}
                />
              )}

              <div className="pt-1 text-center text-[13px] text-[#6E758A]">
                Already have a Business Account?{' '}
                <button
                  type="button"
                  onClick={onGoToLogin}
                  className="font-semibold text-[#0E7A50] hover:underline cursor-pointer"
                >
                  Log in
                </button>
              </div>

              {/* Phase 1 Google OAuth Preview Scenarios (Removed in Phase 2) */}
              <div className="pt-3 border-t border-[#F0F2F7]">
                <button
                  type="button"
                  onClick={() => setShowGooglePreview((v) => !v)}
                  className="w-full flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.05em] text-[#8E95A8] hover:text-[#0F1633] cursor-pointer"
                >
                  <span>Preview Google auth scenarios</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      showGooglePreview ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {showGooglePreview && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11.5px]">
                    <button
                      type="button"
                      onClick={() => handleGoogleAuthStep('existing-business')}
                      className="px-2.5 py-1.5 rounded-lg bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] font-medium cursor-pointer"
                    >
                      Existing Business Google Account
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGoogleAuthStep('cancelled')}
                      className="px-2.5 py-1.5 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] font-medium cursor-pointer"
                    >
                      Google cancelled
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGoogleAuthStep('network-error')}
                      className="px-2.5 py-1.5 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] font-medium cursor-pointer"
                    >
                      Network error
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* STEP 2: BUSINESS DIRECTION                                       */}
          {/* ================================================================ */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                  What do you do on Zavii?
                </h1>
                <p className="mt-1.5 text-[13.5px] text-[#6E758A]">
                  Select all that apply to tailor your feed.
                </p>
              </div>

              <div className="space-y-2.5">
                {ACTIVITY_OPTIONS.map((opt) => {
                  const selected = activityPreferences.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        toggleMultiItem(
                          activityPreferences,
                          opt.id,
                          setActivityPreferences
                        )
                      }
                      className={`w-full p-4 rounded-[16px] border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#E8FAF3] border-[#118C5B]'
                          : 'bg-[#F9FAFC] border-[#E7EAF2] hover:border-[#B8C0D4]'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                          selected
                            ? 'bg-[#0F1633] text-[#66F7C2]'
                            : 'bg-white border border-[#CBD1E1] text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14.5px] font-semibold text-[#0F1633]">
                          {opt.label}
                        </div>
                        <div className="text-[12.5px] text-[#6E758A] mt-0.5">
                          {opt.hint}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* STEP 3: PERSONAL INFORMATION                                     */}
          {/* ================================================================ */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                  Let&apos;s get to know you
                </h1>
                <p className="mt-1.5 text-[13.5px] text-[#6E758A]">
                  Used for your business profile and agreed connections.
                </p>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Full name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (stepError) setStepError(null);
                  }}
                  placeholder="e.g. Mutale Banda"
                  className="w-full h-12 px-4 rounded-[14px] border border-[#DCE0EE] bg-[#F9FAFC] text-[14px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Contact phone number
                </label>
                <div className="flex items-center h-12 rounded-[14px] border border-[#DCE0EE] bg-[#F9FAFC] focus-within:border-[#0F1633] focus-within:bg-white overflow-hidden">
                  <span className="px-3.5 text-[13px] font-semibold text-[#6E758A] border-r border-[#DCE0EE] h-full flex items-center gap-1.5 shrink-0">
                    <Phone className="w-3.5 h-3.5" />
                    +260
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={phoneDigits}
                    onChange={(e) => {
                      setPhoneDigits(e.target.value);
                      if (stepError) setStepError(null);
                    }}
                    placeholder="97 123 4567"
                    className="flex-1 h-full px-3.5 bg-transparent text-[14px] text-[#0F1633] tabular-nums focus:outline-none"
                  />
                </div>
                <p className="mt-1.5 text-[12px] text-[#6E758A]">
                  For agreed connections only — never used for login.
                </p>
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Preferred contact method
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['WhatsApp', 'Phone call'] as const).map((method) => {
                    const active = preferredContact === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPreferredContact(method)}
                        className={`h-11 rounded-[12px] border text-[13.5px] font-semibold cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#0F1633] border-[#0F1633] text-white'
                            : 'bg-[#F9FAFC] border-[#DCE0EE] text-[#0F1633]'
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* STEP 4: LOCATION INFORMATION                                     */}
          {/* ================================================================ */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                  Where do you operate?
                </h1>
                <p className="mt-1.5 text-[13.5px] text-[#6E758A]">
                  Help buyers and sellers know your primary base and coverage.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                    Country
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                    Province
                  </label>
                  <select
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                  >
                    {ZAMBIAN_PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Primary city or town
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CITIES.map((c) => {
                    const active = city === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleCityChange(c)}
                        className={`h-11 px-3 rounded-[12px] border text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#66F7C2] border-[#0F1633] text-[#0F1633]'
                            : 'bg-[#F9FAFC] border-[#E7EAF2] text-[#0F1633] hover:border-[#B8C0D4]'
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Additional service area (optional)
                </label>
                <input
                  type="text"
                  value={additionalServiceArea}
                  onChange={(e) => setAdditionalServiceArea(e.target.value)}
                  placeholder="e.g. Great East Road, Chirundu border, Copperbelt corridor"
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                />
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* STEP 5: BUSINESS CLASSIFICATION                                  */}
          {/* ================================================================ */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                  What best describes your business?
                </h1>
                <p className="mt-1.5 text-[13.5px] text-[#6E758A]">
                  Choose one so we only ask the business details relevant to you.
                </p>
              </div>

              <div className="space-y-3">
                {CLASSIFICATION_OPTIONS.map((opt) => {
                  const selected = classification === opt.id;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setClassification(opt.id);
                        setStepError(null);
                      }}
                      className={`w-full p-4 rounded-[18px] border text-left flex items-start gap-3.5 transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#E8FAF3] border-[#118C5B] shadow-[0_2px_10px_rgba(17,140,91,0.08)]'
                          : 'bg-[#F9FAFC] border-[#E7EAF2] hover:border-[#B8C0D4]'
                      }`}
                    >
                      <span
                        className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 ${
                          selected
                            ? 'bg-[#0F1633] text-[#66F7C2]'
                            : 'bg-white border border-[#E7EAF2] text-[#0F1633]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[15px] font-bold text-[#0F1633]">
                          {opt.title}
                        </div>
                        <div className="text-[12.5px] text-[#6E758A] mt-0.5 leading-relaxed">
                          {opt.description}
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-1 ${
                          selected
                            ? 'bg-[#0F1633] text-[#66F7C2]'
                            : 'border border-[#CBD1E1] bg-white text-transparent'
                        }`}
                      >
                        <Check className="w-3 h-3" strokeWidth={2.8} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* STEP 6: CONDITIONAL BUSINESS DETAILS                             */}
          {/* ================================================================ */}
          {step === 6 && classification === 'INDEPENDENT_AGENT' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                  Independent Agent details
                </h1>
                <p className="mt-1.5 text-[13.5px] text-[#6E758A]">
                  Share how you work and which cities you cover.
                </p>
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Operating setup
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      ['independent', 'Operating independently'],
                      ['representing_business', 'Representing a business'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setAgentOperatingMode(id)}
                      className={`h-11 px-3.5 rounded-[12px] border text-[13px] font-semibold cursor-pointer ${
                        agentOperatingMode === id
                          ? 'bg-[#0F1633] border-[#0F1633] text-white'
                          : 'bg-[#F9FAFC] border-[#DCE0EE] text-[#0F1633]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Business or trading name{' '}
                  {agentOperatingMode === 'independent' ? '(optional)' : ''}
                </label>
                <input
                  type="text"
                  value={agentTradingName}
                  onChange={(e) => setAgentTradingName(e.target.value)}
                  placeholder="e.g. Mwansa Auto Connect"
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Experience duration
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {EXPERIENCE_OPTIONS.map((exp) => (
                    <button
                      key={exp}
                      type="button"
                      onClick={() => setAgentExperience(exp)}
                      className={`h-10 px-3 rounded-[10px] border text-[12.5px] font-semibold cursor-pointer ${
                        agentExperience === exp
                          ? 'bg-[#66F7C2] border-[#0F1633] text-[#0F1633]'
                          : 'bg-[#F9FAFC] border-[#E7EAF2] text-[#0F1633]'
                      }`}
                    >
                      {exp}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Locations served
                </span>
                <div className="flex flex-wrap gap-2">
                  {ALL_SERVICE_CITIES.map((loc) => {
                    const active = agentLocations.includes(loc);
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() =>
                          toggleMultiItem(agentLocations, loc, setAgentLocations)
                        }
                        className={`px-3.5 py-2 rounded-xl border text-[12.5px] font-medium cursor-pointer ${
                          active
                            ? 'bg-[#0F1633] border-[#0F1633] text-white'
                            : 'bg-[#F9FAFC] border-[#E7EAF2] text-[#4C5570]'
                        }`}
                      >
                        {loc}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 6 && classification === 'DEALERSHIP' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                  Dealership details
                </h1>
                <p className="mt-1.5 text-[13.5px] text-[#6E758A]">
                  Tell buyers and sellers about your showroom or yard.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                    Dealership name
                  </label>
                  <input
                    type="text"
                    value={dealershipName}
                    onChange={(e) => setDealershipName(e.target.value)}
                    placeholder="e.g. Katongo Executive Motors"
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                    Dealership location
                  </label>
                  <input
                    type="text"
                    value={dealershipLocation}
                    onChange={(e) => setDealershipLocation(e.target.value)}
                    placeholder="e.g. Great East Road, Lusaka"
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Dealership type
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      ['independent', 'Independent dealership'],
                      ['authorised', 'Authorised dealership'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setDealershipKind(id)}
                      className={`h-11 px-3 rounded-[12px] border text-[13px] font-semibold cursor-pointer ${
                        dealershipKind === id
                          ? 'bg-[#0F1633] border-[#0F1633] text-white'
                          : 'bg-[#F9FAFC] border-[#DCE0EE] text-[#0F1633]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Vehicle types dealt in
                </span>
                <div className="flex flex-wrap gap-2">
                  {VEHICLE_TYPE_OPTIONS.map((vt) => {
                    const active = dealershipVehicleTypes.includes(vt);
                    return (
                      <button
                        key={vt}
                        type="button"
                        onClick={() =>
                          toggleMultiItem(
                            dealershipVehicleTypes,
                            vt,
                            setDealershipVehicleTypes
                          )
                        }
                        className={`px-3.5 py-2 rounded-xl border text-[12.5px] font-medium cursor-pointer ${
                          active
                            ? 'bg-[#66F7C2] border-[#0F1633] text-[#0F1633] font-semibold'
                            : 'bg-[#F9FAFC] border-[#E7EAF2] text-[#4C5570]'
                        }`}
                      >
                        {vt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Locations served
                </span>
                <div className="flex flex-wrap gap-2">
                  {ALL_SERVICE_CITIES.map((loc) => {
                    const active = dealershipLocations.includes(loc);
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() =>
                          toggleMultiItem(
                            dealershipLocations,
                            loc,
                            setDealershipLocations
                          )
                        }
                        className={`px-3.5 py-2 rounded-xl border text-[12.5px] font-medium cursor-pointer ${
                          active
                            ? 'bg-[#0F1633] border-[#0F1633] text-white'
                            : 'bg-[#F9FAFC] border-[#E7EAF2] text-[#4C5570]'
                        }`}
                      >
                        {loc}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 6 && classification === 'OTHER' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                  Tell us about your business
                </h1>
                <p className="mt-1.5 text-[13.5px] text-[#6E758A]">
                  Share what your business focuses on and where you operate.
                </p>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Business name
                </label>
                <input
                  type="text"
                  value={otherBusinessName}
                  onChange={(e) => setOtherBusinessName(e.target.value)}
                  placeholder="e.g. Zambezi Fleet & Imports"
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Brief description of business
                </label>
                <textarea
                  rows={3}
                  value={otherDescription}
                  onChange={(e) => setOtherDescription(e.target.value)}
                  placeholder="Describe the vehicles or sourcing services you provide..."
                  className="w-full p-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                />
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Operating locations
                </span>
                <div className="flex flex-wrap gap-2">
                  {ALL_SERVICE_CITIES.map((loc) => {
                    const active = otherLocations.includes(loc);
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() =>
                          toggleMultiItem(otherLocations, loc, setOtherLocations)
                        }
                        className={`px-3.5 py-2 rounded-xl border text-[12.5px] font-medium cursor-pointer ${
                          active
                            ? 'bg-[#0F1633] border-[#0F1633] text-white'
                            : 'bg-[#F9FAFC] border-[#E7EAF2] text-[#4C5570]'
                        }`}
                      >
                        {loc}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* STEP 7: AVAILABILITY & COVERAGE                                  */}
          {/* ================================================================ */}
          {step === 7 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                  When are you available?
                </h1>
                <p className="mt-1.5 text-[13.5px] text-[#6E758A]">
                  Set your typical days, hours, and active response areas.
                </p>
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Days available
                </span>
                <div className="grid grid-cols-7 gap-1.5">
                  {DAYS_OF_WEEK.map((day) => {
                    const active = daysAvailable.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          toggleMultiItem(daysAvailable, day, setDaysAvailable)
                        }
                        className={`h-10 rounded-[10px] border text-[12px] font-semibold cursor-pointer ${
                          active
                            ? 'bg-[#0F1633] border-[#0F1633] text-white'
                            : 'bg-[#F9FAFC] border-[#E7EAF2] text-[#4C5570]'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  General availability
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {AVAILABILITY_WINDOWS.map((win) => (
                    <button
                      key={win}
                      type="button"
                      onClick={() => setGeneralAvailability(win)}
                      className={`px-3.5 py-2.5 rounded-[12px] border text-left text-[12.5px] font-semibold cursor-pointer ${
                        generalAvailability === win
                          ? 'bg-[#E8FAF3] border-[#118C5B] text-[#0F1633]'
                          : 'bg-[#F9FAFC] border-[#E7EAF2] text-[#4C5570]'
                      }`}
                    >
                      {win}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                  Response areas
                </span>
                <div className="flex flex-wrap gap-2">
                  {ALL_SERVICE_CITIES.map((area) => {
                    const active = responseAreas.includes(area);
                    return (
                      <button
                        key={area}
                        type="button"
                        onClick={() =>
                          toggleMultiItem(responseAreas, area, setResponseAreas)
                        }
                        className={`px-3.5 py-2 rounded-xl border text-[12.5px] font-medium cursor-pointer ${
                          active
                            ? 'bg-[#0F1633] border-[#0F1633] text-white'
                            : 'bg-[#F9FAFC] border-[#E7EAF2] text-[#4C5570]'
                        }`}
                      >
                        {area}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* STEP 8: DISCOVERY SOURCE                                         */}
          {/* ================================================================ */}
          {step === 8 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                  How did you hear about Zavii?
                </h1>
                <p className="mt-1.5 text-[13.5px] text-[#6E758A]">
                  Helps us reach more dealers and agents across Zambia.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {DISCOVERY_SOURCES.map((source) => {
                  const selected = discoverySource === source;
                  return (
                    <button
                      key={source}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setDiscoverySource(source);
                        setStepError(null);
                      }}
                      className={`h-12 px-4 rounded-[14px] border text-[13.5px] font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#E8FAF3] border-[#118C5B] text-[#0F1633]'
                          : 'bg-[#F9FAFC] border-[#E7EAF2] text-[#0F1633] hover:border-[#B8C0D4]'
                      }`}
                    >
                      <span>{source}</span>
                      {selected && (
                        <Check className="w-4 h-4 text-[#0E7A50]" strokeWidth={2.6} />
                      )}
                    </button>
                  );
                })}
              </div>

              {(discoverySource === 'Other' ||
                discoverySource === 'Referral' ||
                discoverySource === 'Another agent') && (
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                    {discoverySource === 'Referral'
                      ? 'Who referred you?'
                      : discoverySource === 'Another agent'
                      ? 'Agent or dealership name'
                      : 'Tell us where you heard about Zavii'}
                  </label>
                  <input
                    type="text"
                    value={discoveryOtherDetail}
                    onChange={(e) => setDiscoveryOtherDetail(e.target.value)}
                    placeholder="Enter name or details..."
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>
              )}
            </div>
          )}

          {/* ================================================================ */}
          {/* STEP 9: REVIEW & COMPLETION                                      */}
          {/* ================================================================ */}
          {step === 9 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                  Review &amp; complete registration
                </h1>
                <p className="mt-1.5 text-[13.5px] text-[#6E758A]">
                  Check your details below before opening your dashboard.
                </p>
              </div>

              <div className="space-y-3">
                {/* Summary Card: Account & Direction */}
                <div className="rounded-[16px] border border-[#E7EAF2] bg-[#F8F9FC] p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1 text-[13px]">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
                      Google &amp; Activity
                    </div>
                    <div className="font-semibold text-[#0F1633]">{googleEmail}</div>
                    <div className="text-[#4C5570]">
                      Activity: {activityPreferences.join(', ')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToEditStep(2)}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0E7A50] hover:underline cursor-pointer shrink-0"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                </div>

                {/* Summary Card: Contact & Location */}
                <div className="rounded-[16px] border border-[#E7EAF2] bg-[#F8F9FC] p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1 text-[13px]">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
                      Contact &amp; Location
                    </div>
                    <div className="font-semibold text-[#0F1633]">
                      {fullName} · +260 {formatZambianLocalDigits(normalizedPhoneDigits)}
                    </div>
                    <div className="text-[#4C5570]">
                      {city}, {province}, {country}
                      {additionalServiceArea ? ` · ${additionalServiceArea}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToEditStep(3)}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0E7A50] hover:underline cursor-pointer shrink-0"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                </div>

                {/* Summary Card: Business Classification & Details */}
                <div className="rounded-[16px] border border-[#E7EAF2] bg-[#F8F9FC] p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1 text-[13px]">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
                      Business Profile
                    </div>
                    <div className="font-semibold text-[#0F1633]">
                      {classificationDisplayLabel(classification || undefined)}
                      {classification === 'DEALERSHIP' && dealershipName
                        ? ` · ${dealershipName}`
                        : classification === 'OTHER' && otherBusinessName
                        ? ` · ${otherBusinessName}`
                        : agentTradingName
                        ? ` · ${agentTradingName}`
                        : ''}
                    </div>
                    <div className="text-[#4C5570]">
                      {classification === 'INDEPENDENT_AGENT' &&
                        `${agentExperience} · ${agentLocations.join(', ')}`}
                      {classification === 'DEALERSHIP' &&
                        `${dealershipLocation} · ${dealershipVehicleTypes.join(', ')}`}
                      {classification === 'OTHER' &&
                        `${otherDescription} · ${otherLocations.join(', ')}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToEditStep(5)}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0E7A50] hover:underline cursor-pointer shrink-0"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                </div>

                {/* Summary Card: Availability & Discovery */}
                <div className="rounded-[16px] border border-[#E7EAF2] bg-[#F8F9FC] p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1 text-[13px]">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
                      Availability &amp; Discovery
                    </div>
                    <div className="font-semibold text-[#0F1633]">
                      {daysAvailable.join(', ')} · {generalAvailability}
                    </div>
                    <div className="text-[#4C5570]">
                      Areas: {responseAreas.join(', ')} · Heard via {discoverySource}
                      {discoveryOtherDetail ? ` (${discoveryOtherDetail})` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToEditStep(7)}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0E7A50] hover:underline cursor-pointer shrink-0"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                </div>
              </div>

              {/* Legal Checkboxes (Un-preselected) */}
              <div className="space-y-2.5 pt-2 border-t border-[#F0F2F7]">
                <label className="flex items-start gap-2.5 text-[12.5px] text-[#0F1633] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => {
                      setAcceptedTerms(e.target.checked);
                      if (stepError) setStepError(null);
                    }}
                    className="mt-0.5 w-4 h-4 accent-[#0F1633]"
                  />
                  <span>
                    I accept the{' '}
                    <button
                      type="button"
                      onClick={() => openDocument('terms')}
                      className="font-semibold text-[#0E7A50] underline cursor-pointer"
                    >
                      Terms &amp; Conditions
                    </button>
                    .
                  </span>
                </label>

                <label className="flex items-start gap-2.5 text-[12.5px] text-[#0F1633] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedPrivacy}
                    onChange={(e) => {
                      setAcceptedPrivacy(e.target.checked);
                      if (stepError) setStepError(null);
                    }}
                    className="mt-0.5 w-4 h-4 accent-[#0F1633]"
                  />
                  <span>
                    I accept the{' '}
                    <button
                      type="button"
                      onClick={() => openDocument('privacy')}
                      className="font-semibold text-[#0E7A50] underline cursor-pointer"
                    >
                      Privacy Policy
                    </button>
                    .
                  </span>
                </label>

                <label className="flex items-start gap-2.5 text-[12.5px] text-[#0F1633] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedCommission}
                    onChange={(e) => {
                      setAcceptedCommission(e.target.checked);
                      if (stepError) setStepError(null);
                    }}
                    className="mt-0.5 w-4 h-4 accent-[#0F1633]"
                  />
                  <span>
                    I accept the{' '}
                    <button
                      type="button"
                      onClick={() => openDocument('commission')}
                      className="font-semibold text-[#0E7A50] underline cursor-pointer"
                    >
                      Commission Policy
                    </button>
                    .
                  </span>
                </label>
              </div>
            </div>
          )}

          {step !== 1 && stepError && (
            <InlineErrorAlert
              message={stepError}
              onDismiss={() => setStepError(null)}
            />
          )}

          {/* Footer Action Row */}
          {step >= 2 && step < 9 && (
            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="h-11 px-4 rounded-full border border-[#DCE0EE] text-[13px] font-semibold text-[#0F1633] hover:bg-[#F3F5F8] cursor-pointer"
              >
                {returnToReview ? 'Back to review' : 'Back'}
              </button>
              <button
                type="button"
                onClick={validateAndAdvance}
                className="h-11 px-6 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span>{returnToReview ? 'Save & return to review' : 'Continue'}</span>
                <ArrowRight className="w-4 h-4 text-[#66F7C2]" />
              </button>
            </div>
          )}

          {step === 9 && (
            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBack}
                disabled={isCompleting}
                className="h-12 px-5 rounded-full border border-[#DCE0EE] text-[13.5px] font-semibold text-[#0F1633] hover:bg-[#F3F5F8] cursor-pointer disabled:opacity-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleCompleteRegistration}
                disabled={isCompleting}
                className="flex-1 h-12 px-6 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[14.5px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-65"
              >
                {isCompleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Setting up Business Account...</span>
                  </>
                ) : (
                  <>
                    <span>Complete Registration</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
