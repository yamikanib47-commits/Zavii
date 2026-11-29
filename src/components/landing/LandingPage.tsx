import React, { useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, Variants } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  Car,
  Check,
  Menu,
  Tag,
  X,
} from 'lucide-react';
import { ZaviiLogo } from '../ZaviiLogo';
import { UniformRequestCard } from '../LeadCard';
import { HeroShowcase } from './HeroShowcase';
import { WaitlistSection, WaitlistUserType } from './WaitlistSection';
import { LandingInfoModalType, LandingModals } from './LandingModals';
import { LaunchMode } from '../../config/launchConfig';
import { OpportunityRequest } from '../../types/leads';
import { useLegal } from '../../context/LegalContext';

interface LandingPageProps {
  launchMode: LaunchMode;
  onChangeLaunchMode: (mode: LaunchMode) => void;
  opportunities: OpportunityRequest[];
  onStartFindCar: () => void;
  onStartSellCar: () => void;
  onStartAgentApply: () => void;
  onExploreOpportunities: () => void;
  onInspectOpportunity: (opportunity: OpportunityRequest) => void;
  onOpenLogin: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const heroContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.04,
    },
  },
};

const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(4px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.6,
      ease: EASE_OUT_EXPO,
    },
  },
};

const headlineClauseVariants: Variants = {
  hidden: { opacity: 0, y: 20, filter: 'blur(4px)' },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.62,
      delay: 0.08 + index * 0.12,
      ease: EASE_OUT_EXPO,
    },
  }),
};

