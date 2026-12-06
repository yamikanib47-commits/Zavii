import React from 'react';
import { ArrowRight, Briefcase, CheckCircle2, X } from 'lucide-react';
import { ZaviiLogo } from '../ZaviiLogo';

interface BusinessUpgradeModalProps {
  personalRefCode?: string;
  onCreateBusinessAccount: () => void;
  onClose: () => void;
}

export const BusinessUpgradeModal: React.FC<BusinessUpgradeModalProps> = ({
  personalRefCode,
  onCreateBusinessAccount,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1633]/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="business-upgrade-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[460px] bg-white rounded-t-[24px] sm:rounded-[24px] border border-[#E7EAF2] shadow-2xl p-6 sm:p-7 space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3">
            <ZaviiLogo size="sm" />
            <div className="inline-flex w-10 h-10 rounded-[12px] bg-[#E8FAF3] text-[#0E7A50] items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h2
            id="business-upgrade-title"
            className="text-[22px] font-bold tracking-[-0.02em] text-[#0F1633]"
          >
            Ready to do more on Zavii?
          </h2>
          <p className="mt-2 text-[14px] text-[#4C5570] leading-relaxed">
            Personal Accounts cover one submission. Create a Business Account to manage multiple requests and deals.
          </p>
        </div>

        <div className="rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4 space-y-2 text-[12.5px] text-[#0F1633]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#118C5B] shrink-0" />
            <span>Submit multiple vehicle requests &amp; offers</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#118C5B] shrink-0" />
            <span>Manage active buyers, sellers &amp; connections in one place</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#118C5B] shrink-0" />
            <span>
              Keep your existing submission
              {personalRefCode ? ` (${personalRefCode})` : ''} safe and accessible
            </span>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={onCreateBusinessAccount}
            className="w-full h-12 px-5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <span>Create Business Account</span>
            <ArrowRight className="w-4 h-4 text-[#66F7C2]" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 rounded-full border border-[#DCE0EE] hover:bg-[#F3F5F8] text-[#4C5570] text-[13.5px] font-semibold cursor-pointer transition-colors"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
};
