import React from 'react';
import { Loader2 } from 'lucide-react';

interface GoogleSignInButtonProps {
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  label?: string;
  loadingLabel?: string;
  variant?: 'default' | 'compact';
  className?: string;
}

export const GoogleLogoMark: React.FC<{ className?: string }> = ({
  className = 'w-[18px] h-[18px]',
}) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={`${className} shrink-0`}
  >
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3.02c-1.08.72-2.46 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.12A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.26A7.22 7.22 0 0 1 4.89 12c0-.78.14-1.54.38-2.26V6.62H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.38l4.01-3.12Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.26 6.62l4.01 3.12c.95-2.85 3.6-4.97 6.73-4.97Z"
    />
  </svg>
);

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  onClick,
  loading = false,
  disabled = false,
  label = 'Continue with Google',
  loadingLabel = 'Connecting to Google...',
  variant = 'default',
  className = '',
}) => {
  const heightCls = variant === 'compact' ? 'h-10 text-[13px]' : 'h-12 text-[14px]';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className={`w-full ${heightCls} px-4 rounded-[12px] bg-white hover:bg-[#F8F9FC] active:bg-[#F3F5F8] border border-[#DCE0EE] hover:border-[#B8C0D4] text-[#0F1633] font-semibold flex items-center justify-center gap-3 shadow-[0_1px_2px_rgba(15,22,51,0.04)] transition-colors cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633] ${className}`}
    >
      {loading ? (
        <>
          <Loader2 className="w-[18px] h-[18px] animate-spin text-[#0F1633]" />
          <span>{loadingLabel}</span>
        </>
      ) : (
        <>
          <GoogleLogoMark />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};
