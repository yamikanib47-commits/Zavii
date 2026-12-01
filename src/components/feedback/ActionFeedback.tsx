import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Ban,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  FileText,
  Gem,
  Link2,
  Loader2,
  PauseCircle,
  Pencil,
  PlayCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  Undo2,
  X,
  XCircle,
} from 'lucide-react';

export type ActionFeedbackKind =
  | 'submit-offer'
  | 'counter-offer'
  | 'accept-offer'
  | 'decline-offer'
  | 'withdraw-offer'
  | 'create-connection'
  | 'cancel-connection'
  | 'complete-transaction'
  | 'create-request'
  | 'edit-request'
  | 'pause-request'
  | 'reactivate-request'
  | 'renew-request'
  | 'close-request'
  | 'delete-request'
  | 'purchase-membership'
  | 'purchase-credits';

export interface FeedbackDetailRow {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface ActionSuccessConfig {
  kind: ActionFeedbackKind;
  title: string;
  heroValue?: string;
  subtitle: string;
  summaryLabel?: string;
  summaryTitle?: string;
  summarySubtitle?: string;
  details?: FeedbackDetailRow[];
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export type ActionExecutionResult =
  | {
      status: 'success';
      success: ActionSuccessConfig;
    }
  | {
      status: 'pending';
      pendingTitle?: string;
      pendingDescription: string;
      pendingReference?: string;
      primaryLabel?: string;
      onPrimary?: () => void;
    }
  | {
      status: 'failed';
      errorTitle?: string;
      errorMessage: string;
    };

export interface ActionConfirmationConfig {
  kind: ActionFeedbackKind;
  title: string;
  description: string;
  details?: FeedbackDetailRow[];
  note?: string;
  primaryLabel: string;
  secondaryLabel?: string;
  tone?: 'default' | 'danger';
  darkMode?: boolean;
  onConfirm: () => Promise<ActionExecutionResult | void> | ActionExecutionResult | void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function getActionIcon(kind: ActionFeedbackKind, className = 'w-5 h-5') {
  switch (kind) {
    case 'submit-offer':
      return <Send className={className} strokeWidth={2} />;
    case 'counter-offer':
      return <ArrowLeftRight className={className} strokeWidth={2} />;
    case 'accept-offer':
      return <ShieldCheck className={className} strokeWidth={2} />;
    case 'decline-offer':
      return <Ban className={className} strokeWidth={2} />;
    case 'withdraw-offer':
      return <Undo2 className={className} strokeWidth={2} />;
    case 'create-connection':
      return <Link2 className={className} strokeWidth={2} />;
    case 'cancel-connection':
      return <AlertTriangle className={className} strokeWidth={2} />;
    case 'complete-transaction':
      return <CheckCircle2 className={className} strokeWidth={2} />;
    case 'create-request':
      return <Car className={className} strokeWidth={2} />;
    case 'edit-request':
      return <Pencil className={className} strokeWidth={2} />;
    case 'pause-request':
      return <PauseCircle className={className} strokeWidth={2} />;
    case 'reactivate-request':
      return <PlayCircle className={className} strokeWidth={2} />;
    case 'renew-request':
      return <RotateCcw className={className} strokeWidth={2} />;
    case 'close-request':
      return <FileText className={className} strokeWidth={2} />;
    case 'delete-request':
      return <Trash2 className={className} strokeWidth={2} />;
    case 'purchase-membership':
      return <Gem className={className} strokeWidth={2} />;
    case 'purchase-credits':
      return <Coins className={className} strokeWidth={2} />;
  }
}

/* -------------------------------------------------------------------------- */
/* COMPONENT 1: ACTION CONFIRMATION (Modal on desktop / Bottom Sheet mobile)  */
/* Includes isolated Processing, Pending, and Error states                    */
/* -------------------------------------------------------------------------- */
export interface ActionConfirmationModalProps {
  isOpen: boolean;
  config: ActionConfirmationConfig | null;
  status: 'idle' | 'processing' | 'pending' | 'error';
  errorTitle?: string;
  errorMessage?: string;
  pendingState?: {
    title?: string;
    description: string;
    reference?: string;
    primaryLabel?: string;
    onPrimary?: () => void;
  } | null;
  darkMode?: boolean;
  onConfirm: () => void;
  onRetry?: () => void;
  onClose: () => void;
}

export const ActionConfirmationModal: React.FC<ActionConfirmationModalProps> = ({
  isOpen,
  config,
  status,
  errorTitle,
  errorMessage,
  pendingState,
  darkMode = false,
  onConfirm,
  onRetry,
  onClose,
}) => {
  const isDark = Boolean(darkMode || config?.darkMode);
  const isProcessing = status === 'processing';
  const isDanger = config?.tone === 'danger';

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isProcessing, onClose]);

