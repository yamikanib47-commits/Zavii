import React, { useEffect, useState } from 'react';
import { AlertCircle, FileText, Loader2, ShieldAlert } from 'lucide-react';
import {
  LegalDocumentId,
  LegalDocumentRecord,
  PendingLegalUpdate,
} from '../../types/legal';
import { AuthSession } from '../../types/leads';

interface ReconsentGateModalProps {
  session: AuthSession | null;
  pendingUpdates: PendingLegalUpdate[];
  documents: LegalDocumentRecord[];
  onOpenDoc: (docId: LegalDocumentId) => void;
  onAcceptedAll: () => void;
  onLogout: () => void;
}

export const ReconsentGateModal: React.FC<ReconsentGateModalProps> = ({
  session,
  pendingUpdates,
  documents,
  onOpenDoc,
  onAcceptedAll,
  onLogout,
}) => {
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    // Always start un-preselected whenever pending updates change
    setCheckedMap({});
    setErrorMsg(null);
  }, [pendingUpdates]);

  if (!session?.isAuthenticated || pendingUpdates.length === 0) return null;

  const allChecked = pendingUpdates.every((u) => checkedMap[u.documentId] === true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allChecked) {
      setErrorMsg('Please review and confirm each updated legal document before continuing.');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/legal/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: session.fullName,
          phone: session.phone,
          role: session.role,
          consentType: 'policy-update',
          referenceId: `RECON-${Date.now()}`,
          consents: pendingUpdates.map((u) => ({
            documentId: u.documentId,
            version: u.activeVersion,
            accepted: true,
            statement: `Accepted updated ${u.title} v${u.activeVersion}`,
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not record updated policy acceptance.');
        setIsSubmitting(false);
        return;
      }
      onAcceptedAll();
    } catch {
      setErrorMsg('Network error while recording consent update.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center bg-[#0F1633]/65 backdrop-blur-[3px] p-0 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Updated legal terms require your review"
        className="w-full sm:max-w-[540px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl border border-[#E5E8F0] p-6 max-h-[90vh] overflow-y-auto text-[#0F1633]"
      >
        <div className="flex items-start gap-3 pb-4 border-b border-[#EEF0F6]">
          <span className="w-10 h-10 rounded-full bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </span>
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#B45309]">
              Updated Legal Terms
            </div>
            <h2 className="text-[18px] font-bold tracking-tight text-[#0F1633]">
              Please review and accept updated terms
            </h2>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Zavii has published updated versions of the document(s) below. Previous consent records remain preserved; please confirm the updated version to continue.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="pt-4 space-y-4">
          <div className="space-y-3">
            {pendingUpdates.map((upd) => {
              const doc = documents.find((d) => d.id === upd.documentId);
              const checked = checkedMap[upd.documentId] === true;
              return (
                <div
                  key={upd.documentId}
                  className="rounded-[16px] border border-[#DCE0EE] bg-[#F8F9FC] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[13.5px] font-semibold text-[#0F1633]">
                        {upd.title}
                      </span>
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-[#0F1633] text-[#66F7C2] text-[10.5px] font-semibold">
                        v{upd.activeVersion}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDoc(upd.documentId)}
                      className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#118C5B] hover:underline cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Read full text
                    </button>
                  </div>

                  <p className="text-[12px] text-[#4C5570] leading-relaxed">
                    <strong>What changed:</strong> {upd.changeNote}
                    {upd.previousAcceptedVersion && (
                      <span className="block text-[11px] text-[#6E758A] mt-0.5">
                        Previously accepted: v{upd.previousAcceptedVersion}
                      </span>
                    )}
                  </p>

                  {doc?.versions[0]?.summaryPoints?.[0] && (
                    <div className="text-[11.5px] text-[#6E758A] bg-white rounded-xl px-3 py-2 border border-[#E7EAF2]">
                      {doc.versions[0].summaryPoints[0]}
                    </div>
                  )}

                  <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setCheckedMap((prev) => ({
                          ...prev,
                          [upd.documentId]: e.target.checked,
                        }));
                        if (errorMsg) setErrorMsg(null);
                      }}
                      className="w-4 h-4 mt-0.5 rounded accent-[#0F1633] cursor-pointer shrink-0"
                    />
                    <span className="text-[12px] font-medium text-[#0F1633] leading-snug">
                      I have reviewed and agree to the updated {upd.title} (v{upd.activeVersion}).
                    </span>
                  </label>
                </div>
              );
            })}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 flex items-start gap-2 text-[12px] text-[#991B1B]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onLogout}
              className="text-[12.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
            >
              Sign out instead
            </button>
            <button
              type="submit"
              disabled={!allChecked || isSubmitting}
              className="h-11 px-6 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] disabled:opacity-50 text-[#0F1633] text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving consent...
                </>
              ) : (
                'Accept & Continue'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