const WAITLIST_PREVIEWS: Array<{
  id: string;
  title: string;
  badgeText: string;
  leftPrimary: string;
  leftLabel: string;
  leftSecondary: string;
  centerValue: string;
  centerLabel: string;
  rightPrimary: string;
  rightLabel: string;
  rightSecondary: string;
  footerBold: string;
  footerMuted: string;
}> = [
  {
    id: 'preview-harrier',
    title: 'Toyota Harrier Wanted',
    badgeText: 'K6,500 commission',
    leftPrimary: 'K235,000',
    leftLabel: "Buyer's budget",
    leftSecondary: '2015 or newer',
    centerValue: '7 days',
    centerLabel: 'To source',
    rightPrimary: 'K6,500',
    rightLabel: 'Commission',
    rightSecondary: 'On completion',
    footerBold: 'Lusaka',
    footerMuted: 'Cars wanted',
  },
  {
    id: 'preview-mark-x',
    title: 'Toyota Mark X Wanted',
    badgeText: 'K4,500 commission',
    leftPrimary: 'K145,000',
    leftLabel: "Buyer's budget",
    leftSecondary: '2014 or newer',
    centerValue: '5 days',
    centerLabel: 'To source',
    rightPrimary: 'K4,500',
    rightLabel: 'Commission',
    rightSecondary: 'On completion',
    footerBold: 'Lusaka',
    footerMuted: 'Cars wanted',
  },
  {
    id: 'preview-demio',
    title: 'Mazda Demio Wanted',
    badgeText: 'K2,800 commission',
    leftPrimary: 'K88,000',
    leftLabel: "Buyer's budget",
    leftSecondary: '2015 or newer',
    centerValue: '5 days',
    centerLabel: 'To source',
    rightPrimary: 'K2,800',
    rightLabel: 'Commission',
    rightSecondary: 'On completion',
    footerBold: 'Lusaka',
    footerMuted: 'Cars wanted',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  launchMode,
  onChangeLaunchMode,
  opportunities,
  onStartFindCar,
  onStartSellCar,
  onStartAgentApply,
  onExploreOpportunities,
  onInspectOpportunity,
  onOpenLogin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [waitlistRole, setWaitlistRole] = useState<WaitlistUserType>('buyer');
  const [waitlistFocusTick, setWaitlistFocusTick] = useState(0);
  const [infoModal, setInfoModal] = useState<LandingInfoModalType>(null);
  const { openDocument, openLegalCentre } = useLegal();

  const isWaitlist = launchMode === 'waitlist';

  const liveFeaturedOpportunities = useMemo(() => {
    const preferredIds = ['req-harrier', 'req-mark-x', 'req-demio'];
    const picked = preferredIds
      .map((id) => opportunities.find((o) => o.id === id))
      .filter((o): o is OpportunityRequest => Boolean(o));
    return picked.length >= 3 ? picked : opportunities.slice(0, 3);
  }, [opportunities]);

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToWaitlist = (role?: WaitlistUserType) => {
    if (role) setWaitlistRole(role);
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

  const handleRoleCardClick = (role: WaitlistUserType) => {
    if (isWaitlist) {
      scrollToWaitlist(role);
      return;
    }
    if (role === 'buyer') onStartFindCar();
    else if (role === 'seller') onStartSellCar();
    else onExploreOpportunities();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F3F5F8] text-[#0F1633] flex flex-col overflow-x-clip">
        {/* ==================================================================== */}
        {/* TOP NAVIGATION (3-ZONE CONTRACT)                                     */}
        {/* ==================================================================== */}
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E7EAF2]">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Brand Mark */}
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

            {/* Zone 2: Center Links (Desktop) */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-5 lg:gap-7 text-[13.5px] font-medium text-[#4C5570]"
            >
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="hover:text-[#0F1633] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('who-its-for')}
                className="hover:text-[#0F1633] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                For Buyers
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('who-its-for')}
                className="hover:text-[#0F1633] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                For Dealers &amp; Agents
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('who-its-for')}
                className="hover:text-[#0F1633] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                For Sellers
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('why-zavii')}
                className="hover:text-[#0F1633] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                About
              </button>
            </nav>

            {/* Zone 3: Single Primary Action + Mobile Hamburger */}
            <div className="flex items-center gap-3 shrink-0">
              <motion.button
                type="button"
                onClick={handlePrimaryHeaderCta}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="hidden md:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633]"
              >
                {isWaitlist ? 'Join the Waitlist' : 'Get Started'}
              </motion.button>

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

          {/* Mobile Compact Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="md:hidden border-t border-[#E7EAF2] bg-white px-4 py-4 space-y-2"
              >
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-[14px] font-medium text-[#0F1633] hover:bg-[#F3F5F8] cursor-pointer"
                >
                  How It Works
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('who-its-for')}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-[14px] font-medium text-[#0F1633] hover:bg-[#F3F5F8] cursor-pointer"
                >
                  For Buyers, Dealers &amp; Sellers
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('opportunities')}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-[14px] font-medium text-[#0F1633] hover:bg-[#F3F5F8] cursor-pointer"
                >
                  {isWaitlist ? 'Request Previews' : 'Featured Vehicle Requests'}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('why-zavii')}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-[14px] font-medium text-[#0F1633] hover:bg-[#F3F5F8] cursor-pointer"
                >
                  About Zavii
                </button>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handlePrimaryHeaderCta}
                    className="w-full h-11 rounded-full bg-[#0F1633] text-white text-[14px] font-semibold cursor-pointer"
                  >
                    {isWaitlist ? 'Join the Waitlist' : 'Get Started'}
                  </button>
                  {!isWaitlist && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenLogin();
                      }}
                      className="w-full h-11 rounded-full bg-white border border-[#DCE0EE] text-[#0F1633] text-[14px] font-medium cursor-pointer"
                    >
                      Sign in
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main id="top" className="flex-1">
          {/* ================================================================== */}
          {/* HERO SECTION                                                       */}
          {/* ================================================================== */}
          <section className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-16 pb-12 sm:pb-20 text-center">
            <motion.div
              variants={heroContainerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.p
                variants={heroItemVariants}
                className="text-[11.5px] font-semibold tracking-[0.08em] uppercase text-[#118C5B]"
              >
                THE SMARTER WAY TO BUY AND SELL CARS
              </motion.p>

              <h1 className="mt-4 mx-auto max-w-[820px] text-[36px] sm:text-[50px] lg:text-[58px] font-bold tracking-[-0.03em] leading-[1.08] text-[#0F1633] text-balance">
                <motion.span
                  custom={0}
                  variants={headlineClauseVariants}
                  className="inline-block"
                >
                  Looking for a car?
                </motion.span>{' '}
                <motion.span
                  custom={1}
                  variants={headlineClauseVariants}
                  className="inline-block"
                >
                  Or looking for{' '}
                  <span className="relative inline-block">
                    <span className="relative z-10">someone who is?</span>
                    {/* Hand-drawn mint highlight loop animating right as the second clause lands */}
                    <svg
                      viewBox="0 0 340 68"
                      fill="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-x-3 -inset-y-1.5 w-[calc(100%+1.5rem)] h-[calc(100%+0.75rem)] z-0"
                    >
                      <motion.path
                        d="M 18 39 C 10 17, 92 6, 178 8 C 272 10, 330 22, 326 40 C 322 57, 240 63, 152 61 C 62 59, 24 50, 26 32"
                        stroke="#66F7C2"
                        strokeWidth="5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.85, delay: 0.42, ease: EASE_OUT_EXPO }}
                      />
                    </svg>
                  </span>
                </motion.span>
              </h1>

              <motion.p
                variants={heroItemVariants}
                className="mt-5 mx-auto max-w-[610px] text-[15px] sm:text-[17px] text-[#4C5570] leading-relaxed"
              >
                Zavii brings car buyers, sellers and dealers together. Find cars wanted by buyers, put forward vehicles for sale and connect with people ready to make a deal.
              </motion.p>

              {/* Centered Dual Pill Buttons */}
              <motion.div
                variants={heroItemVariants}
                className="mt-7 flex flex-wrap items-center justify-center gap-3"
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                  onClick={() =>
                    isWaitlist ? scrollToWaitlist('buyer') : onExploreOpportunities()
                  }
                  className="h-12 px-7 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[14px] font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633]"
                >
                  {isWaitlist ? 'Join the Waitlist' : 'Explore Zavii'}
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                  onClick={() =>
                    isWaitlist
                      ? scrollToWaitlist('agent')
                      : scrollToSection('how-it-works')
                  }
                  className="h-12 px-7 rounded-full bg-white hover:bg-[#F8F9FC] border border-[#DCE0EE] text-[#0F1633] text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633]"
                >
                  {isWaitlist ? 'Be an Early Agent' : 'How It Works'}
                </motion.button>
              </motion.div>
            </motion.div>

            {!isWaitlist && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-[#4C5570]">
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
                  onClick={onOpenLogin}
                  className="hover:text-[#0F1633] font-semibold text-[#0F1633] cursor-pointer"
                >
                  Sign in
                </button>
              </div>
            )}

            {/* Central Product Visual & Floating Cards */}
            <HeroShowcase
              launchMode={launchMode}
              onQuickAction={() =>
                isWaitlist ? scrollToWaitlist() : onExploreOpportunities()
              }
            />
          </section>

          {/* ================================================================== */}
          {/* HOW IT WORKS                                                       */}
          {/* ================================================================== */}
          <section
            id="how-it-works"
            aria-labelledby="how-heading"
            className="border-t border-[#E7EAF2] bg-white"
          >
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                className="max-w-2xl"
              >
                <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#118C5B]">
                  Request · Offer · Connection
                </p>
                <h2
                  id="how-heading"
                  className="mt-2 text-[28px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633] text-balance"
                >
                  Good connections make good deals.
                </h2>
              </motion.div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5 relative">
                {[
                  {
                    step: '01',
                    title: "Find What's Needed",
                    description:
                      "Buyers post the cars they're looking for. Sellers can also post vehicles they want to sell.",
                    accent: false,
                  },
                  {
                    step: '02',
                    title: 'Put Forward a Deal',
                    description:
                      'Dealers and agents browse requests and put forward vehicles or sourcing options that match.',
                    accent: true,
                  },
                  {
                    step: '03',
                    title: 'Connect and Close',
                    description:
                      'Once an offer is accepted, both parties can connect and arrange the next steps.',
                    accent: false,
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.1,
                      ease: EASE_OUT_EXPO,
                    }}
                    whileHover={{ y: -4, transition: { duration: 0.18 } }}
                    className={`relative rounded-[22px] p-6 sm:p-7 border transition-colors ${
                      item.accent
                        ? 'bg-[#0F1633] text-white border-[#0F1633] shadow-[0_14px_32px_rgba(15,22,51,0.12)]'
                        : 'bg-[#F3F5F8] text-[#0F1633] border-[#E7EAF2]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[13px] font-bold tabular-nums ${
                          item.accent ? 'text-[#66F7C2]' : 'text-[#118C5B]'
                        }`}
                      >
                        {item.step}
                      </span>
                      {idx < 2 && (
                        <motion.div
                          aria-hidden="true"
                          animate={{ x: [0, 4, 0] }}
                          transition={{
                            duration: 2.2,
                            delay: idx * 0.4,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                          className="hidden md:block"
                        >
                          <ArrowRight
                            className={`w-4 h-4 ${
                              item.accent ? 'text-[#66F7C2]' : 'text-[#8E95A8]'
                            }`}
                          />
                        </motion.div>
                      )}
                    </div>
                    <h3 className="mt-5 text-[20px] font-bold tracking-tight">
                      {item.title}
                    </h3>
                    <p
                      className={`mt-2.5 text-[14.5px] leading-relaxed ${
                        item.accent ? 'text-white/75' : 'text-[#4C5570]'
                      }`}
                    >
                      {item.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================== */}
          {/* WHO IS ZAVII FOR? (BUYERS / DEALERS & AGENTS / SELLERS)            */}
          {/* ================================================================== */}
          <section
            id="who-its-for"
            aria-labelledby="who-heading"
            className="border-t border-[#E7EAF2] bg-[#F3F5F8]"
          >
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                className="max-w-2xl"
              >
                <p className="text-[12.5px] font-medium text-[#4C5570]">
                  Built for Zambia&apos;s car market
                </p>
                <h2
                  id="who-heading"
                  className="mt-2 text-[28px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633] text-balance"
                >
                  Who is Zavii for?
                </h2>
              </motion.div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Buyers */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: 0, ease: EASE_OUT_EXPO }}
                  whileHover={{ y: -4, transition: { duration: 0.18 } }}
                  className="rounded-[22px] bg-white border border-[#E7EAF2] p-6 sm:p-7 flex flex-col justify-between shadow-[0_2px_10px_rgba(15,22,51,0.03)]"
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-[#E8FAF3] text-[#118C5B] flex items-center justify-center">
                      <Car className="w-5 h-5" strokeWidth={1.9} />
                    </div>
                    <div className="mt-5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#118C5B]">
                      Buyers
                    </div>
                    <h3 className="mt-1.5 text-[20px] font-bold text-[#0F1633] leading-snug">
                      Looking for a car?
                    </h3>
                    <p className="mt-2.5 text-[14.5px] text-[#4C5570] leading-relaxed">
                      Post your budget, preferred model and location. Connect with dealers and agents who can help you find the right vehicle.
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleRoleCardClick('buyer')}
                    className="mt-7 h-11 px-5 rounded-full bg-[#F3F5F8] hover:bg-[#66F7C2] text-[#0F1633] text-[13.5px] font-semibold inline-flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <span>Find a Car</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </motion.div>

                {/* Dealers & Agents */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
                  whileHover={{ y: -4, transition: { duration: 0.18 } }}
                  className="rounded-[22px] bg-white border border-[#E7EAF2] p-6 sm:p-7 flex flex-col justify-between shadow-[0_2px_10px_rgba(15,22,51,0.03)]"
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-[#0F1633] text-[#66F7C2] flex items-center justify-center">
                      <Briefcase className="w-5 h-5" strokeWidth={1.9} />
                    </div>
                    <div className="mt-5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#0F1633]">
                      Dealers &amp; Agents
                    </div>
                    <h3 className="mt-1.5 text-[20px] font-bold text-[#0F1633] leading-snug">
                      Find buyers for the cars you can source.
                    </h3>
                    <p className="mt-2.5 text-[14.5px] text-[#4C5570] leading-relaxed">
                      See what buyers are looking for, respond to requests and earn commission on successful deals.
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleRoleCardClick('agent')}
                    className="mt-7 h-11 px-5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold inline-flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <span>Find Buyers</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </motion.div>

                {/* Sellers */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: 0.16, ease: EASE_OUT_EXPO }}
                  whileHover={{ y: -4, transition: { duration: 0.18 } }}
                  className="rounded-[22px] bg-white border border-[#E7EAF2] p-6 sm:p-7 flex flex-col justify-between shadow-[0_2px_10px_rgba(15,22,51,0.03)]"
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-[#EEF0F6] text-[#0F1633] flex items-center justify-center">
                      <Tag className="w-5 h-5" strokeWidth={1.9} />
                    </div>
                    <div className="mt-5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#4C5570]">
                      Sellers
                    </div>
                    <h3 className="mt-1.5 text-[20px] font-bold text-[#0F1633] leading-snug">
                      Looking to sell your car?
                    </h3>
                    <p className="mt-2.5 text-[14.5px] text-[#4C5570] leading-relaxed">
                      Put your vehicle forward and connect with interested buyers or agents who can help you find the right buyer.
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleRoleCardClick('seller')}
                    className="mt-7 h-11 px-5 rounded-full bg-[#F3F5F8] hover:bg-[#66F7C2] text-[#0F1633] text-[13.5px] font-semibold inline-flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <span>Sell Your Car</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </motion.div>
              </div>
            </div>
          </section>

          {/* ================================================================== */}
          {/* FEATURED VEHICLE REQUESTS                                          */}
          {/* ================================================================== */}
          <section
            id="opportunities"
            aria-labelledby="featured-opps-heading"
            className="border-t border-[#E7EAF2] bg-white"
          >
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                className="flex flex-col md:flex-row md:items-end justify-between gap-4"
              >
                <div>
                  <p className="text-[12.5px] font-medium text-[#4C5570]">
                    {isWaitlist
                      ? 'Illustrative previews · Example vehicle requests'
                      : 'Active vehicle requests · Zambia'}
                  </p>
                  <h2
                    id="featured-opps-heading"
                    className="mt-2 text-[28px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633] text-balance"
                  >
                    Someone is already looking for the car you can find.
                  </h2>
                  <p className="mt-2 text-[14.5px] text-[#4C5570] max-w-xl">
                    {isWaitlist
                      ? 'These illustrative previews show how buyer budgets, locations, and agent commissions appear inside Zavii.'
                      : 'Browse real buyer requests and seller mandates currently open across Lusaka and Zambia.'}
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    isWaitlist ? scrollToWaitlist('agent') : onExploreOpportunities()
                  }
                  className="h-11 px-6 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 whitespace-nowrap self-start md:self-auto transition-colors cursor-pointer"
                >
                  Explore Requests
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </motion.div>

              <div className="mt-9 grid grid-cols-1 lg:grid-cols-3 gap-5">
                {isWaitlist
                  ? WAITLIST_PREVIEWS.map((preview, idx) => (
                      <motion.div
                        key={preview.id}
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.45,
                          delay: idx * 0.08,
                          ease: EASE_OUT_EXPO,
                        }}
                        whileHover={{ y: -4, transition: { duration: 0.18 } }}
                      >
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
                  : liveFeaturedOpportunities.map((opp, idx) => {
                      const isSeller = opp.direction === 'seller';
                      return (
                        <motion.div
                          key={opp.id}
                          initial={{ opacity: 0, y: 18 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{
                            duration: 0.45,
                            delay: idx * 0.08,
                            ease: EASE_OUT_EXPO,
                          }}
                          whileHover={{ y: -4, transition: { duration: 0.18 } }}
                        >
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
              </div>
            </div>
          </section>

          {/* ================================================================== */}
          {/* WHY ZAVII?                                                         */}
          {/* ================================================================== */}
          <section
            id="why-zavii"
            aria-labelledby="why-heading"
            className="border-t border-[#E7EAF2] bg-[#F3F5F8]"
          >
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-10 lg:gap-16 items-start">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              >
                <p className="text-[12.5px] font-medium text-[#4C5570]">
                  Why Zavii?
                </p>
                <h2
                  id="why-heading"
                  className="mt-2 text-[28px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0F1633] text-balance"
                >
                  Less searching. More opportunities.
                </h2>
                <p className="mt-4 text-[15px] text-[#4C5570] leading-relaxed">
                  Zavii is not a car dealership or classifieds board. It gives car buyers, sellers, dealers, and independent vehicle sourcers a clear way to put forward deals, agree on commission, and move towards a successful sale.
                </p>
              </motion.div>

              <div className="divide-y divide-[#DCE0EE] border-t border-b border-[#DCE0EE]">
                {[
                  {
                    title: 'Know what buyers want',
                    detail:
                      'See requests from people actively looking for specific vehicles.',
                  },
                  {
                    title: 'Put your connections to work',
                    detail:
                      'Have access to a vehicle or know someone selling? Put it forward.',
                  },
                  {
                    title: 'Agree on the commission',
                    detail:
                      'Understand the proposed commission before proceeding.',
                  },
                  {
                    title: 'Keep track of your deals',
                    detail:
                      'Manage your offers and accepted connections in one place.',
                  },
                ].map((benefit, idx) => (
                  <motion.div
                    key={benefit.title}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.42,
                      delay: idx * 0.08,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="py-5 flex items-start gap-4"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#66F7C2] text-[#0F1633] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </span>
                    <div>
                      <h3 className="text-[16px] font-semibold text-[#0F1633]">
                        {benefit.title}
                      </h3>
                      <p className="mt-1 text-[13.5px] text-[#4C5570] leading-relaxed">
                        {benefit.detail}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================== */}
          {/* CONVERSION SECTION: WAITLIST MODE vs LIVE MODE                     */}
          {/* ================================================================== */}
          {isWaitlist ? (
            <WaitlistSection
              preselectedRole={waitlistRole}
              focusTrigger={waitlistFocusTick}
            />
          ) : (
            <section
              aria-labelledby="live-cta-heading"
              className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20"
            >
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                className="rounded-[28px] bg-[#0F1633] text-white p-7 sm:p-11 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
              >
                <div className="max-w-xl">
                  <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#66F7C2]">
                    FIND CARS. FIND BUYERS. MAKE DEALS.
                  </p>
                  <h2
                    id="live-cta-heading"
                    className="mt-2 text-[28px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.14] text-balance"
                  >
                    Ready to find your next buyer or vehicle?
                  </h2>
                  <p className="mt-3 text-[15px] text-white/75 leading-relaxed">
                    Browse active vehicle requests without signing up, post the car you&apos;re looking for, or put a vehicle forward for sale.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={onExploreOpportunities}
                    className="h-12 px-6 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[14px] font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
                  >
                    Explore Requests
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                  <button
                    type="button"
                    onClick={onStartFindCar}
                    className="h-12 px-5 rounded-full bg-white/10 hover:bg-white/15 text-white text-[13.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
                  >
                    Find a Car
                  </button>
                  <button
                    type="button"
                    onClick={onStartSellCar}
                    className="h-12 px-5 rounded-full bg-white/10 hover:bg-white/15 text-white text-[13.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
                  >
                    Sell Your Car
                  </button>
                  <button
                    type="button"
                    onClick={onStartAgentApply}
                    className="h-12 px-5 rounded-full border border-white/25 hover:border-white/50 text-white text-[13.5px] font-medium whitespace-nowrap transition-colors cursor-pointer"
                  >
                    Register as Agent
                  </button>
                </div>
              </motion.div>
            </section>
          )}
        </main>

        {/* ==================================================================== */}
        {/* FOOTER                                                               */}
        {/* ==================================================================== */}
        <footer className="border-t border-[#E7EAF2] bg-white text-[#0F1633]">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-14">
            <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-8 pb-10 border-b border-[#EEF0F6]">
              <div>
                <ZaviiLogo size="sm" />
                <p className="mt-3.5 text-[13.5px] text-[#5C647A] leading-relaxed max-w-xs">
                  Zavii connects car buyers, sellers, dealers, and independent vehicle agents across Zambia.
                </p>
                <p className="mt-3 text-[12px] font-semibold text-[#0F1633] tracking-wide">
                  FIND CARS. FIND BUYERS. MAKE DEALS.
                </p>
              </div>

              <div>
                <h3 className="text-[12.5px] font-semibold text-[#0F1633] mb-3">
                  Platform
                </h3>
                <ul className="space-y-2.5 text-[13px] text-[#5C647A]">
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('how-it-works')}
                      className="hover:text-[#0F1633] cursor-pointer"
                    >
                      How It Works
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleRoleCardClick('buyer')}
                      className="hover:text-[#0F1633] cursor-pointer"
                    >
                      Buyers
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleRoleCardClick('agent')}
                      className="hover:text-[#0F1633] cursor-pointer"
                    >
                      Dealers &amp; Agents
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleRoleCardClick('seller')}
                      className="hover:text-[#0F1633] cursor-pointer"
                    >
                      Sellers
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[12.5px] font-semibold text-[#0F1633] mb-3">
                  Support &amp; Legal
                </h3>
                <ul className="space-y-2 text-[13px] text-[#5C647A]">
                  <li>
                    <button
                      type="button"
                      onClick={() => setInfoModal('contact')}
                      className="hover:text-[#0F1633] cursor-pointer"
                    >
                      Contact
                    </button>
                  </li>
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
                      className="text-[#118C5B] font-medium hover:underline cursor-pointer"
                    >
                      Legal &amp; Compliance Admin
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[12px] text-[#6E758A]">
              <div>
                © {new Date().getFullYear()} Zavii · Zambia · ZMW ·{' '}
                <span className="text-[#8E95A8]">
                  Draft legal documents provided for qualified Zambian legal review
                </span>
              </div>

              {/* Configurable Operating Mode Switcher for previewing Waitlist vs Live */}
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
        </footer>

        <LandingModals modal={infoModal} onClose={() => setInfoModal(null)} />
      </div>
    </MotionConfig>
  );
};
