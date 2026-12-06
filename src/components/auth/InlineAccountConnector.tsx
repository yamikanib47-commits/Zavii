import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { GoogleSignInButton } from '../GoogleSignInButton';

interface InlineAccountConnectorProps {
  isConnected: boolean;
  connectedEmail: string;
  onConnect: (email: string, provider: 'google') => void;
  onDisconnect: () => void;
}

export const InlineAccountConnector: React.FC<InlineAccountConnectorProps> = ({
  isConnected,
  connectedEmail,
  onConnect,
  onDisconnect,
}) => {
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleGoogleConnect = async () => {
    setIsGoogleLoading(true);
    // PHASE 2 (Zo): Connect Clerk + Google OAuth sign-in.
    await new Promise((r) => setTimeout(r, 320));
    setIsGoogleLoading(false);
    onConnect('mutale.motors@gmail.com', 'google');
  };

  if (isConnected) {
    return (
      <div className="rounded-[14px] border border-[#BDEFD9] bg-[#E8FAF3] p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <CheckCircle2 className="w-4 h-4 text-[#118C5B] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="text-[12.5px] font-semibold text-[#0F1633]">
              Signed in with Google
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
    <GoogleSignInButton
      onClick={handleGoogleConnect}
      loading={isGoogleLoading}
      label="Continue with Google"
    />
  );
};
