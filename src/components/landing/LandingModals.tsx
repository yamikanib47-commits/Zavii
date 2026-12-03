import React from 'react';
import { Clock, Mail, MapPin, Phone, X } from 'lucide-react';
import { usePublicContent } from '../../context/PublicContentContext';

export type LandingInfoModalType =
  | { type: 'contact' | 'privacy' | 'terms' }
  | { type: 'page'; pageId: string }
  | null;

interface LandingModalsProps {
  modal: LandingInfoModalType;
  onClose: () => void;
}

export const LandingModals: React.FC<LandingModalsProps> = ({ modal, onClose }) => {
  const { activeContent } = usePublicContent();
  if (!modal) return null;

  const customPage =
    modal.type === 'page'
      ? activeContent.infoPages.find((p) => p.id === modal.pageId) || null
      : null;

  const title =
    modal.type === 'contact'
      ? activeContent.contact.heading
      : modal.type === 'privacy'
      ? 'Privacy Policy'
      : modal.type === 'terms'
      ? 'Terms and Conditions'
      : customPage?.title || 'Information';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1633]/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[540px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl border border-[#E6E8F0] p-6 max-h-[85vh] overflow-y-auto text-[#0F1633]"
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EEF0F6]">
          <h2 className="text-[18px] font-bold tracking-tight">{title}</h2>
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
          {modal.type === 'contact' && (
            <>
              <p>{activeContent.contact.intro}</p>
              <div className="rounded-[16px] bg-[#F3F5F8] p-4 space-y-3 text-[#0F1633]">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#118C5B] shrink-0" />
                  <span className="font-medium">{activeContent.contact.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#118C5B] shrink-0" />
                  <span className="font-medium tabular-nums">
                    {activeContent.contact.phone}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-[#118C5B] shrink-0" />
                  <span>{activeContent.contact.region}</span>
                </div>
                {activeContent.contact.hours && (
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-[#118C5B] shrink-0" />
                    <span>{activeContent.contact.hours}</span>
                  </div>
                )}
              </div>
            </>
          )}

          {modal.type === 'page' && customPage && (
            <>
              <p className="text-[#0F1633] font-medium">{customPage.summary}</p>
              <div className="space-y-4">
                {customPage.sections.map((sec) => (
                  <div
                    key={sec.id}
                    className="rounded-[16px] bg-[#F3F5F8] border border-[#E7EAF2] p-4 space-y-1.5"
                  >
                    <h3 className="text-[14px] font-bold text-[#0F1633]">
                      {sec.heading}
                    </h3>
                    <p className="text-[13px] text-[#4C5570] leading-relaxed">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {modal.type === 'privacy' && (
            <>
              <p>
                Zavii collects only the details required to coordinate vehicle sourcing requests, seller mandates, and early-access notifications.
              </p>
              <p>
                Private contact numbers and emails are never shown publicly on request cards. Contact details are shared only after both sides accept an offer and get connected.
              </p>
              <p>
                Waitlist entries are used solely to notify you about early access and launch availability in your selected Zambian city.
              </p>
            </>
          )}

          {modal.type === 'terms' && (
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
