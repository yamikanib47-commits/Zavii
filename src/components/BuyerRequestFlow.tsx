import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
} from 'lucide-react';
import { ZaviiLogo } from './ZaviiLogo';
import {
  AuthSession,
  BuyerRequestDraft,
  CarCategory,
  ZambianCity,
} from '../types/leads';
import {
  ActionSuccessCard,
  useActionFeedback,
} from './feedback/ActionFeedback';
import { LegalConsentChecklist } from './legal/LegalDocumentModal';
import { useLegal } from '../context/LegalContext';

interface BuyerRequestFlowProps {
  existingSession?: AuthSession | null;
  onComplete: (draft: BuyerRequestDraft) => void;
  onBackHome: () => void;
  onOpenHelp: () => void;
}

const CITIES: Exclude<ZambianCity, 'All Zambia'>[] = [
  'Lusaka',
  'Kitwe',
  'Ndola',
  'Kabwe',
  'Livingstone',
];

const POPULAR_MODELS = [
  'Toyota Mark X',
  'Toyota Harrier',
  'Honda Fit',
  'Mazda Demio',
  'Toyota Hilux',
  'Nissan X-Trail',
];

const BUDGET_PRESETS = ['K90,000', 'K120,000', 'K150,000', 'K220,000', 'K350,000'];

