import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Car,
  Check,
  CheckCircle2,
  ImagePlus,
  Pencil,
  Phone,
  Search,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { ZaviiLogo } from '../ZaviiLogo';
import {
  AuthSession,
  CarCategory,
  PersonalBuyDraft,
  PersonalParticipationRecord,
  PersonalSellDraft,
  PersonalSubmissionType,
  ZambianCity,
} from '../../types/leads';
import { CITY_TO_PROVINCE, ZAMBIAN_PROVINCES } from '../profile/profileDefaults';
import {
  formatZambianLocalDigits,
  isValidZambianMobileDigits,
  normalizeZambianMobileDigits,
} from '../../utils/phoneValidation';
import {
  checkMockPersonalSubmissionAbuse,
  createPersonalParticipationRecord,
  formatNormalizedZambianPhone,
} from '../auth/mockAuthStore';
import { useLegal } from '../../context/LegalContext';
import { InlineErrorAlert } from '../feedback/StatePrimitives';
import {
  CompensationSection,
  RepresentationSection,
  VehicleOwnershipSection,
  formatCompensationCompact,
  formatRepresentationSummary,
  formatVehicleOwnershipSummary,
  validateCompensation,
  validateRepresentation,
  validateVehicleOwnership,
} from '../common/OpportunityTermsFields';

export interface PersonalSubmissionResult {
  submissionType: PersonalSubmissionType;
  submissionId: string;
  submissionRefCode: string;
  participation: PersonalParticipationRecord;
  buyDraft?: PersonalBuyDraft;
  sellDraft?: PersonalSellDraft;
  normalizedPhoneDisplay: string;
  normalizedPhoneE164: string;
}

