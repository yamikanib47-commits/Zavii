import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Search,
  Tag,
} from 'lucide-react';
import { AuthSession, UserInterest } from '../../types/leads';
import { ZaviiLogo } from '../ZaviiLogo';
import { GoogleSignInButton } from '../GoogleSignInButton';
import { InlineErrorAlert } from '../feedback/StatePrimitives';
import {
  buildMockSession,
  buildNewUserSession,
  EXISTING_REGISTERED_EMAILS,
  isValidEmail,
  lookupMockScenarioByEmail,
  MockLoginScenario,
  validatePasswordStrength,
} from './mockAuthStore';

export type AuthExperienceMode =
  | 'signup-intent'
  | 'signup-account'
  | 'login'
  | 'forgot-password'
  | 'onboarding';

interface AuthExperienceProps {
  mode: AuthExperienceMode;
  onChangeMode: (next: AuthExperienceMode) => void;
  selectedInterests: UserInterest[];
  onChangeInterests: (next: UserInterest[]) => void;
  session: AuthSession | null;
  onBack: () => void;
  onRegisteredNewUser: (session: AuthSession) => void;
  onLoggedInReturningUser: (session: AuthSession) => void;
  onOnboardingChooseBuyer: () => void;
  onOnboardingChooseSeller: () => void;
  onOnboardingChooseAgent: () => void;
  onOnboardingOpenWorkspace: () => void;
  onOnboardingBrowseRequests: () => void;
}

const INTEREST_OPTIONS: {
  id: UserInterest;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'buyer',
    label: "I'm looking to buy a car.",
    hint: 'Post what you want and compare agent offers.',
    icon: Search,
  },
  {
    id: 'seller',
    label: 'I want to sell a car.',
    hint: 'Get buyer-sourcing proposals on your terms.',
    icon: Tag,
  },
  {
    id: 'agent',
    label: "I'm an agent looking for opportunities.",
    hint: 'Connect with buyers and sellers across Zambia.',
    icon: Briefcase,
  },
];