  const surfaceCls = isDark
    ? 'bg-[#151A2C] text-white border-[#262E48]'
    : 'bg-white text-[#0F1633] border-[#E7EAF2]';
  const mutedTextCls = isDark ? 'text-white/65' : 'text-[#6E758A]';
  const detailBoxCls = isDark
    ? 'bg-[#1B2138] border-[#262E48]'
    : 'bg-[#F3F5F8] border-[#E7EAF2]';
  const secondaryBtnCls = isDark
    ? 'bg-[#202740] hover:bg-[#2A3354] text-white'
    : 'bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633]';

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && config && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              if (!isProcessing) onClose();
            }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1633]/55 dark:bg-black/70 backdrop-blur-[3px] p-0 sm:p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="zavii-confirm-title"
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full sm:max-w-[440px] rounded-t-[28px] sm:rounded-[26px] border p-5 sm:p-6 shadow-[0_24px_60px_rgba(15,22,51,0.24)] max-h-[90vh] overflow-y-auto ${surfaceCls}`}
            >
              {/* Mobile bottom-sheet drag handle */}
              <div
                className={`w-10 h-1 rounded-full mx-auto mb-3 sm:hidden ${
                  isDark ? 'bg-white/20' : 'bg-[#D8DCEC]'
                }`}
              />

              {/* Close button row (disabled while processing) */}
              <div className="flex items-start justify-between gap-3">
                {status === 'error' ? (
                  <span
                    className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                      isDark
                        ? 'bg-[#DC2626]/20 text-[#FCA5A5]'
                        : 'bg-[#FEE2E2] text-[#B91C1C]'
                    }`}
                  >
                    <XCircle className="w-6 h-6" strokeWidth={2} />
                  </span>
                ) : status === 'pending' ? (
                  <span
                    className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                      isDark
                        ? 'bg-[#F59E0B]/20 text-[#FCD34D]'
                        : 'bg-[#FEF3C7] text-[#B45309]'
                    }`}
                  >
                    <Clock className="w-6 h-6" strokeWidth={2} />
                  </span>
                ) : (
                  <span
                    className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                      isDanger
                        ? isDark
                          ? 'bg-[#DC2626]/20 text-[#FCA5A5]'
                          : 'bg-[#FEE2E2] text-[#B91C1C]'
                        : isDark
                        ? 'bg-[#66F7C2]/15 text-[#66F7C2]'
                        : 'bg-[#E8FAF3] text-[#118C5B]'
                    }`}
                  >
                    {isProcessing ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      getActionIcon(config.kind, 'w-5 h-5')
                    )}
                  </span>
                )}

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={onClose}
                  aria-label="Close confirmation"
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    isDark
                      ? 'bg-[#202740] hover:bg-[#2A3354] text-white/80'
                      : 'bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633]'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* ERROR STATE (Dedicated — never uses success styling) */}
              {status === 'error' && (
                <div className="mt-4 space-y-4">
                  <div>
                    <h2
                      id="zavii-confirm-title"
                      className="text-[20px] font-semibold tracking-[-0.02em]"
                    >
                      {errorTitle || "Couldn't complete this action"}
                    </h2>
                    <p className={`text-[13.5px] mt-1 leading-relaxed ${mutedTextCls}`}>
                      {errorMessage ||
                        'Something went wrong while confirming your request. No changes were applied.'}
                    </p>
                  </div>

                  {config.details && config.details.length > 0 && (
                    <dl className={`rounded-[16px] border p-4 space-y-2 text-[13px] ${detailBoxCls}`}>
                      {config.details.slice(0, 3).map((row) => (
                        <div key={row.label} className="flex justify-between gap-4">
                          <dt className={mutedTextCls}>{row.label}</dt>
                          <dd className="font-medium text-right tabular-nums">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={onClose}
                      className={`sm:flex-1 h-11 px-5 rounded-full text-[13.5px] font-medium cursor-pointer transition-colors ${secondaryBtnCls}`}
                    >
                      Go Back
                    </button>
                    <button
                      type="button"
                      onClick={onRetry || onConfirm}
                      className="sm:flex-1 h-11 px-5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold cursor-pointer transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              )}

              {/* PENDING STATE (Dedicated — never uses success styling) */}
              {status === 'pending' && pendingState && (
                <div className="mt-4 space-y-4">
                  <div>
                    <h2
                      id="zavii-confirm-title"
                      className="text-[20px] font-semibold tracking-[-0.02em]"
                    >
                      {pendingState.title || 'Awaiting confirmation'}
                    </h2>
                    <p className={`text-[13.5px] mt-1 leading-relaxed ${mutedTextCls}`}>
                      {pendingState.description}
                    </p>
                  </div>

                  {pendingState.reference && (
                    <div
                      className={`rounded-[16px] border p-3.5 flex items-center justify-between text-[13px] ${detailBoxCls}`}
                    >
                      <span className={mutedTextCls}>Reference</span>
                      <span className="font-semibold tabular-nums">
                        {pendingState.reference}
                      </span>
                    </div>
                  )}

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (pendingState.onPrimary) pendingState.onPrimary();
                        else onClose();
                      }}
                      className={`w-full h-11 rounded-full text-[13.5px] font-semibold cursor-pointer transition-colors ${
                        isDark
                          ? 'bg-white text-[#0F1633] hover:bg-white/90'
                          : 'bg-[#0F1633] text-white hover:bg-[#1B254F]'
                      }`}
                    >
                      {pendingState.primaryLabel || 'Okay, Got It'}
                    </button>
                  </div>
                </div>
              )}

              {/* CONFIRMATION & PROCESSING STATE */}
              {(status === 'idle' || status === 'processing') && (
                <div className="mt-4 space-y-4">
                  {/* 2 & 3. Title & short explanation */}
                  <div>
                    <h2
                      id="zavii-confirm-title"
                      className="text-[20px] font-semibold tracking-[-0.02em]"
                    >
                      {isProcessing ? 'Processing your request…' : config.title}
                    </h2>
                    <p className={`text-[13.5px] mt-1 leading-relaxed ${mutedTextCls}`}>
                      {isProcessing
                        ? 'Please wait while we confirm this action.'
                        : config.description}
                    </p>
                  </div>

                  {/* 4. Relevant transaction or action details */}
                  {config.details && config.details.length > 0 && (
                    <dl
                      className={`rounded-[16px] border p-4 space-y-2.5 text-[13px] ${detailBoxCls}`}
                    >
                      {config.details.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-start justify-between gap-4"
                        >
                          <dt className={mutedTextCls}>{row.label}</dt>
                          <dd
                            className={`text-right tabular-nums ${
                              row.highlight
                                ? isDark
                                  ? 'font-semibold text-[#66F7C2]'
                                  : 'font-semibold text-[#118C5B]'
                                : 'font-semibold'
                            }`}
                          >
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {config.note && (
                    <p className={`text-[12px] leading-relaxed ${mutedTextCls}`}>
                      {config.note}
                    </p>
                  )}

                  {/* 5 & 6. Primary confirmation + Secondary cancel/back */}
                  <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={onClose}
                      className={`sm:flex-1 h-12 px-5 rounded-full text-[13.5px] font-medium cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${secondaryBtnCls}`}
                    >
                      {config.secondaryLabel || 'Go Back'}
                    </button>
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={onConfirm}
                      className={`sm:flex-1 h-12 px-5 rounded-full text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-70 disabled:cursor-not-allowed ${
                        isDanger
                          ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white'
                          : 'bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633]'
                      }`}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Processing…</span>
                        </>
                      ) : (
                        <span>{config.primaryLabel}</span>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

/* -------------------------------------------------------------------------- */
/* COMPONENT 2: ACTION SUCCESSFUL (Inspired directly by Right Card reference) */
/* Clean centred hierarchy: Success Check -> Headline -> Hero Metric ->        */
/* Subtitle -> Rounded Context Box -> Full-width Mint Pill -> Text Secondary  */
/* -------------------------------------------------------------------------- */
export interface ActionSuccessCardProps {
  config: ActionSuccessConfig;
  darkMode?: boolean;
  onDismiss?: () => void;
}

export const ActionSuccessCard: React.FC<ActionSuccessCardProps> = ({
  config,
  darkMode = false,
  onDismiss,
}) => {
  const isDark = darkMode;
  const surfaceCls = isDark
    ? 'bg-[#151A2C] text-white border-[#262E48]'
    : 'bg-white text-[#0F1633] border-[#E7EAF2]';
  const mutedTextCls = isDark ? 'text-white/65' : 'text-[#6E758A]';
  const summaryBoxCls = isDark
    ? 'bg-[#1B2138] border-[#262E48]'
    : 'bg-[#F3F5F8] border-[#E7EAF2]';
  const iconTileCls = isDark
    ? 'bg-[#151A2C] border-[#293252] text-[#66F7C2]'
    : 'bg-white border-[#E5E8F0] text-[#118C5B]';

  return (
    <div
      className={`w-full rounded-[28px] border p-6 sm:p-7 text-center shadow-[0_24px_60px_rgba(15,22,51,0.18)] ${surfaceCls}`}
    >
      {/* 1. Prominent Circular Success Icon */}
      <motion.div
        initial={{ scale: 0.72, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
        className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${
          isDark
            ? 'bg-[#66F7C2] text-[#0F1633] shadow-[0_10px_28px_rgba(102,247,194,0.28)]'
            : 'bg-[#118C5B] text-white shadow-[0_10px_28px_rgba(17,140,91,0.26)]'
        }`}
      >
        <Check className="w-8 h-8" strokeWidth={2.75} />
      </motion.div>

      {/* 2. Short Headline + Optional Hero Value + Confirmation Line */}
      <div className="mt-5 space-y-1">
        <h2
          id="zavii-success-title"
          className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em]"
        >
          {config.title}
        </h2>

        {config.heroValue && (
          <div className="text-[30px] sm:text-[34px] font-bold tracking-[-0.025em] tabular-nums leading-tight pt-0.5">
            {config.heroValue}
          </div>
        )}

        <p className={`text-[13.5px] leading-relaxed max-w-[32ch] mx-auto ${mutedTextCls}`}>
          {config.subtitle}
        </p>
      </div>

      {/* 3. Rounded Context / Reference Summary Box (matching Right card) */}
      {(config.summaryTitle || (config.details && config.details.length > 0)) && (
        <div
          className={`mt-5 rounded-[18px] border p-4 text-left space-y-3 ${summaryBoxCls}`}
        >
          {config.summaryTitle && (
            <div className="flex items-center gap-3">
              <span
                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconTileCls}`}
              >
                {getActionIcon(config.kind, 'w-4 h-4')}
              </span>
              <div className="min-w-0 flex-1">
                {config.summaryLabel && (
                  <div className={`text-[11px] leading-tight ${mutedTextCls}`}>
                    {config.summaryLabel}
                  </div>
                )}
                <div className="text-[14px] font-semibold truncate mt-0.5">
                  {config.summaryTitle}
                </div>
                {config.summarySubtitle && (
                  <div className={`text-[11.5px] truncate tabular-nums mt-0.5 ${mutedTextCls}`}>
                    {config.summarySubtitle}
                  </div>
                )}
              </div>
            </div>
          )}

          {config.details && config.details.length > 0 && (
            <dl
              className={`space-y-2 text-[12.5px] ${
                config.summaryTitle
                  ? isDark
                    ? 'pt-2.5 border-t border-white/10'
                    : 'pt-2.5 border-t border-[#E4E7F0]'
                  : ''
              }`}
            >
              {config.details.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4">
                  <dt className={mutedTextCls}>{row.label}</dt>
                  <dd
                    className={`text-right tabular-nums ${
                      row.highlight
                        ? isDark
                          ? 'font-semibold text-[#66F7C2]'
                          : 'font-semibold text-[#118C5B]'
                        : 'font-semibold'
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}

      {/* 4. Full-width Mint Primary Action + Optional Text Secondary Link */}
      <div className="mt-6 space-y-2">
        <button
          type="button"
          onClick={config.onPrimary}
          className="w-full h-12 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <span>{config.primaryLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {config.secondaryLabel && (
          <button
            type="button"
            onClick={config.onSecondary || onDismiss}
            className={`w-full py-2 text-[13px] font-semibold cursor-pointer transition-colors ${
              isDark
                ? 'text-[#66F7C2] hover:text-white'
                : 'text-[#118C5B] hover:text-[#0F1633]'
            }`}
          >
            {config.secondaryLabel}
          </button>
        )}
      </div>
    </div>
  );
};

export interface ActionSuccessModalProps {
  isOpen: boolean;
  config: ActionSuccessConfig | null;
  darkMode?: boolean;
  onClose: () => void;
}

export const ActionSuccessModal: React.FC<ActionSuccessModalProps> = ({
  isOpen,
  config,
  darkMode = false,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && config && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1633]/55 dark:bg-black/70 backdrop-blur-[3px] p-3 sm:p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="zavii-success-title"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[400px]"
            >
              <ActionSuccessCard
                config={config}
                darkMode={darkMode}
                onDismiss={onClose}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

/* -------------------------------------------------------------------------- */
/* Standalone Error & Pending Feedback Cards (for inline multi-step screens)  */
/* -------------------------------------------------------------------------- */
export const ActionErrorCard: React.FC<{
  title: string;
  description: string;
  reference?: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  darkMode?: boolean;
}> = ({
  title,
  description,
  reference,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  darkMode = false,
}) => (
  <div
    className={`w-full rounded-[24px] border p-6 sm:p-8 text-center space-y-4 ${
      darkMode
        ? 'bg-[#151A2C] border-[#262E48] text-white'
        : 'bg-white border-[#E7EAF2] text-[#0F1633]'
    }`}
  >
    <div
      className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center ${
        darkMode ? 'bg-[#DC2626]/20 text-[#FCA5A5]' : 'bg-[#FEE2E2] text-[#B91C1C]'
      }`}
    >
      <XCircle className="w-7 h-7" strokeWidth={2} />
    </div>
    <div className="space-y-1">
      <h2 className="text-[20px] font-semibold tracking-[-0.02em]">{title}</h2>
      <p className={`text-[13.5px] leading-relaxed max-w-sm mx-auto ${darkMode ? 'text-white/65' : 'text-[#6E758A]'}`}>
        {description}
      </p>
      {reference && (
        <div className={`text-[11.5px] tabular-nums pt-1 ${darkMode ? 'text-white/50' : 'text-[#8E95A8]'}`}>
          Ref: {reference}
        </div>
      )}
    </div>
    <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
      <button
        type="button"
        onClick={onPrimary}
        className={`px-6 h-11 rounded-full text-[13px] font-semibold cursor-pointer ${
          darkMode
            ? 'bg-white text-[#0F1633] hover:bg-white/90'
            : 'bg-[#0F1633] text-white hover:bg-[#1B254F]'
        }`}
      >
        {primaryLabel}
      </button>
      {secondaryLabel && onSecondary && (
        <button
          type="button"
          onClick={onSecondary}
          className={`px-5 h-11 rounded-full text-[13px] font-medium cursor-pointer ${
            darkMode
              ? 'bg-[#202740] text-white hover:bg-[#2A3354]'
              : 'bg-[#EEF0F6] text-[#0F1633] hover:bg-[#E1E5F0]'
          }`}
        >
          {secondaryLabel}
        </button>
      )}
    </div>
  </div>
);

export const ActionPendingCard: React.FC<{
  title: string;
  description: string;
  notice?: string;
  reference?: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  tertiaryLabel?: string;
  onTertiary?: () => void;
  darkMode?: boolean;
}> = ({
  title,
  description,
  notice,
  reference,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  tertiaryLabel,
  onTertiary,
  darkMode = false,
}) => (
  <div
    className={`w-full rounded-[24px] border p-6 sm:p-8 space-y-4 ${
      darkMode
        ? 'bg-[#151A2C] border-[#262E48] text-white'
        : 'bg-white border-[#E7EAF2] text-[#0F1633]'
    }`}
  >
    <div className="flex items-center gap-3.5">
      <span
        className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
          darkMode ? 'bg-[#F59E0B]/20 text-[#FCD34D]' : 'bg-[#FEF3C7] text-[#B45309]'
        }`}
      >
        <Clock className="w-6 h-6" strokeWidth={2} />
      </span>
      <div>
        <h2 className="text-[19px] font-semibold tracking-[-0.01em]">{title}</h2>
        <p className={`text-[13px] mt-0.5 leading-relaxed ${darkMode ? 'text-white/65' : 'text-[#6E758A]'}`}>
          {description}
        </p>
      </div>
    </div>

    {notice && (
      <div className="rounded-[14px] bg-[#FFFBEB] border border-[#FDE68A] p-3.5 text-[12px] text-[#92400E] flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          {notice}
          {reference ? ` (${reference})` : ''}
        </span>
      </div>
    )}

    <div className="flex flex-wrap items-center gap-2.5 pt-1">
      <button
        type="button"
        onClick={onPrimary}
        className="px-5 h-11 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13px] font-semibold cursor-pointer"
      >
        {primaryLabel}
      </button>
      {secondaryLabel && onSecondary && (
        <button
          type="button"
          onClick={onSecondary}
          className={`px-4 h-11 rounded-full text-[12.5px] font-medium cursor-pointer ${
            darkMode
              ? 'bg-[#202740] text-white hover:bg-[#2A3354]'
              : 'bg-[#F3F5F8] text-[#0F1633] hover:bg-[#E7EAF2]'
          }`}
        >
          {secondaryLabel}
        </button>
      )}
      {tertiaryLabel && onTertiary && (
        <button
          type="button"
          onClick={onTertiary}
          className={`px-4 h-11 rounded-full text-[12.5px] font-medium cursor-pointer ${
            darkMode ? 'text-white/70 hover:text-white' : 'text-[#6E758A] hover:text-[#0F1633]'
          }`}
        >
          {tertiaryLabel}
        </button>
      )}
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* CONTEXT PROVIDER & HOOK (Global duplicate-submission guard + orchestration)*/
/* -------------------------------------------------------------------------- */
interface ActionFeedbackContextValue {
  requestConfirmation: (config: ActionConfirmationConfig) => void;
  showSuccess: (config: ActionSuccessConfig, darkMode?: boolean) => void;
  closeAll: () => void;
}

const ActionFeedbackContext = createContext<ActionFeedbackContextValue | null>(null);

export const ActionFeedbackProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [confirmConfig, setConfirmConfig] = useState<ActionConfirmationConfig | null>(null);
  const [confirmStatus, setConfirmStatus] = useState<
    'idle' | 'processing' | 'pending' | 'error'
  >('idle');
  const [errorTitle, setErrorTitle] = useState<string | undefined>(undefined);
  const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined);
  const [pendingState, setPendingState] = useState<{
    title?: string;
    description: string;
    reference?: string;
    primaryLabel?: string;
    onPrimary?: () => void;
  } | null>(null);

  const [successConfig, setSuccessConfig] = useState<ActionSuccessConfig | null>(null);
  const [successDarkMode, setSuccessDarkMode] = useState(false);

  // Prevents accidental double submissions even on rapid double-taps
  const inFlightRef = useRef(false);

  const closeAll = useCallback(() => {
    if (inFlightRef.current) return;
    setConfirmConfig(null);
    setConfirmStatus('idle');
    setErrorTitle(undefined);
    setErrorMessage(undefined);
    setPendingState(null);
    setSuccessConfig(null);
  }, []);

  const requestConfirmation = useCallback((config: ActionConfirmationConfig) => {
    if (inFlightRef.current) return;
    setSuccessConfig(null);
    setErrorTitle(undefined);
    setErrorMessage(undefined);
    setPendingState(null);
    setConfirmStatus('idle');
    setConfirmConfig(config);
  }, []);

  const showSuccess = useCallback(
    (config: ActionSuccessConfig, darkMode = false) => {
      setConfirmConfig(null);
      setConfirmStatus('idle');
      setSuccessDarkMode(darkMode);
      setSuccessConfig(config);
    },
    []
  );

  const executeConfirm = useCallback(async () => {
    if (!confirmConfig || inFlightRef.current) return;
    inFlightRef.current = true;
    setConfirmStatus('processing');
    setErrorTitle(undefined);
    setErrorMessage(undefined);

    try {
      const result = await confirmConfig.onConfirm();
      inFlightRef.current = false;

      if (!result) {
        // Executor handled transition (or invoked showSuccess itself)
        setConfirmConfig(null);
        setConfirmStatus('idle');
        return;
      }

      if (result.status === 'success') {
        const useDark = Boolean(confirmConfig.darkMode);
        setConfirmConfig(null);
        setConfirmStatus('idle');
        setSuccessDarkMode(useDark);
        setSuccessConfig(result.success);
        return;
      }

      if (result.status === 'pending') {
        setPendingState({
          title: result.pendingTitle,
          description: result.pendingDescription,
          reference: result.pendingReference,
          primaryLabel: result.primaryLabel,
          onPrimary: result.onPrimary,
        });
        setConfirmStatus('pending');
        return;
      }

      if (result.status === 'failed') {
        setErrorTitle(result.errorTitle);
        setErrorMessage(result.errorMessage);
        setConfirmStatus('error');
      }
    } catch (err) {
      inFlightRef.current = false;
      setErrorTitle("Couldn't complete action");
      setErrorMessage(
        err instanceof Error && err.message
          ? err.message
          : 'Please check your connection and try again.'
      );
      setConfirmStatus('error');
    }
  }, [confirmConfig]);

  return (
    <ActionFeedbackContext.Provider
      value={{ requestConfirmation, showSuccess, closeAll }}
    >
      {children}

      <ActionConfirmationModal
        isOpen={Boolean(confirmConfig)}
        config={confirmConfig}
        status={confirmStatus}
        errorTitle={errorTitle}
        errorMessage={errorMessage}
        pendingState={pendingState}
        darkMode={confirmConfig?.darkMode}
        onConfirm={executeConfirm}
        onRetry={executeConfirm}
        onClose={() => {
          if (inFlightRef.current) return;
          setConfirmConfig(null);
          setConfirmStatus('idle');
        }}
      />

      <ActionSuccessModal
        isOpen={Boolean(successConfig)}
        config={successConfig}
        darkMode={successDarkMode}
        onClose={() => setSuccessConfig(null)}
      />
    </ActionFeedbackContext.Provider>
  );
};

export function useActionFeedback(): ActionFeedbackContextValue {
  const ctx = useContext(ActionFeedbackContext);
  if (!ctx) {
    throw new Error('useActionFeedback must be used within an ActionFeedbackProvider');
  }
  return ctx;
}
