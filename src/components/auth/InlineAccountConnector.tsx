import React, { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { GoogleSignInButton } from '../GoogleSignInButton';
import { isValidEmail, validatePasswordStrength } from './mockAuthStore';

interface InlineAccountConnectorProps {
  isConnected: boolean;
  connectedEmail: string;
  connectedProvider: 'email' | 'google';
  defaultEmail?: string;
  onConnect: (email: string, provider: 'email' | 'google') => void;
  onDisconnect: () => void;
  connectHeading?: string;
  connectButtonLabel?: string;
}

export const InlineAccountConnector: React.FC<InlineAccountConnectorProps> = ({
  isConnected,
  connectedEmail,
  connectedProvider,
  defaultEmail = '',
  onConnect,
  onDisconnect,
  connectButtonLabel = 'Continue with Email',
}) => {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleEmailConnect = async () => {
    setLocalError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setLocalError('Enter a valid email address.');
      return;
    }
    const passwordIssue = validatePasswordStrength(password);
    if (passwordIssue) {
      setLocalError(passwordIssue);
      return;
    }
    setIsEmailLoading(true);
    // PHASE 2 (Zo): Connect Clerk email/password sign-up or sign-in.
    await new Promise((r) => setTimeout(r, 300));
    setIsEmailLoading(false);
    onConnect(cleanEmail, 'email');
  };

  const handleGoogleConnect = async () => {
    setLocalError(null);
    setIsGoogleLoading(true);
    // PHASE 2 (Zo): Connect Clerk + Google OAuth sign-in.
    await new Promise((r) => setTimeout(r, 320));
    setIsGoogleLoading(false);
    onConnect(email.trim().toLowerCase() || 'chanda.mwansa@gmail.com', 'google');
  };

  if (isConnected) {
    return (
      <div className="rounded-[14px] border border-[#BDEFD9] bg-[#E8FAF3] p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <CheckCircle2 className="w-4 h-4 text-[#118C5B] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="text-[12.5px] font-semibold text-[#0F1633]">
              {connectedProvider === 'google'
                ? 'Signed in with Google'
                : 'Account signed in with email'}
            </div>
            <div className="text-[12px] text-[#4C5B63] truncate">
              {connectedEmail}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onDisconnect}
          className="text-[11.5px] font-medium text-[#0F1633] hover:underline shrink-0 cursor-pointer"
        >
          Switch
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="space-y-2.5">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (localError) setLocalError(null);
          }}
          placeholder="Email"
          aria-label="Email"
          className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
        />

        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (localError) setLocalError(null);
            }}
            placeholder="Password (8+ characters)"
            aria-label="Password"
            className="w-full h-11 pl-3.5 pr-10 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633] focus:bg-white"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-[#6E758A] hover:text-[#0F1633] flex items-center justify-center cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {localError && (
          <p className="text-[12px] text-[#B91C1C] font-medium" role="alert">
            {localError}
          </p>
        )}

        <button
          type="button"
          onClick={handleEmailConnect}
          disabled={isEmailLoading || isGoogleLoading}
          className="w-full h-11 rounded-[12px] bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-65"
        >
          {isEmailLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Connecting...</span>
            </>
          ) : (
            <span>{connectButtonLabel}</span>
          )}
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E7EAF2]" />
        <span className="text-[11.5px] font-medium text-[#8E95A8]">or</span>
        <div className="h-px flex-1 bg-[#E7EAF2]" />
      </div>

      <GoogleSignInButton
        onClick={handleGoogleConnect}
        loading={isGoogleLoading}
        disabled={isEmailLoading}
      />
    </div>
  );
};
