import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  MapPin,
  Car,
  ShieldCheck,
  Clock,
  Gem,
} from 'lucide-react';
import {
  OpportunityRequest,
  RequestDirection,
  SearchCriteria,
  ZambianCity,
} from '../types/leads';
import { ZAMBIAN_CITIES } from '../data/leads';
import { useActionFeedback } from './feedback/ActionFeedback';
import { InlineErrorAlert } from './feedback/StatePrimitives';
import { GoogleSignInButton } from './GoogleSignInButton';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({ title, onClose, children }) => (
  <div
    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1633]/45 backdrop-blur-[2px] p-0 sm:p-4"
    onClick={onClose}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => e.stopPropagation()}
      className="w-full sm:max-w-[460px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl border border-[#E5E8F0] p-6 max-h-[90vh] overflow-y-auto"
    >
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EEF0F6]">
        <h2 className="text-[17px] font-semibold text-[#0F1633]">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="w-9 h-9 rounded-full bg-[#F3F5F8] text-[#0F1633] flex items-center justify-center hover:bg-[#E5E8F0] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="pt-5">{children}</div>
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Edit Search Modal                                                          */
/* -------------------------------------------------------------------------- */
interface EditSearchModalProps {
  criteria: SearchCriteria;
  onSave: (next: SearchCriteria) => void;
  onClose: () => void;
}

