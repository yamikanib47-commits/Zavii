import React from 'react';
import { X, Mail, MapPin, Phone } from 'lucide-react';

export type LandingInfoModalType = 'contact' | 'privacy' | 'terms' | null;

interface LandingModalsProps {
  modal: LandingInfoModalType;
  onClose: () => void;
}

export const LandingModals: React.FC<LandingModalsProps> = ({ modal, onClose }) => {
  if (!modal) return null;

  const titles: Record<Exclude<LandingInfoModalType, null>, string> = {
    contact: 'Contact Zavii',
    privacy: 'Privacy Policy',
    terms: 'Terms and Conditions',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1633]/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titles[modal]}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[520px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl border border-[#E6E8F0] p-6 max-h-[85vh] overflow-y-auto text-[#0F1633]"
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EEF0F6]">
          <h2 className="text-[18px] font-bold tracking-tight">{titles[modal]}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="pt-5 text-[13.5px] text-[#4C5570] leading-relaxed space-y-4">
          {modal === 'contact' && (
            <>
              <p>
                Questions about buyer requests, selling mandates, or agent onboarding in Zambia? Reach our coordination desk directly.
              </p>
              <div className="rounded-[16px] bg-[#F3F5F8] p-4 space-y-3 text-[#0F1633]">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#118C5B] shrink-0" />
                  <span className="font-medium">hello@zavii.zm</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#118C5B] shrink-0" />
                  <span className="font-medium tabular-nums">+260 97 000 4120</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-[#118C5B] shrink-0" />
                  <span>Lusaka, Copperbelt &amp; Southern Province, Zambia</span>
                </div>
              </div>
            </>
          )}

          {modal === 'privacy' && (
            <>
              <p>
                Zavii collects only the details required to coordinate vehicle sourcing requests, seller mandates, and early-access notifications.
              </p>
              <p>
                Private contact numbers and emails are never exposed publicly on opportunity cards. Contact details are shared only after both parties accept an offer and establish a connection.
              </p>
              <p>
                Waitlist entries are used solely to notify you about early access and launch availability in your selected Zambian city.
              </p>
            </>
          )}

          {modal === 'terms' && (
            <>
              <p>
                Zavii is a vehicle transaction coordination platform connecting buyers, sellers, and independent agents. Zavii is not a dealership, does not hold vehicle inventory, and does not process vehicle purchase funds.
              </p>
              <p>
                Buyers pay sellers directly and agreed agent commissions are settled between the relevant parties according to the terms confirmed at offer acceptance.
              </p>
              <p>
                Users must submit accurate vehicle requirements, genuine offers, and truthful identity verification information.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
