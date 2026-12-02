import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  ImagePlus,
} from 'lucide-react';
import { ZaviiLogo } from './ZaviiLogo';
import {
  AuthSession,
  SellerRequestDraft,
  ZambianCity,
} from '../types/leads';
import {
  ActionSuccessCard,
  useActionFeedback,
} from './feedback/ActionFeedback';
import { LegalConsentChecklist } from './legal/LegalDocumentModal';
import { useLegal } from '../context/LegalContext';

interface SellerRequestFlowProps {
  existingSession?: AuthSession | null;
  onComplete: (draft: SellerRequestDraft) => void;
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

const PHOTO_SLOTS = [
  'Front & side exterior',
  'Rear & tyres',
  'Interior & seats',
  'Odometer / dashboard',
];

export const SellerRequestFlow: React.FC<SellerRequestFlowProps> = ({
  existingSession,
  onComplete,
  onBackHome,
  onOpenHelp,
}) => {
  const isRegistered = Boolean(existingSession?.isAuthenticated);
  const [step, setStep] = useState<number>(1);

  const [draft, setDraft] = useState<SellerRequestDraft>({
    makeModel: 'Honda Fit',
    year: '2016',
    mileage: '68,000 km',
    transmission: 'Automatic',
    fuel: 'Petrol',
    askingPrice: 'K95,000',
    priceFlexibility: 'Negotiable',
    city: existingSession?.city || 'Lusaka',
    area: 'Woodlands',
    photos: ['Front & side exterior', 'Interior & seats'],
    ownershipStatus: 'owner',
    notes: 'Available for accompanied viewings in the afternoon.',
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
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { requestConfirmation, closeAll } = useActionFeedback();
  const { documents, openDocument } = useLegal();

  const totalSegments = isRegistered ? 7 : 8;
  const formattedPhone = `+260 ${draft.phoneDigits.trim() || '97 123 4567'}`;

  const confirmPublishSellingRequest = () => {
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
      title: 'Publish your selling request?',
      description: `Verified ZAVII agents in ${draft.city} will review your ${draft.year} ${draft.makeModel} and send buyer-sourcing proposals.`,
      details: [
        { label: 'Vehicle', value: `${draft.year} ${draft.makeModel}` },
        { label: 'Asking price', value: draft.askingPrice, highlight: true },
        { label: 'Location', value: `${draft.area}, ${draft.city}` },
        { label: 'Price terms', value: draft.priceFlexibility },
      ],
      primaryLabel: 'Confirm & Publish',
      secondaryLabel: 'Go Back',
      onConfirm: async () => {
        try {
          const res = await fetch('/api/requests/guest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fullName: draft.fullName.trim() || 'Guest Seller',
              phone: formattedPhone,
              otpCode: otp.join(''),
              direction: 'seller',
              vehicleTitle: `${draft.year} ${draft.makeModel} — Sell request`,
              location: draft.city,
              amount: draft.askingPrice,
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
              'Unable to record selling request and legal consent on the server. Please try again.',
          };
        }

        setStep(9);
        return {
          status: 'success',
          success: {
            kind: 'create-request',
            title: 'Selling request created!',
            heroValue: draft.askingPrice,
            subtitle: `Your ${draft.year} ${draft.makeModel} is now visible to verified agents in ${draft.city}.`,
            summaryLabel: 'Published seller request',
            summaryTitle: `${draft.year} ${draft.makeModel}`,
            summarySubtitle: `${draft.mileage} · ${draft.area}, ${draft.city}`,
            details: [
              { label: 'Contact', value: formattedPhone },
              { label: 'Price terms', value: draft.priceFlexibility },
            ],
            primaryLabel: 'Open Seller Dashboard',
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

  const togglePhotoSlot = (slot: string) => {
    setDraft((prev) => ({
      ...prev,
      photos: prev.photos.includes(slot)
        ? prev.photos.filter((p) => p !== slot)
        : [...prev.photos, slot],
    }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const names = Array.from(files).map((f) => f.name);
    setDraft((prev) => ({
      ...prev,
      photos: Array.from(new Set([...prev.photos, ...names])),
    }));
  };

  const getEyebrow = () => {
    if (step === 9) return 'REQUEST SUBMITTED';
    return `SELL MY CAR · STEP ${step} OF ${totalSegments}`;
  };

  const ownershipLabel =
    draft.ownershipStatus === 'owner'
      ? 'Vehicle owner'
      : draft.ownershipStatus === 'authorised'
      ? 'Authorised representative'
      : 'Helping someone sell';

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

      {/* Split Layout */}
      <main className="flex-1 flex items-center justify-center px-4 py-4 sm:py-8">
        <div className="w-full max-w-[820px] flex flex-col lg:flex-row items-stretch lg:items-start justify-center gap-6 lg:gap-7">
          {/* Dark Info Panel */}
          <aside className="hidden lg:flex w-[310px] shrink-0 bg-[#121933] text-white rounded-[24px] p-7 flex-col justify-between min-h-[540px] shadow-[0_12px_32px_rgba(15,22,51,0.12)]">
            <div>
              <div className="text-[9.5px] font-semibold tracking-[0.08em] uppercase text-[#66F7C2]">
                BUILT FOR CONNECTIONS · ZAMBIA
              </div>
              <h2 className="text-[28px] font-bold tracking-[-0.02em] leading-[1.18] mt-3">
                Your vehicle. Your choice of agent.
              </h2>
              <p className="text-[12.5px] text-white/70 leading-relaxed mt-3">
                Describe your car first. Verify your phone only when you&apos;re ready to receive proposals from agents.
              </p>

              <ol className="mt-7 space-y-3.5 text-[12px] text-white/90">
                {[
                  ['01', 'Enter vehicle details & asking price'],
                  ['02', 'Confirm location & ownership status'],
                  ['03', 'Verify your phone on submission'],
                  ['04', 'Compare agent proposals & terms'],
                  ['05', 'Connect & keep control of your car'],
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
                REQUEST → PROPOSALS → ACCEPTANCE
                <br />
                AGREEMENT → CONNECTION
                <br />
                PROGRESS → OUTCOME
              </div>
            </div>

            <div className="pt-5 border-t border-white/10 text-[11px] text-white/55">
              You retain control of your vehicle at all times.
            </div>
          </aside>

          {/* Form Card */}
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

            {/* STEP 1: VEHICLE DETAILS */}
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
                    Tell us about your vehicle.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Start freely — no account creation required yet.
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
                    placeholder="e.g. Honda Fit, Nissan X-Trail"
                    required
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                      Year
                    </label>
                    <input
                      type="text"
                      value={draft.year}
                      onChange={(e) => setDraft({ ...draft, year: e.target.value })}
                      required
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none focus:border-[#0F1633] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                      Mileage
                    </label>
                    <input
                      type="text"
                      value={draft.mileage}
                      onChange={(e) => setDraft({ ...draft, mileage: e.target.value })}
                      required
                      className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none focus:border-[#0F1633] focus:bg-white"
                    />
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
                          transmission: e.target.value as SellerRequestDraft['transmission'],
                        })
                      }
                      className="w-full h-11 px-3 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                    >
                      <option value="Automatic">Automatic</option>
                      <option value="Manual">Manual</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                      Fuel
                    </label>
                    <select
                      value={draft.fuel}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          fuel: e.target.value as SellerRequestDraft['fuel'],
                        })
                      }
                      className="w-full h-11 px-3 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                    >
                      <option value="Petrol">Petrol</option>
                      <option value="Diesel">Diesel</option>
                      <option value="Hybrid / Electric">Hybrid / Electric</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Continue to asking price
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

            {/* STEP 2: ASKING PRICE */}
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
                    Your asking price.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Set the target amount you want in Zambian Kwacha.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Expected price (ZMW)
                  </label>
                  <input
                    type="text"
                    value={draft.askingPrice}
                    onChange={(e) => setDraft({ ...draft, askingPrice: e.target.value })}
                    required
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1.5">
                    Price flexibility
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Negotiable', 'Firm', 'Open to offers'] as const).map((flex) => (
                      <button
                        key={flex}
                        type="button"
                        onClick={() => setDraft({ ...draft, priceFlexibility: flex })}
                        className={`h-10 rounded-[12px] text-[12px] font-medium border cursor-pointer ${
                          draft.priceFlexibility === flex
                            ? 'bg-[#121933] text-white border-[#121933]'
                            : 'bg-white text-[#0F1633] border-[#DCE0EE]'
                        }`}
                      >
                        {flex}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Continue to location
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

            {/* STEP 3: LOCATION */}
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
                    Where is the vehicle located?
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Helps nearby agents arrange serious buyer viewings.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Town / city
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
                    Area / suburb
                  </label>
                  <input
                    type="text"
                    value={draft.area}
                    onChange={(e) => setDraft({ ...draft, area: e.target.value })}
                    placeholder="e.g. Woodlands, Kabulonga, Roma"
                    required
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Continue to photos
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

            {/* STEP 4: VEHICLE PHOTOS */}
            {step === 4 && (
              <div className="mt-5 space-y-4">
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Vehicle photos.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Attach clear photos now or select angles you have ready to share with interested agents.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {PHOTO_SLOTS.map((slot) => {
                    const selected = draft.photos.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => togglePhotoSlot(slot)}
                        className={`p-3 rounded-[12px] border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#0F1633] bg-[#E8FAF3]'
                            : 'border-[#DCE0EE] bg-[#F9FAFC] hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Camera className="w-4 h-4 text-[#0F1633]" />
                          {selected && (
                            <span className="w-4 h-4 rounded-full bg-[#0F1633] text-white flex items-center justify-center">
                              <Check className="w-2.5 h-2.5" strokeWidth={3} />
                            </span>
                          )}
                        </div>
                        <div className="text-[12px] font-medium text-[#0F1633] mt-2">
                          {slot}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-11 rounded-[12px] border border-dashed border-[#B8C0D4] bg-[#F9FAFC] hover:bg-white text-[12.5px] font-medium text-[#0F1633] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4" />
                    Upload photos from device ({draft.photos.length} selected)
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center space-y-2">
                  <button
                    type="button"
                    onClick={() => setStep(5)}
                    className="block w-full text-[12px] font-medium text-[#0F1633] hover:underline cursor-pointer"
                  >
                    Add photos later
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: OWNERSHIP / AUTHORISATION STATUS */}
            {step === 5 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(6);
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Ownership &amp; authority.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Are you the vehicle owner or an authorised representative?
                  </p>
                </div>

                <div className="space-y-2">
                  {[
                    { id: 'owner', label: 'I own the vehicle.' },
                    { id: 'authorised', label: "I'm authorised to sell it." },
                    { id: 'helping', label: "I'm helping someone sell their vehicle." },
                  ].map((opt) => {
                    const selected = draft.ownershipStatus === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            ownershipStatus: opt.id as SellerRequestDraft['ownershipStatus'],
                          })
                        }
                        className={`w-full h-11 px-3.5 rounded-[12px] border flex items-center gap-3 text-left text-[13px] transition-colors cursor-pointer ${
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
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-[12px] bg-[#E8FAF3] p-3.5">
                  <div className="text-[11.5px] font-semibold text-[#0F1633]">
                    You stay in control
                  </div>
                  <p className="text-[11.5px] text-[#4C5B63] mt-0.5 leading-relaxed">
                    Creating a selling request does not give an agent ownership or permission to sell. You agree the scope together.
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Continue to contact info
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

            {/* STEP 6: CONTACT INFORMATION (Name asked ONCE, no password) */}
            {step === 6 && (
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
                  setStep(7);
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    How agents can reach you.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    Only shared once you accept an agent&apos;s proposal. No password required.
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                    Full name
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
                  Review selling request
                  <ArrowRight className="w-4 h-4" />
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

            {/* STEP 7: REVIEW */}
            {step === 7 && (
              <div className="mt-5 space-y-3.5">
                <div>
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1633]">
                    Review your selling request.
                  </h1>
                  <p className="text-[12.5px] text-[#6E758A] mt-1">
                    {isRegistered
                      ? 'Confirm your vehicle details to publish.'
                      : 'Check your details before verifying your phone number to submit.'}
                  </p>
                </div>

                <div className="rounded-[14px] border border-[#DCE0EE] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#0F1633]">
                      Vehicle &amp; asking price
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
                    <div>
                      {draft.year} {draft.makeModel} · {draft.mileage}
                    </div>
                    <div className="tabular-nums">
                      {draft.askingPrice} ({draft.priceFlexibility})
                    </div>
                  </div>
                </div>

                <div className="rounded-[14px] border border-[#DCE0EE] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#0F1633]">
                      Location, photos &amp; authority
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
                    <div>
                      {draft.area}, {draft.city}
                    </div>
                    <div>
                      {ownershipLabel} · {draft.photos.length} photo angle(s) ready
                    </div>
                  </div>
                </div>

                <div className="rounded-[14px] border border-[#DCE0EE] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#0F1633]">
                      Contact details
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(6)}
                      className="text-[11.5px] font-medium text-[#0F1633] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="text-[12.5px] text-[#6E758A] mt-1.5 leading-relaxed">
                    <div>{draft.fullName || 'Vehicle seller'}</div>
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
                          id: 'seller-reg-accuracy',
                          checked: consentAccuracy,
                          onChange: (v) => {
                            setConsentAccuracy(v);
                            if (consentError) setConsentError(null);
                          },
                          label:
                            "I confirm that the information I've provided is accurate and that I am authorised to submit this request.",
                        },
                        {
                          id: 'seller-reg-terms',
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
                          id: 'seller-reg-role',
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
                  onClick={() => (isRegistered ? confirmPublishSellingRequest() : setStep(8))}
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isRegistered ? 'Submit selling request' : 'Verify phone & submit'}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setStep(6)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                </div>
              </div>
            )}

            {/* STEP 8: PHONE OTP VERIFICATION */}
            {step === 8 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  confirmPublishSellingRequest();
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
                    to publish your selling request.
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
                    Your seller account is created automatically
                  </div>
                  <p className="text-[11.5px] text-[#4C5B63] mt-0.5 leading-relaxed">
                    Review agent proposals and choose who you work with — your phone remains private until you accept.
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
                    onClick={() => setStep(6)}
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
                        id: 'seller-guest-accuracy',
                        checked: consentAccuracy,
                        onChange: (v) => {
                          setConsentAccuracy(v);
                          if (consentError) setConsentError(null);
                        },
                        label:
                          "I confirm that the information I've provided is accurate and that I am authorised to submit this request.",
                      },
                      {
                        id: 'seller-guest-terms',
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
                        id: 'seller-guest-role',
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
                  Verify &amp; submit selling request
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setStep(7)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to review
                  </button>
                </div>
              </form>
            )}

            {/* STEP 9: REQUEST SUBMITTED */}
            {step === 9 && (
              <div className="mt-5">
                <ActionSuccessCard
                  config={{
                    kind: 'create-request',
                    title: 'Selling request created!',
                    heroValue: draft.askingPrice,
                    subtitle: `Compare agent proposals and agreed commission terms before sharing your phone.`,
                    summaryLabel: 'Active seller request',
                    summaryTitle: `${draft.year} ${draft.makeModel}`,
                    summarySubtitle: `${formattedPhone} · ${draft.area}, ${draft.city}`,
                    details: [
                      { label: 'Mileage', value: draft.mileage },
                      { label: 'Account status', value: 'Phone verified', highlight: true },
                    ],
                    primaryLabel: 'Open Seller Dashboard',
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