export const EditSearchModal: React.FC<EditSearchModalProps> = ({
  criteria,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<SearchCriteria>(criteria);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <ModalShell title="Filter requests" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
            Location
          </label>
          <select
            value={draft.location}
            onChange={(e) =>
              setDraft({ ...draft, location: e.target.value as ZambianCity })
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0EE] text-[14px] text-[#0F1633] bg-white focus:outline-none focus:border-[#0F1633]"
          >
            {ZAMBIAN_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
            Vehicle
          </label>
          <input
            type="text"
            placeholder="All cars, Honda Fit, Toyota Mark X..."
            value={draft.vehicle}
            onChange={(e) => setDraft({ ...draft, vehicle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0EE] text-[14px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
              Budget
            </label>
            <select
              value={draft.budget}
              onChange={(e) => setDraft({ ...draft, budget: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0EE] text-[14px] text-[#0F1633] bg-white focus:outline-none focus:border-[#0F1633]"
            >
              <option value="Up to K120k">Up to K120k</option>
              <option value="Up to K200k">Up to K200k</option>
              <option value="Up to K350k">Up to K350k</option>
              <option value="Any budget">Any budget</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
              Request type
            </label>
            <select
              value={draft.requestType}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  requestType: e.target.value as RequestDirection,
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0EE] text-[14px] text-[#0F1633] bg-white focus:outline-none focus:border-[#0F1633]"
            >
              <option value="all">All requests</option>
              <option value="buyer">Buyer requests</option>
              <option value="seller">Seller requests</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-full text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-[#0F1633] text-white text-[13px] font-medium hover:bg-[#1B254F] transition-colors cursor-pointer"
          >
            Apply filter
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* -------------------------------------------------------------------------- */
/* Opportunity Detail & Offer Submission Modal                                */
/* -------------------------------------------------------------------------- */
interface OpportunityDetailModalProps {
  opportunity: OpportunityRequest;
  hasOffer: boolean;
  onSubmitOffer: (opportunity: OpportunityRequest, proposalText: string, fee: string) => void;
  onClose: () => void;
}

export const OpportunityDetailModal: React.FC<OpportunityDetailModalProps> = ({
  opportunity,
  hasOffer,
  onSubmitOffer,
  onClose,
}) => {
  const isSeller = opportunity.direction === 'seller';
  const [proposalText, setProposalText] = useState(
    isSeller
      ? 'Ready to market and bring pre-qualified buyers in ' + opportunity.location
      : ''
  );
  const [proposedFee, setProposedFee] = useState(opportunity.feeDisplay);
  const [proposalError, setProposalError] = useState<string | null>(null);
  const { requestConfirmation, closeAll } = useActionFeedback();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (proposalText.trim().length < 4) {
      setProposalError('Add a short description of your vehicle or selling plan.');
      return;
    }
    setProposalError(null);
    const note = proposalText.trim();
    const fee = proposedFee.trim() || opportunity.feeDisplay;
    requestConfirmation({
      kind: 'submit-offer',
      title: isSeller ? 'Send this offer?' : 'Put forward this car?',
      description: `You're about to send an offer for ${opportunity.title}.`,
      details: [
        { label: isSeller ? 'Selling plan' : 'Proposed car', value: note },
        { label: 'Your fee', value: fee, highlight: true },
        { label: 'Location', value: opportunity.location },
      ],
      primaryLabel: 'Confirm & Send',
      secondaryLabel: 'Go Back',
      onConfirm: async () => {
        await new Promise((r) => setTimeout(r, 300));
        onSubmitOffer(opportunity, note, fee);
        onClose();
        return {
          status: 'success',
          success: {
            kind: 'submit-offer',
            title: 'Offer sent!',
            heroValue: opportunity.budgetDisplay,
            subtitle: 'Your offer has been sent to the requester.',
            summaryLabel: 'Vehicle request',
            summaryTitle: opportunity.title,
            summarySubtitle: `${opportunity.location} · ${fee} fee`,
            primaryLabel: 'Done',
            onPrimary: closeAll,
          },
        };
      },
    });
  };

  return (
    <ModalShell title={opportunity.title} onClose={onClose}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 bg-[#F3F5F8] rounded-2xl p-4">
          <div>
            <div className="text-[11px] text-[#6E758A]">
              {isSeller ? 'Asking price' : 'Buyer budget'}
            </div>
            <div className="text-[22px] font-semibold text-[#0F1633] tabular-nums">
              {opportunity.budgetDisplay}
            </div>
            <div className="text-[11.5px] text-[#0F1633]">{opportunity.yearLabel}</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-[#6E758A]">Your fee</div>
            <div className="text-[22px] font-semibold text-[#0F1633] tabular-nums">
              {opportunity.feeDisplay}
            </div>
            <div className="text-[11.5px] text-[#0F1633]">{opportunity.termsSummary}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3.5 text-[12.5px] text-[#6E758A]">
          <span className="inline-flex items-center gap-1.5 text-[#0F1633] font-medium">
            <ShieldCheck className="w-4 h-4 text-[#0F1633]" />
            {opportunity.verificationScope}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4" />
            {opportunity.area}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="w-4 h-4" />
            {opportunity.timeframeDays} days
          </span>
        </div>

        <p className="text-[13.5px] leading-relaxed text-[#0F1633]">
          {opportunity.note}
        </p>

        <div className="border-t border-[#EEF0F6] pt-3.5 grid grid-cols-2 gap-3 text-[12.5px]">
          <div>
            <span className="text-[#6E758A] block">Transmission</span>
            <span className="font-medium text-[#0F1633]">{opportunity.specs.transmission}</span>
          </div>
          <div>
            <span className="text-[#6E758A] block">Fuel</span>
            <span className="font-medium text-[#0F1633]">{opportunity.specs.fuel}</span>
          </div>
          <div>
            <span className="text-[#6E758A] block">Mileage</span>
            <span className="font-medium text-[#0F1633]">{opportunity.specs.mileage}</span>
          </div>
          <div>
            <span className="text-[#6E758A] block">Colour</span>
            <span className="font-medium text-[#0F1633]">{opportunity.specs.colour}</span>
          </div>
        </div>

        {hasOffer ? (
          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
            >
              Close
            </button>
            <div className="flex-1 py-3 px-5 rounded-full bg-[#66F7C2] text-[#0F1633] text-[13px] font-semibold flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Offer sent
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="border-t border-[#EEF0F6] pt-4 space-y-3">
            <div>
              <label className="block text-[12px] font-medium text-[#0F1633] mb-1">
                {isSeller ? 'Selling proposal' : 'Proposed vehicle or sourcing note'}
              </label>
              <input
                type="text"
                placeholder={
                  isSeller
                    ? 'How you will source a buyer & viewing plan'
                    : 'e.g. 2015 Mark X Pearl White, 78k km'
                }
                value={proposalText}
                onChange={(e) => {
                  setProposalText(e.target.value);
                  if (proposalError) setProposalError(null);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0EE] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#0F1633] mb-1">
                Your fee / commission
              </label>
              <input
                type="text"
                value={proposedFee}
                onChange={(e) => setProposedFee(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0EE] text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none focus:border-[#0F1633]"
              />
            </div>

            {proposalError && (
              <InlineErrorAlert
                message={proposalError}
                onDismiss={() => setProposalError(null)}
              />
            )}

            <div className="pt-1 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-full text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-5 rounded-full bg-[#0F1633] text-white text-[13px] font-semibold hover:bg-[#1B254F] transition-colors cursor-pointer"
              >
                {isSeller ? 'Send offer' : 'Put forward a car'}
              </button>
            </div>
          </form>
        )}
      </div>
    </ModalShell>
  );
};

/* -------------------------------------------------------------------------- */
/* ZAVII Pro Modal                                                            */
/* -------------------------------------------------------------------------- */
export const ZaviiProModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { requestConfirmation, closeAll } = useActionFeedback();

  return (
    <ModalShell title="ZAVII Pro" onClose={onClose}>
      <div className="space-y-4">
        <div className="bg-[#66F7C2] rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center shrink-0">
            <Gem className="w-5 h-5 text-[#0F1633]" />
          </div>
          <div>
            <div className="text-[16px] font-semibold text-[#0F1633]">
              Early access to verified requests
            </div>
            <div className="text-[13px] text-[#0F1633]/80">
              Receive priority notifications across Lusaka &amp; Copperbelt.
            </div>
          </div>
        </div>

        <ul className="space-y-2.5 text-[13.5px] text-[#0F1633]">
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#0F1633] shrink-0" />
            20 monthly connection credits included
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#0F1633] shrink-0" />
            Instant WhatsApp &amp; SMS alerts for matching vehicles
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#0F1633] shrink-0" />
            Verified agent badge on submitted offers
          </li>
        </ul>

        <button
          type="button"
          onClick={() =>
            requestConfirmation({
              kind: 'purchase-membership',
              title: 'Upgrade to ZAVII Pro?',
              description:
                'Unlock early access to verified requests and 20 monthly connection credits.',
              details: [
                { label: 'Membership plan', value: 'ZAVII Pro (Monthly)' },
                { label: 'Amount payable', value: 'K450 / month', highlight: true },
                { label: 'Monthly credits', value: '20 credits included' },
              ],
              primaryLabel: 'Confirm & Upgrade · K450',
              secondaryLabel: 'Go Back',
              onConfirm: async () => {
                await new Promise((r) => setTimeout(r, 340));
                onClose();
                return {
                  status: 'success',
                  success: {
                    kind: 'purchase-membership',
                    title: 'ZAVII Pro activated!',
                    heroValue: 'K450',
                    subtitle:
                      'Your ZAVII Pro membership and 20 connection credits are now active.',
                    summaryLabel: 'Upgraded membership',
                    summaryTitle: 'ZAVII Pro Monthly',
                    summarySubtitle: 'Priority Lusaka & Copperbelt alerts enabled',
                    primaryLabel: 'Done',
                    onPrimary: closeAll,
                  },
                };
              },
            })
          }
          className="w-full py-3 rounded-full bg-[#0F1633] text-white text-[13.5px] font-medium hover:bg-[#1B254F] transition-colors cursor-pointer"
        >
          Upgrade to ZAVII Pro · K450/mo
        </button>
      </div>
    </ModalShell>
  );
};

/* -------------------------------------------------------------------------- */
/* Sign In Modal                                                              */
/* -------------------------------------------------------------------------- */
interface SignInModalProps {
  onSignedIn: (email: string, provider?: 'email' | 'google') => void;
  onStartSignUp?: () => void;
  onClose: () => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({
  onSignedIn,
  onStartSignUp,
  onClose,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isEmailSubmitting, setIsEmailSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Enter your password to log in.');
      return;
    }
    setIsEmailSubmitting(true);
    // PHASE 2 (Zo): Connect Clerk email/password session flow.
    await new Promise((r) => setTimeout(r, 340));
    setIsEmailSubmitting(false);
    if (password === 'wrongpass') {
      setError('Incorrect email or password. Try again.');
      return;
    }
    onSignedIn(email.trim().toLowerCase(), 'email');
    onClose();
  };

  const handleGoogleSignIn = async (simulateError = false) => {
    setError(null);
    setIsGoogleSubmitting(true);
    // PHASE 2 (Zo): Connect Clerk + Google OAuth session flow.
    await new Promise((r) => setTimeout(r, 340));
    setIsGoogleSubmitting(false);
    if (simulateError) {
      setError('Google sign-in could not complete. Check your connection and try again.');
      return;
    }
    onSignedIn('mwansa.auto@gmail.com', 'google');
    onClose();
  };

  return (
    <ModalShell title="Welcome back." onClose={onClose}>
      <div className="space-y-4">
        <p className="text-[13px] text-[#6E758A] leading-relaxed">
          Good to see you again. Sign in to continue where you left off.
        </p>

        <form noValidate onSubmit={handleEmailSignIn} className="space-y-3">
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Email"
            aria-label="Email"
            className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Password"
            aria-label="Password"
            className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
          />
          {error && (
            <InlineErrorAlert
              message={error}
              actionLabel="Try again"
              onAction={() => handleGoogleSignIn(false)}
              onDismiss={() => setError(null)}
            />
          )}
          <button
            type="submit"
            disabled={isEmailSubmitting || isGoogleSubmitting}
            className="w-full h-11 rounded-[12px] bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13.5px] font-semibold transition-colors cursor-pointer disabled:opacity-65"
          >
            {isEmailSubmitting ? 'Signing in...' : 'Log In'}
          </button>
        </form>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E7EAF2]" />
          <span className="text-[11.5px] font-medium text-[#8E95A8]">or</span>
          <div className="h-px flex-1 bg-[#E7EAF2]" />
        </div>

        <GoogleSignInButton
          onClick={() => handleGoogleSignIn(false)}
          loading={isGoogleSubmitting}
          disabled={isEmailSubmitting}
        />

        {onStartSignUp && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onStartSignUp();
            }}
            className="w-full h-11 rounded-[12px] bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
          >
            Create an account
          </button>
        )}

        <div className="flex items-center justify-between pt-1 text-[12px]">
          <button
            type="button"
            disabled={isGoogleSubmitting}
            onClick={() => handleGoogleSignIn(true)}
            className="text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
          >
            Preview sign-in error
          </button>
          <button
            type="button"
            onClick={onClose}
            className="font-medium text-[#0F1633] hover:underline cursor-pointer"
          >
            Return
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

/* -------------------------------------------------------------------------- */
/* Help Modal                                                                 */
/* -------------------------------------------------------------------------- */
export const HelpModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <ModalShell title="How ZAVII works" onClose={onClose}>
    <div className="space-y-3.5 text-[13.5px] text-[#0F1633]">
      <div className="flex items-start gap-3">
        <Car className="w-4 h-4 mt-0.5 shrink-0 text-[#0F1633]" />
        <div>
          <span className="font-semibold block">1. Browse buyer &amp; seller requests</span>
          <span className="text-[#6E758A]">
            See real buyers and sellers across Lusaka, Kitwe, Ndola, Kabwe, and Livingstone.
          </span>
        </div>
      </div>
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-[#0F1633]" />
        <div>
          <span className="font-semibold block">2. Put forward a car &amp; agree your fee</span>
          <span className="text-[#6E758A]">
            Send a matching car or selling plan with a clear fee upfront.
          </span>
        </div>
      </div>
      <div className="flex items-start gap-3">
        <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#0F1633]" />
        <div>
          <span className="font-semibold block">3. Get introduced &amp; track the deal</span>
          <span className="text-[#6E758A]">
            Once accepted, their phone number unlocks so you can chat on WhatsApp and mark each step done.
          </span>
        </div>
      </div>
    </div>
  </ModalShell>
);
