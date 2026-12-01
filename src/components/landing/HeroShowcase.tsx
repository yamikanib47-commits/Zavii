import React from 'react';
import { motion, Variants } from 'motion/react';
import { ArrowUpRight, Car, MapPin, ShieldCheck, Tag } from 'lucide-react';
import { LaunchMode } from '../../config/launchConfig';
import { LANDING_IMAGES } from './landingAssets';

interface HeroShowcaseProps {
  launchMode: LaunchMode;
  onQuickAction: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const floatingContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.35,
    },
  },
};

const floatingCardVariants: Variants = {
  hidden: (offsetX: number) => ({
    opacity: 0,
    x: offsetX,
    y: 16,
    scale: 0.94,
  }),
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.62,
      ease: EASE_OUT_EXPO,
    },
  },
};

const tileGridVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.2,
    },
  },
};

const tileItemVariants: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.48,
      ease: EASE_OUT_EXPO,
    },
  },
};

const SIDE_TILES = [
  {
    id: 'tile-buyer',
    src: LANDING_IMAGES.personBuyer2,
    alt: 'Car buyer Mutale smiling in Lusaka',
    caption: 'Mutale · Buyer',
  },
  {
    id: 'tile-vehicle',
    src: LANDING_IMAGES.heroSideSuv,
    alt: 'Pearl white SUV available to inspect',
    caption: '2016 Harrier',
  },
  {
    id: 'tile-dealer',
    src: LANDING_IMAGES.personDealer3,
    alt: 'Dealership partner Bwalya on yard',
    caption: 'Bwalya · Dealer',
  },
  {
    id: 'tile-seller',
    src: LANDING_IMAGES.personSeller4,
    alt: 'Private seller Kabwe in Lusaka',
    caption: 'Kabwe · Seller',
  },
];

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  launchMode,
  onQuickAction,
}) => {
  return (
    <div className="relative mx-auto mt-10 sm:mt-12 max-w-[940px]">
      {/* Main Framed Visual Container (mirrors the template centerpiece) */}
      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, delay: 0.12, ease: EASE_OUT_EXPO }}
        className="relative rounded-[26px] bg-white border border-[#E2E6F0] p-2.5 sm:p-3.5 shadow-[0_24px_64px_rgba(15,22,51,0.10)]"
      >
        <div className="grid grid-cols-1 md:grid-cols-[1fr_190px] lg:grid-cols-[1fr_210px] gap-2.5 sm:gap-3">
          {/* Primary Hero Scene + Zavii App Overlay Bar */}
          <div className="relative rounded-[18px] overflow-hidden bg-[#0F1633] aspect-[16/10] sm:aspect-[16/10] md:aspect-auto md:min-h-[380px] lg:min-h-[420px]">
            <img
              src={LANDING_IMAGES.heroDealer}
              alt="Zavii automotive specialist standing next to a silver SUV in Lusaka"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F1633]/80 via-[#0F1633]/10 to-[#0F1633]/25"
            />

            {/* Clean Top-Left Participant Attribution */}
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 text-left">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F1633]/65 backdrop-blur-md px-2.5 py-1 text-[11.5px] font-medium text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-[#66F7C2]" />
                Chanda M. · Lusaka Dealer
              </span>
            </div>

            {/* Bottom Zavii App Action Dock (mirrors the video control dock in the template) */}
            <div className="absolute bottom-3 inset-x-3 sm:bottom-4 sm:inset-x-4 flex justify-center">
              <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-[#0F1633]/80 backdrop-blur-md border border-white/15 px-2.5 py-1.5 sm:px-3.5 sm:py-2 shadow-lg">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-white text-[11.5px] font-medium whitespace-nowrap">
                  <Car className="w-3.5 h-3.5 text-[#66F7C2]" />
                  Harrier Wanted
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-white text-[11.5px] font-medium tabular-nums whitespace-nowrap">
                  K235,000
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-[#66F7C2] text-[11.5px] font-semibold tabular-nums whitespace-nowrap">
                  <Tag className="w-3 h-3" />
                  K6,500 fee
                </span>
                <button
                  type="button"
                  onClick={onQuickAction}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] text-[11.5px] font-bold whitespace-nowrap transition-colors cursor-pointer"
                >
                  {launchMode === 'waitlist' ? 'Join Waitlist' : 'View Request'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Vertical Stack (4 participant / vehicle tiles) */}
          <motion.div
            layout
            variants={tileGridVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-4 md:grid-cols-1 gap-2 sm:gap-2.5"
          >
            {SIDE_TILES.map((tile) => (
              <motion.div
                key={tile.id}
                layout
                variants={tileItemVariants}
                className="relative rounded-[14px] overflow-hidden bg-[#E7EAF2] aspect-square md:aspect-auto md:flex-1 min-h-[72px] md:min-h-[90px]"
              >
                <img
                  src={tile.src}
                  alt={tile.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F1633]/75 via-transparent to-transparent"
                />
                <span className="hidden sm:block absolute bottom-1.5 left-2 right-2 text-left text-[10.5px] font-medium text-white truncate">
                  {tile.caption}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* FLOATING EDGE CARDS (mirrors the template's tilted edge overlays) */}
      <motion.div
        layout
        variants={floatingContainerVariants}
        initial="hidden"
        animate="visible"
        className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 lg:mt-0 lg:block"
      >
        {/* Left Floating Card: App Request + Car Thumbnail */}
        <motion.div
          custom={-18}
          variants={floatingCardVariants}
          className="lg:absolute lg:-left-12 lg:top-20 lg:w-[218px]"
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            whileHover={{ y: -7, scale: 1.02, transition: { duration: 0.18 } }}
            className="rounded-[18px] bg-white border border-[#E2E6F0] p-2 shadow-[0_16px_38px_rgba(15,22,51,0.13)] lg:-rotate-3 text-left"
          >
            <div className="relative h-24 rounded-[12px] overflow-hidden bg-[#E7EAF2]">
              <img
                src={LANDING_IMAGES.heroSideSuv}
                alt="Pearl white Toyota Harrier ready in Lusaka"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F1633]/70 via-transparent to-transparent"
              />
              <span className="absolute bottom-2 left-2.5 text-[11px] font-semibold text-white">
                Toyota Harrier Wanted
              </span>
            </div>
            <div className="px-1.5 pt-2 pb-1 flex items-center justify-between text-[11.5px]">
              <span className="font-bold text-[#0F1633] tabular-nums">K235,000</span>
              <span className="inline-flex items-center gap-1 text-[#4C5570]">
                <MapPin className="w-3 h-3 text-[#0E7A50]" />
                Lusaka
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* Bottom-Right Floating Chat / Offer Bubble */}
        <motion.div
          custom={18}
          variants={floatingCardVariants}
          className="lg:absolute lg:-right-10 lg:bottom-8 lg:w-[248px]"
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 6.1, delay: 0.8, repeat: Infinity, ease: 'easeInOut' }}
            whileHover={{ y: -7, scale: 1.02, transition: { duration: 0.18 } }}
            className="rounded-[18px] bg-white border border-[#E2E6F0] p-3.5 shadow-[0_16px_38px_rgba(15,22,51,0.13)] lg:rotate-2 text-left"
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-5 h-5 rounded-full bg-[#66F7C2] text-[#0F1633] flex items-center justify-center text-[10px] font-extrabold">
                Z
              </span>
              <span className="text-[11px] font-semibold text-[#0E7A50]">
                New agent offer
              </span>
              <span aria-hidden="true" className="text-[#CBD1E1]">
                ·
              </span>
              <span className="text-[11px] text-[#6E758A] tabular-nums">K6,500 fee</span>
            </div>
            <p className="text-[12.5px] leading-snug text-[#0F1633] font-medium">
              &ldquo;Hey, we have a clean 2016 Harrier in Roma matching your K235,000 budget.&rdquo;
            </p>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};
