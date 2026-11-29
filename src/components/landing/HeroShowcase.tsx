import React, { useState } from 'react';
import { motion, Variants } from 'motion/react';
import { Car, MapPin, Search, ShieldCheck, Tag } from 'lucide-react';
import { ZaviiLogo } from '../ZaviiLogo';
import { CategoryIllustration } from '../CategoryIllustration';
import { LaunchMode } from '../../config/launchConfig';
import { CarCategory } from '../../types/leads';

interface HeroShowcaseProps {
  launchMode: LaunchMode;
  onQuickAction: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const floatingCardsContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.38,
    },
  },
};

const floatingCardVariants: Variants = {
  hidden: (offsetX: number) => ({
    opacity: 0,
    x: offsetX,
    y: 22,
    scale: 0.94,
    filter: 'blur(4px)',
  }),
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.65,
      ease: EASE_OUT_EXPO,
    },
  },
};

const PREVIEW_CATEGORIES: Array<{ id: CarCategory; label: string; sampleTitle: string; sampleBudget: string }> = [
  { id: 'all', label: 'All cars', sampleTitle: 'Toyota Harrier Wanted', sampleBudget: 'K235,000' },
  { id: 'sedan', label: 'Sedan', sampleTitle: 'Toyota Mark X Wanted', sampleBudget: 'K145,000' },
  { id: 'hatchback', label: 'Hatchback', sampleTitle: 'Mazda Demio Wanted', sampleBudget: 'K88,000' },
  { id: 'suv', label: 'SUV', sampleTitle: 'Toyota Harrier Wanted', sampleBudget: 'K235,000' },
  { id: 'pickup', label: 'Pickup', sampleTitle: 'Toyota Hilux Wanted', sampleBudget: 'K350,000' },
];

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  launchMode,
  onQuickAction,
}) => {
  const [previewCategory, setPreviewCategory] = useState<CarCategory>('suv');
  const activePreview =
    PREVIEW_CATEGORIES.find((c) => c.id === previewCategory) || PREVIEW_CATEGORIES[3];

  return (
    <div className="relative mx-auto mt-10 sm:mt-14 max-w-[1040px]">
      {/* Subtle decorative mint curves drawing smoothly */}
      <svg
        viewBox="0 0 1120 480"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -top-8 w-[calc(100%+3rem)] h-[calc(100%+4rem)] hidden sm:block"
      >
        <motion.path
          d="M -30 330 C 120 430, 320 445, 510 385"
          stroke="#66F7C2"
          strokeWidth="6"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.95, delay: 0.15, ease: EASE_OUT_EXPO }}
        />
        <motion.path
          d="M 740 86 C 910 35, 1045 85, 1140 215"
          stroke="#66F7C2"
          strokeWidth="6"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.95, delay: 0.3, ease: EASE_OUT_EXPO }}
        />
      </svg>

      {/* Main Centered Visual + Floating Cards */}
      <div className="relative mx-auto max-w-[780px]">
        {/* Central Zavii Application Visual */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.1, ease: EASE_OUT_EXPO }}
          className="relative rounded-[28px] bg-[#0F1633] p-4 sm:p-6 md:p-8 shadow-[0_24px_60px_rgba(15,22,51,0.16)] overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 w-72 h-72 rounded-full bg-[#66F7C2]/15 blur-3xl"
          />

          <div className="relative rounded-[22px] bg-[#F3F5F8] text-[#0F1633] p-4 sm:p-5 border border-white/10">
            {/* Showcase App Top Row */}
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#E7EAF2]">
              <ZaviiLogo size="sm" />
              <div className="flex items-center gap-3 text-[12px] font-medium text-[#4C5570]">
                <span className="inline-flex items-center gap-1 text-[#0F1633]">
                  <MapPin className="w-3.5 h-3.5 text-[#118C5B]" />
                  Lusaka, Zambia
                </span>
                <span aria-hidden="true" className="text-[#C4C8D6]">
                  ·
                </span>
                <span className="text-[#4C5570]">ZMW</span>
              </div>
            </div>

            {/* Compact Dark Search Summary Bar inside App Preview */}
            <div className="mt-3.5 rounded-[16px] bg-[#0F1633] text-white px-4 py-3 flex items-center justify-between gap-3">
              <div className="grid grid-cols-3 gap-3 flex-1 min-w-0 text-left">
                <div className="min-w-0">
                  <div className="text-[9.5px] uppercase tracking-[0.06em] text-white/55">
                    Location
                  </div>
                  <div className="text-[12.5px] sm:text-[13.5px] font-medium truncate mt-0.5">
                    Lusaka
                  </div>
                </div>
                <div className="border-l border-white/15 pl-3 min-w-0">
                  <div className="text-[9.5px] uppercase tracking-[0.06em] text-white/55">
                    Cars wanted
                  </div>
                  <div className="text-[12.5px] sm:text-[13.5px] font-medium truncate mt-0.5">
                    {activePreview.sampleTitle.replace(' Wanted', '')}
                  </div>
                </div>
                <div className="border-l border-white/15 pl-3 min-w-0">
                  <div className="text-[9.5px] uppercase tracking-[0.06em] text-white/55">
                    Budget
                  </div>
                  <div className="text-[12.5px] sm:text-[13.5px] font-medium tabular-nums truncate mt-0.5">
                    {activePreview.sampleBudget}
                  </div>
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-full bg-[#66F7C2] text-[#0F1633] text-[11px] font-semibold whitespace-nowrap shrink-0">
                Cars wanted
              </span>
            </div>

            {/* Interactive Circular Category Preview Strip */}
            <div className="mt-4 flex items-center justify-between gap-2 overflow-hidden">
              {PREVIEW_CATEGORIES.map((cat) => {
                const isActive = previewCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setPreviewCategory(cat.id)}
                    className="flex flex-col items-center gap-1 flex-1 min-w-0 cursor-pointer group"
                  >
                    <motion.span
                      whileHover={{ scale: 1.07 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                      className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-colors ${
                        isActive
                          ? 'bg-[#66F7C2] ring-2 ring-[#0F1633]'
                          : 'bg-[#E6E8F0] group-hover:bg-[#DCE0EE]'
                      }`}
                    >
                      <CategoryIllustration category={cat.id} className="w-8 h-5 sm:w-9 sm:h-5" />
                    </motion.span>
                    <span
                      className={`text-[10.5px] truncate ${
                        isActive ? 'font-semibold text-[#0F1633]' : 'text-[#5C647A]'
                      }`}
                    >
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Request Card Inside Product Preview */}
            <motion.div
              key={activePreview.id}
              initial={{ opacity: 0.7, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              className="mt-4 rounded-[18px] bg-white border border-[#E6E8F0] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Car className="w-4 h-4 text-[#0F1633] shrink-0" strokeWidth={1.9} />
                  <span className="text-[13.5px] font-semibold text-[#0F1633] truncate">
                    {activePreview.sampleTitle}
                  </span>
                </div>
                <span className="text-[11.5px] font-semibold text-[#118C5B] tabular-nums whitespace-nowrap">
                  K6,500 commission
                </span>
              </div>

              <div className="mt-3.5 grid grid-cols-3 items-center gap-2">
                <div>
                  <div className="text-[19px] sm:text-[22px] font-semibold tracking-tight text-[#0F1633] tabular-nums">
                    {activePreview.sampleBudget}
                  </div>
                  <div className="text-[11px] text-[#6E758A]">Buyer&apos;s budget · 2015+</div>
                </div>
                <div className="flex flex-col items-center justify-center">
                  <svg viewBox="0 0 110 24" fill="none" className="w-24 h-6" aria-hidden="true">
                    <motion.path
                      d="M6 20 Q 55 0 104 20"
                      stroke="#B8C0D4"
                      strokeWidth="1.3"
                      strokeDasharray="3 3"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                    />
                  </svg>
                  <span className="text-[10.5px] font-medium text-[#4C5570] -mt-1">
                    Request → Offer
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-[19px] sm:text-[22px] font-semibold tracking-tight text-[#0F1633] tabular-nums">
                    Lusaka
                  </div>
                  <div className="text-[11px] text-[#6E758A]">Roma · 7 days</div>
                </div>
              </div>

              <div className="mt-3.5 pt-3 border-t border-[#F0F2F7] flex items-center justify-between text-[11.5px] text-[#4C5570]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F1633]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#118C5B]" />
                  Verified buyer request
                </span>
                <span className="font-medium text-[#0F1633]">On successful sale</span>
              </div>
            </motion.div>

            {/* Bottom-center interactive search bar */}
            <div className="mt-4 flex justify-center">
              <motion.button
                type="button"
                onClick={onQuickAction}
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                className="w-full max-w-[380px] rounded-full bg-white border border-[#DCE0EE] hover:border-[#0F1633] shadow-[0_6px_18px_rgba(15,22,51,0.08)] px-4 py-2.5 flex items-center gap-2.5 text-left transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4 text-[#0F1633] shrink-0" />
                <span className="text-[12.5px] text-[#5C647A] truncate flex-1">
                  {launchMode === 'waitlist'
                    ? 'Cars wanted: Harrier, Mark X, Demio...'
                    : 'Browse cars wanted & cars for sale...'}
                </span>
                <span className="text-[11px] font-semibold text-[#0F1633] whitespace-nowrap">
                  {launchMode === 'waitlist' ? 'Join waitlist' : 'Explore'}
                </span>
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* FLOATING INFORMATION CARDS WITH STAGGERED REVEAL, LEVITATION & HOVER LIFT */}
        <motion.div
          variants={floatingCardsContainerVariants}
          initial="hidden"
          animate="visible"
          className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 lg:mt-0 lg:block"
        >
          {/* CARD 1: Toyota Harrier Wanted */}
          <motion.div
            custom={-18}
            variants={floatingCardVariants}
            className="lg:absolute lg:-left-16 lg:top-16 lg:w-[228px]"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.18 } }}
              className="rounded-[20px] bg-white border border-[#E6E8F0] shadow-[0_14px_34px_rgba(15,22,51,0.09)] p-4 text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-[#F3F5FA] flex items-center justify-center mb-3">
                <Car className="w-4 h-4 text-[#0F1633]" strokeWidth={1.9} />
              </div>
              <div className="text-[14px] font-semibold text-[#0F1633] leading-snug">
                Toyota Harrier Wanted
              </div>
              <div className="mt-2 space-y-1 text-[12px] text-[#5C647A] tabular-nums">
                <div>
                  Budget: <span className="font-semibold text-[#0F1633]">K235,000</span>
                </div>
                <div>
                  Location: <span className="font-medium text-[#0F1633]">Lusaka</span>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* CARD 2: Honda Fit for Sale */}
          <motion.div
            custom={18}
            variants={floatingCardVariants}
            className="lg:absolute lg:-right-14 lg:top-10 lg:w-[222px]"
          >
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 6.2, delay: 0.8, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.18 } }}
              className="rounded-[20px] bg-white border border-[#E6E8F0] shadow-[0_14px_34px_rgba(15,22,51,0.09)] p-4 text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-[#E8FAF3] flex items-center justify-center mb-3">
                <Tag className="w-4 h-4 text-[#118C5B]" strokeWidth={1.9} />
              </div>
              <div className="text-[14px] font-semibold text-[#0F1633] leading-snug">
                Honda Fit for Sale
              </div>
              <div className="mt-2 space-y-1 text-[12px] text-[#5C647A] tabular-nums">
                <div>
                  Asking Price: <span className="font-semibold text-[#0F1633]">K95,000</span>
                </div>
                <div>
                  Location: <span className="font-medium text-[#0F1633]">Lusaka</span>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* CARD 3: Commission Available */}
          <motion.div
            custom={18}
            variants={floatingCardVariants}
            className="lg:absolute lg:-right-16 lg:bottom-10 lg:w-[228px]"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 5.8, delay: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.18 } }}
              className="rounded-[20px] bg-white border border-[#E6E8F0] shadow-[0_14px_34px_rgba(15,22,51,0.09)] p-4 text-left"
            >
              <div className="text-[11.5px] font-medium text-[#5C647A]">
                Commission Available
              </div>
              <div className="mt-1 text-[26px] font-bold tracking-tight text-[#0F1633] tabular-nums">
                K6,500
              </div>
              <div className="mt-1 text-[12px] text-[#118C5B] font-medium">
                On successful completion.
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};