export const AuthExperience: React.FC<AuthExperienceProps> = ({
  mode,
  onChangeMode,
  selectedInterests,
  onChangeInterests,
  session,
  onBack,
  onRegisteredNewUser,
  onLoggedInReturningUser,
  onOnboardingChooseBuyer,
  onOnboardingChooseSeller,
  onOnboardingChooseAgent,
  onOnboardingOpenWorkspace,
  onOnboardingBrowseRequests,
}) => {
  // Sign-Up state
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);
  const [signupErrorHasLoginLink, setSignupErrorHasLoginLink] = useState(false);
  const [isSignupLoading, setIsSignupLoading] = useState(false);
  const [isGoogleSignupLoading, setIsGoogleSignupLoading] = useState(false);
  const [showSignupEdgeCases, setShowSignupEdgeCases] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoginLoading, setIsLoginLoading] = useState(false);
  const [isGoogleLoginLoading, setIsGoogleLoginLoading] = useState(false);
  const [showLoginEdgeCases, setShowLoginEdgeCases] = useState(false);

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);
  const [isResetSending, setIsResetSending] = useState(false);
  const [resetSentTo, setResetSentTo] = useState<string | null>(null);

  const toggleInterest = (id: UserInterest) => {
    if (selectedInterests.includes(id)) {
      onChangeInterests(selectedInterests.filter((item) => item !== id));
    } else {
      onChangeInterests([...selectedInterests, id]);
    }
  };

  const resetSignUpErrors = () => {
    setSignupError(null);
    setSignupErrorHasLoginLink(false);
  };

  const handleBackNavigation = () => {
    if (mode === 'signup-account') {
      resetSignUpErrors();
      onChangeMode('signup-intent');
      return;
    }
    if (mode === 'forgot-password') {
      setResetError(null);
      setResetSentTo(null);
      onChangeMode('login');
      return;
    }
    onBack();
  };

  const handleCreateAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetSignUpErrors();

    const cleanEmail = signupEmail.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setSignupError('Enter a valid email address.');
      return;
    }

    const passwordIssue = validatePasswordStrength(signupPassword);
    if (passwordIssue) {
      setSignupError(passwordIssue);
      return;
    }

    setIsSignupLoading(true);
    // PHASE 2 (Zo): Replace with Clerk email/password sign-up.
    await new Promise((r) => setTimeout(r, 340));
    setIsSignupLoading(false);

    if (EXISTING_REGISTERED_EMAILS.has(cleanEmail)) {
      setSignupError('An account with this email already exists.');
      setSignupErrorHasLoginLink(true);
      return;
    }

    const nextSession = buildNewUserSession({
      email: cleanEmail,
      authProvider: 'email',
      interests: selectedInterests,
    });
    onRegisteredNewUser(nextSession);
  };

  const handleGoogleSignUp = async (
    edgeCase?: 'cancelled' | 'already-linked' | 'network-error'
  ) => {
    resetSignUpErrors();
    setIsGoogleSignupLoading(true);
    // PHASE 2 (Zo): Connect Clerk + Google OAuth sign-up and account conflict handling.
    await new Promise((r) => setTimeout(r, 360));
    setIsGoogleSignupLoading(false);

    if (edgeCase === 'cancelled') {
      setSignupError('Google sign-in was cancelled. No account was created.');
      return;
    }
    if (edgeCase === 'network-error') {
      setSignupError('Network error while connecting to Google. Please try again.');
      return;
    }
    if (edgeCase === 'already-linked') {
      const existing = buildMockSession('returning-buyer', {
        authProvider: 'google',
      });
      onLoggedInReturningUser(existing);
      return;
    }

    const nextSession = buildNewUserSession({
      email: 'mutale.banda@gmail.com',
      fullName: 'Mutale Banda',
      authProvider: 'google',
      interests: selectedInterests,
    });
    onRegisteredNewUser(nextSession);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const cleanEmail = loginEmail.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setLoginError('Enter a valid email address.');
      return;
    }
    if (!loginPassword) {
      setLoginError('Enter your password to log in.');
      return;
    }

    setIsLoginLoading(true);
    // PHASE 2 (Zo): Replace with Clerk email/password sign-in.
    await new Promise((r) => setTimeout(r, 340));
    setIsLoginLoading(false);

    if (loginPassword === 'wrongpass' || loginPassword.length < 4) {
      setLoginError('Incorrect email or password. Try again or reset your password.');
      return;
    }

    const matchedScenario = lookupMockScenarioByEmail(cleanEmail);
    if (matchedScenario) {
      onLoggedInReturningUser(
        buildMockSession(matchedScenario, {
          email: cleanEmail,
          authProvider: 'email',
        })
      );
      return;
    }

    onLoggedInReturningUser(
      buildMockSession('returning-buyer', {
        email: cleanEmail,
        authProvider: 'email',
      })
    );
  };

  const handleGoogleLogin = async (
    scenarioOrError?:
      | MockLoginScenario
      | 'cancelled'
      | 'network-error'
      | 'linked-existing'
  ) => {
    setLoginError(null);
    setIsGoogleLoginLoading(true);
    // PHASE 2 (Zo): Connect Clerk + Google OAuth sign-in for returning users.
    await new Promise((r) => setTimeout(r, 340));
    setIsGoogleLoginLoading(false);

    if (scenarioOrError === 'cancelled') {
      setLoginError('Google sign-in was cancelled. Please try again.');
      return;
    }
    if (scenarioOrError === 'network-error') {
      setLoginError('Unable to reach Zavii right now. Check your connection and try again.');
      return;
    }
    if (scenarioOrError === 'linked-existing') {
      onLoggedInReturningUser(
        buildMockSession('returning-buyer', { authProvider: 'google' })
      );
      return;
    }

    const scenario =
      scenarioOrError && scenarioOrError !== 'returning-buyer'
        ? scenarioOrError
        : 'returning-buyer';
    onLoggedInReturningUser(
      buildMockSession(scenario, { authProvider: 'google' })
    );
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    const cleanEmail = resetEmail.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setResetError('Enter the email address linked to your account.');
      return;
    }
    setIsResetSending(true);
    // PHASE 2 (Zo): Trigger Clerk password reset email flow.
    await new Promise((r) => setTimeout(r, 340));
    setIsResetSending(false);
    setResetSentTo(cleanEmail);
  };

  const effectiveInterests: UserInterest[] =
    session?.interests && session.interests.length > 0
      ? session.interests
      : selectedInterests.length > 0
      ? selectedInterests
      : ['buyer'];

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#0F1633] flex flex-col">
      {/* Minimal Top Navigation */}
      <header className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {mode !== 'onboarding' && (
            <button
              type="button"
              onClick={handleBackNavigation}
              aria-label="Go back"
              className="w-10 h-10 rounded-full bg-white border border-[#E7EAF2] hover:bg-[#F8F9FC] text-[#0F1633] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F1633]"
          >
            <ZaviiLogo size="sm" />
          </button>
        </div>

        {mode === 'signup-intent' || mode === 'signup-account' ? (
          <button
            type="button"
            onClick={() => {
              resetSignUpErrors();
              onChangeMode('login');
            }}
            className="text-[13px] font-semibold text-[#0F1633] hover:text-[#0E7A50] transition-colors cursor-pointer"
          >
            Log in
          </button>
        ) : mode === 'login' ? (
          <button
            type="button"
            onClick={() => {
              setLoginError(null);
              onChangeMode('signup-intent');
            }}
            className="text-[13px] font-semibold text-[#0F1633] hover:text-[#0E7A50] transition-colors cursor-pointer"
          >
            Create account
          </button>
        ) : null}
      </header>

      {/* Centered Single-Column Auth Canvas */}
      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-[440px]">
          <div className="bg-white rounded-[28px] border border-[#E7EAF2] shadow-[0_12px_36px_rgba(15,22,51,0.06)] p-6 sm:p-8">
            {/* ============================================================== */}
            {/* A. SIGN-UP SCREEN 1: WELCOME / INTENT SELECTION                */}
            {/* ============================================================== */}
            {mode === 'signup-intent' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex w-9 h-9 rounded-[11px] bg-[#0F1633] text-[#66F7C2] items-center justify-center">
                    <Car className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
                    Step 1 of 2
                  </span>
                </div>

                <div>
                  <h1 className="text-[28px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633]">
                    Welcome to Zavii.
                  </h1>
                  <p className="mt-2 text-[14px] text-[#6E758A]">
                    What brings you here today?
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="What brings you to Zavii"
                  className="space-y-2.5"
                >
                  {INTEREST_OPTIONS.map((option) => {
                    const selected = selectedInterests.includes(option.id);
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => toggleInterest(option.id)}
                        aria-pressed={selected}
                        className={`w-full min-h-[58px] px-4 py-3.5 rounded-[16px] border text-left flex items-center gap-3.5 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633] ${
                          selected
                            ? 'bg-[#E8FAF3] border-[#118C5B] text-[#0F1633] shadow-[0_2px_10px_rgba(17,140,91,0.1)]'
                            : 'bg-[#F9FAFC] border-[#E7EAF2] hover:border-[#B8C0D4] text-[#0F1633]'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            selected
                              ? 'bg-[#0F1633] text-[#66F7C2]'
                              : 'bg-white border border-[#CBD1E1] text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                        </span>

                        <div className="flex-1 min-w-0">
                          <div className="text-[14px] font-semibold leading-snug">
                            {option.label}
                          </div>
                          <div className="text-[12px] text-[#6E758A] mt-0.5">
                            {option.hint}
                          </div>
                        </div>

                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            selected ? 'text-[#0E7A50]' : 'text-[#8E95A8]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      resetSignUpErrors();
                      onChangeMode('signup-account');
                    }}
                    className="w-full h-12 px-5 rounded-[14px] bg-[#0F1633] hover:bg-[#1B254F] text-white text-[14.5px] font-semibold flex items-center justify-between transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633]"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4 text-[#66F7C2]" />
                  </button>

                  <div className="flex items-center justify-between gap-3 pt-1 text-[13px]">
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedInterests.length === 0) {
                          onChangeInterests(['buyer']);
                        }
                        resetSignUpErrors();
                        onChangeMode('signup-account');
                      }}
                      className="text-[#6E758A] hover:text-[#0F1633] font-medium cursor-pointer"
                    >
                      Skip for now
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeMode('login')}
                      className="text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                    >
                      Already have an account?{' '}
                      <span className="font-semibold text-[#0E7A50]">Log in</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* A. SIGN-UP SCREEN 2: CREATE ACCOUNT                            */}
            {/* ============================================================== */}
            {mode === 'signup-account' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex w-9 h-9 rounded-[11px] bg-[#66F7C2] text-[#0F1633] items-center justify-center">
                    <Car className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
                    Step 2 of 2
                  </span>
                </div>

                <div>
                  <h1 className="text-[28px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633]">
                    Create your account.
                  </h1>
                  <p className="mt-2 text-[14px] text-[#6E758A]">
                    Join Zavii and start making connections.
                  </p>
                </div>

                <form
                  noValidate
                  onSubmit={handleCreateAccountSubmit}
                  className="space-y-3.5"
                >
                  <div>
                    <label
                      htmlFor="zavii-signup-email"
                      className="block text-[12px] font-medium text-[#0F1633] mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="zavii-signup-email"
                      type="email"
                      autoComplete="email"
                      value={signupEmail}
                      onChange={(e) => {
                        setSignupEmail(e.target.value);
                        if (signupError) resetSignUpErrors();
                      }}
                      placeholder="you@example.com"
                      className="w-full h-12 px-4 rounded-[14px] border border-[#DCE0EE] bg-[#F9FAFC] text-[14px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="zavii-signup-password"
                      className="block text-[12px] font-medium text-[#0F1633] mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="zavii-signup-password"
                        type={showSignupPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={signupPassword}
                        onChange={(e) => {
                          setSignupPassword(e.target.value);
                          if (signupError) resetSignUpErrors();
                        }}
                        placeholder="At least 8 characters"
                        className="w-full h-12 pl-4 pr-11 rounded-[14px] border border-[#DCE0EE] bg-[#F9FAFC] text-[14px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword((v) => !v)}
                        aria-label={
                          showSignupPassword ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg text-[#6E758A] hover:text-[#0F1633] flex items-center justify-center cursor-pointer"
                      >
                        {showSignupPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {signupError && (
                    <InlineErrorAlert
                      message={signupError}
                      actionLabel={
                        signupErrorHasLoginLink ? 'Log in instead' : undefined
                      }
                      onAction={
                        signupErrorHasLoginLink
                          ? () => {
                              setLoginEmail(signupEmail);
                              resetSignUpErrors();
                              onChangeMode('login');
                            }
                          : undefined
                      }
                      onDismiss={resetSignUpErrors}
                    />
                  )}

                  <button
                    type="submit"
                    disabled={isSignupLoading || isGoogleSignupLoading}
                    className="w-full h-12 rounded-[14px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-65"
                  >
                    {isSignupLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Creating account...</span>
                      </>
                    ) : (
                      <span>Create Account</span>
                    )}
                  </button>
                </form>

                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#E7EAF2]" />
                  <span className="text-[12px] font-medium text-[#8E95A8]">or</span>
                  <div className="h-px flex-1 bg-[#E7EAF2]" />
                </div>

                <GoogleSignInButton
                  onClick={() => handleGoogleSignUp()}
                  loading={isGoogleSignupLoading}
                  disabled={isSignupLoading}
                />

                <p className="text-center text-[13px] text-[#6E758A]">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      resetSignUpErrors();
                      onChangeMode('login');
                    }}
                    className="font-semibold text-[#0E7A50] hover:underline cursor-pointer"
                  >
                    Log in
                  </button>
                </p>

                {/* Collapsible Phase 1 Edge-Case Preview */}
                <div className="pt-3 border-t border-[#F0F2F7]">
                  <button
                    type="button"
                    onClick={() => setShowSignupEdgeCases((v) => !v)}
                    className="w-full flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.05em] text-[#8E95A8] hover:text-[#0F1633] cursor-pointer"
                  >
                    <span>Preview auth edge cases</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        showSignupEdgeCases ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {showSignupEdgeCases && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11.5px]">
                      <button
                        type="button"
                        onClick={() => {
                          setSignupEmail('chanda.mwansa@gmail.com');
                          setSignupPassword('Zavii2026!');
                          setSignupError('An account with this email already exists.');
                          setSignupErrorHasLoginLink(true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] font-medium cursor-pointer"
                      >
                        Existing email
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGoogleSignUp('already-linked')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] font-medium cursor-pointer"
                      >
                        Google already linked
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGoogleSignUp('cancelled')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] font-medium cursor-pointer"
                      >
                        Google cancelled
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGoogleSignUp('network-error')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] font-medium cursor-pointer"
                      >
                        Network error
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* B. DEDICATED LOGIN JOURNEY: WELCOME BACK                       */}
            {/* ============================================================== */}
            {mode === 'login' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex w-9 h-9 rounded-[11px] bg-[#66F7C2] text-[#0F1633] items-center justify-center">
                    <Car className="w-4 h-4" />
                  </span>
                </div>

                <div>
                  <h1 className="text-[28px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633]">
                    Welcome back.
                  </h1>
                  <p className="mt-2 text-[14px] text-[#6E758A]">
                    Good to see you again. Sign in to continue where you left off.
                  </p>
                </div>

                <form
                  noValidate
                  onSubmit={handleLoginSubmit}
                  className="space-y-3.5"
                >
                  <div>
                    <label
                      htmlFor="zavii-login-email"
                      className="block text-[12px] font-medium text-[#0F1633] mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="zavii-login-email"
                      type="email"
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        if (loginError) setLoginError(null);
                      }}
                      placeholder="you@example.com"
                      className="w-full h-12 px-4 rounded-[14px] border border-[#DCE0EE] bg-[#F9FAFC] text-[14px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="zavii-login-password"
                      className="block text-[12px] font-medium text-[#0F1633] mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="zavii-login-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => {
                          setLoginPassword(e.target.value);
                          if (loginError) setLoginError(null);
                        }}
                        placeholder="Enter your password"
                        className="w-full h-12 pl-4 pr-11 rounded-[14px] border border-[#DCE0EE] bg-[#F9FAFC] text-[14px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((v) => !v)}
                        aria-label={
                          showLoginPassword ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg text-[#6E758A] hover:text-[#0F1633] flex items-center justify-center cursor-pointer"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {loginError && (
                    <InlineErrorAlert
                      message={loginError}
                      onDismiss={() => setLoginError(null)}
                    />
                  )}

                  <button
                    type="submit"
                    disabled={isLoginLoading || isGoogleLoginLoading}
                    className="w-full h-12 rounded-[14px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-65"
                  >
                    {isLoginLoading ? (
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
                      setResetEmail(loginEmail);
                      setResetError(null);
                      setResetSentTo(null);
                      onChangeMode('forgot-password');
                    }}
                    className="text-[13px] font-semibold text-[#0F1633] hover:text-[#0E7A50] transition-colors cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#E7EAF2]" />
                  <span className="text-[12px] font-medium text-[#8E95A8]">or</span>
                  <div className="h-px flex-1 bg-[#E7EAF2]" />
                </div>

                <GoogleSignInButton
                  onClick={() => handleGoogleLogin('returning-buyer')}
                  loading={isGoogleLoginLoading}
                  disabled={isLoginLoading}
                />

                <button
                  type="button"
                  onClick={() => {
                    setLoginError(null);
                    onChangeMode('signup-intent');
                  }}
                  className="w-full h-12 rounded-[14px] bg-[#0F1633] hover:bg-[#1B254F] text-white text-[14px] font-semibold transition-colors cursor-pointer"
                >
                  Create an account
                </button>

                {/* Collapsible Phase 1 Scenario Preview */}
                <div className="pt-2 border-t border-[#F0F2F7]">
                  <button
                    type="button"
                    onClick={() => setShowLoginEdgeCases((v) => !v)}
                    className="w-full flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.05em] text-[#8E95A8] hover:text-[#0F1633] cursor-pointer"
                  >
                    <span>Preview account scenarios</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        showLoginEdgeCases ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {showLoginEdgeCases && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11.5px]">
                      <button
                        type="button"
                        onClick={() => handleGoogleLogin('returning-buyer')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] font-medium cursor-pointer"
                      >
                        Returning Buyer
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGoogleLogin('returning-seller')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] font-medium cursor-pointer"
                      >
                        Returning Seller
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGoogleLogin('returning-agent')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0F1633] text-white font-medium cursor-pointer"
                      >
                        Approved Agent
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGoogleLogin('pending-agent')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] font-medium cursor-pointer"
                      >
                        Pending Agent
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGoogleLogin('incomplete-profile')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] font-medium cursor-pointer"
                      >
                        Incomplete Profile
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setLoginError(
                            'Incorrect email or password. Try again or reset your password.'
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] font-medium cursor-pointer"
                      >
                        Wrong password
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGoogleLogin('cancelled')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] font-medium cursor-pointer"
                      >
                        Google cancelled
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGoogleLogin('network-error')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] font-medium cursor-pointer"
                      >
                        Network error
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* PASSWORD RECOVERY: FORGOT PASSWORD                             */}
            {/* ============================================================== */}
            {mode === 'forgot-password' && (
              <div className="space-y-5">
                <span className="inline-flex w-9 h-9 rounded-[11px] bg-[#E8FAF3] text-[#0E7A50] items-center justify-center">
                  <Mail className="w-4 h-4" />
                </span>

                {resetSentTo ? (
                  <div className="space-y-4">
                    <div className="rounded-[16px] bg-[#E8FAF3] border border-[#BDEFD9] p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-[14px] font-semibold text-[#0F1633]">
                        <CheckCircle2 className="w-4 h-4 text-[#118C5B] shrink-0" />
                        <span>Check your inbox</span>
                      </div>
                      <p className="text-[13px] text-[#4C5B63] leading-relaxed">
                        If an account exists for <strong>{resetSentTo}</strong>, a password reset link is on its way.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setResetSentTo(null);
                        onChangeMode('login');
                      }}
                      className="w-full h-12 rounded-[14px] bg-[#0F1633] hover:bg-[#1B254F] text-white text-[14px] font-semibold transition-colors cursor-pointer"
                    >
                      Back to Log In
                    </button>

                    <button
                      type="button"
                      onClick={() => setResetSentTo(null)}
                      className="w-full text-center text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                    >
                      Try another email
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <h1 className="text-[28px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633]">
                        Reset your password.
                      </h1>
                      <p className="mt-2 text-[14px] text-[#6E758A]">
                        Enter your email address and we&apos;ll send a reset link.
                      </p>
                    </div>

                    <form
                      noValidate
                      onSubmit={handleResetPasswordSubmit}
                      className="space-y-3.5"
                    >
                      <div>
                        <label
                          htmlFor="zavii-reset-email"
                          className="block text-[12px] font-medium text-[#0F1633] mb-1.5"
                        >
                          Email
                        </label>
                        <input
                          id="zavii-reset-email"
                          type="email"
                          autoComplete="email"
                          value={resetEmail}
                          onChange={(e) => {
                            setResetEmail(e.target.value);
                            if (resetError) setResetError(null);
                          }}
                          placeholder="you@example.com"
                          className="w-full h-12 px-4 rounded-[14px] border border-[#DCE0EE] bg-[#F9FAFC] text-[14px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                        />
                      </div>

                      {resetError && (
                        <InlineErrorAlert
                          message={resetError}
                          onDismiss={() => setResetError(null)}
                        />
                      )}

                      <button
                        type="submit"
                        disabled={isResetSending}
                        className="w-full h-12 rounded-[14px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-65"
                      >
                        {isResetSending ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Sending link...</span>
                          </>
                        ) : (
                          <span>Send reset link</span>
                        )}
                      </button>
                    </form>

                    <button
                      type="button"
                      onClick={() => onChangeMode('login')}
                      className="w-full text-center text-[13px] font-semibold text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                    >
                      Back to Log In
                    </button>
                  </>
                )}
              </div>
            )}

            {/* ============================================================== */}
            {/* C. FIRST-TIME USER ONBOARDING: REGISTRATION COMPLETION         */}
            {/* ============================================================== */}
            {mode === 'onboarding' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex w-10 h-10 rounded-full bg-[#E8FAF3] text-[#118C5B] items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </span>
                  {session?.email && (
                    <span className="text-[12px] font-medium text-[#6E758A] truncate max-w-[230px]">
                      {session.email}
                    </span>
                  )}
                </div>

                <div>
                  <h1 className="text-[28px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633]">
                    You&apos;re in{session?.fullName ? `, ${session.fullName.split(' ')[0]}` : ''}.
                  </h1>
                  <p className="mt-2 text-[14px] text-[#6E758A]">
                    Pick where you want to start. You can switch anytime.
                  </p>
                </div>

                {/* Carried-over interests */}
                <div className="space-y-2">
                  <div className="text-[11.5px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
                    Your focus
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'buyer', label: 'Buying a car' },
                        { id: 'seller', label: 'Selling a car' },
                        { id: 'agent', label: 'Vehicle agent' },
                      ] as const
                    ).map((item) => {
                      const active = effectiveInterests.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleInterest(item.id)}
                          className={`h-9 px-3.5 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0F1633] border-[#0F1633] text-white'
                              : 'bg-[#F8F9FC] border-[#E7EAF2] text-[#4C5570] hover:border-[#B8C0D4]'
                          }`}
                        >
                          {active && (
                            <Check className="w-3.5 h-3.5 text-[#66F7C2]" />
                          )}
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Direct Actions */}
                <div className="space-y-2.5">
                  {effectiveInterests.includes('buyer') && (
                    <button
                      type="button"
                      onClick={onOnboardingChooseBuyer}
                      className="w-full p-4 rounded-[16px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="text-[14.5px] font-semibold">
                          Post what you&apos;re looking for
                        </div>
                        <div className="text-[12px] text-[#0F1633]/80 mt-0.5">
                          Share your budget and model to receive offers.
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  )}

                  {effectiveInterests.includes('seller') && (
                    <button
                      type="button"
                      onClick={onOnboardingChooseSeller}
                      className={`w-full p-4 rounded-[16px] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        !effectiveInterests.includes('buyer')
                          ? 'bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633]'
                          : 'bg-white border border-[#DCE0EE] hover:border-[#0F1633] text-[#0F1633]'
                      }`}
                    >
                      <div>
                        <div className="text-[14.5px] font-semibold">
                          List a car to sell
                        </div>
                        <div className="text-[12px] text-[#6E758A] mt-0.5">
                          Review buyer-sourcing proposals on your terms.
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  )}

                  {effectiveInterests.includes('agent') && (
                    <button
                      type="button"
                      onClick={onOnboardingChooseAgent}
                      className={`w-full p-4 rounded-[16px] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        !effectiveInterests.includes('buyer') &&
                        !effectiveInterests.includes('seller')
                          ? 'bg-[#0F1633] hover:bg-[#1B254F] text-white'
                          : 'bg-white border border-[#DCE0EE] hover:border-[#0F1633] text-[#0F1633]'
                      }`}
                    >
                      <div>
                        <div className="text-[14.5px] font-semibold">
                          Complete agent application
                        </div>
                        <div
                          className={`text-[12px] mt-0.5 ${
                            !effectiveInterests.includes('buyer') &&
                            !effectiveInterests.includes('seller')
                              ? 'text-white/75'
                              : 'text-[#6E758A]'
                          }`}
                        >
                          Add your business profile to start sending offers.
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onOnboardingOpenWorkspace}
                    className="w-full h-11 rounded-[14px] bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[13.5px] font-semibold transition-colors cursor-pointer"
                  >
                    Go to my dashboard
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#F0F2F7] text-[12.5px]">
                  <span className="text-[#6E758A]">
                    Add a contact number anytime in Profile.
                  </span>
                  <button
                    type="button"
                    onClick={onOnboardingBrowseRequests}
                    className="font-semibold text-[#0E7A50] hover:underline shrink-0 cursor-pointer"
                  >
                    Browse requests
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
