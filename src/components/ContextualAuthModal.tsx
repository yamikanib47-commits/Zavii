import React, { useState } from 'react';
import {
  Briefcase,
  ChevronDown,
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
import { GoogleSignInButton } from './GoogleSignInButton';
import { ZaviiLogo } from './ZaviiLogo';
import {
  buildMockSession,
  MockBusinessLoginScenario,
} from './auth/mockAuthStore';

interface ContextualAuthModalProps {
  reason: ContextualAuthReason;
  targetOffer?: ConsumerOffer | null;
  onAuthenticated: (session: AuthSession) => void;
  onStartBusinessAccount: () => void;
  onStartPersonalFlow: () => void;
  onClose: () => void;
}

type PreviewAccountMode =
  | MockBusinessLoginScenario
  | 'new-business'
  | 'oauth-error'
  | 'network-error';

export const ContextualAuthModal: React.FC<ContextualAuthModalProps> = ({
  reason,
  targetOffer,
  onAuthenticated,
  onStartBusinessAccount,
  onStartPersonalFlow,
  onClose,
}) => {
  const defaultPreviewMode: PreviewAccountMode =
    reason === 'agent-opportunities'
      ? 'returning-business-agent'
      : 'returning-business-dealership';

  const [showPreviewOptions, setShowPreviewOptions] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const headerCopy = () => {
    switch (reason) {
      case 'view-offers':
        return {
          title: 'Sign in to view your offers',
          subtitle: 'Sign in with Google to compare and reply to offers.',
        };
      case 'accept-offer':
        return {
          title: 'Sign in to accept this offer',
          subtitle: targetOffer
            ? `Accepting "${targetOffer.title}" records terms and shares your contact with the agent.`
            : 'Accepting records terms and unlocks direct agent contact.',
        };
      case 'agent-opportunities':
        return {
          title: 'Business Account required',
          subtitle:
            'Sign in with Google or create a Business Account to send offers.',
        };
      case 'login':
        return {
          title: 'Welcome back.',
          subtitle: 'Sign in with Google for your Business Account.',
        };
    }
  };

  const copy = headerCopy();

  const handleGoogleContinue = async (modeOverride?: PreviewAccountMode) => {
    const targetMode = modeOverride || defaultPreviewMode;
    setAuthError(null);
    setIsGoogleLoading(true);

    // PHASE 2 (Zo): Initiate Clerk Google OAuth redirect/popup and exchange verified session.
    await new Promise((r) => setTimeout(r, 340));
    setIsGoogleLoading(false);

    if (targetMode === 'oauth-error') {
      setAuthError('Google sign-in was cancelled. Please try again.');
      return;
    }
    if (targetMode === 'network-error') {
      setAuthError('Network error. Check your connection and try again.');
      return;
    }

    if (targetMode === 'new-business') {
      onClose();
      onStartBusinessAccount();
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
                {copy.title}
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
          <p className="text-[13.5px] text-[#4C5570] leading-relaxed">
            {copy.subtitle}
          </p>

          {authError && (
            <InlineErrorAlert
              message={authError}
              onDismiss={() => setAuthError(null)}
            />
          )}

          <GoogleSignInButton
            onClick={() => handleGoogleContinue()}
            loading={isGoogleLoading}
            label="Continue with Google"
          />

          <button
            type="button"
            onClick={() => {
              onClose();
              onStartBusinessAccount();
            }}
            className="w-full h-11 rounded-[12px] bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
          >
            Create Business Account
          </button>

          <div className="pt-2 border-t border-[#EEF0F6] flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartPersonalFlow();
              }}
              className="font-semibold text-[#0E7A50] hover:underline cursor-pointer"
            >
              Find or sell a single car →
            </button>

            <button
              type="button"
              onClick={onClose}
              className="text-[#6E758A] hover:text-[#0F1633] font-medium cursor-pointer"
            >
              Return
            </button>
          </div>

          {/* Phase 1 Preview Controls (Removed in Phase 2) */}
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
                    onClick={() => handleGoogleContinue('returning-business-agent')}
                    className="px-2.5 py-2 rounded-[10px] bg-[#0F1633] text-white text-[11.5px] font-medium text-center inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ShieldCheck className="w-3 h-3 text-[#66F7C2]" />
                    Business Agent
                  </button>
                  <button
                    type="button"
                    disabled={isGoogleLoading}
                    onClick={() =>
                      handleGoogleContinue('returning-business-dealership')
                    }
                    className="px-2.5 py-2 rounded-[10px] border border-[#DCE0EE] hover:border-[#0F1633] text-[11.5px] font-medium text-[#0F1633] text-center cursor-pointer"
                  >
                    Business Dealership
                  </button>
                  <button
                    type="button"
                    disabled={isGoogleLoading}
                    onClick={() => handleGoogleContinue('returning-personal-buyer')}
                    className="px-2.5 py-2 rounded-[10px] border border-[#DCE0EE] hover:border-[#0F1633] text-[11.5px] font-medium text-[#0F1633] text-center cursor-pointer"
                  >
                    Personal Buyer
                  </button>
                  <button
                    type="button"
                    disabled={isGoogleLoading}
                    onClick={() => handleGoogleContinue('new-business')}
                    className="px-2.5 py-2 rounded-[10px] border border-[#DCE0EE] hover:border-[#0F1633] text-[11.5px] font-medium text-[#0F1633] text-center cursor-pointer"
                  >
                    New Business Setup
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6E758A]">
                  <button
                    type="button"
                    onClick={() => handleGoogleContinue('oauth-error')}
                    className="font-medium text-[#B91C1C] hover:underline cursor-pointer"
                  >
                    OAuth Error
                  </button>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => handleGoogleContinue('network-error')}
                    className="font-medium text-[#B91C1C] hover:underline cursor-pointer"
                  >
                    Network Error
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
