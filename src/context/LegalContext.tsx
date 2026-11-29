import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { X } from 'lucide-react';
import { INITIAL_LEGAL_DOCUMENTS } from '../data/legalDocuments';
import {
  LegalDocumentId,
  LegalDocumentRecord,
  OfferAgreementAcceptanceResponse,
  OfferAgreementContext,
  PendingLegalUpdate,
} from '../types/legal';
import { AuthSession } from '../types/leads';
import { LegalDocumentModal } from '../components/legal/LegalDocumentModal';
import { OfferAgreementModal } from '../components/legal/OfferAgreementModal';
import { ReconsentGateModal } from '../components/legal/ReconsentGateModal';
import { LegalCentreSection } from '../components/legal/LegalCentreSection';

interface LegalContextValue {
  documents: LegalDocumentRecord[];
  pendingUpdates: PendingLegalUpdate[];
  openDocument: (docId: LegalDocumentId) => void;
  openLegalCentre: (subTab?: 'documents' | 'my-consents' | 'admin') => void;
  openOfferAgreement: (
    context: OfferAgreementContext,
    onAccepted: (res: OfferAgreementAcceptanceResponse) => void
  ) => void;
  refreshDocuments: () => Promise<void>;
  refreshLegalStatus: (session: AuthSession | null) => Promise<void>;
  setDocuments: React.Dispatch<React.SetStateAction<LegalDocumentRecord[]>>;
}

const LegalContext = createContext<LegalContextValue | null>(null);

export const LegalProvider: React.FC<{
  session: AuthSession | null;
  onLogout: () => void;
  children: React.ReactNode;
}> = ({ session, onLogout, children }) => {
  const [documents, setDocuments] = useState<LegalDocumentRecord[]>(
    INITIAL_LEGAL_DOCUMENTS
  );
  const [activeDocId, setActiveDocId] = useState<LegalDocumentId | null>(null);
  const [pendingUpdates, setPendingUpdates] = useState<PendingLegalUpdate[]>([]);
  const [centreModalTab, setCentreModalTab] = useState<
    'documents' | 'my-consents' | 'admin' | null
  >(null);

  const [offerModalState, setOfferModalState] = useState<{
    context: OfferAgreementContext;
    onAccepted: (res: OfferAgreementAcceptanceResponse) => void;
  } | null>(null);

  const refreshDocuments = useCallback(async () => {
    try {
      const res = await fetch('/api/legal/documents');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.documents) && data.documents.length > 0) {
        setDocuments(data.documents);
      }
    } catch {
      // Keep initial documents fallback
    }
  }, []);

  const refreshLegalStatus = useCallback(async (targetSession: AuthSession | null) => {
    if (!targetSession?.isAuthenticated || !targetSession.phone) {
      setPendingUpdates([]);
      return;
    }
    try {
      const res = await fetch(
        `/api/legal/status?phone=${encodeURIComponent(
          targetSession.phone
        )}&role=${encodeURIComponent(targetSession.role)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.documents) && data.documents.length > 0) {
        setDocuments(data.documents);
      }
      setPendingUpdates(
        Array.isArray(data.pendingUpdates) ? data.pendingUpdates : []
      );
    } catch {
      // Non-blocking fallback
    }
  }, []);

  useEffect(() => {
    refreshDocuments();
  }, [refreshDocuments]);

  useEffect(() => {
    refreshLegalStatus(session);
  }, [session, refreshLegalStatus]);

  const openDocument = useCallback((docId: LegalDocumentId) => {
    setActiveDocId(docId);
  }, []);

  const openLegalCentre = useCallback(
    (subTab: 'documents' | 'my-consents' | 'admin' = 'documents') => {
      setCentreModalTab(subTab);
    },
    []
  );

  const openOfferAgreement = useCallback(
    (
      context: OfferAgreementContext,
      onAccepted: (res: OfferAgreementAcceptanceResponse) => void
    ) => {
      setOfferModalState({ context, onAccepted });
    },
    []
  );

  return (
    <LegalContext.Provider
      value={{
        documents,
        pendingUpdates,
        openDocument,
        openLegalCentre,
        openOfferAgreement,
        refreshDocuments,
        refreshLegalStatus,
        setDocuments,
      }}
    >
      {children}

      {/* Full Legal Document Viewer */}
      <LegalDocumentModal
        documents={documents}
        initialDocId={activeDocId}
        onClose={() => setActiveDocId(null)}
      />

      {/* Contextual Offer Acceptance Agreement Modal */}
      <OfferAgreementModal
        context={offerModalState?.context || null}
        documents={documents}
        onOpenDoc={openDocument}
        onAccepted={(res) => {
          const cb = offerModalState?.onAccepted;
          setOfferModalState(null);
          cb?.(res);
        }}
        onClose={() => setOfferModalState(null)}
      />

      {/* Updated Terms Re-acceptance Gate */}
      <ReconsentGateModal
        session={session}
        pendingUpdates={pendingUpdates}
        documents={documents}
        onOpenDoc={openDocument}
        onAcceptedAll={() => {
          refreshLegalStatus(session);
        }}
        onLogout={onLogout}
      />

      {/* Standalone Legal & Admin Centre Modal (for Footer & Guest views) */}
      {centreModalTab && (
        <div
          className="fixed inset-0 z-[55] flex items-end sm:items-center justify-center bg-[#0F1633]/50 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={() => setCentreModalTab(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Zavii Legal & Compliance Centre"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[960px] bg-[#F3F5F8] rounded-t-[24px] sm:rounded-[24px] shadow-2xl border border-[#E5E8F0] max-h-[92vh] overflow-y-auto p-4 sm:p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
                Zavii Zambia · Legal &amp; Compliance
              </span>
              <button
                type="button"
                onClick={() => setCentreModalTab(null)}
                aria-label="Close legal centre"
                className="w-9 h-9 rounded-full bg-white border border-[#E7EAF2] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#0F1633]" />
              </button>
            </div>
            <LegalCentreSection
              session={session}
              documents={documents}
              initialSubTab={centreModalTab}
              onOpenDoc={openDocument}
              onDocumentsUpdated={setDocuments}
              onStatusRefreshRequested={() => refreshLegalStatus(session)}
            />
          </div>
        </div>
      )}
    </LegalContext.Provider>
  );
};

export function useLegal(): LegalContextValue {
  const ctx = useContext(LegalContext);
  if (!ctx) {
    throw new Error('useLegal must be used inside a LegalProvider');
  }
  return ctx;
}
