import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import {
  ConsentRecord,
  LegalDocumentId,
  LegalDocumentRecord,
} from '../../types/legal';
import { AuthSession } from '../../types/leads';
import { AdminLegalConsole } from './AdminLegalConsole';
import { DRAFT_LEGAL_NOTICE } from '../../data/legalDocuments';

interface LegalCentreSectionProps {
  session?: AuthSession | null;
  documents: LegalDocumentRecord[];
  onOpenDoc: (docId: LegalDocumentId) => void;
  onDocumentsUpdated?: (docs: LegalDocumentRecord[]) => void;
  onStatusRefreshRequested?: () => void;
  initialSubTab?: 'documents' | 'my-consents' | 'admin';
}

export const LegalCentreSection: React.FC<LegalCentreSectionProps> = ({
  session,
  documents,
  onOpenDoc,
  onDocumentsUpdated,
  onStatusRefreshRequested,
  initialSubTab = 'documents',
}) => {
  const [subTab, setSubTab] = useState<'documents' | 'my-consents' | 'admin'>(
    initialSubTab
  );
  const [myConsents, setMyConsents] = useState<ConsentRecord[]>([]);
  const [loadingConsents, setLoadingConsents] = useState(false);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (!session?.phone) {
      setMyConsents([]);
      return;
    }
    setLoadingConsents(true);
    fetch(
      `/api/legal/status?phone=${encodeURIComponent(session.phone)}&role=${encodeURIComponent(
        session.role
      )}`
    )
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.consents)) setMyConsents(d.consents);
      })
      .catch(() => {})
      .finally(() => setLoadingConsents(false));
  }, [session?.phone, session?.role, subTab]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[#0F1633] flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#118C5B]" />
              Legal Framework &amp; Consent Records
            </h2>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Review Zavii&apos;s Zambian draft legal policies, inspect your accepted consent history, or manage policy versions as an administrator.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSubTab('documents')}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                subTab === 'documents'
                  ? 'bg-[#0F1633] text-white'
                  : 'bg-[#F3F5F8] text-[#4C5570] hover:text-[#0F1633]'
              }`}
            >
              Legal Documents ({documents.length})
            </button>
            {session?.isAuthenticated && (
              <button
                type="button"
                onClick={() => setSubTab('my-consents')}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                  subTab === 'my-consents'
                    ? 'bg-[#0F1633] text-white'
                    : 'bg-[#F3F5F8] text-[#4C5570] hover:text-[#0F1633]'
                }`}
              >
                My Accepted Terms
              </button>
            )}
            <button
              type="button"
              onClick={() => setSubTab('admin')}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                subTab === 'admin'
                  ? 'bg-[#0F1633] text-white'
                  : 'bg-[#F3F5F8] text-[#4C5570] hover:text-[#0F1633]'
              }`}
            >
              Admin Management
            </button>
          </div>
        </div>

        <div className="rounded-[12px] bg-[#FFFBEB] border border-[#FDE68A] px-3.5 py-2.5 flex items-start gap-2.5 text-[11.5px] text-[#92400E]">
          <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
          <span>{DRAFT_LEGAL_NOTICE}</span>
        </div>
      </div>

      {subTab === 'documents' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {documents.map((doc) => {
            const activeVer =
              doc.versions.find((v) => v.version === doc.activeVersion) ||
              doc.versions[0];
            return (
              <div
                key={doc.id}
                className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#118C5B]">
                      <FileText className="w-3.5 h-3.5" />
                      Draft v{doc.activeVersion}
                    </span>
                    <span className="text-[11px] text-[#6E758A]">
                      {doc.versions.length} version(s)
                    </span>
                  </div>
                  <h3 className="text-[15px] font-bold text-[#0F1633]">
                    {doc.title}
                  </h3>
                  <p className="text-[12px] text-[#6E758A] leading-relaxed">
                    {activeVer?.summaryPoints[0] || doc.audience}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#F0F2F7]">
                  <span className="text-[11px] text-[#8E95A8]">
                    Updated {new Date(doc.updatedAt).toLocaleDateString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenDoc(doc.id)}
                    className="px-4 py-1.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12px] font-semibold cursor-pointer"
                  >
                    Read document
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subTab === 'my-consents' && (
        <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#118C5B]" />
            <h3 className="text-[15px] font-semibold text-[#0F1633]">
              Your Recorded Consent History
            </h3>
          </div>

          {loadingConsents ? (
            <p className="text-[12.5px] text-[#6E758A]">Loading consent history...</p>
          ) : myConsents.length === 0 ? (
            <p className="text-[12.5px] text-[#6E758A]">
              No recorded consent entries found yet for {session?.phone}.
            </p>
          ) : (
            <div className="divide-y divide-[#F0F2F7]">
              {myConsents.map((rec) => (
                <div
                  key={rec.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-[13px] font-semibold text-[#0F1633] flex items-center gap-2">
                      <span>
                        {rec.documentName} (v{rec.documentVersion})
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#E8FAF3] text-[#118C5B] text-[10.5px] font-semibold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        {rec.status}
                      </span>
                    </div>
                    <div className="text-[11.5px] text-[#6E758A] mt-0.5">
                      Type: {rec.consentType} · Ref: {rec.referenceId}
                    </div>
                  </div>
                  <div className="text-[11.5px] text-[#8E95A8] tabular-nums">
                    {new Date(rec.acceptedAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'admin' && (
        <AdminLegalConsole
          onDocumentsUpdated={onDocumentsUpdated}
          onStatusRefreshRequested={onStatusRefreshRequested}
        />
      )}
    </div>
  );
};