export const BuyerRequestFlow: React.FC<BuyerRequestFlowProps> = ({
  existingSession,
  onComplete,
  onBackHome,
  onOpenHelp,
}) => {
  const isRegistered = Boolean(existingSession?.isAuthenticated);
  const [step, setStep] = useState<number>(1);

  const [draft, setDraft] = useState<BuyerRequestDraft>({
    makeModel: 'Toyota Mark X',
    category: 'sedan',
    yearFrom: '2014 or newer',
    transmission: 'Automatic',
    fuel: 'Petrol',
    budgetAmount: 'K145,000',
    city: existingSession?.city || 'Lusaka',
    timeframeDays: '7 days',
    colourPreference: 'Pearl White or Black',
    mileagePreference: 'Under 95,000 km',
    notes: 'Duty paid with original white registration book.',
    fullName: existingSession?.fullName || '',
    phoneDigits: existingSession?.phone
      ? existingSession.phone.replace(/^\+260\s*/, '')
      : '',
    preferredContact: existingSession?.preferredContact || 'WhatsApp',
  });

  const [otp, setOtp] = useState<string[]>(['4', '8', '2', '9', '1', '3']);
  const [resendSent, setResendSent] = useState(false);
  // Mandatory un-preselected "Before you submit" checkboxes
  const [consentAccuracy, setConsentAccuracy] = useState(false);
  const [consentTermsPrivacy, setConsentTermsPrivacy] = useState(false);
  const [consentRoleUnderstood, setConsentRoleUnderstood] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [contactError, setContactError] = useState<string | null>(null);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { requestConfirmation, closeAll } = useActionFeedback();
  const { documents, openDocument } = useLegal();

  const totalSegments = isRegistered ? 5 : 6;
  const formattedPhone = `+260 ${draft.phoneDigits.trim() || '97 123 4567'}`;

  const confirmPublishRequest = () => {
    if (!isRegistered && otp.join('').length < 6) {
      setConsentError('Enter the full 6-digit phone verification code.');
      return;
    }
    if (!consentAccuracy || !consentTermsPrivacy || !consentRoleUnderstood) {
      setConsentError(
        'Please confirm all three checkboxes under "Before you submit" before submitting your request.'
      );
      return;
    }
    setConsentError(null);

    const termsVer =
      documents.find((d) => d.id === 'terms')?.activeVersion || '1.0';
    const privacyVer =
      documents.find((d) => d.id === 'privacy')?.activeVersion || '1.0';

    requestConfirmation({
      kind: 'create-request',
      title: 'Publish your vehicle request?',
      description: `Your ${draft.makeModel} request will be shared with verified ZAVII agents in ${draft.city}.`,
      details: [
        { label: 'Vehicle', value: `${draft.makeModel} (${draft.yearFrom})` },
        { label: 'Budget', value: draft.budgetAmount, highlight: true },
        { label: 'Location', value: draft.city },
        { label: 'Timeframe', value: draft.timeframeDays },
      ],
      primaryLabel: 'Confirm & Publish',
      secondaryLabel: 'Go Back',
      onConfirm: async () => {
        try {
          const res = await fetch('/api/requests/guest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fullName: draft.fullName.trim() || 'Guest Buyer',
              phone: formattedPhone,
              otpCode: otp.join(''),
              direction: 'buyer',
              vehicleTitle: `${draft.makeModel} wanted`,
              location: draft.city,
              amount: draft.budgetAmount,
              isRegisteredSession: isRegistered,
              accuracyConfirmed: consentAccuracy,
              termsAndPrivacyAccepted: consentTermsPrivacy,
              platformRoleUnderstood: consentRoleUnderstood,
              acceptedVersions: {
                terms: termsVer,
                privacy: privacyVer,
              },
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            return {
              status: 'failed',
              errorTitle: 'Submission blocked',
              errorMessage:
                data.error ||
                'Required phone verification or legal confirmations were not valid.',
            };
          }
        } catch {
          return {
            status: 'failed',
            errorTitle: 'Connection error',
            errorMessage:
              'Unable to record request and legal consent on the server. Please try again.',
          };
        }

        setStep(7);
        return {
          status: 'success',
          success: {
            kind: 'create-request',
            title: 'Vehicle request created!',
            heroValue: draft.budgetAmount,
            subtitle: `Approved agents in ${draft.city} can now review your request and send offers.`,
            summaryLabel: 'Published buyer request',
            summaryTitle: `${draft.makeModel} wanted`,
            summarySubtitle: `${draft.yearFrom} · ${draft.transmission} · ${draft.city}`,
            details: [
              { label: 'Contact', value: formattedPhone },
              { label: 'Timeframe', value: draft.timeframeDays },
            ],
            primaryLabel: 'Open Buyer Dashboard',
            onPrimary: () => {
              closeAll();
              onComplete(draft);
            },
          },
        };
      },
    });
  };

  const handleOtpChange = (index: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = clean;
    setOtp(next);
    if (clean && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const getEyebrow = () => {
    if (step === 7) return 'REQUEST SUBMITTED';
    return `FIND A CAR · STEP ${step} OF ${totalSegments}`;
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#0F1633] flex flex-col justify-between">
      {/* Top Header */}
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
          {/* Left Dark Context Panel */}
          <aside className="hidden lg:flex w-[310px] shrink-0 bg-[#121933] text-white rounded-[24px] p-7 flex-col justify-between min-h-[540px] shadow-[0_12px_32px_rgba(15,22,51,0.12)]">
            <div>
              <div className="text-[9.5px] font-semibold tracking-[0.08em] uppercase text-[#66F7C2]">
                BUILT FOR CONNECTIONS · ZAMBIA
              </div>
              <h2 className="text-[28px] font-bold tracking-[-0.02em] leading-[1.18] mt-3">
                The right car starts with the right people.
              </h2>
              <p className="text-[12.5px] text-white/70 leading-relaxed mt-3">
                Tell us what you need first. Only verify your phone when you&apos;re ready to publish your request.
              </p>

              <ol className="mt-7 space-y-3.5 text-[12px] text-white/90">
                {[
                  ['01', 'Describe your vehicle & budget'],
                  ['02', 'Verify your phone on submission'],
                  ['03', 'Compare relevant offers'],
                  ['04', 'Accept an offer & agree terms'],
                  ['05', 'Connect & track progress'],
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
                REQUEST → OFFERS → ACCEPTANCE
                <br />
                AGREEMENT → CONNECTION
                <br />
                PROGRESS → OUTCOME
              </div>
            </div>

            <div className="pt-5 border-t border-white/10 text-[11px] text-white/55">
              No password needed to request a vehicle.
            </div>
          </aside>

          {/* Right Form Card */}
          <section className="w-full max-w-[440px] mx-auto lg:mx-0 bg-transparent sm:bg-white sm:rounded-[24px] sm:border sm:border-[#E7EAF2] sm:shadow-[0_6px_28px_rgba(15,22,51,0.05)] px-1 sm:p-7">
            <div className="text-[10.5px] font-semibold tracking-[0.05em] uppercase text-[#6E758A]">
              {getEyebrow()}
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

            {/* STEP 1: VEHICLE REQUIREMENTS */}
            {step === 1 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(2);
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    What car are you looking for?
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Start with the vehicle you want. No account needed yet.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Make &amp; model
                  </label>
                  <input
                    type="text"
                    value={draft.makeModel}
                    onChange={(e) => setDraft({ ...draft, makeModel: e.target.value })}
                    placeholder="e.g. Toyota Mark X, Honda Fit"
                    required
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {POPULAR_MODELS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDraft({ ...draft, makeModel: m })}
                        className={`px-2.5 py-1 rounded-[10px] text-[11px] font-medium border cursor-pointer transition-colors ${
                          draft.makeModel === m
                            ? 'bg-[#121933] text-white border-[#121933]'
                            : 'bg-white text-[#6E758A] border-[#DCE0EE] hover:text-[#0F1633]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                      Body type
                    </label>
                    <select
                      value={draft.category}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          category: e.target.value as Exclude<CarCategory, 'all'>,
                        })
                      }
                      className="w-full h-11 px-3 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                    >
                      <option value="sedan">Sedan / Saloon</option>
                      <option value="hatchback">Hatchback</option>
                      <option value="suv">SUV / 4x4</option>
                      <option value="pickup">Pickup / Bakkie</option>
                      <option value="other">Other (Coupe, Canter, EV)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                      Model year
                    </label>
                    <select
                      value={draft.yearFrom}
                      onChange={(e) => setDraft({ ...draft, yearFrom: e.target.value })}
                      className="w-full h-11 px-3 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                    >
                      <option value="2012 or newer">2012 or newer</option>
                      <option value="2014 or newer">2014 or newer</option>
                      <option value="2016 or newer">2016 or newer</option>
                      <option value="2018 or newer">2018 or newer</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                      Transmission
                    </label>
                    <select
                      value={draft.transmission}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          transmission: e.target.value as BuyerRequestDraft['transmission'],
                        })
                      }
                      className="w-full h-11 px-3 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                    >
                      <option value="Automatic">Automatic</option>
                      <option value="Manual">Manual</option>
                      <option value="Either">Either</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                      Fuel type
                    </label>
                    <select
                      value={draft.fuel}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          fuel: e.target.value as BuyerRequestDraft['fuel'],
                        })
                      }
                      className="w-full h-11 px-3 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                    >
                      <option value="Petrol">Petrol</option>
                      <option value="Diesel">Diesel</option>
                      <option value="Hybrid / Electric">Hybrid / Electric</option>
                      <option value="Any">Any</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Continue to budget &amp; location
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center">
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

            {/* STEP 2: BUDGET AND LOCATION */}
            {step === 2 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(3);
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Budget &amp; location.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Set your target budget in Kwacha and where you want to view the car.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Target budget (ZMW)
                  </label>
                  <input
                    type="text"
                    value={draft.budgetAmount}
                    onChange={(e) => setDraft({ ...draft, budgetAmount: e.target.value })}
                    required
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {BUDGET_PRESETS.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setDraft({ ...draft, budgetAmount: b })}
                        className={`px-2.5 py-1 rounded-[10px] text-[11px] font-medium border tabular-nums cursor-pointer ${
                          draft.budgetAmount === b
                            ? 'bg-[#121933] text-white border-[#121933]'
                            : 'bg-white text-[#6E758A] border-[#DCE0EE] hover:text-[#0F1633]'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Preferred town / city
                  </label>
                  <div className="relative">
                    <select
                      value={draft.city}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          city: e.target.value as Exclude<ZambianCity, 'All Zambia'>,
                        })
                      }
                      className="w-full h-11 px-3.5 pr-10 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] appearance-none focus:outline-none focus:border-[#0F1633]"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#6E758A] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    When do you need it?
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['3 days', '7 days', '2 weeks'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setDraft({ ...draft, timeframeDays: t })}
                        className={`h-10 rounded-[12px] text-[12.5px] font-medium border cursor-pointer ${
                          draft.timeframeDays === t
                            ? 'bg-[#121933] text-white border-[#121933]'
                            : 'bg-white text-[#0F1633] border-[#DCE0EE]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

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
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: ADDITIONAL PREFERENCES */}
            {step === 3 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(4);
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Additional preferences.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Optional details that help agents send more accurate offers.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                      Preferred colour
                    </label>
                    <input
                      type="text"
                      value={draft.colourPreference}
                      onChange={(e) =>
                        setDraft({ ...draft, colourPreference: e.target.value })
                      }
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                      Max mileage
                    </label>
                    <input
                      type="text"
                      value={draft.mileagePreference}
                      onChange={(e) =>
                        setDraft({ ...draft, mileagePreference: e.target.value })
                      }
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Notes for agents
                  </label>
                  <textarea
                    rows={3}
                    value={draft.notes}
                    onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                    placeholder="e.g. Duty paid, clean interior, ready for cash inspection"
                    className="w-full p-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center space-y-2">
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="block w-full text-[12px] font-medium text-[#0F1633] hover:underline cursor-pointer"
                  >
                    Skip preferences
                  </button>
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

            {/* STEP 4: CONTACT INFORMATION (Name asked ONCE, no password) */}
            {step === 4 && (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  const digits = draft.phoneDigits.replace(/\D/g, '');
                  if (draft.fullName.trim().length < 2) {
                    setContactError('Please enter your full name.');
                    return;
                  }
                  if (digits.length < 9 || digits.length > 12) {
                    setContactError('Enter a valid 9-digit Zambian mobile number.');
                    return;
                  }
                  setContactError(null);
                  setStep(5);
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Where should we send offers?
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Just your contact details so verified agents can respond. No password required.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Your name
                  </label>
                  <input
                    type="text"
                    value={draft.fullName}
                    onChange={(e) => {
                      setDraft({ ...draft, fullName: e.target.value });
                      if (contactError) setContactError(null);
                    }}
                    placeholder="e.g. Chanda Mwansa"
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Phone number
                  </label>
                  <div className="flex items-center h-11 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] focus-within:border-[#0F1633] focus-within:bg-white overflow-hidden">
                    <span className="px-3 text-[12px] font-medium text-[#6E758A] border-r border-[#DCE0EE] h-full flex items-center shrink-0">
                      ZM +260
                    </span>
                    <input
                      type="tel"
                      value={draft.phoneDigits}
                      onChange={(e) => {
                        setDraft({ ...draft, phoneDigits: e.target.value });
                        if (contactError) setContactError(null);
                      }}
                      placeholder="97 123 4567"
                      className="flex-1 h-full px-3 bg-transparent text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none"
                    />
                  </div>
                  <p className="text-[10.5px] text-[#8E95A8] mt-1">
                    Kept private until you choose to accept an agent&apos;s offer.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1.5">
                    Preferred contact method
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['WhatsApp', 'Phone call'] as const).map((method) => {
                      const active = draft.preferredContact === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setDraft({ ...draft, preferredContact: method })}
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

                {contactError && (
                  <div
                    role="alert"
                    className="rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-[12px] text-[#991B1B] flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{contactError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Review my request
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

            {/* STEP 5: REVIEW REQUEST */}
            {step === 5 && (
              <div className="mt-5 space-y-3.5">
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Review your request.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    {isRegistered
                      ? 'Confirm your details to publish this request.'
                      : 'Check your details before verifying your phone number to submit.'}
                  </p>
                </div>

                <div className="rounded-[14px] border border-[#DCE0EE] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#0F1633]">
                      Vehicle requirements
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
                    <div>{draft.makeModel}</div>
                    <div>
                      {draft.yearFrom} · {draft.transmission} · {draft.fuel}
                    </div>
                  </div>
                </div>

                <div className="rounded-[14px] border border-[#DCE0EE] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#0F1633]">
                      Budget &amp; location
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-[11.5px] font-medium text-[#0F1633] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="text-[12.5px] text-[#6E758A] mt-1.5 leading-relaxed">
                    <div className="tabular-nums">
                      {draft.budgetAmount} · {draft.city}
                    </div>
                    <div>Target timeframe: {draft.timeframeDays}</div>
                  </div>
                </div>

                <div className="rounded-[14px] border border-[#DCE0EE] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#0F1633]">
                      Contact details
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
                    <div>{draft.fullName || 'Guest buyer'}</div>
                    <div className="tabular-nums">
                      {formattedPhone} · {draft.preferredContact}
                    </div>
                  </div>
                </div>

                {isRegistered && (
                  <div className="space-y-2.5 pt-1">
                    <LegalConsentChecklist
                      heading="Before you submit"
                      onOpenDoc={openDocument}
                      items={[
                        {
                          id: 'buyer-reg-accuracy',
                          checked: consentAccuracy,
                          onChange: (v) => {
                            setConsentAccuracy(v);
                            if (consentError) setConsentError(null);
                          },
                          label:
                            "I confirm that the information I've provided is accurate and that I am authorised to submit this request.",
                        },
                        {
                          id: 'buyer-reg-terms',
                          checked: consentTermsPrivacy,
                          onChange: (v) => {
                            setConsentTermsPrivacy(v);
                            if (consentError) setConsentError(null);
                          },
                          label: (
                            <>
                              I agree to Zavii&apos;s{' '}
                              <button
                                type="button"
                                onClick={() => openDocument('terms')}
                                className="font-semibold text-[#0F1633] underline cursor-pointer"
                              >
                                Terms &amp; Conditions
                              </button>{' '}
                              and acknowledge its{' '}
                              <button
                                type="button"
                                onClick={() => openDocument('privacy')}
                                className="font-semibold text-[#0F1633] underline cursor-pointer"
                              >
                                Privacy Policy
                              </button>
                              .
                            </>
                          ),
                        },
                        {
                          id: 'buyer-reg-role',
                          checked: consentRoleUnderstood,
                          onChange: (v) => {
                            setConsentRoleUnderstood(v);
                            if (consentError) setConsentError(null);
                          },
                          label:
                            'I understand that Zavii facilitates connections between users and does not guarantee that a vehicle transaction will be completed.',
                        },
                      ]}
                    />
                    {consentError && (
                      <div
                        role="alert"
                        className="rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-[12px] text-[#991B1B] flex items-start gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{consentError}</span>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => (isRegistered ? confirmPublishRequest() : setStep(6))}
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isRegistered ? 'Submit request' : 'Verify phone & submit request'}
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
              </div>
            )}

            {/* STEP 6: PHONE OTP VERIFICATION (Guests only) */}
            {step === 6 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  confirmPublishRequest();
                }}
                className="mt-5 space-y-5"
              >
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Verify your number to submit.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Enter the 6-digit code sent to{' '}
                    <span className="text-[#0F1633] font-medium tabular-nums">
                      {formattedPhone}
                    </span>{' '}
                    so we can publish your request and notify you when offers arrive.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-2">
                    Verification code
                  </label>
                  <div className="grid grid-cols-6 gap-2">
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          otpRefs.current[idx] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="h-12 rounded-[12px] border border-[#DCE0EE] focus:border-[#0F1633] bg-white text-center text-[17px] font-semibold text-[#0F1633] tabular-nums focus:outline-none"
                      />
                    ))}
                  </div>
                </div>

                <div className="rounded-[12px] bg-[#E8FAF3] p-3.5">
                  <div className="text-[11.5px] font-semibold text-[#0F1633]">
                    Lightweight account created automatically
                  </div>
                  <p className="text-[11.5px] text-[#4C5B63] mt-0.5 leading-relaxed">
                    No password needed. Your verified phone number lets you view, compare, and accept offers safely.
                  </p>
                </div>

                <div className="flex items-center justify-between text-[12px]">
                  <button
                    type="button"
                    onClick={() => {
                      setResendSent(true);
                      setTimeout(() => setResendSent(false), 2500);
                    }}
                    className="font-medium text-[#0F1633] hover:underline cursor-pointer"
                  >
                    {resendSent ? 'New code sent' : 'Resend code'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="font-medium text-[#0F1633] hover:underline cursor-pointer"
                  >
                    Change phone number
                  </button>
                </div>

                <div className="space-y-2.5">
                  <LegalConsentChecklist
                    heading="Before you submit"
                    onOpenDoc={openDocument}
                    items={[
                      {
                        id: 'buyer-guest-accuracy',
                        checked: consentAccuracy,
                        onChange: (v) => {
                          setConsentAccuracy(v);
                          if (consentError) setConsentError(null);
                        },
                        label:
                          "I confirm that the information I've provided is accurate and that I am authorised to submit this request.",
                      },
                      {
                        id: 'buyer-guest-terms',
                        checked: consentTermsPrivacy,
                        onChange: (v) => {
                          setConsentTermsPrivacy(v);
                          if (consentError) setConsentError(null);
                        },
                        label: (
                          <>
                            I agree to Zavii&apos;s{' '}
                            <button
                              type="button"
                              onClick={() => openDocument('terms')}
                              className="font-semibold text-[#0F1633] underline cursor-pointer"
                            >
                              Terms &amp; Conditions
                            </button>{' '}
                            and acknowledge its{' '}
                            <button
                              type="button"
                              onClick={() => openDocument('privacy')}
                              className="font-semibold text-[#0F1633] underline cursor-pointer"
                            >
                              Privacy Policy
                            </button>
                            .
                          </>
                        ),
                      },
                      {
                        id: 'buyer-guest-role',
                        checked: consentRoleUnderstood,
                        onChange: (v) => {
                          setConsentRoleUnderstood(v);
                          if (consentError) setConsentError(null);
                        },
                        label:
                          'I understand that Zavii facilitates connections between users and does not guarantee that a vehicle transaction will be completed.',
                      },
                    ]}
                  />

                  {consentError && (
                    <div
                      role="alert"
                      className="rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-[12px] text-[#991B1B] flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{consentError}</span>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Verify &amp; submit request
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setStep(5)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to review
                  </button>
                </div>
              </form>
            )}

            {/* STEP 7: REQUEST SUBMITTED */}
            {step === 7 && (
              <div className="mt-5">
                <ActionSuccessCard
                  config={{
                    kind: 'create-request',
                    title: 'Your request is live!',
                    heroValue: draft.budgetAmount,
                    subtitle: `Approved agents in ${draft.city} review your request and send personalised offers.`,
                    summaryLabel: 'Active buyer request',
                    summaryTitle: `${draft.makeModel} wanted`,
                    summarySubtitle: `${draft.yearFrom} · ${formattedPhone} · ${draft.city}`,
                    details: [
                      { label: 'Timeframe', value: draft.timeframeDays },
                      { label: 'Account status', value: 'Phone verified', highlight: true },
                    ],
                    primaryLabel: 'Open Buyer Dashboard',
                    onPrimary: () => onComplete(draft),
                  }}
                />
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
