import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, Variants } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Car,
  Check,
  ChevronDown,
  MapPin,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { ZaviiLogo } from '../ZaviiLogo';
import { UniformRequestCard } from '../LeadCard';
import { CategoryIllustration } from '../CategoryIllustration';
import { HeroShowcase } from './HeroShowcase';
import { WaitlistSection, WaitlistUserType } from './WaitlistSection';
import { LandingInfoModalType, LandingModals } from './LandingModals';
import { LANDING_IMAGES } from './landingAssets';
import { LaunchMode } from '../../config/launchConfig';
import { OpportunityRequest } from '../../types/leads';
import { useLegal } from '../../context/LegalContext';
import { usePublicContent } from '../../context/PublicContentContext';
import { PublicFooterLink } from '../../types/publicContent';

interface LandingPageProps {
  launchMode: LaunchMode;
  onChangeLaunchMode: (mode: LaunchMode) => void;
  opportunities: OpportunityRequest[];
  onStartFindCar: () => void;
  onStartSellCar: () => void;
  onStartPersonalFlow?: () => void;
  onStartBusinessAccount?: () => void;
  onStartAgentApply: () => void;
  onExploreOpportunities: () => void;
  onInspectOpportunity: (opportunity: OpportunityRequest) => void;
  onOpenLogin: () => void;
  onOpenSignUp?: () => void;
  onOpenAdmin?: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const heroContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.04,
    },
  },
};

const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: EASE_OUT_EXPO,
    },
  },
};

const gridContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const gridCardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.52,
      ease: EASE_OUT_EXPO,
    },
  },
};

const MARKET_STORY_CARDS = [
  {
    id: 'story-buyer',
    name: 'Mutale B.',
    role: 'Car Buyer · Lusaka',
    avatar: LANDING_IMAGES.personBuyer2,
    dark: true,
    messages: [
      {
        text: 'Posted a request for a clean 2016 Toyota Harrier within K235,000 in Lusaka.',
        align: 'left' as const,
      },
      {
        text: 'Received 3 matching offers from verified dealers in under 48 hours!',
        align: 'right' as const,
      },
      {
        text: 'Inspected the pearl white one in Roma and closed directly.',
        align: 'left' as const,
      },
    ],
  },
  {
    id: 'story-dealer',
    name: 'Bwalya K.',
    role: 'Car Dealer · Kitwe',
    avatar: LANDING_IMAGES.personDealer3,
    dark: false,
    messages: [
      {
        text: 'Spotted an active buyer request for a Toyota Mark X with a K145,000 budget.',
        align: 'left' as const,
      },
      {
        text: 'Submitted our 2015 stock option with K4,500 commission.',
        align: 'right' as const,
      },
      {
        text: 'Connected directly with the buyer the same afternoon.',
        align: 'left' as const,
      },
    ],
  },
  {
    id: 'story-agent',
    name: 'Chanda M.',
    role: 'Independent Agent · Ndola',
    avatar: LANDING_IMAGES.personAgent1,
    dark: false,
    messages: [
      {
        text: 'Matched a private Mazda Demio seller to a serious Copperbelt buyer.',
        align: 'left' as const,
      },
      {
        text: 'Commission of K2,800 was agreed upfront before connection.',
        align: 'right' as const,
      },
      {
        text: 'Transparent for everyone involved.',
        align: 'left' as const,
      },
    ],
  },
];

const FAQ_FALLBACK_OPEN = 0;

