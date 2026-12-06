import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  ChevronDown,
} from 'lucide-react';
import { AuthSession } from '../../types/leads';
import { ZaviiLogo } from '../ZaviiLogo';
import { GoogleSignInButton } from '../GoogleSignInButton';
import { InlineErrorAlert } from '../feedback/StatePrimitives';
import {
  buildMockSession,
  MockBusinessLoginScenario,
} from './mockAuthStore';

interface AuthExperienceProps {
  onBack: () => void;
  onLoggedInUser: (session: AuthSession) => void;
  onStartBusinessAccount: () => void;
  onStartPersonalFlow: () => void;
}

export const AuthExperience: React.FC<AuthExperienceProps> = ({
  onBack,
  onLoggedInUser,
  onStartBusinessAccount,
  onStartPersonalFlow,
}) => {
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPreviewScenarios, setShowPreviewScenarios] = useState(false);

  const handleGoogleLogin = async (
    scenarioOrError?:
      | MockBusinessLoginScenario
      | 'cancelled'
      | 'network-error'
  ) => {
    setLoginError(null);
    setIsGoogleLoading(true);
    // PHASE 2 (Zo): Connect Clerk + Google OAuth sign-in for Business Accounts.
    await new Promise((r) => setTimeout(r, 340));
    setIsGoogleLoading(false);

    if (scenarioOrError === 'cancelled') {
      setLoginError('Google sign-in was cancelled. Please try again.');
      return;
    }
    if (scenarioOrError === 'network-error') {
      setLoginError(
        'Unable to reach Zavii right now. Check your connection and try again.'
      );
      return;
    }

    const scenario: MockBusinessLoginScenario =
      scenarioOrError || 'returning-business-agent';
    onLoggedInUser(buildMockSession(scenario));
  };

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#0F1633] flex flex-col">
      <header className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="w-10 h-10 rounded-full bg-white border border-[#E7EAF2] hover:bg-[#F8F9FC] text-[#0F1633] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button type="button" onClick={onBack} className="cursor-pointer">
            <ZaviiLogo size="sm" />
          </button>
        </div>

        <button
          type="button"
          onClick={onStartBusinessAccount}
          className="text-[13px] font-semibold text-[#0E7A50] hover:text-[#0F1633] transition-colors cursor-pointer"
        >
          Create Business Account
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-[440px]">
          <div className="bg-white rounded-[28px] border border-[#E7EAF2] shadow-[0_12px_36px_rgba(15,22,51,0.06)] p-6 sm:p-8 space-y-5">
            <span className="inline-flex w-10 h-10 rounded-[12px] bg-[#0F1633] text-[#66F7C2] items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </span>

            <div>
              <h1 className="text-[28px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633]">
                Welcome back.
              </h1>
              <p className="mt-2 text-[14px] text-[#4C5570] leading-relaxed">
                Sign in with Google to access your Zavii Business Account.
              </p>
            </div>

            {loginError && (
              <InlineErrorAlert
                message={loginError}
                onDismiss={() => setLoginError(null)}
              />
            )}

            <GoogleSignInButton
              onClick={() => handleGoogleLogin('returning-business-agent')}
              loading={isGoogleLoading}
              label="Continue with Google"
              loadingLabel="Signing in with Google..."
            />

            <button
              type="button"
              onClick={onStartBusinessAccount}
              className="w-full h-12 px-5 rounded-[14px] bg-[#0F1633] hover:bg-[#1B254F] text-white text-[14px] font-semibold inline-flex items-center justify-between transition-colors cursor-pointer"
            >
              <span>Create Business Account</span>
              <ArrowRight className="w-4 h-4 text-[#66F7C2]" />
            </button>

            <div className="pt-2 border-t border-[#F0F2F7] text-center">
              <button
                type="button"
                onClick={onStartPersonalFlow}
                className="text-[13px] font-medium text-[#4C5570] hover:text-[#0F1633] cursor-pointer"
              >
                Looking to buy or sell once?{' '}
                <span className="font-semibold text-[#0E7A50] underline underline-offset-2">
                  Start without an account
                </span>
              </button>
            </div>

            {/* Phase 1 Scenario Preview (Removed in Phase 2) */}
            <div className="pt-2 border-t border-[#F0F2F7]">
              <button
                type="button"
                onClick={() => setShowPreviewScenarios((v) => !v)}
                className="w-full flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.05em] text-[#8E95A8] hover:text-[#0F1633] cursor-pointer"
              >
                <span>Preview account scenarios</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    showPreviewScenarios ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showPreviewScenarios && (
                <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11.5px]">
                  <button
                    type="button"
                    onClick={() => handleGoogleLogin('returning-business-agent')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#0F1633] text-white font-medium cursor-pointer"
                  >
                    Business: Agent
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleGoogleLogin('returning-business-dealership')
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-[#0F1633] text-white font-medium cursor-pointer"
                  >
                    Business: Dealership
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGoogleLogin('returning-personal-buyer')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] font-medium cursor-pointer"
                  >
                    Personal Buyer Session
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGoogleLogin('returning-personal-seller')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] font-medium cursor-pointer"
                  >
                    Personal Seller Session
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGoogleLogin('pending-business')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] font-medium cursor-pointer"
                  >
                    Pending Business
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGoogleLogin('suspended-business')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] font-medium cursor-pointer"
                  >
                    Suspended Business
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
        </div>
      </main>
    </div>
  );
};
