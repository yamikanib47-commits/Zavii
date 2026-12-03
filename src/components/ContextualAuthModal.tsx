import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Loader2,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  AuthSession,
  ContextualAuthReason,
  ConsumerOffer,
} from '../types/leads';
import { InlineErrorAlert } from './feedback/StatePrimitives';
import {
  formatZambianLocalDigits,
  isValidZambianMobileDigits,
  normalizeZambianMobileDigits,
} from '../utils/phoneValidation';

interface ContextualAuthModalProps {
  reason: ContextualAuthReason;
  targetOffer?: ConsumerOffer | null;
  pendingAgentSession?: AuthSession | null;
  onAuthenticated: (session: AuthSession) => void;
  onStartBuyerRequest: () => void;
  onStartAgentApplication: () => void;
  onViewPendingStatus: () => void;
  onClose: () => void;
}

export const ContextualAuthModal: React.FC<ContextualAuthModalProps> = ({
  reason,
  targetOffer,
  pendingAgentSession,
  onAuthenticated,
  onStartBuyerRequest,
  onStartAgentApplication,
  onViewPendingStatus,
  onClose,
}) => {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneDigits, setPhoneDigits] = useState('97 123 4567');
  const [otp, setOtp] = useState<string[]>(['4', '8', '2', '9', '1', '3']);
  const [resendSent, setResendSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const normalizedPhoneDigits = normalizeZambianMobileDigits(phoneDigits);
  const formattedPhone = `+260 ${
    formatZambianLocalDigits(normalizedPhoneDigits) || '97 123 4567'
  }`;

  const handleOtpChange = (index: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = clean;
    setOtp(next);
    if (formError) setFormError(null);
    if (clean && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const headerCopy = () => {
    switch (reason) {
      case 'view-offers':
        return {
          title: 'Sign in to view your personalised offers',
          subtitle:
            'Your personalised offers are tied to your phone number so only you can view and compare responses to your requests.',
        };
      case 'accept-offer':
        return {
          title: 'Verify your phone to accept an offer',
          subtitle: targetOffer
            ? `Accepting "${targetOffer.title}" creates a formal agreement and shares your contact details with the agent.`
            : 'Accepting an offer creates an agreement and establishes a direct connection with the agent.',
        };
      case 'agent-opportunities':
        return {
          title: 'Approved agent access required',
          subtitle:
            'Only verified, approved ZAVII agents can view active buyer and seller requests.',
        };
      case 'login':
        return {
          title: 'Sign in to ZAVII',
          subtitle:
            'Enter your +260 phone number to open your requests, offers, connections, or agent dashboard.',
        };
    }
  };

  const copy = headerCopy();

  const handlePhoneStepSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = normalizeZambianMobileDigits(phoneDigits);
    if (!isValidZambianMobileDigits(digits)) {
      setFormError('Enter a valid 9-digit Zambian mobile number (e.g. 97 123 4567).');
      return;
    }
    setPhoneDigits(formatZambianLocalDigits(digits));
    setFormError(null);
    setIsProcessing(true);
    // PHASE 2 (Zo): Trigger real SMS OTP dispatch endpoint and handle carrier/rate-limit errors.
    await new Promise((r) => setTimeout(r, 260));
    setIsProcessing(false);
    setStep('otp');
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      setFormError('Enter the full 6-digit verification code.');
      return;
    }
    setFormError(null);
    setIsProcessing(true);
    // PHASE 2 (Zo): Verify OTP with auth backend and return real account/restriction status.
    await new Promise((r) => setTimeout(r, 280));
    setIsProcessing(false);
    const isAgentReason = reason === 'agent-opportunities';
    onAuthenticated({
      isAuthenticated: true,
      role: isAgentReason ? 'agent' : 'buyer',
      fullName: 'Chanda Mwansa',
      phone: formattedPhone,
      city: 'Lusaka',
      preferredContact: 'WhatsApp',
      businessName: isAgentReason ? 'Mwansa Auto Connect' : undefined,
      agentStatus: isAgentReason ? 'approved' : 'none',
      accountStatus: 'active',
      profileCompleted: true,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1633]/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={copy.title}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[440px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl border border-[#E5E8F0] p-6 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EEF0F6]">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#E8FAF3] text-[#118C5B] flex items-center justify-center shrink-0">
              {reason === 'agent-opportunities' ? (
                <Briefcase className="w-4 h-4" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
            </span>
            <h2 className="text-[16px] font-semibold text-[#0F1633] leading-snug">
              {copy.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-[#F3F5F8] text-[#0F1633] flex items-center justify-center hover:bg-[#E5E8F0] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="pt-4 space-y-4">
          <p className="text-[13px] text-[#6E758A] leading-relaxed">{copy.subtitle}</p>

          {reason === 'agent-opportunities' &&
            pendingAgentSession?.agentStatus === 'pending' && (
              <div className="rounded-[12px] bg-[#E8FAF3] p-3.5 space-y-2">
                <div className="text-[12px] font-semibold text-[#0F1633]">
                  Your agent application is pending approval
                </div>
                <p className="text-[11.5px] text-[#4C5B63]">
                  {pendingAgentSession.businessName} is currently under review. Active requests unlock once you&apos;re approved.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewPendingStatus();
                  }}
                  className="text-[12px] font-semibold text-[#0F1633] hover:underline cursor-pointer"
                >
                  View application status →
                </button>
              </div>
            )}

          {step === 'phone' ? (
            <form onSubmit={handlePhoneStepSubmit} noValidate className="space-y-4">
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
                    value={phoneDigits}
                    onChange={(e) => {
                      setPhoneDigits(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="97 123 4567"
                    className="flex-1 h-full px-3 bg-transparent text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              {formError && (
                <InlineErrorAlert
                  message={formError}
                  onDismiss={() => setFormError(null)}
                />
              )}

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] disabled:opacity-65 text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending code...
                  </>
                ) : (
                  <>
                    Send verification code
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifySubmit} noValidate className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11.5px] font-medium text-[#0F1633]">
                    Enter 6-digit code sent to{' '}
                    <span className="tabular-nums font-semibold">{formattedPhone}</span>
                  </label>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => {
                      setFormError(null);
                      setStep('phone');
                    }}
                    className="text-[11.5px] font-medium text-[#0F1633] hover:underline cursor-pointer"
                  >
                    Change
                  </button>
                </div>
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
                      className="h-11 rounded-[12px] border border-[#DCE0EE] focus:border-[#0F1633] bg-white text-center text-[16px] font-semibold text-[#0F1633] tabular-nums focus:outline-none"
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setResendSent(true);
                    setTimeout(() => setResendSent(false), 2500);
                  }}
                  className="mt-2 text-[11.5px] font-medium text-[#0F1633] hover:underline cursor-pointer"
                >
                  {resendSent ? 'New code sent' : 'Resend code'}
                </button>
              </div>

              {formError && (
                <InlineErrorAlert
                  message={formError}
                  onDismiss={() => setFormError(null)}
                />
              )}

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] disabled:opacity-65 text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify &amp; continue
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Contextual Alternative Paths */}
          <div className="pt-3 border-t border-[#EEF0F6] flex flex-wrap items-center justify-between gap-2 text-[12px]">
            {reason === 'agent-opportunities' ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartAgentApplication();
                }}
                className="font-semibold text-[#0F1633] hover:underline cursor-pointer"
              >
                New agent? Apply here →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartBuyerRequest();
                }}
                className="font-semibold text-[#0F1633] hover:underline cursor-pointer"
              >
                No request yet? Start a request first →
              </button>
            )}
          </div>

          {/* Quick Role Access for Returning Users */}
          <div className="pt-3 border-t border-[#F0F2F7] space-y-2">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
              Returning user quick sign-in
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onAuthenticated({
                    isAuthenticated: true,
                    role: 'buyer',
                    fullName: 'Chanda Mwansa',
                    phone: '+260 97 123 4567',
                    city: 'Lusaka',
                    preferredContact: 'WhatsApp',
                    agentStatus: 'none',
                    accountStatus: 'active',
                    profileCompleted: false,
                  })
                }
                className="px-2.5 py-2 rounded-[10px] border border-[#DCE0EE] hover:border-[#0F1633] text-[11.5px] font-medium text-[#0F1633] text-center cursor-pointer"
              >
                Buyer
              </button>
              <button
                type="button"
                onClick={() =>
                  onAuthenticated({
                    isAuthenticated: true,
                    role: 'seller',
                    fullName: 'Chanda Mwansa',
                    phone: '+260 97 123 4567',
                    city: 'Lusaka',
                    preferredContact: 'WhatsApp',
                    agentStatus: 'none',
                    accountStatus: 'active',
                    profileCompleted: false,
                  })
                }
                className="px-2.5 py-2 rounded-[10px] border border-[#DCE0EE] hover:border-[#0F1633] text-[11.5px] font-medium text-[#0F1633] text-center cursor-pointer"
              >
                Seller
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewPendingStatus();
                }}
                className="px-2.5 py-2 rounded-[10px] border border-[#DCE0EE] hover:border-[#0F1633] text-[11.5px] font-medium text-[#0F1633] text-center cursor-pointer"
              >
                Pending Agent
              </button>
              <button
                type="button"
                onClick={() =>
                  onAuthenticated({
                    isAuthenticated: true,
                    role: 'agent',
                    fullName: 'Chanda Mwansa',
                    phone: '+260 97 555 0148',
                    city: 'Lusaka',
                    preferredContact: 'WhatsApp',
                    email: 'chanda@example.com',
                    businessName: 'Mwansa Auto Connect',
                    agentStatus: 'approved',
                    accountStatus: 'active',
                    profileCompleted: true,
                  })
                }
                className="px-2.5 py-2 rounded-[10px] bg-[#0F1633] text-white text-[11.5px] font-medium text-center inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <ShieldCheck className="w-3 h-3 text-[#66F7C2]" />
                Approved Agent
              </button>
            </div>
            {/* PHASE 2 (Zo): Replace account-state preview shortcuts with server-verified user states. */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] text-[#6E758A]">
              <span>Preview state:</span>
              <button
                type="button"
                onClick={() =>
                  onAuthenticated({
                    isAuthenticated: true,
                    role: 'buyer',
                    fullName: 'Chanda Mwansa',
                    phone: '+260 97 123 4567',
                    city: 'Lusaka',
                    preferredContact: 'WhatsApp',
                    agentStatus: 'none',
                    accountStatus: 'unverified',
                    profileCompleted: false,
                  })
                }
                className="font-medium text-[#0F1633] hover:underline cursor-pointer"
              >
                Unverified
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() =>
                  onAuthenticated({
                    isAuthenticated: true,
                    role: 'agent',
                    fullName: 'Chanda Mwansa',
                    phone: '+260 97 555 0148',
                    city: 'Lusaka',
                    preferredContact: 'WhatsApp',
                    businessName: 'Mwansa Auto Connect',
                    agentStatus: 'approved',
                    accountStatus: 'suspended',
                    restrictionReason: 'Temporary account verification check required.',
                    profileCompleted: true,
                  })
                }
                className="font-medium text-[#B91C1C] hover:underline cursor-pointer"
              >
                Suspended Agent
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
