import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, HelpCircle, Sparkles, X } from 'lucide-react';
import { CONTEXTUAL_HELP_TOPICS, TOUR_DEFINITIONS } from './tourDefinitions';
import { ContextualHelpTopicId, TourId } from './tourTypes';

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleTarget(selector: string): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const parts = selector
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const part of parts) {
    try {
      const nodes = document.querySelectorAll<HTMLElement>(part);
      for (const el of Array.from(nodes)) {
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          return el;
        }
      }
    } catch {
      // Ignore malformed selectors gracefully
    }
  }
  return null;
}

interface GuidedTutorialProps {
  tourId: TourId | null;
  stepIndex: number;
  onStepChange: (nextIndex: number) => void;
  onRequestTabSwitch?: (requiredTab: string) => void;
  onComplete: (tourId: TourId) => void;
  onSkip: (tourId: TourId) => void;
}

export const GuidedTutorial: React.FC<GuidedTutorialProps> = ({
  tourId,
  stepIndex,
  onStepChange,
  onRequestTabSwitch,
  onComplete,
  onSkip,
}) => {
  const definition = tourId ? TOUR_DEFINITIONS[tourId] : null;
  const totalSteps = definition?.steps.length ?? 0;
  const safeIndex = Math.max(0, Math.min(stepIndex, Math.max(0, totalSteps - 1)));
  const currentStep = definition ? definition.steps[safeIndex] : null;

  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  });

  // Switch background tab smoothly when a step needs a specific view mounted
  useEffect(() => {
    if (!currentStep?.requiredTab || !onRequestTabSwitch) return;
    onRequestTabSwitch(currentStep.requiredTab);
  }, [currentStep?.id, currentStep?.requiredTab, onRequestTabSwitch]);

  const measureTarget = useCallback(
    (allowScroll: boolean) => {
      if (!currentStep) {
        setTargetRect(null);
        return;
      }
      setViewport({ w: window.innerWidth, h: window.innerHeight });

      const el = findVisibleTarget(currentStep.targetSelector);
      if (!el) {
        setTargetRect(null);
        return;
      }

      if (allowScroll) {
        const initial = el.getBoundingClientRect();
        const bottomMargin = window.innerWidth < 640 ? 96 : 48;
        if (initial.top < 72 || initial.bottom > window.innerHeight - bottomMargin) {
          el.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
            inline: 'nearest',
          });
        }
      }

      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        setTargetRect(null);
        return;
      }

      const pad = 6;
      setTargetRect({
        top: Math.max(4, rect.top - pad),
        left: Math.max(4, rect.left - pad),
        width: rect.width + pad * 2,
        height: rect.height + pad * 2,
      });
    },
    [currentStep]
  );

  // Measure immediately + re-measure as layout/tab transitions settle
  useLayoutEffect(() => {
    if (!currentStep) return;
    let rafId = 0;
    measureTarget(true);

    rafId = window.requestAnimationFrame(() => measureTarget(false));
    const t1 = window.setTimeout(() => measureTarget(true), 90);
    const t2 = window.setTimeout(() => measureTarget(false), 260);
    const t3 = window.setTimeout(() => measureTarget(false), 480);

    const handleSync = () => measureTarget(false);
    window.addEventListener('resize', handleSync);
    window.addEventListener('scroll', handleSync, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('resize', handleSync);
      window.removeEventListener('scroll', handleSync, true);
    };
  }, [currentStep, measureTarget]);

  // Keyboard navigation (Escape to skip, Arrow keys for step navigation)
  useEffect(() => {
    if (!tourId || !definition) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onSkip(tourId);
      } else if (e.key === 'ArrowRight') {
        if (safeIndex + 1 < totalSteps) onStepChange(safeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        if (safeIndex > 0) onStepChange(safeIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [tourId, definition, safeIndex, totalSteps, onStepChange, onSkip]);

  if (!tourId || !definition || !currentStep) return null;

  const isMobile = viewport.w < 640;
  const cardWidth = Math.min(344, viewport.w - 24);
  const estimatedCardHeight = 236;
  const bottomNavBuffer = isMobile ? 82 : 20;
  const progressPct = ((safeIndex + 1) / totalSteps) * 100;

  let cardTop: number;
  let cardLeft: number;

  if (targetRect) {
    const spaceBelow =
      viewport.h - bottomNavBuffer - (targetRect.top + targetRect.height + 12);
    const spaceAbove = targetRect.top - 12 - 12;

    if (spaceBelow >= estimatedCardHeight || spaceBelow >= spaceAbove) {
      cardTop = Math.min(
        targetRect.top + targetRect.height + 12,
        viewport.h - bottomNavBuffer - estimatedCardHeight
      );
    } else {
      cardTop = Math.max(12, targetRect.top - estimatedCardHeight - 12);
    }
    cardTop = Math.max(12, Math.min(cardTop, viewport.h - bottomNavBuffer - estimatedCardHeight));

    const idealLeft = targetRect.left + targetRect.width / 2 - cardWidth / 2;
    cardLeft = Math.max(12, Math.min(idealLeft, viewport.w - cardWidth - 12));
  } else {
    cardTop = Math.max(
      24,
      Math.min(
        (viewport.h - bottomNavBuffer - estimatedCardHeight) / 2,
        viewport.h - bottomNavBuffer - estimatedCardHeight
      )
    );
    cardLeft = Math.max(12, (viewport.w - cardWidth) / 2);
  }

  const isFirst = safeIndex === 0;
  const isLast = safeIndex === totalSteps - 1;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[80]"
        role="dialog"
        aria-modal="true"
        aria-label={`${definition.title}: ${currentStep.title}`}
      >
        {/* Dark Spotlight Cutout or Scrim */}
        {targetRect ? (
          <>
            {/* Transparent click guard so background controls don't trigger during tour */}
            <div
              className="fixed inset-0"
              onClick={() => onSkip(tourId)}
              aria-hidden="true"
            />
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{
                top: targetRect.top,
                left: targetRect.left,
                width: targetRect.width,
                height: targetRect.height,
              }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              style={{
                boxShadow: '0 0 0 9999px rgba(15, 22, 51, 0.72)',
              }}
              className="fixed rounded-[18px] border-2 border-[#66F7C2] pointer-events-none"
            />
          </>
        ) : (
          <div
            className="fixed inset-0 bg-[#0F1633]/72 backdrop-blur-[1px]"
            onClick={() => onSkip(tourId)}
            aria-hidden="true"
          />
        )}

        {/* Compact Mint-Green Tutorial Card */}
        <motion.div
          key={currentStep.id}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          style={{
            top: cardTop,
            left: cardLeft,
            width: cardWidth,
          }}
          className="fixed bg-[#66F7C2] text-[#0F1633] rounded-[20px] p-4 sm:p-5 shadow-[0_20px_48px_rgba(15,22,51,0.34)] border border-[#0F1633]/12"
        >
          {/* Header Row: Title Tag + Step Count + Close */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#0F1633]/75">
              {definition.title} · {safeIndex + 1} of {totalSteps}
            </span>
            <button
              type="button"
              onClick={() => onSkip(tourId)}
              aria-label="Close guide"
              className="w-7 h-7 rounded-full bg-[#0F1633]/10 hover:bg-[#0F1633]/20 text-[#0F1633] flex items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2.3} />
            </button>
          </div>

          {/* Progress Bar */}
          <div
            className="mt-2.5 h-1.5 w-full rounded-full bg-[#0F1633]/15 overflow-hidden"
            role="progressbar"
            aria-valuenow={safeIndex + 1}
            aria-valuemin={1}
            aria-valuemax={totalSteps}
          >
            <div
              className="h-full rounded-full bg-[#0F1633] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Step Heading + Plain-Language Copy */}
          <h3 className="mt-3 text-[17px] font-bold tracking-[-0.015em] text-[#0F1633] leading-snug">
            {currentStep.title}
          </h3>
          <p className="mt-1.5 text-[13px] font-medium text-[#0F1633]/85 leading-relaxed">
            {currentStep.description}
          </p>

          {/* Controls */}
          <div className="mt-4 pt-2.5 border-t border-[#0F1633]/12 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onSkip(tourId)}
              className="text-[12px] font-semibold text-[#0F1633]/70 hover:text-[#0F1633] underline-offset-2 hover:underline cursor-pointer"
            >
              Skip tour
            </button>

            <div className="flex items-center gap-2">
              {!isFirst && (
                <button
                  type="button"
                  onClick={() => onStepChange(safeIndex - 1)}
                  className="px-3.5 py-2 rounded-full bg-[#0F1633]/10 hover:bg-[#0F1633]/18 text-[#0F1633] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (isLast) onComplete(tourId);
                  else onStepChange(safeIndex + 1);
                }}
                className="px-4 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>{isLast ? 'Done' : 'Next'}</span>
                {!isLast && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

/* -------------------------------------------------------------------------- */
/* Contextual Help Fallback Panel (Multi-step forms, Admin, or General Help)  */
/* -------------------------------------------------------------------------- */
interface ContextualHelpPanelProps {
  topicId: ContextualHelpTopicId | null;
  canStartTour?: boolean;
  onStartTour?: () => void;
  onClose: () => void;
}

export const ContextualHelpPanel: React.FC<ContextualHelpPanelProps> = ({
  topicId,
  canStartTour = false,
  onStartTour,
  onClose,
}) => {
  if (!topicId) return null;
  const topic = CONTEXTUAL_HELP_TOPICS[topicId] || CONTEXTUAL_HELP_TOPICS.general;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0F1633]/55 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={topic.title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-[#66F7C2] text-[#0F1633] flex items-center justify-center shrink-0">
              <HelpCircle className="w-4 h-4" strokeWidth={2.2} />
            </span>
            <div>
              <h2 className="text-[18px] font-bold text-[#0F1633] leading-tight">
                {topic.title}
              </h2>
              <p className="text-[12px] text-[#6E758A] mt-0.5">{topic.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className="w-8 h-8 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {topic.points.map((pt) => (
            <div
              key={pt.heading}
              className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] px-3.5 py-3"
            >
              <div className="text-[13px] font-semibold text-[#0F1633]">
                {pt.heading}
              </div>
              <p className="text-[12px] text-[#5C647A] mt-0.5 leading-relaxed">
                {pt.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          {canStartTour && onStartTour && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartTour();
              }}
              className="px-4 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Start guided tour
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold cursor-pointer transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
