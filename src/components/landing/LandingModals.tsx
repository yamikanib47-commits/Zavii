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
            <ul className="space-y-3 text-[13px]">
              <li className="rounded-[14px] bg-[#F3F5F8] p-3.5">
                <span className="font-semibold text-[#0F1633] block">What we collect</span>
                Only details needed to coordinate requests, offers, and launch alerts.
              </li>
              <li className="rounded-[14px] bg-[#F3F5F8] p-3.5">
                <span className="font-semibold text-[#0F1633] block">Phone privacy</span>
                Numbers stay hidden on requests until both sides accept an offer.
              </li>
              <li className="rounded-[14px] bg-[#F3F5F8] p-3.5">
                <span className="font-semibold text-[#0F1633] block">Early access alerts</span>
                Waitlist contacts are used only for launch updates in your city.
              </li>
            </ul>
          )}

          {modal.type === 'terms' && (
            <ul className="space-y-3 text-[13px]">
              <li className="rounded-[14px] bg-[#F3F5F8] p-3.5">
                <span className="font-semibold text-[#0F1633] block">Platform role</span>
                Zavii connects buyers, sellers, and agents — we do not hold vehicles or handle purchase funds.
              </li>
              <li className="rounded-[14px] bg-[#F3F5F8] p-3.5">
                <span className="font-semibold text-[#0F1633] block">Direct settlement</span>
                Buyers pay sellers directly; commissions settle on the agreed offer terms.
              </li>
              <li className="rounded-[14px] bg-[#F3F5F8] p-3.5">
                <span className="font-semibold text-[#0F1633] block">Accurate details</span>
                Submit genuine vehicle details, offers, and verification info.
              </li>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
