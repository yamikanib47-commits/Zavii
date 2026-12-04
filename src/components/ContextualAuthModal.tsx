import React, { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  AuthSession,
  ContextualAuthReason,
  ConsumerOffer,
} from '../types/leads';
import { InlineErrorAlert } from './feedback/StatePrimitives';
import { GoogleSignInButton } from './GoogleSignInButton';
import { ZaviiLogo } from './ZaviiLogo';
import {
  buildMockSession,
  buildNewUserSession,
  isValidEmail,
  lookupMockScenarioByEmail,
  MockLoginScenario,
} from './auth/mockAuthStore';

interface ContextualAuthModalProps {
  reason: ContextualAuthReason;
  targetOffer?: ConsumerOffer | null;
  pendingAgentSession?: AuthSession | null;
  onAuthenticated: (session: AuthSession) => void;
  onStartSignUp?: () => void;
  onStartBuyerRequest: () => void;
  onStartAgentApplication: () => void;
  onViewPendingStatus: () => void;
  onClose: () => void;
}

type PreviewAccountMode =
  | MockLoginScenario
  | 'new-buyer'
  | 'new-agent'
  | 'oauth-error'
  | 'network-error';

export const ContextualAuthModal: React.FC<ContextualAuthModalProps> = ({
  reason,
  targetOffer,
  pendingAgentSession,
  onAuthenticated,
  onStartSignUp,
  onStartBuyerRequest,
  onStartAgentApplication,
  onViewPendingStatus,
  onClose,
}) => {
  const defaultPreviewMode: PreviewAccountMode =
    reason === 'agent-opportunities' ? 'returning-agent' : 'returning-buyer';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const [showPreviewOptions, setShowPreviewOptions] = useState(false);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [newUserPrompt, setNewUserPrompt] = useState<{
    fullName: string;
    email: string;
  } | null>(null);

  const headerCopy = () => {
    switch (reason) {
      case 'view-offers':
        return {
          title: 'Log in to view your offers',
          subtitle:
            'Sign in to compare and respond to personalised offers on your requests.',
        };
      case 'accept-offer':
        return {
          title: 'Log in to accept this offer',
          subtitle: targetOffer
            ? `Accepting "${targetOffer.title}" records an agreement and shares your contact details with the agent.`
            : 'Accepting an offer creates an agreement and connects you with the agent.',
        };
      case 'agent-opportunities':
        return {
          title: 'Agent login',
          subtitle:
            'Sign in with an approved agent account to send offers on open requests.',
        };
      case 'login':
        return {
          title: 'Welcome back.',
          subtitle: 'Good to see you again. Sign in to continue where you left off.',
        };
    }
  };

  const copy = headerCopy();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setAuthError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setAuthError('Enter your password to log in.');
      return;
    }

    setIsEmailLoading(true);
    // PHASE 2 (Zo): Authenticate via Clerk email/password.
    await new Promise((r) => setTimeout(r, 340));
    setIsEmailLoading(false);

    if (password === 'wrongpass' || password.length < 4) {
      setAuthError('Incorrect email or password. Try again or reset your password.');
      return;
    }

    const scenario =
      lookupMockScenarioByEmail(cleanEmail) ||
      (reason === 'agent-opportunities' ? 'returning-agent' : 'returning-buyer');
    onAuthenticated(
      buildMockSession(scenario, { email: cleanEmail, authProvider: 'email' })
    );
  };

  const handleGoogleContinue = async (modeOverride?: PreviewAccountMode) => {
    const targetMode = modeOverride || defaultPreviewMode;
    setAuthError(null);
    setIsGoogleLoading(true);

    // PHASE 2 (Zo): Initiate Clerk Google OAuth redirect/popup and exchange verified session.
    await new Promise((r) => setTimeout(r, 360));
    setIsGoogleLoading(false);

    if (targetMode === 'oauth-error') {
      setAuthError('Google sign-in was cancelled. Please try again.');
      return;
    }
    if (targetMode === 'network-error') {
      setAuthError('Network error. Check your connection and try again.');
      return;
    }

    if (targetMode === 'pending-agent') {
      onClose();
      onViewPendingStatus();
      return;
    }

    if (targetMode === 'new-agent') {
      onClose();
      onStartAgentApplication();
      return;
    }

    if (targetMode === 'new-buyer') {
      setNewUserPrompt({
        fullName: 'Mutale Banda',
        email: 'mutale.banda@gmail.com',
      });
      return;
    }

    onAuthenticated(buildMockSession(targetMode, { authProvider: 'google' }));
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
        className="w-full sm:max-w-[440px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl border border-[#E5E8F0] p-6 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EEF0F6]">
          <div className="space-y-1.5 min-w-0">
            <ZaviiLogo size="sm" />
            <div className="flex items-center gap-2 pt-1">
              <span className="w-7 h-7 rounded-full bg-[#E8FAF3] text-[#118C5B] flex items-center justify-center shrink-0">
                {reason === 'agent-opportunities' ? (
                  <Briefcase className="w-3.5 h-3.5" />
                ) : (
                  <Lock className="w-3.5 h-3.5" />
                )}
              </span>
              <h2 className="text-[17px] font-bold text-[#0F1633] leading-snug">
                {newUserPrompt
                  ? 'Welcome to Zavii'
                  : showForgot
                  ? 'Reset your password'
                  : copy.title}
              </h2>
            </div>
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
          {newUserPrompt ? (
            <div className="space-y-4">
              <div className="rounded-[14px] bg-[#E8FAF3] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0F1633]">
                  <CheckCircle2 className="w-4 h-4 text-[#118C5B] shrink-0" />
                  <span>Account created</span>
                </div>
                <p className="text-[12px] text-[#4C5B63]">
                  Signed in as <strong>{newUserPrompt.email}</strong>. Choose where to start.
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const freshSession = buildNewUserSession({
                      email: newUserPrompt.email,
                      fullName: newUserPrompt.fullName,
                      authProvider: 'google',
                      interests: ['buyer'],
                    });
                    onAuthenticated(freshSession);
                  }}
                  className="w-full p-3.5 rounded-[14px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-left transition-colors cursor-pointer"
                >
                  <div className="text-[13.5px] font-semibold">
                    Open buyer dashboard
                  </div>
                  <div className="text-[11.5px] text-[#0F1633]/80 mt-0.5">
                    Add a contact number anytime in Profile.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartBuyerRequest();
                  }}
                  className="w-full p-3.5 rounded-[14px] border border-[#DCE0EE] hover:border-[#0F1633] bg-white text-[#0F1633] text-left transition-colors cursor-pointer"
                >
                  <div className="text-[13.5px] font-semibold">
                    Post what you&apos;re looking for
                  </div>
                  <div className="text-[11.5px] text-[#6E758A] mt-0.5">
                    Share your budget and model to receive offers.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartAgentApplication();
                  }}
                  className="w-full p-3.5 rounded-[14px] border border-[#DCE0EE] hover:border-[#0F1633] bg-white text-[#0F1633] text-left transition-colors cursor-pointer"
                >
                  <div className="text-[13.5px] font-semibold">
                    Apply as a vehicle agent
                  </div>
                  <div className="text-[11.5px] text-[#6E758A] mt-0.5">
                    Complete your business profile to send offers.
                  </div>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setNewUserPrompt(null)}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to log in
              </button>
            </div>
          ) : showForgot ? (
            <div className="space-y-4">
              {resetSent ? (
                <div className="space-y-3">
                  <div className="rounded-[14px] bg-[#E8FAF3] border border-[#BDEFD9] p-4 space-y-1">
                    <div className="text-[13px] font-semibold text-[#0F1633]">
                      Check your inbox
                    </div>
                    <p className="text-[12px] text-[#4C5B63]">
                      If an account exists for <strong>{resetEmail}</strong>, a reset link is on its way.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setResetSent(false);
                      setShowForgot(false);
                    }}
                    className="w-full h-11 rounded-[12px] bg-[#0F1633] text-white text-[13.5px] font-semibold cursor-pointer"
                  >
                    Back to Log In
                  </button>
                </div>
              ) : (
                <form
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!isValidEmail(resetEmail)) {
                      setAuthError('Enter a valid email address.');
                      return;
                    }
                    setAuthError(null);
                    setResetSent(true);
                  }}
                  className="space-y-3"
                >
                  <p className="text-[13px] text-[#6E758A]">
                    Enter your email address and we&apos;ll send a reset link.
                  </p>
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => {
                      setResetEmail(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                  {authError && (
                    <InlineErrorAlert
                      message={authError}
                      onDismiss={() => setAuthError(null)}
                    />
                  )}
                  <button
                    type="submit"
                    className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold cursor-pointer"
                  >
                    Send reset link
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setShowForgot(false);
                    }}
                    className="w-full text-center text-[12.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    Back to Log In
                  </button>
                </form>
              )}
            </div>
          ) : (
            <>
              <p className="text-[13px] text-[#6E758A] leading-relaxed">
                {copy.subtitle}
              </p>

              {reason === 'agent-opportunities' &&
                pendingAgentSession?.agentStatus === 'pending' && (
                  <div className="rounded-[12px] bg-[#E8FAF3] p-3.5 space-y-2">
                    <div className="text-[12px] font-semibold text-[#0F1633]">
                      Your agent application is pending approval
                    </div>
                    <p className="text-[11.5px] text-[#4C5B63]">
                      {pendingAgentSession.businessName} is under review. Active requests unlock once approved.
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

              <form noValidate onSubmit={handleEmailLogin} className="space-y-3">
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  placeholder="Email"
                  aria-label="Email"
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                />

                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Password"
                    aria-label="Password"
                    className="w-full h-11 pl-3.5 pr-10 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-[#6E758A] hover:text-[#0F1633] flex items-center justify-center cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {authError && (
                  <InlineErrorAlert
                    message={authError}
                    onDismiss={() => setAuthError(null)}
                  />
                )}

                <button
                  type="submit"
                  disabled={isEmailLoading || isGoogleLoading}
                  className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-65"
                >
                  {isEmailLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <span>Log In</span>
                  )}
                </button>
              </form>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setAuthError(null);
                    setResetSent(false);
                    setShowForgot(true);
                  }}
                  className="text-[12.5px] font-semibold text-[#0F1633] hover:text-[#0E7A50] cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-[#E7EAF2]" />
                <span className="text-[11.5px] font-medium text-[#8E95A8]">or</span>
                <div className="h-px flex-1 bg-[#E7EAF2]" />
              </div>

              <GoogleSignInButton
                onClick={() => handleGoogleContinue()}
                loading={isGoogleLoading}
                disabled={isEmailLoading}
              />

              {onStartSignUp && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartSignUp();
                  }}
                  className="w-full h-11 rounded-[12px] bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                >
                  Create an account
                </button>
              )}

              {/* Contextual Alternative Paths + Return */}
              <div className="pt-2 border-t border-[#EEF0F6] flex flex-wrap items-center justify-between gap-2 text-[12px]">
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
                    Start a buyer request →
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="text-[#6E758A] hover:text-[#0F1633] font-medium cursor-pointer"
                >
                  Return
                </button>
              </div>

              {/* Phase 1 Preview Controls (Collapsed by Default) */}
              <div className="pt-2 border-t border-[#F0F2F7]">
                <button
                  type="button"
                  onClick={() => setShowPreviewOptions((v) => !v)}
                  className="w-full flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.05em] text-[#8E95A8] hover:text-[#0F1633] cursor-pointer"
                >
                  <span>Preview account scenarios</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      showPreviewOptions ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showPreviewOptions && (
                  <div className="mt-2.5 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={isGoogleLoading}
                        onClick={() => handleGoogleContinue('returning-buyer')}
                        className="px-2.5 py-2 rounded-[10px] border border-[#DCE0EE] hover:border-[#0F1633] text-[11.5px] font-medium text-[#0F1633] text-center cursor-pointer"
                      >
                        Returning Buyer
                      </button>
                      <button
                        type="button"
                        disabled={isGoogleLoading}
                        onClick={() => handleGoogleContinue('returning-seller')}
                        className="px-2.5 py-2 rounded-[10px] border border-[#DCE0EE] hover:border-[#0F1633] text-[11.5px] font-medium text-[#0F1633] text-center cursor-pointer"
                      >
                        Returning Seller
                      </button>
                      <button
                        type="button"
                        disabled={isGoogleLoading}
                        onClick={() => handleGoogleContinue('new-buyer')}
                        className="px-2.5 py-2 rounded-[10px] border border-[#DCE0EE] hover:border-[#0F1633] text-[11.5px] font-medium text-[#0F1633] text-center inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <UserPlus className="w-3 h-3 text-[#118C5B]" />
                        New User
                      </button>
                      <button
                        type="button"
                        disabled={isGoogleLoading}
                        onClick={() => handleGoogleContinue('returning-agent')}
                        className="px-2.5 py-2 rounded-[10px] bg-[#0F1633] text-white text-[11.5px] font-medium text-center inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-3 h-3 text-[#66F7C2]" />
                        Approved Agent
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6E758A]">
                      <button
                        type="button"
                        onClick={() => handleGoogleContinue('pending-agent')}
                        className="font-medium text-[#0F1633] hover:underline cursor-pointer"
                      >
                        Pending Agent
                      </button>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => handleGoogleContinue('unverified-phone')}
                        className="font-medium text-[#0F1633] hover:underline cursor-pointer"
                      >
                        Phone Pending
                      </button>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => handleGoogleContinue('suspended-agent')}
                        className="font-medium text-[#B91C1C] hover:underline cursor-pointer"
                      >
                        Suspended Agent
                      </button>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => handleGoogleContinue('oauth-error')}
                        className="font-medium text-[#B91C1C] hover:underline cursor-pointer"
                      >
                        OAuth Error
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