interface PersonalAccountFlowProps {
  initialDirection?: PersonalSubmissionType | null;
  session?: AuthSession | null;
  submittedPhonesHistory: string[];
  onSubmissionCreated: (result: PersonalSubmissionResult) => void;
  onEnterWorkspace: () => void;
  onOpenBusinessUpgrade: () => void;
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

const POPULAR_MAKES = ['Toyota', 'Honda', 'Mazda', 'Nissan', 'Mitsubishi', 'Volkswagen'];

const BODY_TYPES: { id: Exclude<CarCategory, 'all'>; label: string }[] = [
  { id: 'sedan', label: 'Saloon / Sedan' },
  { id: 'hatchback', label: 'Hatchback' },
  { id: 'suv', label: 'SUV / 4x4' },
  { id: 'pickup', label: 'Pickup / Bakkie' },
  { id: 'other', label: 'Van / Wagon / Other' },
];

const ZMW_BUDGET_PRESETS = ['100,000', '150,000', '220,000', '350,000'];
const USD_BUDGET_PRESETS = ['4,500', '7,500', '12,000', '18,000'];

const PHOTO_QUICK_TAGS = [
  'Front & side exterior',
  'Rear view',
  'Interior & seats',
  'Dashboard / odometer',
];

export const PersonalAccountFlow: React.FC<PersonalAccountFlowProps> = ({
  initialDirection = null,
  session = null,
  submittedPhonesHistory,
  onSubmissionCreated,
  onEnterWorkspace,
  onOpenBusinessUpgrade,
  onBackHome,
  onOpenHelp,
}) => {
  const { openDocument } = useLegal();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [direction, setDirection] = useState<PersonalSubmissionType | null>(
    initialDirection
  );
  // Step 1 = Choose Buy/Sell; Steps 2..N-2 = Questions; Step N-1 = Review; Step N = Confirmation
  const [step, setStep] = useState<number>(initialDirection ? 2 : 1);

  const sessionLocalPhone = session?.phone
    ? formatZambianLocalDigits(normalizeZambianMobileDigits(session.phone))
    : '';
  const defaultCity = session?.city || 'Lusaka';
  const defaultProvince =
    session?.province || CITY_TO_PROVINCE[defaultCity] || 'Lusaka Province';

  const [buyDraft, setBuyDraft] = useState<PersonalBuyDraft>({
    make: 'Toyota',
    model: 'Harrier',
    yearRange: '2015–2019',
    unsureExactModel: false,
    generalDescription: '',
    category: 'suv',
    minBudget: '',
    maxBudget: '220,000',
    currency: 'ZMW',
    country: session?.country || 'Zambia',
    province: defaultProvince,
    city: defaultCity,
    cityOrTownNote: '',
    fullName: session?.fullName || '',
    phoneDigits: sessionLocalPhone,
    preferredContact: session?.preferredContact || 'WhatsApp',
    representation: { representing: 'me' },
    compensation: undefined,
  });

  const [sellDraft, setSellDraft] = useState<PersonalSellDraft>({
    make: 'Honda',
    model: 'Fit',
    year: '2016',
    condition: 'Good',
    transmission: 'Automatic',
    fuel: 'Petrol',
    mileage: '68,000 km',
    askingPrice: '95,000',
    currency: 'ZMW',
    priceFlexibility: 'Negotiable',
    country: session?.country || 'Zambia',
    province: defaultProvince,
    city: defaultCity,
    area: 'Woodlands',
    photos: [],
    notes: '',
    fullName: session?.fullName || '',
    phoneDigits: sessionLocalPhone,
    preferredContact: session?.preferredContact || 'WhatsApp',
    representation: { representing: 'me' },
    vehicleOwnership: { belongsTo: 'me', source: 'owner' },
    compensation: undefined,
  });

  const [stepError, setStepError] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [captchaConfirmed, setCaptchaConfirmed] = useState(false);
  const [previewRepeatAbuse, setPreviewRepeatAbuse] = useState(false);
  const [createdResult, setCreatedResult] =
    useState<PersonalSubmissionResult | null>(null);

  const isBuy = direction !== 'SELL';
  // Buy has: 1(Intent), 2(Vehicle), 3(Budget), 4(Location), 5(Contact), 6(Review), 7(Confirmed)
  // Sell has: 1(Intent), 2(Vehicle), 3(Price), 4(Location), 5(Photos), 6(Contact), 7(Review), 8(Confirmed)
  const reviewStep = isBuy ? 6 : 7;
  const confirmStep = isBuy ? 7 : 8;
  const totalQuestionSteps = isBuy ? 5 : 6; // up to review

  const currentPhoneRaw = isBuy ? buyDraft.phoneDigits : sellDraft.phoneDigits;
  const normalizedPhone = formatNormalizedZambianPhone(currentPhoneRaw);
  const abuseStatus = previewRepeatAbuse
    ? { requiresCaptcha: true, rateLimited: false, repeatCount: 1 }
    : checkMockPersonalSubmissionAbuse(
        normalizedPhone.localDigits,
        submittedPhonesHistory
      );

  const formatBudgetDisplay = (amount: string, currency: 'ZMW' | 'USD') => {
    const clean = amount.replace(/[^0-9]/g, '');
    if (!clean) return currency === 'ZMW' ? 'K0' : '$0';
    const num = Number(clean).toLocaleString('en-US');
    return currency === 'ZMW' ? `K${num}` : `$${num}`;
  };

  const handleCityChange = (nextCity: Exclude<ZambianCity, 'All Zambia'>) => {
    const mappedProvince = CITY_TO_PROVINCE[nextCity] || 'Lusaka Province';
    if (isBuy) {
      setBuyDraft((p) => ({ ...p, city: nextCity, province: mappedProvince }));
    } else {
      setSellDraft((p) => ({ ...p, city: nextCity, province: mappedProvince }));
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 6);
    if (files.length === 0) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setSellDraft((prev) => ({
          ...prev,
          photos: [
            ...prev.photos.slice(0, 5),
            {
              id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              label: file.name.replace(/\.[^.]+$/, '').slice(0, 28) || 'Vehicle photo',
              previewUrl: typeof reader.result === 'string' ? reader.result : undefined,
            },
          ],
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const toggleQuickPhotoTag = (tag: string) => {
    setSellDraft((prev) => {
      const exists = prev.photos.some((p) => p.label === tag);
      return {
        ...prev,
        photos: exists
          ? prev.photos.filter((p) => p.label !== tag)
          : [...prev.photos, { id: `tag-${tag}`, label: tag }],
      };
    });
  };

  const validateAndAdvance = () => {
    setStepError(null);
    if (step === 1) {
      if (!direction) {
        setStepError('Choose whether you would like to buy or sell a vehicle.');
        return;
      }
      setStep(2);
      return;
    }

    if (isBuy) {
      if (step === 2) {
        if (buyDraft.unsureExactModel) {
          if (buyDraft.generalDescription.trim().length < 6) {
            setStepError('Add a short description of the vehicle you are looking for.');
            return;
          }
        } else if (!buyDraft.make.trim() || !buyDraft.model.trim()) {
          setStepError('Enter the vehicle make and model, or select the general description option.');
          return;
        }
        const repErr = validateRepresentation(buyDraft.representation);
        if (repErr) {
          setStepError(repErr);
          return;
        }
        setStep(3);
        return;
      }
      if (step === 3) {
        const maxDigits = buyDraft.maxBudget.replace(/[^0-9]/g, '');
        if (!maxDigits || Number(maxDigits) <= 0) {
          setStepError('Enter your maximum budget to continue.');
          return;
        }
        const compErr = validateCompensation(buyDraft.compensation);
        if (compErr) {
          setStepError(compErr);
          return;
        }
        setStep(4);
        return;
      }
      if (step === 4) {
        if (!buyDraft.country.trim() || !buyDraft.province.trim() || !buyDraft.city) {
          setStepError('Confirm your country, province, and city or town.');
          return;
        }
        setStep(5);
        return;
      }
      if (step === 5) {
        if (buyDraft.fullName.trim().length < 2) {
          setStepError('Enter your full name so dealers know who to address.');
          return;
        }
        const digits = normalizeZambianMobileDigits(buyDraft.phoneDigits);
        if (!isValidZambianMobileDigits(digits)) {
          setStepError(
            'Enter a valid 9-digit Zambian mobile number without the leading 0 (e.g. 97 123 4567).'
          );
          return;
        }
        setBuyDraft((p) => ({
          ...p,
          phoneDigits: formatZambianLocalDigits(digits),
        }));
        setStep(6);
        return;
      }
    } else {
      if (step === 2) {
        if (!sellDraft.make.trim() || !sellDraft.model.trim() || !sellDraft.year.trim()) {
          setStepError('Enter the make, model, and year of the vehicle.');
          return;
        }
        const repErr = validateRepresentation(sellDraft.representation);
        if (repErr) {
          setStepError(repErr);
          return;
        }
        const ownErr = validateVehicleOwnership(sellDraft.vehicleOwnership);
        if (ownErr) {
          setStepError(ownErr);
          return;
        }
        setStep(3);
        return;
      }
      if (step === 3) {
        const priceDigits = sellDraft.askingPrice.replace(/[^0-9]/g, '');
        if (!priceDigits || Number(priceDigits) <= 0) {
          setStepError('Enter your asking price to continue.');
          return;
        }
        const compErr = validateCompensation(sellDraft.compensation);
        if (compErr) {
          setStepError(compErr);
          return;
        }
        setStep(4);
        return;
      }
      if (step === 4) {
        if (!sellDraft.country.trim() || !sellDraft.province.trim() || !sellDraft.city) {
          setStepError('Confirm where the vehicle is located.');
          return;
        }
        setStep(5);
        return;
      }
      if (step === 5) {
        // Photos are encouraged but optional
        setStep(6);
        return;
      }
      if (step === 6) {
        if (sellDraft.fullName.trim().length < 2) {
          setStepError('Enter your full name to continue.');
          return;
        }
        const digits = normalizeZambianMobileDigits(sellDraft.phoneDigits);
        if (!isValidZambianMobileDigits(digits)) {
          setStepError(
            'Enter a valid 9-digit Zambian mobile number without the leading 0 (e.g. 97 123 4567).'
          );
          return;
        }
        setSellDraft((p) => ({
          ...p,
          phoneDigits: formatZambianLocalDigits(digits),
        }));
        setStep(7);
        return;
      }
    }
  };

  const handleSubmitPersonal = () => {
    setStepError(null);
    if (!acceptedTerms) {
      setStepError(
        'Please confirm that your details are accurate and agree to Zavii Terms & Privacy Policy.'
      );
      return;
    }
    if (abuseStatus.rateLimited) {
      setStepError(
        'Too many submissions right now. Wait a moment or create a Business Account.'
      );
      return;
    }
    if (abuseStatus.requiresCaptcha && !captchaConfirmed) {
      setStepError('Please complete the quick security check below before submitting.');
      return;
    }

    // PHASE 2 (Zo): Create anonymous Personal Account session + single-allowance submission on server,
    // verify Cloudflare Turnstile token when risk threshold is met, and enforce IP/device rate limits.
    const submissionId = `creq-${Date.now()}`;
    const city = isBuy ? buyDraft.city : sellDraft.city;
    const submissionRefCode = `REQ-${city.slice(0, 3).toUpperCase()}-${Math.floor(
      2100 + Math.random() * 899
    )}`;
    const subType: PersonalSubmissionType = isBuy ? 'BUY' : 'SELL';
    const participation = createPersonalParticipationRecord({
      submissionId,
      submissionType: subType,
      city,
    });

    const result: PersonalSubmissionResult = {
      submissionType: subType,
      submissionId,
      submissionRefCode,
      participation,
      buyDraft: isBuy ? buyDraft : undefined,
      sellDraft: !isBuy ? sellDraft : undefined,
      normalizedPhoneDisplay: normalizedPhone.display,
      normalizedPhoneE164: normalizedPhone.e164,
    };

    setCreatedResult(result);
    onSubmissionCreated(result);
    setStep(confirmStep);
  };

  const handleBack = () => {
    setStepError(null);
    if (step <= 1) {
      onBackHome();
      return;
    }
    setStep((s) => Math.max(1, s - 1));
  };

  const progressSegments = totalQuestionSteps;
  const activeSegment = Math.min(step, progressSegments);

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#0F1633] flex flex-col justify-between">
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
          className="text-[12.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
        >
          Need a hand?
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-4 sm:py-8">
        <div className="w-full max-w-[820px] flex flex-col lg:flex-row items-stretch lg:items-start justify-center gap-6 lg:gap-7">
          {/* Left Context Card (Desktop) */}
          <aside className="hidden lg:flex w-[300px] shrink-0 bg-[#121933] text-white rounded-[24px] p-7 flex-col justify-between min-h-[500px] shadow-[0_12px_32px_rgba(15,22,51,0.12)]">
            <div>
              <div className="text-[10px] font-semibold tracking-[0.08em] uppercase text-[#66F7C2]">
                PERSONAL ACCOUNT · NO SIGN-UP REQUIRED
              </div>
              <h2 className="text-[26px] font-bold tracking-[-0.02em] leading-[1.2] mt-3">
                {direction === 'SELL'
                  ? 'Sell your car without the noise.'
                  : 'Tell us the car you want.'}
              </h2>
              <p className="text-[12.5px] text-white/75 leading-relaxed mt-3">
                Post one car to buy or sell — no Google sign-in or password needed.
              </p>

              <ol className="mt-7 space-y-3 text-[12px] text-white/90">
                {[
                  ['01', 'Answer a few quick questions'],
                  ['02', 'Receive verified offers directly'],
                  ['03', 'Your phone stays private until you accept'],
                  ['04', 'Manage everything in one place'],
                ].map(([num, label]) => (
                  <li key={num} className="flex items-center gap-3">
                    <span className="text-[10.5px] font-semibold text-[#66F7C2] tabular-nums">
                      {num}
                    </span>
                    <span>{label}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="pt-5 border-t border-white/10 text-[11px] text-white/60 leading-relaxed">
              Buying or selling regularly? Switch to a Business Account anytime.
            </div>
          </aside>

          {/* Right Interactive Card */}
          <section className="w-full max-w-[460px] mx-auto lg:mx-0 bg-white rounded-[24px] border border-[#E7EAF2] shadow-[0_6px_28px_rgba(15,22,51,0.05)] p-5 sm:p-7">
            {step < confirmStep && (
              <>
                <div className="flex items-center justify-between text-[10.5px] font-semibold tracking-[0.05em] uppercase text-[#6E758A]">
                  <span>
                    {step === 1
                      ? 'PERSONAL ACCOUNT · GET STARTED'
                      : `${isBuy ? 'BUY A VEHICLE' : 'SELL A VEHICLE'} · STEP ${step} OF ${reviewStep}`}
                  </span>
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setStepError(null);
                      }}
                      className="text-[#0E7A50] hover:underline cursor-pointer normal-case tracking-normal font-semibold"
                    >
                      Change goal
                    </button>
                  )}
                </div>
                <div
                  className="mt-2 grid gap-1.5"
                  style={{
                    gridTemplateColumns: `repeat(${reviewStep}, minmax(0, 1fr))`,
                  }}
                >
                  {Array.from({ length: reviewStep }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-colors ${
                        idx + 1 <= activeSegment ? 'bg-[#66F7C2]' : 'bg-[#EEF0F6]'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

            {/* STEP 1: INTENT SELECTION */}
            {step === 1 && (
              <div className="mt-5 space-y-5">
                <div>
                  <h1 className="text-[24px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    What would you like to do?
                  </h1>
                  <p className="text-[13px] text-[#6E758A] mt-1">
                    Under two minutes — no account needed.
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setDirection('BUY');
                      setStepError(null);
                      setStep(2);
                    }}
                    className={`w-full p-4 rounded-[18px] border text-left flex items-start gap-3.5 transition-all cursor-pointer ${
                      direction === 'BUY'
                        ? 'border-[#0F1633] bg-[#F4FBF8]'
                        : 'border-[#DCE0EE] hover:border-[#0F1633] bg-white'
                    }`}
                  >
                    <span className="w-11 h-11 rounded-full bg-[#66F7C2] text-[#0F1633] flex items-center justify-center shrink-0">
                      <Search className="w-5 h-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[15.5px] font-semibold text-[#0F1633]">
                        Buy a vehicle
                      </div>
                      <p className="text-[12.5px] text-[#6E758A] mt-0.5 leading-relaxed">
                        Share your car specs and budget to get matched offers.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDirection('SELL');
                      setStepError(null);
                      setStep(2);
                    }}
                    className={`w-full p-4 rounded-[18px] border text-left flex items-start gap-3.5 transition-all cursor-pointer ${
                      direction === 'SELL'
                        ? 'border-[#0F1633] bg-[#F4FBF8]'
                        : 'border-[#DCE0EE] hover:border-[#0F1633] bg-white'
                    }`}
                  >
                    <span className="w-11 h-11 rounded-full bg-[#EEF0F6] text-[#0F1633] flex items-center justify-center shrink-0">
                      <Tag className="w-5 h-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[15.5px] font-semibold text-[#0F1633]">
                        Sell a vehicle
                      </div>
                      <p className="text-[12.5px] text-[#6E758A] mt-0.5 leading-relaxed">
                        List your car and asking price to get serious buyer offers.
                      </p>
                    </div>
                  </button>
                </div>

                <div className="pt-2 flex items-center justify-between text-[12px] text-[#6E758A]">
                  <button
                    type="button"
                    onClick={onBackHome}
                    className="inline-flex items-center gap-1 hover:text-[#0F1633] font-medium cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to home
                  </button>
                  <button
                    type="button"
                    onClick={onOpenBusinessUpgrade}
                    className="font-semibold text-[#0E7A50] hover:underline cursor-pointer"
                  >
                    Agent or dealership? Business Account →
                  </button>
                </div>
              </div>
            )}

            {/* BUY PATH: STEP 2 — VEHICLE */}
            {isBuy && step === 2 && (
              <div className="mt-5 space-y-4">
                <div>
                  <h1 className="text-[22px] font-bold text-[#0F1633]">
                    What vehicle are you looking for?
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-0.5">
                    Pick a make and model, or describe the kind of car you need.
                  </p>
                </div>

                {!buyDraft.unsureExactModel ? (
                  <>
                    <div>
                      <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                        Make
                      </label>
                      <input
                        type="text"
                        value={buyDraft.make}
                        onChange={(e) => {
                          setBuyDraft((p) => ({ ...p, make: e.target.value }));
                          setStepError(null);
                        }}
                        placeholder="e.g. Toyota"
                        className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                      />
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {POPULAR_MAKES.map((mk) => (
                          <button
                            key={mk}
                            type="button"
                            onClick={() => setBuyDraft((p) => ({ ...p, make: mk }))}
                            className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium border cursor-pointer ${
                              buyDraft.make === mk
                                ? 'bg-[#0F1633] text-white border-[#0F1633]'
                                : 'bg-white text-[#4C5570] border-[#DCE0EE] hover:border-[#0F1633]'
                            }`}
                          >
                            {mk}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                          Model
                        </label>
                        <input
                          type="text"
                          value={buyDraft.model}
                          onChange={(e) => {
                            setBuyDraft((p) => ({ ...p, model: e.target.value }));
                            setStepError(null);
                          }}
                          placeholder="e.g. Harrier, Mark X"
                          className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                          Preferred year / range
                        </label>
                        <input
                          type="text"
                          value={buyDraft.yearRange}
                          onChange={(e) =>
                            setBuyDraft((p) => ({ ...p, yearRange: e.target.value }))
                          }
                          placeholder="e.g. 2015–2019"
                          className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      Describe what you&apos;re looking for
                    </label>
                    <textarea
                      rows={3}
                      value={buyDraft.generalDescription}
                      onChange={(e) => {
                        setBuyDraft((p) => ({
                          ...p,
                          generalDescription: e.target.value,
                        }));
                        setStepError(null);
                      }}
                      placeholder="e.g. Reliable automatic family SUV or crossover, 2015 or newer, good fuel economy for Lusaka commuting."
                      className="w-full p-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                    Body style
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {BODY_TYPES.map((bt) => (
                      <button
                        key={bt.id}
                        type="button"
                        onClick={() =>
                          setBuyDraft((p) => ({ ...p, category: bt.id }))
                        }
                        className={`px-3 py-1.5 rounded-full text-[12px] font-medium border cursor-pointer ${
                          buyDraft.category === bt.id
                            ? 'bg-[#66F7C2] border-[#0F1633] text-[#0F1633] font-semibold'
                            : 'bg-white border-[#DCE0EE] text-[#4C5570]'
                        }`}
                      >
                        {bt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-start gap-2.5 pt-1 cursor-pointer text-[12.5px] text-[#4C5570]">
                  <input
                    type="checkbox"
                    checked={buyDraft.unsureExactModel}
                    onChange={(e) => {
                      setBuyDraft((p) => ({
                        ...p,
                        unsureExactModel: e.target.checked,
                      }));
                      setStepError(null);
                    }}
                    className="mt-0.5 rounded border-[#DCE0EE] accent-[#0F1633]"
                  />
                  <span>
                    I&apos;m not sure of the exact model yet — let me describe what I want
                  </span>
                </label>

                <div className="pt-2 border-t border-[#F0F2F7]">
                  <RepresentationSection
                    value={buyDraft.representation || { representing: 'me' }}
                    onChange={(rep) => {
                      setBuyDraft((p) => ({ ...p, representation: rep }));
                      setStepError(null);
                    }}
                    defaultBusinessName={session?.businessName}
                    compact
                  />
                </div>
              </div>
            )}

            {/* BUY PATH: STEP 3 — BUDGET */}
            {isBuy && step === 3 && (
              <div className="mt-5 space-y-4">
                <div>
                  <h1 className="text-[22px] font-bold text-[#0F1633]">
                    What&apos;s your budget?
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-0.5">
                    Dealers and agents use this to match options within your range.
                  </p>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                    Currency
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['ZMW', 'USD'] as const).map((curr) => (
                      <button
                        key={curr}
                        type="button"
                        onClick={() =>
                          setBuyDraft((p) => ({
                            ...p,
                            currency: curr,
                            maxBudget: curr === 'ZMW' ? '220,000' : '9,500',
                          }))
                        }
                        className={`h-11 rounded-[12px] border text-[13px] font-semibold cursor-pointer ${
                          buyDraft.currency === curr
                            ? 'bg-[#0F1633] text-white border-[#0F1633]'
                            : 'bg-white text-[#4C5570] border-[#DCE0EE]'
                        }`}
                      >
                        {curr === 'ZMW' ? 'Zambian Kwacha (ZMW)' : 'US Dollars (USD)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      Minimum budget (optional)
                    </label>
                    <div className="flex items-center h-11 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] focus-within:border-[#0F1633] focus-within:bg-white overflow-hidden">
                      <span className="px-3 text-[12.5px] font-semibold text-[#6E758A] border-r border-[#DCE0EE]">
                        {buyDraft.currency === 'ZMW' ? 'K' : '$'}
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={buyDraft.minBudget}
                        onChange={(e) =>
                          setBuyDraft((p) => ({ ...p, minBudget: e.target.value }))
                        }
                        placeholder="Optional"
                        className="flex-1 h-full px-3 bg-transparent text-[13.5px] tabular-nums focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      Maximum budget
                    </label>
                    <div className="flex items-center h-11 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] focus-within:border-[#0F1633] focus-within:bg-white overflow-hidden">
                      <span className="px-3 text-[12.5px] font-semibold text-[#6E758A] border-r border-[#DCE0EE]">
                        {buyDraft.currency === 'ZMW' ? 'K' : '$'}
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={buyDraft.maxBudget}
                        onChange={(e) => {
                          setBuyDraft((p) => ({ ...p, maxBudget: e.target.value }));
                          setStepError(null);
                        }}
                        placeholder={buyDraft.currency === 'ZMW' ? '220,000' : '9,500'}
                        className="flex-1 h-full px-3 bg-transparent text-[13.5px] font-semibold tabular-nums focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(buyDraft.currency === 'ZMW'
                    ? ZMW_BUDGET_PRESETS
                    : USD_BUDGET_PRESETS
                  ).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setBuyDraft((p) => ({ ...p, maxBudget: preset }))
                      }
                      className={`px-3 py-1.5 rounded-full text-[12px] font-medium tabular-nums border cursor-pointer ${
                        buyDraft.maxBudget === preset
                          ? 'bg-[#66F7C2] border-[#0F1633] text-[#0F1633] font-semibold'
                          : 'bg-white border-[#DCE0EE] text-[#4C5570]'
                      }`}
                    >
                      Up to {buyDraft.currency === 'ZMW' ? 'K' : '$'}
                      {preset}
                    </button>
                  ))}
                </div>

                <CompensationSection
                  value={buyDraft.compensation}
                  onChange={(comp) => {
                    setBuyDraft((p) => ({ ...p, compensation: comp }));
                    setStepError(null);
                  }}
                  contextHint="Optional — leave unspecified or propose who pays."
                />
              </div>
            )}

            {/* BUY PATH: STEP 4 — LOCATION */}
            {isBuy && step === 4 && (
              <div className="mt-5 space-y-4">
                <div>
                  <h1 className="text-[22px] font-bold text-[#0F1633]">
                    Where are you based?
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-0.5">
                    We match you with nearby dealers and agents first.
                  </p>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                    Country
                  </label>
                  <input
                    type="text"
                    value={buyDraft.country}
                    onChange={(e) =>
                      setBuyDraft((p) => ({ ...p, country: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      City or town
                    </label>
                    <select
                      value={buyDraft.city}
                      onChange={(e) =>
                        handleCityChange(
                          e.target.value as Exclude<ZambianCity, 'All Zambia'>
                        )
                      }
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      Province
                    </label>
                    <select
                      value={buyDraft.province}
                      onChange={(e) =>
                        setBuyDraft((p) => ({ ...p, province: e.target.value }))
                      }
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
                  <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                    Area or town detail (optional)
                  </label>
                  <input
                    type="text"
                    value={buyDraft.cityOrTownNote}
                    onChange={(e) =>
                      setBuyDraft((p) => ({ ...p, cityOrTownNote: e.target.value }))
                    }
                    placeholder="e.g. Roma, Kabulonga, Riverside"
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>
              </div>
            )}

            {/* SELL PATH: STEP 2 — VEHICLE */}
            {!isBuy && step === 2 && (
              <div className="mt-5 space-y-4">
                <div>
                  <h1 className="text-[22px] font-bold text-[#0F1633]">
                    What vehicle are you selling?
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-0.5">
                    Share the key details so dealers can match serious buyers.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      Make
                    </label>
                    <input
                      type="text"
                      value={sellDraft.make}
                      onChange={(e) => {
                        setSellDraft((p) => ({ ...p, make: e.target.value }));
                        setStepError(null);
                      }}
                      placeholder="e.g. Honda"
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      Model
                    </label>
                    <input
                      type="text"
                      value={sellDraft.model}
                      onChange={(e) => {
                        setSellDraft((p) => ({ ...p, model: e.target.value }));
                        setStepError(null);
                      }}
                      placeholder="e.g. Fit"
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      Year
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={sellDraft.year}
                      onChange={(e) => {
                        setSellDraft((p) => ({ ...p, year: e.target.value }));
                        setStepError(null);
                      }}
                      placeholder="e.g. 2016"
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] tabular-nums focus:outline-none focus:border-[#0F1633] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      Condition
                    </label>
                    <select
                      value={sellDraft.condition}
                      onChange={(e) =>
                        setSellDraft((p) => ({
                          ...p,
                          condition: e.target.value as PersonalSellDraft['condition'],
                        }))
                      }
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] focus:outline-none focus:border-[#0F1633]"
                    >
                      <option value="Excellent">Excellent</option>
                      <option value="Good">Good</option>
                      <option value="Fair">Fair</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      Transmission
                    </label>
                    <select
                      value={sellDraft.transmission}
                      onChange={(e) =>
                        setSellDraft((p) => ({
                          ...p,
                          transmission: e.target.value as 'Automatic' | 'Manual',
                        }))
                      }
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px]"
                    >
                      <option value="Automatic">Automatic</option>
                      <option value="Manual">Manual</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      Mileage (approx.)
                    </label>
                    <input
                      type="text"
                      value={sellDraft.mileage}
                      onChange={(e) =>
                        setSellDraft((p) => ({ ...p, mileage: e.target.value }))
                      }
                      placeholder="e.g. 68,000 km"
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px]"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F0F2F7] space-y-4">
                  <RepresentationSection
                    value={sellDraft.representation || { representing: 'me' }}
                    onChange={(rep) => {
                      setSellDraft((p) => ({ ...p, representation: rep }));
                      setStepError(null);
                    }}
                    defaultBusinessName={session?.businessName}
                    compact
                  />

                  <VehicleOwnershipSection
                    value={
                      sellDraft.vehicleOwnership || {
                        belongsTo: 'me',
                        source: 'owner',
                      }
                    }
                    onChange={(own) => {
                      setSellDraft((p) => ({ ...p, vehicleOwnership: own }));
                      setStepError(null);
                    }}
                    defaultBusinessName={session?.businessName}
                  />
                </div>
              </div>
            )}

            {/* SELL PATH: STEP 3 — ASKING PRICE */}
            {!isBuy && step === 3 && (
              <div className="mt-5 space-y-4">
                <div>
                  <h1 className="text-[22px] font-bold text-[#0F1633]">
                    How much are you looking to sell it for?
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-0.5">
                    Set your asking price and whether you&apos;re open to offers.
                  </p>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                    Currency
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['ZMW', 'USD'] as const).map((curr) => (
                      <button
                        key={curr}
                        type="button"
                        onClick={() =>
                          setSellDraft((p) => ({
                            ...p,
                            currency: curr,
                            askingPrice: curr === 'ZMW' ? '95,000' : '4,200',
                          }))
                        }
                        className={`h-11 rounded-[12px] border text-[13px] font-semibold cursor-pointer ${
                          sellDraft.currency === curr
                            ? 'bg-[#0F1633] text-white border-[#0F1633]'
                            : 'bg-white text-[#4C5570] border-[#DCE0EE]'
                        }`}
                      >
                        {curr === 'ZMW' ? 'Zambian Kwacha (ZMW)' : 'US Dollars (USD)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                    Asking price
                  </label>
                  <div className="flex items-center h-11 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] focus-within:border-[#0F1633] focus-within:bg-white overflow-hidden">
                    <span className="px-3 text-[12.5px] font-semibold text-[#6E758A] border-r border-[#DCE0EE]">
                      {sellDraft.currency === 'ZMW' ? 'K' : '$'}
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={sellDraft.askingPrice}
                      onChange={(e) => {
                        setSellDraft((p) => ({ ...p, askingPrice: e.target.value }));
                        setStepError(null);
                      }}
                      className="flex-1 h-full px-3 bg-transparent text-[14px] font-semibold tabular-nums focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                    Price terms
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Negotiable', 'Firm', 'Open to offers'] as const).map((flex) => (
                      <button
                        key={flex}
                        type="button"
                        onClick={() =>
                          setSellDraft((p) => ({ ...p, priceFlexibility: flex }))
                        }
                        className={`py-2.5 px-2 rounded-[12px] border text-[12px] font-medium cursor-pointer ${
                          sellDraft.priceFlexibility === flex
                            ? 'bg-[#66F7C2] border-[#0F1633] text-[#0F1633] font-semibold'
                            : 'bg-white border-[#DCE0EE] text-[#4C5570]'
                        }`}
                      >
                        {flex}
                      </button>
                    ))}
                  </div>
                </div>

                <CompensationSection
                  value={sellDraft.compensation}
                  onChange={(comp) => {
                    setSellDraft((p) => ({ ...p, compensation: comp }));
                    setStepError(null);
                  }}
                  contextHint="Optional — propose compensation if working with an agent, or leave unspecified."
                />
              </div>
            )}

            {/* SELL PATH: STEP 4 — LOCATION */}
            {!isBuy && step === 4 && (
              <div className="mt-5 space-y-4">
                <div>
                  <h1 className="text-[22px] font-bold text-[#0F1633]">
                    Where is the vehicle located?
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-0.5">
                    Local buyers and agents use this to arrange an inspection.
                  </p>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                    Country
                  </label>
                  <input
                    type="text"
                    value={sellDraft.country}
                    onChange={(e) =>
                      setSellDraft((p) => ({ ...p, country: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      City or town
                    </label>
                    <select
                      value={sellDraft.city}
                      onChange={(e) =>
                        handleCityChange(
                          e.target.value as Exclude<ZambianCity, 'All Zambia'>
                        )
                      }
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px]"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                      Province
                    </label>
                    <select
                      value={sellDraft.province}
                      onChange={(e) =>
                        setSellDraft((p) => ({ ...p, province: e.target.value }))
                      }
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px]"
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
                  <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                    Neighbourhood / area
                  </label>
                  <input
                    type="text"
                    value={sellDraft.area}
                    onChange={(e) =>
                      setSellDraft((p) => ({ ...p, area: e.target.value }))
                    }
                    placeholder="e.g. Woodlands, Kabulonga"
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px]"
                  />
                </div>
              </div>
            )}

            {/* SELL PATH: STEP 5 — OPTIONAL PHOTOS */}
            {!isBuy && step === 5 && (
              <div className="mt-5 space-y-4">
                <div>
                  <h1 className="text-[22px] font-bold text-[#0F1633]">
                    Would you like to add photos?
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-0.5">
                    Add photos to attract stronger offers faster, or skip for now.
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-6 px-4 rounded-[16px] border-2 border-dashed border-[#CBD1E1] hover:border-[#0F1633] bg-[#F8F9FC] flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors"
                >
                  <span className="w-10 h-10 rounded-full bg-white border border-[#E7EAF2] flex items-center justify-center text-[#0F1633]">
                    <ImagePlus className="w-5 h-5" />
                  </span>
                  <span className="text-[13.5px] font-semibold text-[#0F1633]">
                    Upload car photos (optional)
                  </span>
                  <span className="text-[11.5px] text-[#6E758A]">
                    Exterior, interior, and odometer shots help buyers decide
                  </span>
                </button>

                <div>
                  <div className="text-[11.5px] font-medium text-[#6E758A] mb-2">
                    Or mark which photos you have ready:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PHOTO_QUICK_TAGS.map((tag) => {
                      const active = sellDraft.photos.some((p) => p.label === tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleQuickPhotoTag(tag)}
                          className={`px-3 py-1.5 rounded-full text-[11.5px] font-medium border inline-flex items-center gap-1 cursor-pointer ${
                            active
                              ? 'bg-[#E8FAF3] border-[#66F7C2] text-[#0F1633] font-semibold'
                              : 'bg-white border-[#DCE0EE] text-[#4C5570]'
                          }`}
                        >
                          <Camera className="w-3 h-3" />
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {sellDraft.photos.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {sellDraft.photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="rounded-[12px] border border-[#E7EAF2] bg-[#F9FAFC] p-2 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {photo.previewUrl ? (
                            <img
                              src={photo.previewUrl}
                              alt={photo.label}
                              className="w-9 h-9 rounded-lg object-cover shrink-0"
                            />
                          ) : (
                            <span className="w-9 h-9 rounded-lg bg-[#E8FAF3] text-[#0E7A50] flex items-center justify-center shrink-0">
                              <Check className="w-4 h-4" />
                            </span>
                          )}
                          <span className="text-[11.5px] font-medium text-[#0F1633] truncate">
                            {photo.label}
                          </span>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${photo.label}`}
                          onClick={() =>
                            setSellDraft((p) => ({
                              ...p,
                              photos: p.photos.filter((x) => x.id !== photo.id),
                            }))
                          }
                          className="text-[#8E95A8] hover:text-[#0F1633] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CONTACT STEP (BUY STEP 5 / SELL STEP 6) */}
            {((isBuy && step === 5) || (!isBuy && step === 6)) && (
              <div className="mt-5 space-y-4">
                <div>
                  <h1 className="text-[22px] font-bold text-[#0F1633]">
                    {isBuy
                      ? 'How can we reach you?'
                      : 'How can interested buyers reach you?'}
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-0.5">
                    Used only to send offers and connect once you accept.
                  </p>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={isBuy ? buyDraft.fullName : sellDraft.fullName}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (isBuy) setBuyDraft((p) => ({ ...p, fullName: val }));
                      else setSellDraft((p) => ({ ...p, fullName: val }));
                      setStepError(null);
                    }}
                    placeholder="e.g. Chanda Mwansa"
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                    Phone number
                  </label>
                  <div className="flex items-center h-11 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] focus-within:border-[#0F1633] focus-within:bg-white overflow-hidden">
                    <span className="px-3 text-[12.5px] font-medium text-[#6E758A] border-r border-[#DCE0EE] h-full flex items-center gap-1.5 shrink-0">
                      <Phone className="w-3.5 h-3.5" />
                      ZM +260
                    </span>
                    <input
                      type="tel"
                      value={isBuy ? buyDraft.phoneDigits : sellDraft.phoneDigits}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (isBuy) setBuyDraft((p) => ({ ...p, phoneDigits: val }));
                        else setSellDraft((p) => ({ ...p, phoneDigits: val }));
                        setStepError(null);
                      }}
                      placeholder="97 123 4567"
                      className="flex-1 h-full px-3 bg-transparent text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
                    Preferred contact method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['WhatsApp', 'Phone call'] as const).map((method) => {
                      const active =
                        (isBuy ? buyDraft.preferredContact : sellDraft.preferredContact) ===
                        method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() =>
                            isBuy
                              ? setBuyDraft((p) => ({ ...p, preferredContact: method }))
                              : setSellDraft((p) => ({ ...p, preferredContact: method }))
                          }
                          className={`h-11 rounded-[12px] border text-[13px] font-medium cursor-pointer ${
                            active
                              ? 'bg-[#0F1633] text-white border-[#0F1633]'
                              : 'bg-white text-[#4C5570] border-[#DCE0EE]'
                          }`}
                        >
                          {method}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-[12px] bg-[#E8FAF3] p-3 text-[11.5px] text-[#334A41] leading-relaxed">
                  Your phone number stays hidden until you accept an offer.
                </div>
              </div>
            )}

            {/* REVIEW & SUBMIT STEP */}
            {step === reviewStep && (
              <div className="mt-5 space-y-4">
                <div>
                  <h1 className="text-[22px] font-bold text-[#0F1633]">
                    Review &amp; submit
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-0.5">
                    Check your details before sending. You can edit anytime.
                  </p>
                </div>

                <div className="space-y-2.5 text-[13px]">
                  <div className="rounded-[14px] border border-[#E7EAF2] bg-[#F8F9FC] p-3.5 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6E758A]">
                        Vehicle
                      </div>
                      <div className="font-semibold text-[#0F1633] mt-0.5">
                        {isBuy
                          ? buyDraft.unsureExactModel
                            ? buyDraft.generalDescription
                            : `${buyDraft.make} ${buyDraft.model} (${buyDraft.yearRange})`
                          : `${sellDraft.year} ${sellDraft.make} ${sellDraft.model} · ${sellDraft.condition}`}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-[12px] font-semibold text-[#0E7A50] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  </div>

                  <div className="rounded-[14px] border border-[#E7EAF2] bg-[#F8F9FC] p-3.5 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6E758A]">
                        {isBuy ? 'Budget' : 'Asking price'}
                      </div>
                      <div className="font-semibold text-[#0F1633] mt-0.5 tabular-nums">
                        {isBuy
                          ? buyDraft.minBudget.trim()
                            ? `${formatBudgetDisplay(
                                buyDraft.minBudget,
                                buyDraft.currency
                              )} – ${formatBudgetDisplay(
                                buyDraft.maxBudget,
                                buyDraft.currency
                              )}`
                            : `Up to ${formatBudgetDisplay(
                                buyDraft.maxBudget,
                                buyDraft.currency
                              )}`
                          : `${formatBudgetDisplay(
                              sellDraft.askingPrice,
                              sellDraft.currency
                            )} (${sellDraft.priceFlexibility})`}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="text-[12px] font-semibold text-[#0E7A50] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  </div>

                  <div className="rounded-[14px] border border-[#E7EAF2] bg-[#F8F9FC] p-3.5 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6E758A]">
                        Location &amp; contact
                      </div>
                      <div className="font-semibold text-[#0F1633] mt-0.5">
                        {isBuy ? buyDraft.city : `${sellDraft.area ? `${sellDraft.area}, ` : ''}${sellDraft.city}`},{' '}
                        {isBuy ? buyDraft.country : sellDraft.country}
                      </div>
                      <div className="text-[12px] text-[#6E758A] mt-0.5 tabular-nums">
                        {isBuy ? buyDraft.fullName : sellDraft.fullName} ·{' '}
                        {normalizedPhone.display} ({isBuy ? buyDraft.preferredContact : sellDraft.preferredContact})
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(isBuy ? 5 : 6)}
                      className="text-[12px] font-semibold text-[#0E7A50] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  </div>

                  {!isBuy && (
                    <div className="rounded-[14px] border border-[#E7EAF2] bg-[#F8F9FC] p-3.5 flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6E758A]">
                          Photos
                        </div>
                        <div className="text-[12.5px] font-medium text-[#0F1633] mt-0.5">
                          {sellDraft.photos.length > 0
                            ? `${sellDraft.photos.length} photo${sellDraft.photos.length === 1 ? '' : 's'} attached`
                            : 'No photos added yet (optional)'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(5)}
                        className="text-[12px] font-semibold text-[#0E7A50] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>
                    </div>
                  )}

                  <div className="rounded-[14px] border border-[#E7EAF2] bg-[#F8F9FC] p-3.5 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6E758A]">
                        {isBuy ? 'Representing' : 'Representing & vehicle ownership'}
                      </div>
                      <div className="text-[12.5px] font-medium text-[#0F1633]">
                        {formatRepresentationSummary(
                          isBuy ? buyDraft.representation : sellDraft.representation
                        )}
                      </div>
                      {!isBuy && (() => {
                        const ownSummary = formatVehicleOwnershipSummary(
                          sellDraft.vehicleOwnership
                        );
                        if (!ownSummary) return null;
                        return (
                          <div className="text-[12px] text-[#4C5570]">
                            Vehicle belongs to {ownSummary.ownerText} · Source: {ownSummary.sourceText}
                          </div>
                        );
                      })()}
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-[12px] font-semibold text-[#0E7A50] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  </div>

                  <div className="rounded-[14px] border border-[#E7EAF2] bg-[#F8F9FC] p-3.5 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6E758A]">
                        Compensation
                      </div>
                      <div className="text-[12.5px] font-medium text-[#0F1633] mt-0.5">
                        {formatCompensationCompact(
                          isBuy ? buyDraft.compensation : sellDraft.compensation
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="text-[12px] font-semibold text-[#0E7A50] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  </div>
                </div>

                {/* Phase 1 CAPTCHA / Abuse hook preview when triggered */}
                {abuseStatus.requiresCaptcha && (
                  <div className="rounded-[14px] border border-[#FCD34D] bg-[#FFFBEB] p-3.5 space-y-2">
                    <div className="flex items-center gap-2 text-[12px] font-semibold text-[#92400E]">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Security verification required</span>
                    </div>
                    <p className="text-[11.5px] text-[#6E758A]">
                      Multiple submissions detected. Confirm below to continue (Phase 2 check).
                    </p>
                    <label className="flex items-center gap-2 text-[12.5px] font-medium text-[#0F1633] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={captchaConfirmed}
                        onChange={(e) => {
                          setCaptchaConfirmed(e.target.checked);
                          setStepError(null);
                        }}
                        className="accent-[#0F1633]"
                      />
                      <span>I confirm this is a genuine single submission</span>
                    </label>
                  </div>
                )}

                <label className="flex items-start gap-2.5 text-[12px] text-[#4C5570] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => {
                      setAcceptedTerms(e.target.checked);
                      setStepError(null);
                    }}
                    className="mt-0.5 accent-[#0F1633]"
                  />
                  <span>
                    I confirm these details are accurate and agree to Zavii&apos;s{' '}
                    <button
                      type="button"
                      onClick={() => openDocument('terms')}
                      className="font-semibold text-[#0F1633] underline cursor-pointer"
                    >
                      Terms &amp; Conditions
                    </button>{' '}
                    and{' '}
                    <button
                      type="button"
                      onClick={() => openDocument('privacy')}
                      className="font-semibold text-[#0F1633] underline cursor-pointer"
                    >
                      Privacy Policy
                    </button>
                    .
                  </span>
                </label>

                {/* Phase 1 Dev Preview Trigger for CAPTCHA / Abuse prevention hook */}
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewRepeatAbuse((v) => !v);
                      setCaptchaConfirmed(false);
                    }}
                    className="text-[11px] text-[#8E95A8] hover:text-[#0F1633] cursor-pointer"
                  >
                    {previewRepeatAbuse
                      ? 'Hide suspicious-activity check preview'
                      : 'Preview security check trigger'}
                  </button>
                </div>
              </div>
            )}

            {/* CONFIRMATION SCREEN */}
            {step === confirmStep && createdResult && (
              <div className="space-y-5 text-center py-2">
                <div className="w-14 h-14 rounded-full bg-[#E8FAF3] text-[#118C5B] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>

                <div>
                  <h1 className="text-[24px] font-bold text-[#0F1633]">
                    {isBuy ? 'Your request is live' : 'Your vehicle is listed'}
                  </h1>
                  <p className="text-[13px] text-[#6E758A] mt-1 leading-relaxed">
                    Your Personal Account record is live and shared with Zavii agents.
                  </p>
                </div>

                <div className="rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4 text-left space-y-2 text-[12.5px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6E758A]">Submission reference</span>
                    <span className="font-semibold text-[#0F1633] tabular-nums">
                      {createdResult.submissionRefCode}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6E758A]">Personal Account ID</span>
                    <span className="font-semibold text-[#0F1633] tabular-nums">
                      {createdResult.participation.referenceCode}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6E758A]">Contact privacy</span>
                    <span className="font-semibold text-[#0E7A50] inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Hidden until you accept
                    </span>
                  </div>
                </div>

                <p className="text-[12px] text-[#6E758A]">
                  Edit details, compare offers, and message agents from your workspace.
                </p>

                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className="w-full h-12 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <span>Manage your submission</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {stepError && step < confirmStep && (
              <div className="mt-4">
                <InlineErrorAlert
                  message={stepError}
                  onDismiss={() => setStepError(null)}
                />
              </div>
            )}

            {/* Navigation Footer (Steps 2..Review) */}
            {step > 1 && step < confirmStep && (
              <div className="mt-6 pt-4 border-t border-[#EEF0F6] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleBack}
                  className="h-11 px-4 rounded-full border border-[#DCE0EE] hover:border-[#0F1633] text-[13px] font-medium text-[#0F1633] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>

                {step < reviewStep ? (
                  <button
                    type="button"
                    onClick={validateAndAdvance}
                    className="flex-1 h-11 px-5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmitPersonal}
                    className="flex-1 h-11 px-5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Car className="w-4 h-4" />
                    <span>{isBuy ? 'Submit Request' : 'Submit Vehicle'}</span>
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
