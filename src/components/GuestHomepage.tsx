import React from 'react';
import {
  ArrowRight,
  Briefcase,
  Car,
  Lock,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { ZaviiLogo } from './ZaviiLogo';
import { UniformRequestCard } from './LeadCard';
import { ConsumerOffer } from '../types/leads';
import { PUBLIC_EXAMPLE_OFFERS } from '../data/leads';
import { CategoryIllustration } from './CategoryIllustration';

interface GuestHomepageProps {
  onStartFindCar: () => void;
  onStartSellCar: () => void;
  onStartAgentApply: () => void;
  onAttemptViewOffers: () => void;
  onAttemptAcceptOffer: (offer: ConsumerOffer) => void;
  onAttemptAgentWorkspace: () => void;
  onOpenLogin: () => void;
  onOpenHelp: () => void;
  onInspectBusinessProfile?: (businessName: string, offer?: ConsumerOffer) => void;
}

export const GuestHomepage: React.FC<GuestHomepageProps> = ({
  onStartFindCar,
  onStartSellCar,
  onStartAgentApply,
  onAttemptViewOffers,
  onAttemptAcceptOffer,
  onAttemptAgentWorkspace,
  onOpenLogin,
  onOpenHelp,
  onInspectBusinessProfile,
}) => {
  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#0F1633] flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-[#E7EAF2]">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-7 min-w-0">
            <ZaviiLogo size="sm" />
            <nav className="hidden md:flex items-center gap-6 text-[13.5px]">
              <button
                type="button"
                onClick={onStartFindCar}
                className="font-medium text-[#0F1633] hover:text-[#1B254F] cursor-pointer"
              >
                Find a Car
              </button>
              <button
                type="button"
                onClick={onStartSellCar}
                className="font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
              >
                Sell My Car
              </button>
              <button
                type="button"
                onClick={onAttemptViewOffers}
                className="font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
              >
                My Offers
              </button>
              <button
                type="button"
                onClick={onAttemptAgentWorkspace}
                className="font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
              >
                Agent Workspace
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onOpenHelp}
              className="hidden sm:inline-block text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-5 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-medium transition-colors cursor-pointer"
            >
              Log in
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10 space-y-8">
        {/* Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.9fr] gap-6 items-stretch">
          <div className="bg-white rounded-[24px] border border-[#E7EAF2] p-6 sm:p-8 flex flex-col justify-between shadow-[0_2px_10px_rgba(15,22,51,0.03)]">
            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6E758A]">
                ZAVII · ZAMBIA AUTOMOTIVE NETWORK
              </div>
              <h1 className="text-[28px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#0F1633] leading-[1.15] mt-2.5">
                The right car starts with the right people.
              </h1>
              <p className="text-[14px] text-[#6E758A] leading-relaxed mt-3 max-w-xl">
                Post what you want to buy or sell in Zambia. Compare clear offers before connecting.
              </p>

              {/* Two primary non-gated actions */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={onStartFindCar}
                  className="p-4 rounded-[18px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-left transition-colors cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-xl bg-white/80 flex items-center justify-center">
                      <Car className="w-4.5 h-4.5 text-[#0F1633]" strokeWidth={1.9} />
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#0F1633]" />
                  </div>
                  <div>
                    <div className="text-[16px] font-semibold">Find a Car</div>
                    <div className="text-[12px] text-[#0F1633]/80 mt-0.5">
                      Share your specs &amp; budget — no sign-up needed
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onStartSellCar}
                  className="p-4 rounded-[18px] bg-[#F8F9FC] hover:bg-white border border-[#DCE0EE] hover:border-[#0F1633] text-[#0F1633] text-left transition-all cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-xl bg-[#D8DCEC] flex items-center justify-center">
                      <Tag className="w-4.5 h-4.5 text-[#0F1633]" strokeWidth={1.9} />
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#0F1633]" />
                  </div>
                  <div>
                    <div className="text-[16px] font-semibold">Sell My Car</div>
                    <div className="text-[12px] text-[#6E758A] mt-0.5">
                      Compare offers while staying in full control
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#F0F2F7] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#6E758A]">
              <span className="inline-flex items-center gap-1.5 text-[#0F1633] font-medium">
                <ShieldCheck className="w-4 h-4 text-[#118C5B]" />
                Explore freely — verify your phone only when you submit
              </span>
              <div className="flex items-center gap-3">
                <CategoryIllustration category="sedan" className="w-8 h-5 text-[#0F1633]/75" />
                <CategoryIllustration category="hatchback" className="w-8 h-5 text-[#0F1633]/75" />
                <CategoryIllustration category="suv" className="w-8 h-5 text-[#0F1633]/75" />
                <CategoryIllustration category="pickup" className="w-8 h-5 text-[#0F1633]/75" />
              </div>
            </div>
          </div>

          {/* Dark Journey Overview Card */}
          <aside className="bg-[#121933] text-white rounded-[24px] p-6 sm:p-7 flex flex-col justify-between shadow-[0_12px_32px_rgba(15,22,51,0.12)]">
            <div>
              <div className="text-[9.5px] font-semibold tracking-[0.08em] uppercase text-[#66F7C2]">
                BUILT FOR CONNECTIONS · ZAMBIA
              </div>
              <h2 className="text-[22px] font-bold tracking-[-0.02em] leading-tight mt-2.5">
                How ZAVII works
              </h2>
              <p className="text-[12.5px] text-white/70 mt-1.5 leading-relaxed">
                A structured way to source or sell a vehicle on agreed terms.
              </p>

              <ol className="mt-6 space-y-3 text-[12.5px] text-white/90">
                {[
                  ['01', 'Describe the car you want or are selling'],
                  ['02', 'Verify your phone once to publish your request'],
                  ['03', 'Compare offers & terms from vetted agents'],
                  ['04', 'Accept an offer and agree the commission'],
                  ['05', 'Connect on WhatsApp or call & track progress'],
                ].map(([num, label]) => (
                  <li key={num} className="flex items-start gap-3">
                    <span className="text-[10.5px] font-semibold text-[#66F7C2] tabular-nums mt-0.5">
                      {num}
                    </span>
                    <span>{label}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-2 text-[11.5px] text-white/65">
              <span>Local connections. Clear accountability.</span>
              <span className="text-[#66F7C2] font-medium">ZMW</span>
            </div>
          </aside>
        </section>

        {/* Public Example Offers (No private user info exposed) */}
        <section aria-label="Example offers on ZAVII">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-3.5">
            <div>
              <h2 className="text-[17px] sm:text-[18px] font-semibold text-[#0F1633]">
                Example offers you can receive
              </h2>
              <p className="text-[12.5px] text-[#6E758A]">
                Sample offers showing how agents respond. Real offers appear after you submit.
              </p>
            </div>
            <button
              type="button"
              onClick={onAttemptViewOffers}
              className="text-[12.5px] font-semibold text-[#0F1633] hover:underline inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Lock className="w-3.5 h-3.5" />
              View my personalised offers
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PUBLIC_EXAMPLE_OFFERS.map((offer) => (
              <UniformRequestCard
                key={offer.id}
                title={offer.title}
                badgeText={`${offer.proposedFee} fee`}
                badgeHighlight
                leftPrimary={offer.vehicleOrPlanPrice}
                leftLabel={offer.direction === 'seller' ? 'Target price' : 'Offer price'}
                leftSecondary={offer.location}
                centerValue={offer.timeline}
                centerLabel={offer.direction === 'seller' ? 'First viewing' : 'To source'}
                rightPrimary={offer.proposedFee}
                rightLabel="Commission"
                rightSecondary={offer.terms}
                verified
                verifiedLabel="Verified"
                footerBold={offer.agentName}
                onFooterBoldClick={
                  onInspectBusinessProfile
                    ? () => onInspectBusinessProfile(offer.agentName, offer)
                    : undefined
                }
                footerMuted={offer.location}
                ctaLabel="Accept offer"
                onCtaClick={() => onAttemptAcceptOffer(offer)}
              />
            ))}
          </div>
        </section>

        {/* Agent Network Banner (Compact & Simple) */}
        <section className="bg-[#D8DCEC] rounded-[20px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <span className="w-11 h-11 rounded-2xl bg-[#0F1633] text-white flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5" strokeWidth={1.8} />
            </span>
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F1633]">
                Vehicle agent or dealership?
              </h2>
              <p className="text-[12.5px] text-[#4C5570] mt-0.5">
                Browse live buyer and seller requests across Zambia.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onAttemptAgentWorkspace}
              className="px-4 py-2.5 rounded-full bg-white hover:bg-[#F8F9FC] text-[#0F1633] text-[12.5px] font-medium transition-colors cursor-pointer"
            >
              Agent log in
            </button>
            <button
              type="button"
              onClick={onStartAgentApply}
              className="px-5 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              Become an Agent
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-5 text-center text-[11.5px] text-[#8E95A8]">
        Zambia · ZMW &nbsp;|&nbsp;{' '}
        <button
          type="button"
          onClick={onOpenHelp}
          className="hover:text-[#0F1633] cursor-pointer"
        >
          Need a hand? Contact support
        </button>
      </footer>
    </div>
  );
};
