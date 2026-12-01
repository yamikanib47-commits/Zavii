import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';

export type WaitlistUserType = 'buyer' | 'seller' | 'agent';
export type AgentRoleKind = 'Dealer' | 'Independent agent' | 'Vehicle sourcer';
export type VehicleAccessKind =
  | 'I currently have access to vehicles'
  | 'I mainly source on request'
  | 'Both';

interface WaitlistSubmission {
  id: string;
  refCode: string;
  name: string;
  phone: string;
  email?: string;
  userType: WaitlistUserType;
  location: string;
  agentType?: AgentRoleKind;
  vehicleAccess?: VehicleAccessKind;
  createdAt: string;
}

interface WaitlistSectionProps {
  preselectedRole?: WaitlistUserType;
  focusTrigger?: number;
  prefillContact?: string;
}

const STORAGE_KEY = 'zavii_waitlist_v2';

const ZAMBIA_LOCATIONS = [
  'Lusaka',
  'Kitwe',
  'Ndola',
  'Kabwe',
  'Livingstone',
  'Chipata',
  'Solwezi',
  'Other in Zambia',
];

function normalizePhoneKey(phone: string): { valid: boolean; key: string } {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 9 || digits.length > 15) {
    return { valid: false, key: '' };
  }
  const normalizedDigits =
    digits.startsWith('0') && digits.length === 10
      ? `260${digits.slice(1)}`
      : digits;
  return { valid: true, key: `phone:${normalizedDigits}` };
}

function normalizeEmailKey(email: string): { valid: boolean; key: string } {
  const trimmed = email.trim();
  if (!trimmed) return { valid: true, key: '' };
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
  return { valid: ok, key: ok ? `email:${trimmed.toLowerCase()}` : '' };
}

function getLocalWaitlist(): Array<
  WaitlistSubmission & { phoneKey: string; emailKey?: string }
> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const WaitlistSection: React.FC<WaitlistSectionProps> = ({
  preselectedRole,
  focusTrigger = 0,
  prefillContact,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [userType, setUserType] = useState<WaitlistUserType>(preselectedRole || 'buyer');
  const [location, setLocation] = useState('Lusaka');
  const [agentType, setAgentType] = useState<AgentRoleKind>('Dealer');
  const [vehicleAccess, setVehicleAccess] = useState<VehicleAccessKind>(
    'I currently have access to vehicles'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<WaitlistSubmission | null>(null);

  useEffect(() => {
    if (preselectedRole) {
      setUserType(preselectedRole);
    }
  }, [preselectedRole]);

  useEffect(() => {
    const trimmed = prefillContact?.trim();
    if (!trimmed) return;
    if (trimmed.includes('@')) {
      setEmail(trimmed);
    } else {
      setPhone(trimmed);
    }
  }, [prefillContact]);

  useEffect(() => {
    if (focusTrigger > 0) {
      const input = document.getElementById('waitlist-name-input');
      input?.focus();
    }
  }, [focusTrigger]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    const phoneNorm = normalizePhoneKey(trimmedPhone);
    if (!phoneNorm.valid) {
      setErrorMsg('Enter a valid phone or WhatsApp number (e.g. +260 97 123 4567).');
      return;
    }

    const emailNorm = normalizeEmailKey(trimmedEmail);
    if (!emailNorm.valid) {
      setErrorMsg('Enter a valid email address, or leave it blank.');
      return;
    }

    const localExisting = getLocalWaitlist();
    const isDuplicate = localExisting.some(
      (entry) =>
        entry.phoneKey === phoneNorm.key ||
        (emailNorm.key && entry.emailKey === emailNorm.key)
    );
    if (isDuplicate) {
      setErrorMsg('This phone number or email is already on the Zavii waitlist.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: trimmedName,
        phone: trimmedPhone,
        email: trimmedEmail || undefined,
        userType,
        location,
        ...(userType === 'agent'
          ? { agentType, vehicleAccess }
          : {}),
      };

      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMsg(data.error || 'Could not complete registration. Please check your details.');
        setIsSubmitting(false);
        return;
      }

      const submission: WaitlistSubmission = data.submission;
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([
          {
            ...submission,
            phoneKey: phoneNorm.key,
            ...(emailNorm.key ? { emailKey: emailNorm.key } : {}),
          },
          ...localExisting,
        ])
      );
      setConfirmed(submission);
    } catch {
      const fallbackRecord: WaitlistSubmission = {
        id: `wl-${Date.now()}`,
        refCode: `ZAV-WL-${Math.floor(1000 + Math.random() * 9000)}`,
        name: trimmedName,
        phone: trimmedPhone,
        ...(trimmedEmail ? { email: trimmedEmail } : {}),
        userType,
        location,
        ...(userType === 'agent'
          ? { agentType, vehicleAccess }
          : {}),
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([
          {
            ...fallbackRecord,
            phoneKey: phoneNorm.key,
            ...(emailNorm.key ? { emailKey: emailNorm.key } : {}),
          },
          ...localExisting,
        ])
      );
      setConfirmed(fallbackRecord);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setConfirmed(null);
    setName('');
    setPhone('');
    setEmail('');
    setErrorMsg(null);
  };

  const roleLabels: Record<WaitlistUserType, string> = {
    buyer: "I'm looking to buy a car",
    seller: "I'm looking to sell a car",
    agent: "I'm a car dealer or agent",
  };

  return (
    <section
      id="waitlist"
      aria-labelledby="waitlist-heading"
      className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20"
    >
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-[28px] bg-[#0F1633] text-white p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-8 lg:gap-12 items-start"
      >
        {/* Left Messaging */}
        <div className="lg:pt-3">
          <p className="text-[12px] font-medium text-[#66F7C2]">
            Early access · Zambia
          </p>
          <h2
            id="waitlist-heading"
            className="text-[28px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.14] mt-2.5 text-balance"
          >
            Be among the first on Zavii.
          </h2>
          <p className="text-[14.5px] sm:text-[15.5px] text-white/75 leading-relaxed mt-3.5 max-w-md">
            Get early access to a smarter way to buy and sell cars.
          </p>

          <dl className="mt-7 space-y-3 border-t border-white/10 pt-6 text-[13px] text-white/80">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#66F7C2] shrink-0 mt-0.5" />
              <span>No full Zavii account required to join the waitlist</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#66F7C2] shrink-0 mt-0.5" />
              <span>Early onboarding for car buyers, sellers, dealers, and vehicle agents</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#66F7C2] shrink-0 mt-0.5" />
              <span>Launching across Lusaka, Kitwe, Ndola, Kabwe, and Livingstone</span>
            </div>
          </dl>
        </div>

        {/* Right Form / Confirmation Card */}
        <motion.div layout className="rounded-[22px] bg-white text-[#0F1633] p-5 sm:p-7">
          {confirmed ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="py-4 space-y-5"
            >
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                className="w-12 h-12 rounded-full bg-[#66F7C2] text-[#0F1633] flex items-center justify-center"
              >
                <CheckCircle2 className="w-6 h-6" strokeWidth={2.2} />
              </motion.div>
              <div>
                <h3 className="text-[21px] font-bold tracking-tight text-[#0F1633]">
                  You&apos;re on the early-access list
                </h3>
                <p className="text-[13.5px] text-[#5C647A] mt-1.5 leading-relaxed">
                  Thanks, <span className="font-semibold text-[#0F1633]">{confirmed.name}</span>. We&apos;ve saved your spot for{' '}
                  <span className="font-semibold text-[#0F1633]">{confirmed.location}</span> and will reach out on WhatsApp or phone as early access opens.
                </p>
              </div>

              <div className="rounded-[16px] bg-[#F3F5F8] p-4 space-y-2 text-[12.5px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5C647A]">Reference</span>
                  <span className="font-semibold text-[#0F1633] tabular-nums">
                    {confirmed.refCode}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5C647A]">Phone / WhatsApp</span>
                  <span className="font-medium text-[#0F1633] tabular-nums">
                    {confirmed.phone}
                  </span>
                </div>
                {confirmed.email && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#5C647A]">Email</span>
                    <span className="font-medium text-[#0F1633] truncate max-w-[210px]">
                      {confirmed.email}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5C647A]">Registration type</span>
                  <span className="font-medium text-[#0F1633]">
                    {confirmed.agentType || roleLabels[confirmed.userType]}
                  </span>
                </div>
                {confirmed.vehicleAccess && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#5C647A]">Vehicle sourcing</span>
                    <span className="font-medium text-[#0F1633] text-right">
                      {confirmed.vehicleAccess}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="text-[13px] font-semibold text-[#0F1633] hover:underline cursor-pointer"
              >
                Register another person
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Role Selection */}
              <div>
                <span className="block text-[12.5px] font-semibold text-[#0F1633] mb-1.5">
                  How do you plan to use Zavii?
                </span>
                <div className="space-y-2" role="radiogroup" aria-label="Waitlist user role">
                  {(
                    [
                      { id: 'buyer', label: "I'm looking to buy a car." },
                      { id: 'seller', label: "I'm looking to sell a car." },
                      { id: 'agent', label: "I'm a car dealer or agent." },
                    ] as const
                  ).map((option) => {
                    const active = userType === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setUserType(option.id)}
                        className={`w-full px-3.5 py-2.5 rounded-[12px] border text-left text-[13.5px] font-medium flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F1633] text-white border-[#0F1633]'
                            : 'bg-[#F8F9FC] text-[#0F1633] border-[#DCE0EE] hover:border-[#0F1633]'
                        }`}
                      >
                        <span>{option.label}</span>
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            active
                              ? 'border-[#66F7C2] bg-[#66F7C2]'
                              : 'border-[#B8C0D4]'
                          }`}
                        >
                          {active && <span className="w-1.5 h-1.5 rounded-full bg-[#0F1633]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="waitlist-name-input"
                  className="block text-[12.5px] font-semibold text-[#0F1633] mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="waitlist-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="e.g. Chanda Mwamba"
                  required
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[14px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="waitlist-phone-input"
                    className="block text-[12.5px] font-semibold text-[#0F1633] mb-1.5"
                  >
                    Phone number / WhatsApp
                  </label>
                  <input
                    id="waitlist-phone-input"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="+260 97 123 4567"
                    required
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[14px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="waitlist-email-input"
                    className="block text-[12.5px] font-semibold text-[#0F1633] mb-1.5"
                  >
                    Email <span className="font-normal text-[#6E758A]">(optional)</span>
                  </label>
                  <input
                    id="waitlist-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="name@email.com"
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[14px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="waitlist-location-select"
                  className="block text-[12.5px] font-semibold text-[#0F1633] mb-1.5"
                >
                  Location
                </label>
                <select
                  id="waitlist-location-select"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[14px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                >
                  {ZAMBIA_LOCATIONS.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {/* Additional fields for Dealers & Agents */}
              <AnimatePresence initial={false}>
                {userType === 'agent' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="pt-2 border-t border-[#EEF0F6] space-y-3.5"
                  >
                    <div>
                      <span className="block text-[12.5px] font-semibold text-[#0F1633] mb-1.5">
                        Which best describes you?
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          ['Dealer', 'Independent agent', 'Vehicle sourcer'] as const
                        ).map((kind) => {
                          const active = agentType === kind;
                          return (
                            <button
                              key={kind}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setAgentType(kind)}
                              className={`py-2 px-2 rounded-[10px] border text-[11.5px] font-medium text-center transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#66F7C2] border-[#0F1633] text-[#0F1633] font-semibold'
                                  : 'bg-[#F8F9FC] border-[#DCE0EE] text-[#4C5570] hover:text-[#0F1633]'
                              }`}
                            >
                              {kind}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="waitlist-access-select"
                        className="block text-[12.5px] font-semibold text-[#0F1633] mb-1.5"
                      >
                        Do you currently have access to vehicles, or do you mainly source on request?
                      </label>
                      <select
                        id="waitlist-access-select"
                        value={vehicleAccess}
                        onChange={(e) =>
                          setVehicleAccess(e.target.value as VehicleAccessKind)
                        }
                        className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                      >
                        <option value="I currently have access to vehicles">
                          I currently have access to vehicles
                        </option>
                        <option value="I mainly source on request">
                          I mainly source on request
                        </option>
                        <option value="Both">
                          Both — stock access and sourcing on request
                        </option>
                      </select>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 flex items-start gap-2 text-[12.5px] text-[#991B1B]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </motion.div>
              )}

              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.14 }}
                className="w-full h-12 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] disabled:opacity-70 text-[#0F1633] text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Reserving spot...
                  </>
                ) : (
                  <>
                    Join the Waitlist
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </section>
  );
};
