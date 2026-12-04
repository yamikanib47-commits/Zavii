import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, Loader2, ShieldCheck, Upload } from 'lucide-react';
import { ZaviiLogo } from './ZaviiLogo';
import { AuthSession, ZambianCity } from '../types/leads';
import { LegalConsentChecklist } from './legal/LegalDocumentModal';
import { useLegal } from '../context/LegalContext';
import { InlineErrorAlert } from './feedback/StatePrimitives';
import { InlineAccountConnector } from './auth/InlineAccountConnector';
import {
  formatZambianLocalDigits,
  isValidZambianMobileDigits,
  normalizeZambianMobileDigits,
} from '../utils/phoneValidation';

interface AgentOnboardingFlowProps {
  initialStep?: number;
  existingSession?: AuthSession | null;
  existingPendingSession?: AuthSession | null;
  onApplicationSubmitted: (session: AuthSession) => void;
  onSimulateApprove: (session: AuthSession) => void;
  onBackHome: () => void;
  onGoToLogin: () => void;
  onOpenHelp: () => void;
}

const CITIES: Exclude<ZambianCity, 'All Zambia'>[] = [
  'Lusaka',
  'Kitwe',
  'Ndola',
  'Kabwe',
  'Livingstone',
];

const VEHICLE_TYPE_OPTIONS = ['Sedans', 'Hatchbacks', 'SUVs', 'Bakkies / 4x4', 'Electric'];
const EXPERIENCE_OPTIONS = ['Less than 1 year', '1–2 years', '3–5 years', '5+ years'];

