import React, { useState } from 'react';
import { CheckCircle2, Flag, Loader2, Lock, ShieldAlert, X } from 'lucide-react';
import {
  ProfileReportCategory,
  ProfileReportSubmission,
} from '../../types/leads';
import { InlineErrorAlert } from '../feedback/StatePrimitives';

interface ReportProfileModalProps {
  isOpen: boolean;
  targetBusinessId: string;
  targetBusinessName: string;
  initialTriggerSource: 'profile' | 'suspicious_activity';
  onClose: () => void;
  onSubmitReport: (submission: ProfileReportSubmission) => void;
}

const REPORT_CATEGORIES: {
  id: ProfileReportCategory;
  hint: string;
}[] = [
  {
    id: 'Off-platform or upfront payment request',
    hint: 'Asked for deposit, transport money, or payment outside agreed terms.',
  },
  {
    id: 'Suspected impersonation or scam',
    hint: 'Pretending to represent a known dealership or another agent.',
  },
  {
    id: 'Misleading business details',
    hint: 'Wrong location, false dealership claim, or inaccurate services.',
  },
  {
    id: 'Vehicle not as described',
    hint: 'Car details or paperwork differed from what was offered.',
  },
  {
    id: 'Unprofessional conduct',
    hint: 'Rude behaviour, repeated no-shows, or pressure tactics.',
  },
  {
    id: 'Other',
    hint: 'Anything else Zavii moderation should check privately.',
  },
];

export const ReportProfileModal: React.FC<ReportProfileModalProps> = ({
  isOpen,
  targetBusinessId,
  targetBusinessName,
  initialTriggerSource,
  onClose,
  onSubmitReport,
}) => {
  const defaultCategory: ProfileReportCategory =
    initialTriggerSource === 'suspicious_activity'
      ? 'Off-platform or upfront payment request'
      : 'Misleading business details';

  const [category, setCategory] = useState<ProfileReportCategory>(defaultCategory);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (category === 'Other' && details.trim().length < 8) {
      setError('Please add a brief note explaining what happened.');
      return;
    }
    setError('');
    setSubmitting(true);
    setTimeout(() => {
      onSubmitReport({
        targetBusinessId,
        targetBusinessName,
        triggerSource: initialTriggerSource,
        category,
        details: details.trim(),
      });
      setSubmitting(false);
      setSubmitted(true);
    }, 320);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-[#0F1633]/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-profile-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[460px] bg-white rounded-t-[24px] sm:rounded-[24px] border border-[#E5E8F0] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        <div className="px-5 py-4 border-b border-[#EEF0F6] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                initialTriggerSource === 'suspicious_activity'
                  ? 'bg-[#FEE2E2] text-[#991B1B]'
                  : 'bg-[#F3F5F8] text-[#0F1633]'
              }`}
            >
              {initialTriggerSource === 'suspicious_activity' ? (
                <ShieldAlert className="w-4 h-4" />
              ) : (
                <Flag className="w-4 h-4" />
              )}
            </span>
            <div className="min-w-0">
              <h3
                id="report-profile-title"
                className="text-[15.5px] font-semibold text-[#0F1633] truncate"
              >
                {initialTriggerSource === 'suspicious_activity'
                  ? 'Report suspicious activity'
                  : 'Report business profile'}
              </h3>
              <p className="text-[11.5px] text-[#6E758A] truncate">
                {targetBusinessName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report dialog"
            className="w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-4">
            <span className="w-12 h-12 rounded-full bg-[#E8FAF3] text-[#118C5B] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </span>
            <div className="space-y-1.5">
              <h4 className="text-[16px] font-semibold text-[#0F1633]">
                Private report received
              </h4>
              <p className="text-[13px] text-[#6E758A] leading-relaxed">
                Zavii moderation will review this privately. Reports never appear
                as public reviews on the business profile.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-full bg-[#0F1633] text-white text-[13px] font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
            <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] px-3.5 py-2.5 flex items-start gap-2.5 text-[12px] text-[#4C5570]">
              <Lock className="w-3.5 h-3.5 text-[#0F1633] shrink-0 mt-0.5" />
              <span>
                Your report is private and goes straight to Zavii moderation. It is
                never posted publicly.
              </span>
            </div>

            <div className="space-y-2">
              <label className="block text-[12px] font-semibold text-[#0F1633]">
                What do you want to report?
              </label>
              <div className="space-y-1.5">
                {REPORT_CATEGORIES.map((item) => {
                  const selected = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCategory(item.id)}
                      className={`w-full text-left rounded-[12px] border px-3.5 py-2.5 transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#0F1633] bg-[#F8F9FC]'
                          : 'border-[#E7EAF2] bg-white hover:bg-[#F9FAFC]'
                      }`}
                    >
                      <div className="text-[13px] font-medium text-[#0F1633]">
                        {item.id}
                      </div>
                      <div className="text-[11.5px] text-[#6E758A] mt-0.5">
                        {item.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="profile-report-notes"
                  className="text-[12px] font-semibold text-[#0F1633]"
                >
                  Additional context (optional)
                </label>
                <span className="text-[11px] text-[#8E95A8] tabular-nums">
                  {details.length}/300
                </span>
              </div>
              <textarea
                id="profile-report-notes"
                rows={3}
                maxLength={300}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share dates, offer reference, or what raised concern..."
                className="w-full p-3 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
              />
            </div>

            {error && <InlineErrorAlert message={error} />}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="px-4 py-2.5 rounded-full text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {submitting ? 'Sending...' : 'Submit private report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
