import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  FileText,
  Scale,
  ShieldCheck,
  X,
} from 'lucide-react';
import { LegalDocumentId, LegalDocumentRecord } from '../../types/legal';
import { DRAFT_LEGAL_NOTICE } from '../../data/legalDocuments';

interface LegalDocumentModalProps {
  documents: LegalDocumentRecord[];
  initialDocId: LegalDocumentId | null;
  onClose: () => void;
}

export const LegalDocumentModal: React.FC<LegalDocumentModalProps> = ({
  documents,
  initialDocId,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<LegalDocumentId>(
    initialDocId || 'terms'
  );
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);
  const [showFullText, setShowFullText] = useState(true);

  useEffect(() => {
    if (initialDocId) {
      setSelectedId(initialDocId);
      setSelectedVersion(null);
      setShowFullText(true);
    }
  }, [initialDocId]);

  if (!initialDocId) return null;

  const doc = documents.find((d) => d.id === selectedId) || documents[0];
  if (!doc) return null;

  const versionObj =
    doc.versions.find((v) => v.version === (selectedVersion || doc.activeVersion)) ||
    doc.versions[0];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-[#0F1633]/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={doc.title}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[700px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl border border-[#E5E8F0] flex flex-col max-h-[90vh] overflow-hidden text-[#0F1633]"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#EEF0F6] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-full bg-[#0F1633] text-[#66F7C2] flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-[16px] sm:text-[18px] font-bold tracking-tight truncate">
                {doc.title}
              </h2>
              <div className="text-[11.5px] text-[#6E758A] flex flex-wrap items-center gap-x-2">
                <span>Version {versionObj.version}</span>
                <span>·</span>
                <span>
                  {versionObj.version === doc.activeVersion ? 'Active draft' : 'Archived version'}
                </span>
                <span>·</span>
                <span>Republic of Zambia</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal document"
            className="w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Document Tabs */}
        <div className="px-5 sm:px-6 py-2.5 border-b border-[#EEF0F6] bg-[#F8F9FC] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {documents.map((item) => {
            const active = item.id === doc.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setSelectedVersion(null);
                }}
                className={`px-3 py-1.5 rounded-full text-[11.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F1633] text-white'
                    : 'bg-white border border-[#DCE0EE] text-[#4C5570] hover:text-[#0F1633]'
                }`}
              >
                {item.shortTitle}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Mandatory Draft Review Banner */}
          <div className="rounded-[14px] bg-[#FFFBEB] border border-[#FDE68A] p-3.5 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
            <div className="text-[12px] text-[#92400E] leading-relaxed">
              <strong className="font-semibold block text-[#78350F]">
                Draft Legal Document — Subject to Zambian Legal Review
              </strong>
              {versionObj.draftDisclaimer || DRAFT_LEGAL_NOTICE}
            </div>
          </div>

          {/* Version selector if multiple versions exist */}
          {doc.versions.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="text-[#6E758A]">
                Audience: <strong className="text-[#0F1633]">{doc.audience}</strong>
              </span>
              <div className="flex items-center gap-2">
                <label className="text-[#6E758A]">Version:</label>
                <select
                  value={versionObj.version}
                  onChange={(e) => setSelectedVersion(e.target.value)}
                  className="h-8 px-2.5 rounded-full border border-[#DCE0EE] bg-white text-[12px] font-medium text-[#0F1633]"
                >
                  {doc.versions.map((v) => (
                    <option key={v.version} value={v.version}>
                      v{v.version} ({new Date(v.publishedAt).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Concise Key Takeaways Summary */}
          <div className="rounded-[16px] bg-[#E8FAF3]/80 border border-[#66F7C2]/60 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#0F1633]">
              <ShieldCheck className="w-4 h-4 text-[#118C5B] shrink-0" />
              Key points at a glance
            </div>
            <ul className="space-y-1.5">
              {versionObj.summaryPoints.map((pt, idx) => (
                <li
                  key={idx}
                  className="text-[12.5px] text-[#35444C] flex items-start gap-2 leading-relaxed"
                >
                  <Check className="w-3.5 h-3.5 text-[#118C5B] shrink-0 mt-1" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Expandable Full Draft Document Sections */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setShowFullText((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-[12px] bg-[#F3F5F8] hover:bg-[#EAEFF6] text-[12.5px] font-semibold text-[#0F1633] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Full draft document ({versionObj.sections.length} sections)
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  showFullText ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showFullText && (
              <div className="space-y-4 pt-1">
                {versionObj.sections.map((sec, i) => (
                  <div
                    key={`${sec.heading}-${i}`}
                    className="rounded-[14px] border border-[#E7EAF2] bg-white p-4 space-y-1.5"
                  >
                    <h3 className="text-[13.5px] font-semibold text-[#0F1633]">
                      {sec.heading}
                    </h3>
                    <p className="text-[12.5px] text-[#4C5570] leading-relaxed whitespace-pre-line">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[#EEF0F6] bg-[#F8F9FC] flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] text-[#6E758A]">
            Last updated: {new Date(versionObj.publishedAt).toLocaleDateString()} · {versionObj.changeNote}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold cursor-pointer shrink-0"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Reusable Mandatory Un-Preselected Consent Checkbox Row                     */
/* -------------------------------------------------------------------------- */
export interface ConsentCheckboxItem {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
}

export const LegalConsentChecklist: React.FC<{
  heading?: string;
  items: ConsentCheckboxItem[];
  onOpenDoc?: (docId: LegalDocumentId) => void;
  showQuickLinks?: boolean;
}> = ({ heading, items, onOpenDoc, showQuickLinks = false }) => (
  <div className="rounded-[16px] border border-[#DCE0EE] bg-[#F8F9FC] p-4 space-y-3">
    {heading && (
      <div className="text-[12.5px] font-semibold text-[#0F1633]">{heading}</div>
    )}

    <div className="space-y-2.5">
      {items.map((item) => (
        <label
          key={item.id}
          className="flex items-start gap-2.5 min-h-[32px] cursor-pointer select-none"
        >
          <input
            type="checkbox"
            checked={item.checked}
            onChange={(e) => item.onChange(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded accent-[#0F1633] cursor-pointer shrink-0"
          />
          <span className="text-[12px] text-[#4C5570] leading-snug">
            {item.label}
          </span>
        </label>
      ))}
    </div>

    {showQuickLinks && onOpenDoc && (
      <div className="pt-2 border-t border-[#E5E8F0] flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#6E758A]">
        <button
          type="button"
          onClick={() => onOpenDoc('acceptable-use')}
          className="hover:text-[#0F1633] underline cursor-pointer"
        >
          Acceptable Use Policy
        </button>
        <button
          type="button"
          onClick={() => onOpenDoc('user-agreement')}
          className="hover:text-[#0F1633] underline cursor-pointer"
        >
          User Agreement
        </button>
      </div>
    )}
  </div>
);