export const AgentOnboardingFlow: React.FC<AgentOnboardingFlowProps> = ({
  initialStep = 1,
  existingSession,
  existingPendingSession,
  onApplicationSubmitted,
  onSimulateApprove,
  onBackHome,
  onGoToLogin,
  onOpenHelp,
}) => {
  const { documents, openDocument } = useLegal();
  const [step, setStep] = useState<number>(initialStep);
  const seedSession = existingPendingSession || existingSession;

  // Step 1: Account Sign-In & Legal Consents
  const [googleLinked, setGoogleLinked] = useState<boolean>(
    Boolean(seedSession?.email)
  );
  const [authProvider, setAuthProvider] = useState<'email' | 'google'>(
    seedSession?.authProvider || 'google'
  );
  const [fullName, setFullName] = useState(
    seedSession?.fullName || 'Chanda Mwansa'
  );
  const [phoneDigits, setPhoneDigits] = useState(
    seedSession?.phone
      ? seedSession.phone.replace(/^\+260\s*/, '')
      : '97 555 0101'
  );
  const [email, setEmail] = useState(
    seedSession?.email || 'chanda.mwansa@gmail.com'
  );
  // Mandatory registration consent checkboxes MUST start un-preselected
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [acknowledgedPrivacy, setAcknowledgedPrivacy] = useState(false);
  const [understoodCommission, setUnderstoodCommission] = useState(false);
  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 2: Contact Phone (profile contact info only, not auth)
  const [step2Error, setStep2Error] = useState<string | null>(null);
  const [step3Error, setStep3Error] = useState<string | null>(null);
  const [step5Error, setStep5Error] = useState<string | null>(null);

  // Step 3: Professional Profile
  const [businessName, setBusinessName] = useState(
    existingPendingSession?.businessName || 'Mwansa Auto Connect'
  );
  const [agentType, setAgentType] = useState<
    'Independent agent' | 'Dealership' | 'Vehicle supplier'
  >('Independent agent');
  const [experience, setExperience] = useState('3–5 years');
  const [city, setCity] = useState<Exclude<ZambianCity, 'All Zambia'>>(
    existingPendingSession?.city || 'Lusaka'
  );

  // Step 4: Specialisation
  const [specialisations, setSpecialisations] = useState<string[]>([
    'Sedans',
    'Hatchbacks',
    'SUVs',
  ]);
  const [serviceScope, setServiceScope] = useState(
    'Vehicle sourcing & selling assistance'
  );
  const [coverageCities, setCoverageCities] = useState<
    Exclude<ZambianCity, 'All Zambia'>[]
  >(['Lusaka', 'Kitwe', 'Ndola']);
  const [preferredContact, setPreferredContact] = useState<'WhatsApp' | 'Phone call'>(
    existingPendingSession?.preferredContact || 'WhatsApp'
  );

  // Step 5: Verification
  const [nrcNumber, setNrcNumber] = useState('NRC-DEMO-101');
  const [idUploaded, setIdUploaded] = useState(true);
  const [tradingCertUploaded, setTradingCertUploaded] = useState(false);

  // Step 6: Submit Application checkboxes (un-preselected)
  const [agentAccuracyCheck, setAgentAccuracyCheck] = useState(false);
  const [agentGuidelinesCheck, setAgentGuidelinesCheck] = useState(false);

  const formattedPhone = `+260 ${phoneDigits.trim() || '97 555 0101'}`;

  const handleConnectAccount = (
    connectedEmail: string,
    provider: 'email' | 'google'
  ) => {
    setStep1Error(null);
    setGoogleLinked(true);
    setAuthProvider(provider);
    setEmail(connectedEmail);
  };

  const toggleMultiItem = <T extends string>(
    list: T[],
    setList: React.Dispatch<React.SetStateAction<T[]>>,
    item: T
  ) => {
    setList((prev) =>
      prev.includes(item)
        ? prev.length > 1
          ? prev.filter((x) => x !== item)
          : prev
        : [...prev, item]
    );
  };

  const buildSession = (status: 'pending' | 'approved'): AuthSession => ({
    isAuthenticated: true,
    role: 'agent',
    interests: seedSession?.interests?.length
      ? Array.from(new Set([...seedSession.interests, 'agent']))
      : ['agent'],
    authProvider,
    emailVerified: true,
    isNewUser: true,
    fullName: fullName.trim() || 'Chanda Mwansa',
    phone: formattedPhone,
    phoneVerificationStatus: 'pending_verification',
    phoneUpdatedAt: 'Just now',
    city,
    preferredContact,
    email: email.trim(),
    businessName: businessName.trim() || 'Mwansa Auto Connect',
    agentStatus: status,
    accountStatus: 'active',
    profileCompleted: true,
  });

  const handleApplicationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (
      !agreedTerms ||
      !acknowledgedPrivacy ||
      !understoodCommission ||
      !agentAccuracyCheck ||
      !agentGuidelinesCheck
    ) {
      setSubmitError(
        'Please confirm all legal agreements and agent accuracy declarations before submitting.'
      );
      return;
    }

    const termsVer =
      documents.find((d) => d.id === 'terms')?.activeVersion || '1.0';
    const privacyVer =
      documents.find((d) => d.id === 'privacy')?.activeVersion || '1.0';
    const commissionVer =
      documents.find((d) => d.id === 'commission')?.activeVersion || '1.0';

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim() || 'Chanda Mwansa',
          phone: formattedPhone,
          city,
          role: 'agent',
          consents: [
            {
              documentId: 'terms',
              version: termsVer,
              accepted: agreedTerms,
              statement: "I have read and agree to Zavii's Terms & Conditions.",
            },
            {
              documentId: 'privacy',
              version: privacyVer,
              accepted: acknowledgedPrivacy,
              statement:
                "I acknowledge Zavii's Privacy Policy and understand how my information is used.",
            },
            {
              documentId: 'commission',
              version: commissionVer,
              accepted: understoodCommission,
              statement:
                "I understand Zavii's Commission Policy and the responsibilities associated with offers and connections.",
            },
          ],
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitError(
          data.error || 'Could not record consent for registration. Please review and try again.'
        );
        return;
      }

      const pendingSession = buildSession('pending');
      onApplicationSubmitted(pendingSession);
      setStep(7);
    } catch {
      setSubmitError('Network error submitting application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalSegments = 6;

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#0F1633] flex flex-col justify-between">
      {/* Header */}
      <header className="w-full max-w-[1140px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={onBackHome}
          className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F1633]"
        >
          <ZaviiLogo size="sm" />
        </button>

        <button
          type="button"
          onClick={onOpenHelp}
          className="text-[12px] sm:text-[12.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
        >
          <span className="sm:hidden">Help</span>
          <span className="hidden sm:inline">Need a hand? Contact support</span>
        </button>
      </header>

      {/* Main Split Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-4 sm:py-8">
        <div className="w-full max-w-[820px] flex flex-col lg:flex-row items-stretch lg:items-start justify-center gap-6 lg:gap-7">
          {/* Dark Info Panel */}
          <aside className="hidden lg:flex w-[310px] shrink-0 bg-[#121933] text-white rounded-[24px] p-7 flex-col justify-between min-h-[540px] shadow-[0_12px_32px_rgba(15,22,51,0.12)]">
            <div>
              <div className="text-[9.5px] font-semibold tracking-[0.08em] uppercase text-[#66F7C2]">
                AGENT NETWORK · ZAMBIA
              </div>
              <h2 className="text-[28px] font-bold tracking-[-0.02em] leading-[1.18] mt-3">
                Quality demand. Direct connections.
              </h2>
              <p className="text-[12.5px] text-white/70 leading-relaxed mt-3">
                Approved agents access verified buyer and seller requests and establish direct connections on agreed terms.
              </p>

              <ol className="mt-7 space-y-3.5 text-[12px] text-white/90">
                {[
                  ['01', 'Sign in with email or Google'],
                  ['02', 'Add professional profile'],
                  ['03', 'Confirm specialisation & ID'],
                  ['04', 'Application reviewed by ZAVII'],
                  ['05', 'See buyer & seller requests'],
                ].map(([num, label]) => (
                  <li key={num} className="flex items-center gap-3">
                    <span className="text-[10.5px] font-semibold text-[#66F7C2] tabular-nums">
                      {num}
                    </span>
                    <span>{label}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-8 text-[9px] tracking-[0.06em] uppercase text-white/40 leading-relaxed">
                VERIFY → APPLY → APPROVAL
                <br />
                OFFERS → AGREEMENT → CONNECTION
              </div>
            </div>

            <div className="pt-5 border-t border-white/10 text-[11px] text-white/55">
              Professional verification protects buyers &amp; sellers.
            </div>
          </aside>

          {/* Right Form Card */}
          <section className="w-full max-w-[440px] mx-auto lg:mx-0 bg-transparent sm:bg-white sm:rounded-[24px] sm:border sm:border-[#E7EAF2] sm:shadow-[0_6px_28px_rgba(15,22,51,0.05)] px-1 sm:p-7">
            <div className="text-[10.5px] font-semibold tracking-[0.05em] uppercase text-[#6E758A]">
              {step === 7
                ? 'AGENT APPLICATION · PENDING REVIEW'
                : `AGENT NETWORK · STEP ${step} OF ${totalSegments}`}
            </div>
            <div
              className="mt-2 grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${totalSegments}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: totalSegments }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-[3px] rounded-full transition-colors ${
                    idx < Math.min(step, totalSegments) ? 'bg-[#0F1633]' : 'bg-[#DDE1EC]'
                  }`}
                />
              ))}
            </div>

            {/* STEP 1: GOOGLE SIGN-IN & AGENT ACCOUNT */}
            {step === 1 && (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  const localDigits = normalizeZambianMobileDigits(phoneDigits);
                  if (!googleLinked) {
                    setStep1Error('Sign in with email or Google first to connect your account.');
                    return;
                  }
                  if (fullName.trim().length < 2) {
                    setStep1Error('Enter your full name to continue.');
                    return;
                  }
                  if (!isValidZambianMobileDigits(localDigits)) {
                    setStep1Error('Enter a valid 9-digit Zambian mobile number (e.g. 97 555 0101).');
                    return;
                  }
                  if (!email.trim() || !email.includes('@')) {
                    setStep1Error('Enter a valid account email address.');
                    return;
                  }
                  if (!agreedTerms || !acknowledgedPrivacy || !understoodCommission) {
                    setStep1Error(
                      'Please review and check all three legal consent boxes before continuing.'
                    );
                    return;
                  }
                  setPhoneDigits(formatZambianLocalDigits(localDigits));
                  setStep1Error(null);
                  setStep(2);
                }}
                className="mt-5 space-y-3.5"
              >
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Create your agent account.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Sign in with email or Google to apply for ZAVII&apos;s verified agent network.
                  </p>
                </div>

                <InlineAccountConnector
                  isConnected={googleLinked}
                  connectedEmail={email}
                  connectedProvider={authProvider}
                  defaultEmail={email}
                  onConnect={handleConnectAccount}
                  onDisconnect={() => setGoogleLinked(false)}
                  connectButtonLabel="Use email & password"
                />

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Contact phone number
                  </label>
                  <div className="flex items-center h-11 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] focus-within:border-[#0F1633] focus-within:bg-white overflow-hidden">
                    <span className="px-3 text-[12px] font-medium text-[#6E758A] border-r border-[#DCE0EE] h-full flex items-center shrink-0">
                      ZM +260
                    </span>
                    <input
                      type="tel"
                      value={phoneDigits}
                      onChange={(e) => setPhoneDigits(e.target.value)}
                      required
                      className="flex-1 h-full px-3 bg-transparent text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none"
                    />
                  </div>
                  <p className="text-[10.5px] text-[#8E95A8] mt-1">
                    Used only for agreed connections — never used to sign in.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Account email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>

                <LegalConsentChecklist
                  heading="Legal Terms &amp; Consents"
                  showQuickLinks
                  onOpenDoc={openDocument}
                  items={[
                    {
                      id: 'reg-terms',
                      checked: agreedTerms,
                      onChange: (val) => {
                        setAgreedTerms(val);
                        if (step1Error) setStep1Error(null);
                      },
                      label: (
                        <>
                          I have read and agree to Zavii&apos;s{' '}
                          <button
                            type="button"
                            onClick={() => openDocument('terms')}
                            className="font-semibold text-[#0F1633] underline cursor-pointer"
                          >
                            Terms &amp; Conditions
                          </button>
                          .
                        </>
                      ),
                    },
                    {
                      id: 'reg-privacy',
                      checked: acknowledgedPrivacy,
                      onChange: (val) => {
                        setAcknowledgedPrivacy(val);
                        if (step1Error) setStep1Error(null);
                      },
                      label: (
                        <>
                          I acknowledge Zavii&apos;s{' '}
                          <button
                            type="button"
                            onClick={() => openDocument('privacy')}
                            className="font-semibold text-[#0F1633] underline cursor-pointer"
                          >
                            Privacy Policy
                          </button>{' '}
                          and understand how my information is used.
                        </>
                      ),
                    },
                    {
                      id: 'reg-commission',
                      checked: understoodCommission,
                      onChange: (val) => {
                        setUnderstoodCommission(val);
                        if (step1Error) setStep1Error(null);
                      },
                      label: (
                        <>
                          I understand Zavii&apos;s{' '}
                          <button
                            type="button"
                            onClick={() => openDocument('commission')}
                            className="font-semibold text-[#0F1633] underline cursor-pointer"
                          >
                            Commission Policy
                          </button>{' '}
                          and the responsibilities associated with offers and connections.
                        </>
                      ),
                    },
                  ]}
                />

                {step1Error && <InlineErrorAlert message={step1Error} />}

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={onGoToLogin}
                    className="block w-full text-[11.5px] font-medium text-[#0F1633] hover:underline cursor-pointer"
                  >
                    Already an approved agent? Log in.
                  </button>
                  <button
                    type="button"
                    onClick={onBackHome}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to homepage
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: CONTACT PHONE CONFIRMATION (Profile contact channel, not auth) */}
            {step === 2 && (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  const localDigits = normalizeZambianMobileDigits(phoneDigits);
                  if (!isValidZambianMobileDigits(localDigits)) {
                    setStep2Error(
                      'Enter a valid 9-digit Zambian mobile number (e.g. 97 555 0101).'
                    );
                    return;
                  }
                  setPhoneDigits(formatZambianLocalDigits(localDigits));
                  setStep2Error(null);
                  setStep(3);
                }}
                className="mt-5 space-y-5"
              >
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Confirm your contact number.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Buyers and sellers only see this number once an offer is accepted and connected.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Contact phone number
                  </label>
                  <div className="flex items-center h-11 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] focus-within:border-[#0F1633] focus-within:bg-white overflow-hidden">
                    <span className="px-3 text-[12px] font-medium text-[#6E758A] border-r border-[#DCE0EE] h-full flex items-center shrink-0">
                      ZM +260
                    </span>
                    <input
                      type="tel"
                      value={phoneDigits}
                      onChange={(e) => {
                        setPhoneDigits(e.target.value);
                        if (step2Error) setStep2Error(null);
                      }}
                      className="flex-1 h-full px-3 bg-transparent text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1.5">
                    Preferred contact method
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['WhatsApp', 'Phone call'] as const).map((method) => {
                      const active = preferredContact === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPreferredContact(method)}
                          className={`h-11 rounded-[12px] text-[13px] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#121933] text-white border-[#121933]'
                              : 'bg-white text-[#0F1633] border-[#DCE0EE] hover:bg-[#F5F6FA]'
                          }`}
                        >
                          {method}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-[12px] bg-[#FFFBEB] border border-[#FDE68A] px-3.5 py-2.5 text-[11.5px] text-[#92400E] leading-relaxed">
                  Status on submission: <span className="font-semibold">Pending verification</span>. You sign in with Google ({email}); phone verification activates in Phase 2.
                </div>

                {step2Error && <InlineErrorAlert message={step2Error} />}

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Save contact &amp; continue
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: PROFESSIONAL PROFILE */}
            {step === 3 && (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (businessName.trim().length < 2) {
                    setStep3Error('Enter your business or trading name.');
                    return;
                  }
                  setStep3Error(null);
                  setStep(4);
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Your professional profile.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Help buyers and sellers know who they&apos;re working with.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Business or trading name
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => {
                      setBusinessName(e.target.value);
                      if (step3Error) setStep3Error(null);
                    }}
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1.5">
                    Role
                  </label>
                  <div className="space-y-2">
                    {(['Independent agent', 'Dealership', 'Vehicle supplier'] as const).map(
                      (opt) => {
                        const selected = agentType === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setAgentType(opt)}
                            className={`w-full h-10 px-3.5 rounded-[12px] border flex items-center gap-3 text-left text-[13px] transition-colors cursor-pointer ${
                              selected
                                ? 'border-[#0F1633] bg-white font-medium text-[#0F1633]'
                                : 'border-[#DCE0EE] bg-white text-[#6E758A] hover:border-[#B8C0D4]'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selected ? 'border-[#0F1633]' : 'border-[#CBD1E1]'
                              }`}
                            >
                              {selected && <span className="w-2 h-2 rounded-full bg-[#0F1633]" />}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                      Experience
                    </label>
                    <select
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="w-full h-11 px-3 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                    >
                      {EXPERIENCE_OPTIONS.map((exp) => (
                        <option key={exp} value={exp}>
                          {exp}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                      Based in
                    </label>
                    <select
                      value={city}
                      onChange={(e) =>
                        setCity(e.target.value as Exclude<ZambianCity, 'All Zambia'>)
                      }
                      className="w-full h-11 px-3 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {step3Error && <InlineErrorAlert message={step3Error} />}

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                </div>
              </form>
            )}

            {/* STEP 4: SPECIALISATION & COVERAGE */}
            {step === 4 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(5);
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Specialisation &amp; coverage.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Select the vehicle types and locations you handle.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1.5">
                    Vehicle categories
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {VEHICLE_TYPE_OPTIONS.map((type) => {
                      const active = specialisations.includes(type);
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() =>
                            toggleMultiItem(specialisations, setSpecialisations, type)
                          }
                          className={`px-3 py-1.5 rounded-[10px] text-[12px] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#121933] text-white border-[#121933]'
                              : 'bg-white text-[#0F1633] border-[#DCE0EE] hover:bg-[#F5F6FA]'
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Services offered
                  </label>
                  <select
                    value={serviceScope}
                    onChange={(e) => setServiceScope(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                  >
                    <option value="Vehicle sourcing & selling assistance">
                      Vehicle sourcing &amp; selling assistance
                    </option>
                    <option value="Vehicle sourcing only">Vehicle sourcing only</option>
                    <option value="Selling assistance only">Selling assistance only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1.5">
                    Coverage locations
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CITIES.map((c) => {
                      const active = coverageCities.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() =>
                            toggleMultiItem(coverageCities, setCoverageCities, c)
                          }
                          className={`px-3 py-1.5 rounded-[10px] text-[12px] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#66F7C2] text-[#0F1633] border-[#66F7C2] font-semibold'
                              : 'bg-white text-[#6E758A] border-[#DCE0EE] hover:text-[#0F1633]'
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1.5">
                    Preferred contact method
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['WhatsApp', 'Phone call'] as const).map((method) => {
                      const active = preferredContact === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPreferredContact(method)}
                          className={`h-10 rounded-[12px] text-[12.5px] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#121933] text-white border-[#121933]'
                              : 'bg-white text-[#0F1633] border-[#DCE0EE]'
                          }`}
                        >
                          {method}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Continue to verification
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                </div>
              </form>
            )}

            {/* STEP 5: AGENT VERIFICATION */}
            {step === 5 && (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (nrcNumber.trim().length < 5) {
                    setStep5Error('Enter your Zambian NRC or Passport number.');
                    return;
                  }
                  if (!idUploaded) {
                    setStep5Error('Attach your NRC or Passport document before continuing.');
                    return;
                  }
                  setStep5Error(null);
                  setStep(6);
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Identity verification.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Required before accessing buyer &amp; seller requests.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Zambian NRC or Passport number
                  </label>
                  <input
                    type="text"
                    value={nrcNumber}
                    onChange={(e) => {
                      setNrcNumber(e.target.value);
                      if (step5Error) setStep5Error(null);
                    }}
                    placeholder="e.g. 214890/10/1"
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIdUploaded((v) => !v);
                      if (step5Error) setStep5Error(null);
                    }}
                    className={`w-full p-3.5 rounded-[12px] border flex items-center justify-between gap-3 text-left cursor-pointer transition-colors ${
                      idUploaded
                        ? 'border-[#118C5B] bg-[#E8FAF3]'
                        : 'border-[#DCE0EE] bg-[#F9FAFC]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Upload className="w-4 h-4 text-[#0F1633] shrink-0" />
                      <div>
                        <div className="text-[12.5px] font-semibold text-[#0F1633]">
                          NRC / Passport document
                        </div>
                        <div className="text-[11px] text-[#6E758A]">
                          {idUploaded ? 'Document attached' : 'Click to attach ID photo'}
                        </div>
                      </div>
                    </div>
                    {idUploaded && <Check className="w-4 h-4 text-[#118C5B]" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setTradingCertUploaded((v) => !v)}
                    className={`w-full p-3.5 rounded-[12px] border flex items-center justify-between gap-3 text-left cursor-pointer transition-colors ${
                      tradingCertUploaded
                        ? 'border-[#118C5B] bg-[#E8FAF3]'
                        : 'border-[#DCE0EE] bg-[#F9FAFC]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="w-4 h-4 text-[#0F1633] shrink-0" />
                      <div>
                        <div className="text-[12.5px] font-semibold text-[#0F1633]">
                          PACRA / Dealership certificate (optional)
                        </div>
                        <div className="text-[11px] text-[#6E758A]">
                          {tradingCertUploaded
                            ? 'Certificate attached'
                            : 'Attach if registered as a dealership'}
                        </div>
                      </div>
                    </div>
                    {tradingCertUploaded && <Check className="w-4 h-4 text-[#118C5B]" />}
                  </button>
                </div>

                {step5Error && <InlineErrorAlert message={step5Error} />}

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Review application
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                </div>
              </form>
            )}

            {/* STEP 6: SUBMIT APPLICATION (Matches image_cd9603f9.png) */}
            {step === 6 && (
              <form onSubmit={handleApplicationSubmit} className="mt-5 space-y-3.5">
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] leading-tight text-[#0F1633]">
                    Ready to make connections?
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Review your details and how you&apos;ll work on ZAVII.
                  </p>
                </div>

                <div className="rounded-[14px] border border-[#DCE0EE] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#0F1633]">
                      Your professional profile
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="text-[11.5px] font-medium text-[#0F1633] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="text-[12.5px] text-[#6E758A] mt-1.5 leading-relaxed">
                    <div>{businessName}</div>
                    <div>
                      {agentType} · {experience}
                    </div>
                    <div>Based in {city}</div>
                  </div>
                </div>

                <div className="rounded-[14px] border border-[#DCE0EE] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#0F1633]">
                      Specialisation &amp; coverage
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="text-[11.5px] font-medium text-[#0F1633] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="text-[12.5px] text-[#6E758A] mt-1.5 leading-relaxed">
                    <div>{specialisations.join(', ')}</div>
                    <div>{serviceScope}</div>
                    <div>{coverageCities.join(', ')}</div>
                  </div>
                </div>

                <div className="rounded-[14px] border border-[#DCE0EE] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#0F1633]">
                      Account &amp; verification
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-[11.5px] font-medium text-[#0F1633] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="text-[12.5px] text-[#6E758A] mt-1.5 leading-relaxed">
                    <div>{fullName}</div>
                    <div>{email} · Google sign-in</div>
                    <div className="tabular-nums">
                      {formattedPhone} (pending verification) · NRC ({nrcNumber})
                    </div>
                    <div>Preferred contact: {preferredContact}</div>
                  </div>
                </div>

                <div className="rounded-[12px] bg-[#E8FAF3] p-3.5">
                  <div className="text-[11.5px] font-semibold text-[#0F1633]">
                    Clear terms. Better connections.
                  </div>
                  <p className="text-[11.5px] text-[#4C5B63] mt-0.5 leading-relaxed">
                    An accepted offer moves to an agreement. Confirm scope, fees and responsibilities before a connection is created.
                  </p>
                </div>

                <div className="space-y-2.5 pt-1">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agentAccuracyCheck}
                      onChange={(e) => setAgentAccuracyCheck(e.target.checked)}
                      required
                      className="w-4 h-4 mt-0.5 rounded accent-[#0F1633] cursor-pointer"
                    />
                    <span className="text-[11.5px] text-[#6E758A] leading-snug">
                      I&apos;ll provide accurate offers and only act within the authority agreed with each buyer or seller.
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agentGuidelinesCheck}
                      onChange={(e) => setAgentGuidelinesCheck(e.target.checked)}
                      required
                      className="w-4 h-4 mt-0.5 rounded accent-[#0F1633] cursor-pointer"
                    />
                    <span className="text-[11.5px] text-[#6E758A] leading-snug">
                      I agree to Zavii&apos;s{' '}
                      <button
                        type="button"
                        onClick={() => openDocument('user-agreement')}
                        className="font-semibold text-[#0F1633] underline cursor-pointer"
                      >
                        User Agreement
                      </button>{' '}
                      and{' '}
                      <button
                        type="button"
                        onClick={() => openDocument('acceptable-use')}
                        className="font-semibold text-[#0F1633] underline cursor-pointer"
                      >
                        Acceptable Use Policy
                      </button>
                      .
                    </span>
                  </label>
                </div>

                {submitError && <InlineErrorAlert message={submitError} />}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] disabled:opacity-60 text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting application...
                    </>
                  ) : (
                    <>
                      Submit agent application
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setStep(5)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                </div>
              </form>
            )}

            {/* STEP 7: APPROVAL / PENDING STATE */}
            {step === 7 && (
              <div className="mt-5 space-y-4">
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Application under review.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Thank you, {fullName}. We&apos;re verifying {businessName} before unlocking buyer and seller requests.
                  </p>
                </div>

                <div className="rounded-[12px] bg-[#E8FAF3] px-4 py-3.5">
                  <div className="text-[12px] font-semibold text-[#0F1633] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#118C5B]" />
                    Status: Pending approval
                  </div>
                  <div className="text-[11.5px] text-[#4C5B63] mt-1 leading-relaxed">
                    NRC {nrcNumber} submitted · Contact phone {formattedPhone} (pending verification). Most reviews complete within 24 hours.
                  </div>
                </div>

                <div className="rounded-[12px] bg-[#F3F5F8] p-3.5">
                  <div className="text-[11.5px] font-semibold text-[#0F1633]">
                    Why approval comes first
                  </div>
                  <p className="text-[11.5px] text-[#6E758A] mt-0.5 leading-relaxed">
                    Only approved agents can view active demand or submit offers, keeping ZAVII trusted for buyers and sellers.
                  </p>
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onSimulateApprove(buildSession('approved'))}
                    className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    Approve application &amp; open Agent Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onBackHome}
                    className="w-full h-11 rounded-[12px] bg-white hover:bg-[#F8F9FC] border border-[#DCE0EE] text-[#0F1633] text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    Return to homepage
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="py-5 text-center text-[11px] text-[#8E95A8]">
        Zambia · ZMW &nbsp;|&nbsp;{' '}
        <button
          type="button"
          onClick={onOpenHelp}
          className="hover:text-[#0F1633] cursor-pointer"
        >
          Need a hand? Contact support
        </button>
      </footer>
    </div>
  );
};