export const LandingPage: React.FC<LandingPageProps> = ({
  launchMode,
  onChangeLaunchMode,
  opportunities,
  onStartFindCar,
  onStartSellCar,
  onStartPersonalFlow,
  onStartBusinessAccount,
  onStartAgentApply,
  onExploreOpportunities,
  onInspectOpportunity,
  onOpenLogin,
  onOpenSignUp,
  onOpenAdmin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [waitlistRole, setWaitlistRole] = useState<WaitlistUserType>('buyer');
  const [waitlistFocusTick, setWaitlistFocusTick] = useState(0);
  const [heroQuickInput, setHeroQuickInput] = useState('');
  const [prefillContact, setPrefillContact] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(FAQ_FALLBACK_OPEN);
  const [infoModal, setInfoModal] = useState<LandingInfoModalType>(null);
  const [profilesSeparated, setProfilesSeparated] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const { openDocument, openLegalCentre } = useLegal();
  const {
    activeContent,
    isPreviewingDraft,
    setPreviewingDraft,
    publishDraft,
    discardDraft,
  } = usePublicContent();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setProfilesSeparated(true);
    }, 600);
    return () => window.clearTimeout(timer);
  }, []);

  const isWaitlist = launchMode === 'waitlist';

  const visibleFaqs = useMemo(
    () => activeContent.faqs.items.filter((item) => item.visible),
    [activeContent.faqs.items]
  );

  const liveFeaturedOpportunities = useMemo(() => {
    const preferredIds = activeContent.featured.liveFeaturedIds;
    const picked = preferredIds
      .map((id) => opportunities.find((o) => o.id === id))
      .filter((o): o is OpportunityRequest => Boolean(o));
    return picked.length > 0 ? picked : opportunities.slice(0, 3);
  }, [opportunities, activeContent.featured.liveFeaturedIds]);

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToWaitlist = (role?: WaitlistUserType, contactValue?: string) => {
    if (role) setWaitlistRole(role);
    if (contactValue?.trim()) {
      setPrefillContact(contactValue.trim());
    }
    setMobileMenuOpen(false);
    const el = document.getElementById('waitlist');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setWaitlistFocusTick((n) => n + 1);
  };

  const handlePrimaryHeaderCta = () => {
    setMobileMenuOpen(false);
    if (isWaitlist) {
      scrollToWaitlist();
    } else {
      onExploreOpportunities();
    }
  };

  const handleHeroQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isWaitlist) {
      scrollToWaitlist('buyer', heroQuickInput);
    } else {
      onExploreOpportunities();
    }
  };

  const handleRoleCardClick = (role: WaitlistUserType) => {
    if (isWaitlist) {
      scrollToWaitlist(role);
      return;
    }
    if (role === 'buyer') onStartFindCar();
    else if (role === 'seller') onStartSellCar();
    else onExploreOpportunities();
  };

  const handleFooterLinkAction = (kind: PublicFooterLink['kind']) => {
    if (kind === 'scroll-stories') scrollToSection('stories');
    else if (kind === 'scroll-faqs') scrollToSection('faqs');
    else if (kind === 'role-buyer') handleRoleCardClick('buyer');
    else if (kind === 'role-agent') handleRoleCardClick('agent');
    else if (kind === 'role-seller') handleRoleCardClick('seller');
    else if (kind === 'contact') setInfoModal({ type: 'contact' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F3F5F8] text-[#0F1633] flex flex-col overflow-x-clip">
        {isPreviewingDraft && (
          <div className="bg-[#0F1633] text-white border-b border-white/10 px-4 py-2.5 text-[12.5px]">
            <div className="max-w-[1140px] mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10.5px] font-bold">
                  Draft preview
                </span>
                <span className="text-white/85">
                  Viewing unpublished Content &amp; Pages edits.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    publishDraft('Zavii Ops (Demo)');
                  }}
                  className="h-7 px-3 rounded-full bg-[#66F7C2] text-[#0F1633] text-[11.5px] font-bold cursor-pointer"
                >
                  Publish Live
                </button>
                <button
                  type="button"
                  onClick={() => discardDraft()}
                  className="h-7 px-3 rounded-full bg-white/10 hover:bg-white/15 text-white text-[11.5px] font-semibold cursor-pointer"
                >
                  Discard
                </button>
                {onOpenAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewingDraft(false);
                      onOpenAdmin();
                    }}
                    className="h-7 px-3 rounded-full bg-white text-[#0F1633] text-[11.5px] font-semibold cursor-pointer"
                  >
                    Back to Content Editor
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeContent.announcement.enabled &&
          activeContent.announcement.showPublicBanner &&
          !bannerDismissed && (
            <div className="bg-[#0F1633] text-white px-4 py-2 text-[12.5px]">
              <div className="max-w-[1140px] mx-auto flex items-center justify-between gap-3">
                <p className="truncate">
                  <span className="font-semibold text-[#66F7C2]">
                    {activeContent.announcement.title}
                  </span>{' '}
                  <span className="text-white/85">
                    — {activeContent.announcement.message}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setBannerDismissed(true)}
                  aria-label="Dismiss announcement"
                  className="text-white/60 hover:text-white cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

        {/* ==================================================================== */}
        {/* TOP NAVIGATION (3-ZONE CONTRACT)                                     */}
        {/* ==================================================================== */}
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E7EAF2]">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F1633]"
            >
              <ZaviiLogo size="sm" />
            </a>

            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-6 lg:gap-8 text-[13.5px] font-medium text-[#4C5570]"
            >
              <button
                type="button"
                onClick={() => scrollToSection('stories')}
                className="hover:text-[#0F1633] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="hover:text-[#0F1633] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                App Features
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('opportunities')}
                className="hover:text-[#0F1633] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Requests
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faqs')}
                className="hover:text-[#0F1633] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                FAQs
              </button>
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              {isWaitlist ? (
                <button
                  type="button"
                  onClick={handlePrimaryHeaderCta}
                  className="hidden md:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  {activeContent.hero.waitlistCta}
                </button>
              ) : (
                <div className="hidden md:flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="px-4 py-2 rounded-full text-[13px] font-semibold text-[#4C5570] hover:text-[#0F1633] hover:bg-[#F3F5F8] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={onStartBusinessAccount || onOpenSignUp || onOpenLogin}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    Create Business Account
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                className="md:hidden w-10 h-10 rounded-full bg-[#F3F5F8] border border-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="md:hidden border-t border-[#E7EAF2] bg-white px-4 py-4 space-y-1.5"
              >
                <button
                  type="button"
                  onClick={() => scrollToSection('stories')}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-[14px] font-medium text-[#0F1633] hover:bg-[#F3F5F8] cursor-pointer"
                >
                  How It Works
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-[14px] font-medium text-[#0F1633] hover:bg-[#F3F5F8] cursor-pointer"
                >
                  App Features
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('opportunities')}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-[14px] font-medium text-[#0F1633] hover:bg-[#F3F5F8] cursor-pointer"
                >
                  Requests
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('faqs')}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-[14px] font-medium text-[#0F1633] hover:bg-[#F3F5F8] cursor-pointer"
                >
                  FAQs
                </button>
                <div className="pt-2 flex flex-col gap-2">
                  {isWaitlist ? (
                    <button
                      type="button"
                      onClick={handlePrimaryHeaderCta}
                      className="w-full h-11 rounded-full bg-[#0F1633] text-white text-[14px] font-semibold cursor-pointer"
                    >
                      {activeContent.hero.waitlistCta}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          (onStartBusinessAccount || onOpenSignUp || onOpenLogin)();
                        }}
                        className="w-full h-11 rounded-full bg-[#0F1633] text-white text-[14px] font-semibold cursor-pointer"
                      >
                        Create Business Account
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onOpenLogin();
                        }}
                        className="w-full h-11 rounded-full bg-white border border-[#DCE0EE] text-[#0F1633] text-[14px] font-semibold cursor-pointer"
                      >
                        Log in
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main id="top" className="flex-1">
          {/* ================================================================== */}
          {/* HERO SECTION (MATCHING TEMPLATE STRUCTURE)                         */}
          {/* ================================================================== */}
          <section className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-16 pb-14 sm:pb-20 text-center">
            <motion.div
              variants={heroContainerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.h1
                variants={heroItemVariants}
                className="mx-auto max-w-[820px] text-[31px] sm:text-[50px] lg:text-[58px] font-bold tracking-[-0.03em] leading-[1.1] text-[#0F1633] text-balance"
              >
                <span className="inline-flex flex-wrap items-center justify-center gap-x-2 sm:gap-x-2.5 gap-y-2">
                  <span className="text-[#0E7A50]">
                    {activeContent.hero.brandHighlight}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex items-center align-middle mx-0.5"
                  >
                    <img
                      src={LANDING_IMAGES.personAgent1}
                      alt=""
                      referrerPolicy="no-referrer"
                      className={`relative z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover object-top border-2 border-[#F3F5F8] bg-[#E7EAF2] shrink-0 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        profilesSeparated ? 'scale-100' : 'scale-105'
                      }`}
                    />
                    <img
                      src={LANDING_IMAGES.personBuyer2}
                      alt=""
                      referrerPolicy="no-referrer"
                      className={`relative z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover object-top border-2 border-[#F3F5F8] bg-[#E7EAF2] shrink-0 transition-[margin-left,transform,opacity] duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        profilesSeparated
                          ? '-ml-2 sm:-ml-2.5 scale-100 opacity-100'
                          : '-ml-9 sm:-ml-11 scale-90 opacity-0'
                      }`}
                    />
                    <img
                      src={LANDING_IMAGES.personDealer3}
                      alt=""
                      referrerPolicy="no-referrer"
                      className={`relative z-10 w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover object-top border-2 border-[#F3F5F8] bg-[#E7EAF2] shrink-0 transition-[margin-left,transform,opacity] duration-[950ms] delay-100 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        profilesSeparated
                          ? '-ml-2 sm:-ml-2.5 scale-100 opacity-100'
                          : '-ml-9 sm:-ml-11 scale-75 opacity-0'
                      }`}
                    />
                  </span>
                  <span>{activeContent.hero.titleVerb}</span>
                </span>
                <span className="block mt-1">
                  {activeContent.hero.titleLine2}
                </span>
              </motion.h1>

              <motion.p
                variants={heroItemVariants}
                className="mt-4 mx-auto max-w-[580px] text-[14.5px] sm:text-[16.5px] text-[#4C5570] leading-relaxed"
              >
                {activeContent.hero.subtitle}
              </motion.p>

              {/* Inline Pill Input + Action Button (exact template hero CTA pattern) */}
              <motion.form
                variants={heroItemVariants}
                onSubmit={handleHeroQuickSubmit}
                className="mt-7 mx-auto max-w-[460px] flex items-center gap-2 rounded-full bg-white border border-[#DCE0EE] p-1.5 shadow-[0_6px_20px_rgba(15,22,51,0.06)] focus-within:border-[#0F1633]"
              >
                <input
                  type="text"
                  value={heroQuickInput}
                  onChange={(e) => setHeroQuickInput(e.target.value)}
                  aria-label={
                    isWaitlist
                      ? 'Enter your phone number or email for the waitlist'
                      : 'Search car model or request'
                  }
                  placeholder={
                    isWaitlist
                      ? activeContent.hero.waitlistPlaceholder
                      : activeContent.hero.livePlaceholder
                  }
                  className="flex-1 min-w-0 bg-transparent px-4 py-2 text-[13.5px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 px-5 sm:px-6 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  {isWaitlist
                    ? activeContent.hero.waitlistCta
                    : activeContent.hero.liveCta}
                </button>
              </motion.form>

              {!isWaitlist && (
                <motion.div
                  variants={heroItemVariants}
                  className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] text-[#4C5570]"
                >
                  <button
                    type="button"
                    onClick={onStartFindCar}
                    className="hover:text-[#0F1633] font-medium underline underline-offset-4 cursor-pointer"
                  >
                    Post a car wanted
                  </button>
                  <span aria-hidden="true" className="text-[#CBD1E1]">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={onStartSellCar}
                    className="hover:text-[#0F1633] font-medium underline underline-offset-4 cursor-pointer"
                  >
                    Put a car up for sale
                  </button>
                  <span aria-hidden="true" className="text-[#CBD1E1]">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={onStartBusinessAccount || onOpenSignUp || onOpenLogin}
                    className="hover:text-[#0F1633] font-semibold text-[#0E7A50] cursor-pointer"
                  >
                    Create Business Account
                  </button>
                  <span aria-hidden="true" className="text-[#CBD1E1]">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="hover:text-[#0F1633] font-semibold text-[#0F1633] cursor-pointer"
                  >
                    Log in
                  </button>
                </motion.div>
              )}
            </motion.div>

            {/* Hero Main Visual + Side Participant Stack + Floating Cards */}
            <HeroShowcase
              launchMode={launchMode}
              onQuickAction={() =>
                isWaitlist ? scrollToWaitlist() : onExploreOpportunities()
              }
            />
          </section>

          {/* ================================================================== */}
          {/* TWO-ACCOUNT ENTRY: FIND OR SELL A VEHICLE VS BUSINESS ACCOUNT      */}
          {/* ================================================================== */}
          {!isWaitlist && (
            <section
              aria-labelledby="account-entry-heading"
              className="border-t border-[#E7EAF2] bg-white"
            >
              <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
                <div className="max-w-xl">
                  <h2
                    id="account-entry-heading"
                    className="text-[24px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633]"
                  >
                    Start the way that fits you best
                  </h2>
                  <p className="mt-2 text-[14px] sm:text-[15px] text-[#4C5570]">
                    Buy or sell one car without an account, or use Google for Business.
                  </p>
                </div>

                <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Option 1: Personal (Find or Sell a Vehicle) */}
                  <div className="rounded-[24px] bg-[#F3F5F8] border border-[#E7EAF2] p-6 sm:p-7 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <div className="w-10 h-10 rounded-[12px] bg-[#66F7C2] text-[#0F1633] flex items-center justify-center">
                        <Car className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-[20px] font-bold text-[#0F1633]">
                          Find or Sell a Vehicle
                        </h3>
                        <p className="mt-1.5 text-[14px] text-[#4C5570] leading-relaxed">
                          Buy or sell one vehicle without creating an account.
                        </p>
                      </div>
                      <ul className="space-y-1.5 text-[13px] text-[#0F1633]">
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-[#0E7A50] shrink-0" />
                          <span>Post one buy request or car for sale</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-[#0E7A50] shrink-0" />
                          <span>No Google login or password needed</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-[#0E7A50] shrink-0" />
                          <span>Compare offers and accept when ready</span>
                        </li>
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={onStartPersonalFlow || onStartFindCar}
                        className="h-11 px-6 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[13.5px] font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <span>Continue</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={onStartSellCar}
                        className="h-11 px-4 rounded-full bg-white border border-[#DCE0EE] hover:border-[#0F1633] text-[#0F1633] text-[13px] font-semibold cursor-pointer transition-colors"
                      >
                        Sell a vehicle
                      </button>
                    </div>
                  </div>

                  {/* Option 2: Business Account */}
                  <div className="rounded-[24px] bg-[#0F1633] text-white p-6 sm:p-7 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <div className="w-10 h-10 rounded-[12px] bg-white/10 text-[#66F7C2] flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-[20px] font-bold">
                          Business Account
                        </h3>
                        <p className="mt-1.5 text-[14px] text-white/75 leading-relaxed">
                          For agents and dealerships managing multiple requests and deals.
                        </p>
                      </div>
                      <ul className="space-y-1.5 text-[13px] text-white/90">
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-[#66F7C2] shrink-0" />
                          <span>Independent agents, dealerships &amp; car businesses</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-[#66F7C2] shrink-0" />
                          <span>Send offers &amp; manage active deals</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-[#66F7C2] shrink-0" />
                          <span>Quick setup with Google sign-in</span>
                        </li>
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={onStartBusinessAccount || onStartAgentApply}
                        className="h-11 px-6 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[13.5px] font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <span>Create Business Account</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={onOpenLogin}
                        className="h-11 px-4 rounded-full bg-white/10 hover:bg-white/15 text-white text-[13px] font-semibold cursor-pointer transition-colors"
                      >
                        Log in
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ================================================================== */}
          {/* SECTION 2: MARKET CONVERSATIONS (3-CARD STRIP)                     */}
          {/* ================================================================== */}
          <section
            id="stories"
            aria-labelledby="stories-heading"
            className="border-t border-[#E7EAF2] bg-white"
          >
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="max-w-md">
                  <h2
                    id="stories-heading"
                    className="text-[28px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.12] text-[#0F1633] text-balance"
                  >
                    {activeContent.stories.heading}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      isWaitlist ? scrollToWaitlist() : onExploreOpportunities()
                    }
                    className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0E7A50] hover:text-[#0F1633] transition-colors cursor-pointer"
                  >
                    <span>
                      {isWaitlist
                        ? activeContent.stories.ctaWaitlist
                        : activeContent.stories.ctaLive}
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                <p className="max-w-sm text-[14px] text-[#4C5570] leading-relaxed">
                  {activeContent.stories.intro}
                </p>
              </div>

              <motion.div
                layout
                variants={gridContainerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5"
              >
                {MARKET_STORY_CARDS.map((card) => (
                  <motion.article
                    key={card.id}
                    layout
                    variants={gridCardVariants}
                    whileHover={{ y: -3, transition: { duration: 0.2 } }}
                    className={`rounded-[22px] p-6 flex flex-col justify-between ${
                      card.dark
                        ? 'bg-[#0F1633] text-white'
                        : 'bg-[#F3F5F8] text-[#0F1633] border border-[#E7EAF2]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <img
                          src={card.avatar}
                          alt={card.name}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-full object-cover object-top bg-[#E7EAF2] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[15px] font-bold truncate">{card.name}</div>
                          <div
                            className={`text-[12px] truncate ${
                              card.dark ? 'text-white/70' : 'text-[#4C5570]'
                            }`}
                          >
                            {card.role}
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 space-y-2.5">
                        {card.messages.map((msg, mIdx) => {
                          const isRight = msg.align === 'right';
                          return (
                            <div
                              key={mIdx}
                              className={`flex ${isRight ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-[88%] rounded-[14px] px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                                  card.dark
                                    ? isRight
                                      ? 'bg-[#66F7C2] text-[#0F1633] font-medium'
                                      : 'bg-white/12 text-white/95'
                                    : isRight
                                      ? 'bg-[#0F1633] text-white'
                                      : 'bg-white text-[#0F1633] border border-[#E2E6F0]'
                                }`}
                              >
                                {msg.text}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.article>
                ))}
              </motion.div>
            </div>
          </section>

          {/* ================================================================== */}
          {/* SECTION 3: TRUST CONSTELLATION (CENTERED STATEMENT + PORTRAITS)    */}
          {/* ================================================================== */}
          <section
            aria-labelledby="trust-heading"
            className="border-t border-[#E7EAF2] bg-[#F3F5F8]"
          >
            <motion.div
              layout
              variants={gridContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24 relative"
            >
              {/* Top Orbiting Portraits (Desktop positioned like template, compact flex on mobile) */}
              <motion.div
                variants={gridCardVariants}
                className="flex items-center justify-center gap-6 sm:gap-20 mb-8 md:mb-10"
              >
                <div className="relative flex items-center gap-2">
                  <img
                    src={LANDING_IMAGES.personAgent1}
                    alt="Independent vehicle agent in Lusaka"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover object-top border-2 border-white shadow-md bg-[#E7EAF2]"
                  />
                  <span className="hidden sm:inline-block rounded-full bg-white border border-[#E2E6F0] px-3 py-1.5 text-[11.5px] font-medium text-[#0F1633] shadow-sm">
                    Verified buyer budget · K235,000
                  </span>
                </div>

                <img
                  src={LANDING_IMAGES.personBuyer2}
                  alt="Car buyer in Zambia"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover object-top border-2 border-white shadow-md bg-[#E7EAF2]"
                />
              </motion.div>

              {/* Centered Headline with inline portrait like template */}
              <motion.div variants={gridCardVariants} className="max-w-[680px] mx-auto text-center">
                <h2
                  id="trust-heading"
                  className="text-[26px] sm:text-[36px] lg:text-[40px] font-bold tracking-[-0.025em] leading-[1.2] text-[#0F1633] text-balance"
                >
                  Because we know how important it is to deal with{' '}
                  <span className="text-[#0E7A50]">people you trust</span>{' '}
                  <img
                    src={LANDING_IMAGES.personDealer3}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="inline-block w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover object-top border-2 border-white shadow-sm align-middle ml-1 bg-[#E7EAF2]"
                  />
                </h2>
              </motion.div>

              {/* Bottom Orbiting Portraits */}
              <motion.div
                variants={gridCardVariants}
                className="flex items-center justify-center gap-6 sm:gap-16 mt-8 md:mt-10"
              >
                <img
                  src={LANDING_IMAGES.personSeller4}
                  alt="Private vehicle seller"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover object-top border-2 border-white shadow-md bg-[#E7EAF2]"
                />

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#E8FAF3] border border-[#BCEFD9] px-3.5 py-1.5 text-[11.5px] font-semibold text-[#0F1633]">
                    Ready to inspect today!
                  </span>
                  <img
                    src={LANDING_IMAGES.heroDealer}
                    alt="Zavii partner dealer"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover object-top border-2 border-white shadow-md bg-[#E7EAF2]"
                  />
                </div>
              </motion.div>
            </motion.div>
          </section>

          {/* ================================================================== */}
          {/* SECTION 4: BENTO APP SHOWCASE ("EMPOWER YOUR CONVERSATIONS")       */}
          {/* ================================================================== */}
          <section
            id="features"
            aria-labelledby="features-heading"
            className="border-t border-[#E7EAF2] bg-white"
          >
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="max-w-md">
                  <h2
                    id="features-heading"
                    className="text-[28px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.12] text-[#0F1633] text-balance"
                  >
                    {activeContent.features.heading}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      isWaitlist ? scrollToWaitlist() : onExploreOpportunities()
                    }
                    className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0E7A50] hover:text-[#0F1633] transition-colors cursor-pointer"
                  >
                    <span>
                      {isWaitlist
                        ? activeContent.features.ctaWaitlist
                        : activeContent.features.ctaLive}
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                <p className="max-w-sm text-[14px] text-[#4C5570] leading-relaxed">
                  {activeContent.features.intro}
                </p>
              </div>

              {/* Bento Row 1: Full-width Deep Navy Feature + App Deal Summary UI */}
              <motion.div
                layout
                variants={gridCardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.16 }}
                className="mt-10 rounded-[26px] bg-[#0F1633] text-white p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-8 items-center"
              >
                <div>
                  <h3 className="text-[24px] sm:text-[30px] font-bold tracking-tight leading-snug">
                    Track Your Offers &amp; Connections
                  </h3>
                  <p className="mt-3 text-[14.5px] text-white/75 leading-relaxed max-w-md">
                    Track budgets, prices, and agreed commissions from first offer to handover.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleRoleCardClick('buyer')}
                      className="h-10 px-5 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[13px] font-semibold cursor-pointer transition-colors"
                    >
                      {isWaitlist ? 'Request Early Access' : 'Post a Car Wanted'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRoleCardClick('agent')}
                      className="h-10 px-5 rounded-full bg-white/10 hover:bg-white/15 text-white text-[13px] font-medium cursor-pointer transition-colors"
                    >
                      {isWaitlist ? 'Join as Dealer / Agent' : 'Find Buyers'}
                    </button>
                  </div>
                </div>

                {/* App Photo / UI Frame inside Top Bento */}
                <div className="rounded-[20px] bg-white text-[#0F1633] p-5 sm:p-6 shadow-xl">
                  <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#EEF0F6]">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0E7A50]">
                        Zavii Deal Checklist
                      </div>
                      <div className="text-[16px] font-bold mt-0.5">
                        2016 Toyota Harrier · Lusaka
                      </div>
                    </div>
                    <span className="text-[13px] font-bold text-[#0F1633] tabular-nums">
                      K235,000
                    </span>
                  </div>

                  <ul className="mt-4 space-y-3 text-[13px]">
                    {[
                      {
                        done: true,
                        title: 'Buyer budget & year posted',
                        meta: 'K235,000 max · 2015 or newer',
                      },
                      {
                        done: true,
                        title: 'Agent offer put forward',
                        meta: '2016 Pearl White · K230,000',
                      },
                      {
                        done: true,
                        title: 'Commission confirmed upfront',
                        meta: 'K6,500 on successful completion',
                      },
                      {
                        done: false,
                        title: 'Inspection & handover in Roma',
                        meta: 'Direct buyer-agent connection active',
                      },
                    ].map((step) => (
                      <li key={step.title} className="flex items-start gap-3">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            step.done
                              ? 'bg-[#66F7C2] text-[#0F1633]'
                              : 'border border-[#B8C0D4] bg-[#F8F9FC]'
                          }`}
                        >
                          {step.done && <Check className="w-3 h-3" strokeWidth={2.8} />}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0F1633]">{step.title}</div>
                          <div className="text-[12px] text-[#5C647A]">{step.meta}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>

              {/* Bento Row 2: Two Asymmetric Light App Cards */}
              <motion.div
                layout
                variants={gridContainerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5"
              >
                {/* Left Bento: Live Vehicle Requests App Preview */}
                <motion.div
                  layout
                  variants={gridCardVariants}
                  className="rounded-[24px] bg-[#F3F5F8] border border-[#E7EAF2] p-6 sm:p-8 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-[20px] font-bold text-[#0F1633]">
                      Cars Wanted &amp; Cars for Sale
                    </h3>
                    <p className="mt-2 text-[13.5px] text-[#4C5570] leading-relaxed">
                      Filter requests by body type, city, buyer budget, and commission available.
                    </p>
                  </div>

                  {/* Mini Zavii App Screen */}
                  <div className="mt-6 rounded-[18px] bg-white border border-[#E2E6F0] p-4 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#F0F2F7]">
                      <div className="flex items-center gap-2">
                        <span className="w-9 h-9 rounded-full bg-[#66F7C2] flex items-center justify-center">
                          <CategoryIllustration category="suv" className="w-7 h-4" />
                        </span>
                        <div>
                          <div className="text-[13px] font-bold text-[#0F1633]">
                            Toyota Harrier Wanted
                          </div>
                          <div className="text-[11px] text-[#5C647A]">
                            Lusaka · Cars wanted
                          </div>
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="text-[13.5px] font-bold text-[#0F1633]">K235k</div>
                        <div className="text-[11px] font-semibold text-[#0E7A50]">
                          K6.5k fee
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-9 h-9 rounded-full bg-[#EEF0F6] flex items-center justify-center">
                          <CategoryIllustration category="hatchback" className="w-7 h-4" />
                        </span>
                        <div>
                          <div className="text-[13px] font-bold text-[#0F1633]">
                            Honda Fit for Sale
                          </div>
                          <div className="text-[11px] text-[#5C647A]">
                            Kitwe · Selling a car
                          </div>
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="text-[13.5px] font-bold text-[#0F1633]">K95k</div>
                        <div className="text-[11px] font-semibold text-[#0E7A50]">
                          K3.2k fee
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Right Bento: Three-Stage Workflow Diagram */}
                <motion.div
                  layout
                  variants={gridCardVariants}
                  className="rounded-[24px] bg-[#F3F5F8] border border-[#E7EAF2] p-6 sm:p-8 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-[20px] font-bold text-[#0F1633]">
                      Request → Offer → Connection
                    </h3>
                    <p className="mt-2 text-[13.5px] text-[#4C5570] leading-relaxed">
                      Three clear steps. Phone numbers unlock only when you accept.
                    </p>
                  </div>

                  {/* Clean App Workflow Diagram */}
                  <div className="mt-6 rounded-[18px] bg-white border border-[#E2E6F0] p-4 shadow-sm">
                    <div className="grid grid-cols-3 gap-2 text-center items-center">
                      <div className="rounded-xl bg-[#F3F5F8] border border-[#E2E6F0] p-3">
                        <div className="w-8 h-8 rounded-full bg-white mx-auto flex items-center justify-center text-[#0F1633] shadow-xs">
                          <Search className="w-4 h-4" />
                        </div>
                        <div className="mt-2 text-[11.5px] font-bold text-[#0F1633]">
                          01. Request
                        </div>
                        <div className="text-[10.5px] text-[#5C647A] mt-0.5">
                          Budget or price
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#E8FAF3] border border-[#BCEFD9] p-3">
                        <div className="w-8 h-8 rounded-full bg-[#66F7C2] mx-auto flex items-center justify-center text-[#0F1633]">
                          <Tag className="w-4 h-4" />
                        </div>
                        <div className="mt-2 text-[11.5px] font-bold text-[#0F1633]">
                          02. Offer
                        </div>
                        <div className="text-[10.5px] text-[#0E7A50] font-medium mt-0.5">
                          Car + fee terms
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#0F1633] p-3 text-white">
                        <div className="w-8 h-8 rounded-full bg-white/15 mx-auto flex items-center justify-center text-[#66F7C2]">
                          <Car className="w-4 h-4" />
                        </div>
                        <div className="mt-2 text-[11.5px] font-bold">03. Connect</div>
                        <div className="text-[10.5px] text-white/75 mt-0.5">
                          Inspect &amp; close
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </section>

          {/* ================================================================== */}
          {/* SECTION 5: MOBILE APP SPOTLIGHT BANNER (PROTRUDING PHONE FRAME)    */}
          {/* ================================================================== */}
          <section className="border-t border-[#E7EAF2] bg-[#F3F5F8]">
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-24">
              <motion.div
                layout
                variants={gridCardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.16 }}
                className="relative rounded-[28px] bg-[#0F1633] text-white px-6 py-10 sm:px-10 lg:px-14 lg:py-12 grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8 lg:gap-12 items-center"
              >
                {/* Centered/Left Phone Frame with Real Zavii App Screen */}
                <div className="mx-auto w-[250px] sm:w-[270px] lg:-my-16 rounded-[36px] border-[6px] border-[#1D2852] bg-[#F3F5F8] text-[#0F1633] p-3 shadow-[0_24px_56px_rgba(0,0,0,0.32)]">
                  {/* Dynamic Island notch */}
                  <div className="w-20 h-4 rounded-full bg-[#0F1633] mx-auto mb-2.5" />

                  <div className="rounded-[24px] bg-white border border-[#E2E6F0] overflow-hidden">
                    {/* Mobile App Header */}
                    <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-[#F0F2F7]">
                      <ZaviiLogo size="sm" />
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#4C5570]">
                        <MapPin className="w-3 h-3 text-[#0E7A50]" />
                        Lusaka
                      </span>
                    </div>

                    {/* Vehicle Photo inside App */}
                    <div className="relative h-28 bg-[#E7EAF2]">
                      <img
                        src={LANDING_IMAGES.heroSideSuv}
                        alt="Featured SUV in Zavii mobile app"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F1633]/75 via-transparent to-transparent"
                      />
                      <div className="absolute bottom-2 left-3 right-3 text-white flex items-end justify-between">
                        <div>
                          <div className="text-[12px] font-bold">2016 Toyota Harrier</div>
                          <div className="text-[10px] text-white/80">2.0L Petrol · Pearl White</div>
                        </div>
                      </div>
                    </div>

                    {/* Mobile App Request Details */}
                    <div className="p-3.5 space-y-3">
                      <div className="rounded-xl bg-[#0F1633] text-white p-2.5 flex items-center justify-between text-[11px]">
                        <div>
                          <div className="text-white/60 text-[9.5px] uppercase tracking-wider">
                            Buyer&apos;s Budget
                          </div>
                          <div className="font-bold tabular-nums text-[13px]">K235,000</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[#66F7C2] text-[9.5px] uppercase tracking-wider">
                            Commission
                          </div>
                          <div className="font-bold tabular-nums text-[13px] text-[#66F7C2]">
                            K6,500
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-[#4C5570]">
                        <img
                          src={LANDING_IMAGES.personBuyer2}
                          alt="Buyer Mutale"
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 rounded-full object-cover object-top"
                        />
                        <span className="truncate font-medium text-[#0F1633]">
                          Mutale B. · Verified requester
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          isWaitlist ? scrollToWaitlist('agent') : onExploreOpportunities()
                        }
                        className="w-full h-9 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[12px] font-bold cursor-pointer transition-colors"
                      >
                        {isWaitlist ? 'Join Early Access' : 'Put Forward a Vehicle'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Text + Functional CTAs */}
                <div className="text-center lg:text-left">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#66F7C2]">
                    {activeContent.features.spotlightEyebrow}
                  </p>
                  <h2 className="mt-2 text-[28px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.14] text-balance">
                    {activeContent.features.spotlightHeading}
                  </h2>
                  <p className="mt-3.5 text-[14.5px] sm:text-[15.5px] text-white/75 leading-relaxed max-w-xl mx-auto lg:mx-0">
                    {activeContent.features.spotlightBody}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        isWaitlist ? scrollToWaitlist('buyer') : onStartFindCar()
                      }
                      className="h-11 px-6 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[13.5px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isWaitlist ? 'Join the Waitlist' : 'Post a Car Wanted'}
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        isWaitlist ? scrollToWaitlist('agent') : onExploreOpportunities()
                      }
                      className="h-11 px-6 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isWaitlist ? 'Be an Early Agent' : 'Browse Requests'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* ================================================================== */}
          {/* SECTION 6: FEATURED REQUESTS (LIVE OR PREVIEW)                     */}
          {/* ================================================================== */}
          <section
            id="opportunities"
            aria-labelledby="featured-opps-heading"
            className="border-t border-[#E7EAF2] bg-white"
          >
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <p className="text-[12.5px] font-medium text-[#4C5570]">
                    {isWaitlist
                      ? activeContent.featured.waitlistEyebrow
                      : activeContent.featured.liveEyebrow}
                  </p>
                  <h2
                    id="featured-opps-heading"
                    className="mt-2 text-[28px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633] text-balance"
                  >
                    {activeContent.featured.heading}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    isWaitlist ? scrollToWaitlist('agent') : onExploreOpportunities()
                  }
                  className="h-11 px-6 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 whitespace-nowrap self-start md:self-auto transition-colors cursor-pointer"
                >
                  {activeContent.featured.ctaLabel}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <motion.div
                layout
                key={launchMode}
                variants={gridContainerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.12 }}
                className="mt-9 grid grid-cols-1 lg:grid-cols-3 gap-5"
              >
                {isWaitlist
                  ? activeContent.featured.waitlistPreviews.map((preview) => (
                      <motion.div key={preview.id} layout variants={gridCardVariants}>
                        <UniformRequestCard
                          title={preview.title}
                          badgeText={preview.badgeText}
                          badgeHighlight
                          leftPrimary={preview.leftPrimary}
                          leftLabel={preview.leftLabel}
                          leftSecondary={preview.leftSecondary}
                          centerValue={preview.centerValue}
                          centerLabel={preview.centerLabel}
                          rightPrimary={preview.rightPrimary}
                          rightLabel={preview.rightLabel}
                          rightSecondary={preview.rightSecondary}
                          verified
                          verifiedLabel="Illustrative preview"
                          footerBold={preview.footerBold}
                          footerMuted={preview.footerMuted}
                          ctaLabel="Explore Requests"
                          onCtaClick={() => scrollToWaitlist('agent')}
                        />
                      </motion.div>
                    ))
                  : liveFeaturedOpportunities.map((opp) => {
                      const isSeller = opp.direction === 'seller';
                      return (
                        <motion.div key={opp.id} layout variants={gridCardVariants}>
                          <UniformRequestCard
                            title={opp.title}
                            badgeText={`${opp.feeDisplay} commission`}
                            badgeHighlight
                            leftPrimary={opp.budgetDisplay}
                            leftLabel={isSeller ? 'Asking price' : "Buyer's budget"}
                            leftSecondary={opp.yearLabel}
                            centerValue={`${opp.timeframeDays} days`}
                            centerLabel={isSeller ? 'To sell' : 'To source'}
                            rightPrimary={opp.feeDisplay}
                            rightLabel="Commission"
                            rightSecondary={opp.termsSummary}
                            verified
                            verifiedLabel="Verified"
                            footerBold={opp.location}
                            footerMuted={isSeller ? 'Selling a car' : 'Cars wanted'}
                            ctaLabel="View request"
                            onCtaClick={() => onInspectOpportunity(opp)}
                          />
                        </motion.div>
                      );
                    })}
              </motion.div>
            </div>
          </section>

          {/* ================================================================== */}
          {/* SECTION 7: WAITLIST FORM (WAITLIST MODE) OR LIVE CTA               */}
          {/* ================================================================== */}
          <div className="border-t border-[#E7EAF2] bg-[#F3F5F8]">
            {isWaitlist ? (
              <WaitlistSection
                preselectedRole={waitlistRole}
                focusTrigger={waitlistFocusTick}
                prefillContact={prefillContact}
              />
            ) : (
              <section
                aria-labelledby="live-cta-heading"
                className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20"
              >
                <motion.div
                  layout
                  variants={gridCardVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.16 }}
                  className="rounded-[28px] bg-[#0F1633] text-white p-7 sm:p-11 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
                >
                  <div className="max-w-xl">
                    <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#66F7C2]">
                      {activeContent.liveCta.eyebrow}
                    </p>
                    <h2
                      id="live-cta-heading"
                      className="mt-2 text-[28px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.14] text-balance"
                    >
                      {activeContent.liveCta.heading}
                    </h2>
                    <p className="mt-3 text-[15px] text-white/75 leading-relaxed">
                      {activeContent.liveCta.body}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={onExploreOpportunities}
                      className="h-12 px-6 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      {activeContent.liveCta.primaryLabel}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={onStartSellCar}
                      className="h-12 px-6 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white text-[14px] font-semibold cursor-pointer transition-colors"
                    >
                      {activeContent.liveCta.secondaryLabel}
                    </button>
                    <button
                      type="button"
                      onClick={onStartAgentApply}
                      className="h-12 px-5 rounded-full text-white/80 hover:text-white text-[13.5px] font-medium cursor-pointer"
                    >
                      {activeContent.liveCta.tertiaryLabel}
                    </button>
                  </div>
                </motion.div>
              </section>
            )}
          </div>

          {/* ================================================================== */}
          {/* SECTION 8: FAQs ACCORDION (MATCHING TEMPLATE BOTTOM SECTION)       */}
          {/* ================================================================== */}
          <section
            id="faqs"
            aria-labelledby="faqs-heading"
            className="border-t border-[#E7EAF2] bg-white"
          >
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="max-w-md">
                  <h2
                    id="faqs-heading"
                    className="text-[28px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633] text-balance"
                  >
                    {activeContent.faqs.heading}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      isWaitlist ? scrollToWaitlist() : onExploreOpportunities()
                    }
                    className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0E7A50] hover:text-[#0F1633] transition-colors cursor-pointer"
                  >
                    <span>
                      {isWaitlist
                        ? activeContent.hero.waitlistCta
                        : activeContent.hero.liveCta}
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                <p className="max-w-sm text-[14px] text-[#4C5570] leading-relaxed">
                  {activeContent.faqs.subtitle}
                </p>
              </div>

              <div className="mt-9 divide-y divide-[#E7EAF2] border-t border-b border-[#E7EAF2]">
                {visibleFaqs.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                      >
                        <span className="text-[15px] sm:text-[16px] font-semibold text-[#0F1633] group-hover:text-[#0E7A50] transition-colors">
                          {item.q}
                        </span>
                        <span className="w-8 h-8 rounded-full bg-[#F3F5F8] text-[#0F1633] flex items-center justify-center shrink-0">
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 rotate-180 transition-transform" />
                          ) : (
                            <Plus className="w-4 h-4" />
                          )}
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                            className="overflow-hidden"
                          >
                            <p className="pb-5 pr-10 text-[14px] text-[#4C5570] leading-relaxed max-w-3xl">
                              {item.a}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>

        {/* ==================================================================== */}
        {/* FOOTER                                                               */}
        {/* ==================================================================== */}
        <footer className="bg-[#F3F5F8] border-t border-[#E7EAF2]">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12">
            <div className="rounded-[24px] bg-white border border-[#E7EAF2] p-6 sm:p-9">
              <div className="grid grid-cols-1 md:grid-cols-[1.2fr_0.9fr_0.9fr] gap-8 pb-8 border-b border-[#EEF0F6]">
                <div>
                  <ZaviiLogo size="sm" />
                  <p className="mt-3 text-[13.5px] text-[#5C647A] max-w-xs leading-relaxed">
                    {activeContent.footer.description}
                  </p>
                  <p className="mt-3 text-[12px] font-semibold text-[#0F1633] tracking-wide">
                    {activeContent.footer.tagline}
                  </p>
                </div>

                <div>
                  <h3 className="text-[12.5px] font-semibold text-[#0F1633] mb-3">
                    Platform
                  </h3>
                  <ul className="space-y-2.5 text-[13px] text-[#5C647A]">
                    {activeContent.footer.platformLinks
                      .filter((l) => l.visible)
                      .map((link) => (
                        <li key={link.id}>
                          <button
                            type="button"
                            onClick={() => handleFooterLinkAction(link.kind)}
                            className="hover:text-[#0F1633] cursor-pointer"
                          >
                            {link.label}
                          </button>
                        </li>
                      ))}
                    {activeContent.infoPages
                      .filter((p) => p.published && p.footerColumn === 'platform')
                      .map((page) => (
                        <li key={page.id}>
                          <button
                            type="button"
                            onClick={() =>
                              setInfoModal({ type: 'page', pageId: page.id })
                            }
                            className="hover:text-[#0F1633] cursor-pointer"
                          >
                            {page.title}
                          </button>
                        </li>
                      ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-[12.5px] font-semibold text-[#0F1633] mb-3">
                    Support &amp; Legal
                  </h3>
                  <ul className="space-y-2 text-[13px] text-[#5C647A]">
                    {activeContent.footer.showContactLink && (
                      <li>
                        <button
                          type="button"
                          onClick={() => setInfoModal({ type: 'contact' })}
                          className="hover:text-[#0F1633] cursor-pointer"
                        >
                          Contact
                        </button>
                      </li>
                    )}
                    {activeContent.infoPages
                      .filter((p) => p.published && p.footerColumn === 'support')
                      .map((page) => (
                        <li key={page.id}>
                          <button
                            type="button"
                            onClick={() =>
                              setInfoModal({ type: 'page', pageId: page.id })
                            }
                            className="hover:text-[#0F1633] cursor-pointer"
                          >
                            {page.title}
                          </button>
                        </li>
                      ))}
                    <li>
                      <button
                        type="button"
                        onClick={() => openDocument('terms')}
                        className="hover:text-[#0F1633] cursor-pointer"
                      >
                        Terms &amp; Conditions
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => openDocument('commission')}
                        className="hover:text-[#0F1633] cursor-pointer"
                      >
                        Commission Policy
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => openDocument('privacy')}
                        className="hover:text-[#0F1633] cursor-pointer"
                      >
                        Privacy Policy
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => openDocument('acceptable-use')}
                        className="hover:text-[#0F1633] cursor-pointer"
                      >
                        Acceptable Use Policy
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => openDocument('user-agreement')}
                        className="hover:text-[#0F1633] cursor-pointer"
                      >
                        User Agreement
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => openLegalCentre('admin')}
                        className="text-[#0E7A50] font-medium hover:underline cursor-pointer"
                      >
                        Legal &amp; Compliance Admin
                      </button>
                    </li>
                    {onOpenAdmin && (
                      <li>
                        <button
                          type="button"
                          onClick={onOpenAdmin}
                          className="text-[#0F1633] font-semibold hover:text-[#0E7A50] hover:underline cursor-pointer"
                        >
                          Admin Dashboard
                        </button>
                      </li>
                    )}
                  </ul>
                </div>
              </div>

              <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[12px] text-[#6E758A]">
                <div>
                  © {new Date().getFullYear()}{' '}
                  {activeContent.footer.copyrightPrefix} ·{' '}
                  <span className="text-[#8E95A8]">
                    {activeContent.footer.legalNote}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span>Launch mode:</span>
                  <div
                    role="group"
                    aria-label="Preview launch mode"
                    className="inline-flex items-center p-0.5 rounded-full bg-[#F3F5F8] border border-[#E7EAF2]"
                  >
                    <button
                      type="button"
                      aria-pressed={launchMode === 'waitlist'}
                      onClick={() => onChangeLaunchMode('waitlist')}
                      className={`px-3 py-1 rounded-full text-[11.5px] font-medium transition-colors cursor-pointer ${
                        launchMode === 'waitlist'
                          ? 'bg-[#0F1633] text-white'
                          : 'text-[#5C647A] hover:text-[#0F1633]'
                      }`}
                    >
                      Waitlist
                    </button>
                    <button
                      type="button"
                      aria-pressed={launchMode === 'live'}
                      onClick={() => onChangeLaunchMode('live')}
                      className={`px-3 py-1 rounded-full text-[11.5px] font-medium transition-colors cursor-pointer ${
                        launchMode === 'live'
                          ? 'bg-[#66F7C2] text-[#0F1633] font-semibold'
                          : 'text-[#5C647A] hover:text-[#0F1633]'
                      }`}
                    >
                      Live
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </footer>

        <LandingModals modal={infoModal} onClose={() => setInfoModal(null)} />
      </div>
    </MotionConfig>
  );
};
