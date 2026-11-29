import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  History,
  KeyRound,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  ConsentRecord,
  LegalAuditEntry,
  LegalDocumentId,
  LegalDocumentRecord,
  UserComplianceRow,
} from '../../types/legal';

interface AdminOverviewData {
  documents: LegalDocumentRecord[];
  consentRecords: ConsentRecord[];
  complianceMatrix: UserComplianceRow[];
  auditLog: LegalAuditEntry[];
  guestRequestsCount: number;
}

interface AdminLegalConsoleProps {
  onDocumentsUpdated?: (docs: LegalDocumentRecord[]) => void;
  onStatusRefreshRequested?: () => void;
}

type AdminTab = 'documents' | 'consents' | 'compliance' | 'audit';

export const AdminLegalConsole: React.FC<AdminLegalConsoleProps> = ({
  onDocumentsUpdated,
  onStatusRefreshRequested,
}) => {
  const [authStatus, setAuthStatus] = useState<{
    configured: boolean;
    mode: 'env' | 'local' | 'unconfigured';
  } | null>(null);
  // Bearer token held strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('documents');
  const [loadingOverview, setLoadingOverview] = useState(false);

  // Document Editor / Publisher State
  const [selectedDocId, setSelectedDocId] = useState<LegalDocumentId>('terms');
  const [inspectVersion, setInspectVersion] = useState<string>('');
  const [editChangeNote, setEditChangeNote] = useState('');
  const [editSummaryText, setEditSummaryText] = useState('');
  const [editSections, setEditSections] = useState<
    Array<{ heading: string; body: string }>
  >([]);
  const [requiresReacceptance, setRequiresReacceptance] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [publishFeedback, setPublishFeedback] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);

  // Consent Records Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDoc, setFilterDoc] = useState<'all' | LegalDocumentId>('all');
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    fetch('/api/legal/admin/auth-status')
      .then((r) => r.json())
      .then((d) => setAuthStatus(d))
      .catch(() => setAuthStatus({ configured: false, mode: 'unconfigured' }));
  }, []);

  const loadOverview = useCallback(
    async (token: string) => {
      setLoadingOverview(true);
      try {
        const res = await fetch('/api/legal/admin/overview', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          setAdminToken(null);
          setAuthError('Administrator session expired. Please sign in again.');
          return;
        }
        const data = (await res.json()) as AdminOverviewData;
        setOverview(data);
        if (data.documents) {
          onDocumentsUpdated?.(data.documents);
        }
      } finally {
        setLoadingOverview(false);
      }
    },
    [onDocumentsUpdated]
  );

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = authStatus?.configured
        ? '/api/legal/admin/login'
        : '/api/legal/admin/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPasscode('');
      setAdminToken(data.token);
      setAuthStatus((prev) => ({
        configured: true,
        mode: prev?.mode === 'env' ? 'env' : 'local',
      }));
      await loadOverview(data.token);
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const selectedDoc = useMemo(
    () => overview?.documents.find((d) => d.id === selectedDocId) || null,
    [overview, selectedDocId]
  );

  // Sync editor fields when selected document changes
  useEffect(() => {
    if (!selectedDoc) return;
    const activeVer =
      selectedDoc.versions.find((v) => v.version === selectedDoc.activeVersion) ||
      selectedDoc.versions[0];
    setInspectVersion(selectedDoc.activeVersion);
    setEditSummaryText(activeVer.summaryPoints.join('\n'));
    setEditSections(activeVer.sections.map((s) => ({ ...s })));
    setEditChangeNote('');
    setPublishFeedback(null);
    setPublishError(null);
  }, [selectedDoc]);

  const handlePublishNewVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !selectedDoc) return;
    setPublishError(null);
    setPublishFeedback(null);
    setPublishing(true);

    try {
      const res = await fetch(
        `/api/legal/admin/documents/${selectedDoc.id}/publish`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({
            requiresReacceptance,
            changeNote: editChangeNote,
            summaryPoints: editSummaryText
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean),
            sections: editSections,
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPublishError(data.error || 'Could not publish document version.');
        return;
      }
      setOverview(data.overview);
      onDocumentsUpdated?.(data.overview.documents);
      onStatusRefreshRequested?.();
      setPublishFeedback(
        `Published ${data.document.title} v${data.document.activeVersion}. Historical versions and past user consent records remain intact.`
      );
      setEditChangeNote('');
    } catch {
      setPublishError('Network error while publishing.');
    } finally {
      setPublishing(false);
    }
  };

  const handleExport = async (format: 'csv' | 'json') => {
    if (!adminToken) return;
    const res = await fetch(`/api/legal/admin/consents/export?format=${format}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zavii-consent-records.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    await loadOverview(adminToken);
  };

  const filteredConsents = useMemo(() => {
    if (!overview) return [];
    const q = searchTerm.trim().toLowerCase();
    return overview.consentRecords.filter((r) => {
      if (filterDoc !== 'all' && r.documentId !== filterDoc) return false;
      if (filterType !== 'all' && r.consentType !== filterType) return false;
      if (!q) return true;
      return (
        r.subjectName.toLowerCase().includes(q) ||
        r.subjectPhone.toLowerCase().includes(q) ||
        r.subjectKey.toLowerCase().includes(q) ||
        r.referenceId.toLowerCase().includes(q) ||
        r.documentName.toLowerCase().includes(q)
      );
    });
  }, [overview, searchTerm, filterDoc, filterType]);

  /* ------------------------------------------------------------------------ */
  /* Unauthenticated Admin Login / First-Run Passcode Setup Gate              */
  /* ------------------------------------------------------------------------ */
  if (!adminToken) {
    return (
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-6 max-w-md space-y-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-[#0F1633] text-[#66F7C2] flex items-center justify-center shrink-0">
            <Lock className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-[16px] font-semibold text-[#0F1633]">
              Administrative Legal Management
            </h3>
            <p className="text-[12px] text-[#6E758A]">
              {authStatus?.configured
                ? 'Sign in with your administrator passcode to publish document versions, audit consents, and export records.'
                : 'Set an administrator passcode (6+ characters) to secure Zavii legal management.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-3">
          <div>
            <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
              {authStatus?.configured
                ? 'Administrator passcode'
                : 'Create administrator passcode'}
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#8E95A8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (authError) setAuthError(null);
                }}
                minLength={6}
                required
                placeholder={
                  authStatus?.configured
                    ? 'Enter administrator passcode'
                    : 'Choose a passcode (min 6 characters)'
                }
                className="w-full h-11 pl-10 pr-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
              />
            </div>
          </div>

          {authError && (
            <div className="rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-[12px] text-[#991B1B] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full h-11 rounded-full bg-[#0F1633] hover:bg-[#1B254F] disabled:opacity-60 text-white text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {authLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying...
              </>
            ) : authStatus?.configured ? (
              'Unlock Legal Console'
            ) : (
              'Configure & Unlock Legal Console'
            )}
          </button>
        </form>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Authenticated Admin Console                                              */
  /* ------------------------------------------------------------------------ */
  const inspectedVersionObj =
    selectedDoc?.versions.find((v) => v.version === inspectVersion) ||
    selectedDoc?.versions[0];

  const nonCompliantUsersCount =
    overview?.complianceMatrix.filter((u) => !u.acceptedLatestAll).length || 0;

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-[#121933] text-white rounded-[20px] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#66F7C2]">
            Legal &amp; Compliance Administration
          </div>
          <h3 className="text-[18px] font-bold mt-0.5">
            Zavii Legal Framework Management
          </h3>
          <p className="text-[12px] text-white/70 mt-0.5">
            {overview?.documents.length || 5} managed draft documents ·{' '}
            {overview?.consentRecords.length || 0} immutable consent records ·{' '}
            {nonCompliantUsersCount} pending re-acceptance
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadOverview(adminToken)}
            className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingOverview ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setAdminToken(null);
              setOverview(null);
            }}
            className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-[12px] font-medium cursor-pointer"
          >
            Lock Console
          </button>
        </div>
      </div>

      {/* Console Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'documents', label: 'Documents & Versions', icon: FileText },
            { id: 'consents', label: 'Acceptance Records', icon: ShieldCheck },
            {
              id: 'compliance',
              label: `Pending Re-acceptance (${nonCompliantUsersCount})`,
              icon: Users,
            },
            { id: 'audit', label: 'Audit Trail', icon: History },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0F1633] text-white'
                  : 'bg-white border border-[#E7EAF2] text-[#4C5570] hover:text-[#0F1633]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DOCUMENTS & VERSIONS */}
      {activeTab === 'documents' && overview && selectedDoc && (
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4 items-start">
          {/* Document Selector */}
          <div className="bg-white rounded-[20px] border border-[#E7EAF2] divide-y divide-[#F0F2F7] overflow-hidden">
            {overview.documents.map((doc) => {
              const active = doc.id === selectedDocId;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full px-4 py-3 text-left transition-colors cursor-pointer ${
                    active ? 'bg-[#E8FAF3]' : 'hover:bg-[#F9FAFC]'
                  }`}
                >
                  <div className="text-[13px] font-semibold text-[#0F1633]">
                    {doc.title}
                  </div>
                  <div className="text-[11px] text-[#6E758A] mt-0.5 flex items-center justify-between">
                    <span>Active: v{doc.activeVersion}</span>
                    <span>{doc.versions.length} ver.</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Version History + Publish Form */}
          <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EEF0F6]">
              <div>
                <h4 className="text-[16px] font-bold text-[#0F1633]">
                  {selectedDoc.title} (Active v{selectedDoc.activeVersion})
                </h4>
                <p className="text-[12px] text-[#6E758A]">
                  Publishing creates a new immutable version while keeping all previous versions intact.
                </p>
              </div>
              <div className="flex items-center gap-2 text-[12px]">
                <span className="text-[#6E758A]">Inspect version:</span>
                <select
                  value={inspectVersion}
                  onChange={(e) => setInspectVersion(e.target.value)}
                  className="h-9 px-3 rounded-full border border-[#DCE0EE] bg-[#F8F9FC] text-[12px] font-semibold text-[#0F1633]"
                >
                  {selectedDoc.versions.map((v) => (
                    <option key={v.version} value={v.version}>
                      v{v.version} — {new Date(v.publishedAt).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {inspectedVersionObj &&
              inspectedVersionObj.version !== selectedDoc.activeVersion && (
                <div className="rounded-[14px] bg-[#F8F9FC] border border-[#DCE0EE] p-4 space-y-2">
                  <div className="text-[12px] font-semibold text-[#0F1633]">
                    Archived Version v{inspectedVersionObj.version} (Read-only snapshot)
                  </div>
                  <div className="text-[11.5px] text-[#6E758A]">
                    Published {new Date(inspectedVersionObj.publishedAt).toLocaleString()} ·{' '}
                    {inspectedVersionObj.changeNote}
                  </div>
                  <div className="text-[12px] text-[#4C5570] max-h-40 overflow-y-auto space-y-2 pt-1">
                    {inspectedVersionObj.sections.map((s, idx) => (
                      <div key={idx}>
                        <strong className="text-[#0F1633]">{s.heading}: </strong>
                        {s.body}
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <form onSubmit={handlePublishNewVersion} className="space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1633] mb-1">
                  Change summary note (required for audit log)
                </label>
                <input
                  type="text"
                  value={editChangeNote}
                  onChange={(e) => setEditChangeNote(e.target.value)}
                  placeholder="e.g. Clarified Zambian commission payout deadline & ZRA inspection note"
                  required
                  className="w-full h-10 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F1633] mb-1">
                  Key points summary (one bullet per line)
                </label>
                <textarea
                  rows={3}
                  value={editSummaryText}
                  onChange={(e) => setEditSummaryText(e.target.value)}
                  className="w-full p-3 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[12.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-semibold text-[#0F1633]">
                    Document clauses ({editSections.length})
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditSections((prev) => [
                        ...prev,
                        {
                          heading: `${prev.length + 1}. Additional Clause`,
                          body: '',
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#118C5B] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add clause
                  </button>
                </div>

                <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                  {editSections.map((sec, idx) => (
                    <div
                      key={idx}
                      className="rounded-[12px] border border-[#E7EAF2] bg-[#F9FAFC] p-3 space-y-2"
                    >
                      <input
                        type="text"
                        value={sec.heading}
                        onChange={(e) =>
                          setEditSections((prev) =>
                            prev.map((s, i) =>
                              i === idx ? { ...s, heading: e.target.value } : s
                            )
                          )
                        }
                        className="w-full h-9 px-3 rounded-lg border border-[#DCE0EE] bg-white text-[12.5px] font-semibold text-[#0F1633]"
                      />
                      <textarea
                        rows={3}
                        value={sec.body}
                        onChange={(e) =>
                          setEditSections((prev) =>
                            prev.map((s, i) =>
                              i === idx ? { ...s, body: e.target.value } : s
                            )
                          )
                        }
                        className="w-full p-2.5 rounded-lg border border-[#DCE0EE] bg-white text-[12px] text-[#4C5570]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <label className="flex items-start gap-2.5 rounded-[12px] bg-[#FFFBEB] border border-[#FDE68A] p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requiresReacceptance}
                  onChange={(e) => setRequiresReacceptance(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded accent-[#0F1633] cursor-pointer"
                />
                <span className="text-[12px] text-[#78350F] leading-snug">
                  <strong>Require user re-acceptance (Major update):</strong> Bump major version and prompt existing users to review and re-confirm before continuing.
                </span>
              </label>

              {publishError && (
                <div className="rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2 text-[12px] text-[#991B1B]">
                  {publishError}
                </div>
              )}

              {publishFeedback && (
                <div className="rounded-[12px] bg-[#E8FAF3] border border-[#66F7C2] px-3.5 py-2.5 text-[12px] text-[#118C5B] font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{publishFeedback}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={publishing}
                className="h-11 px-6 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] disabled:opacity-60 text-[#0F1633] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                {publishing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Publishing version...
                  </>
                ) : (
                  `Publish New Version of ${selectedDoc.shortTitle}`
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: ACCEPTANCE RECORDS + EXPORT */}
      {activeTab === 'consents' && overview && (
        <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-[16px] font-bold text-[#0F1633]">
                Immutable Consent Records ({filteredConsents.length})
              </h4>
              <p className="text-[12px] text-[#6E758A]">
                Append-only log of all registration, guest submission, offer acceptance, and policy update consents.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleExport('csv')}
                className="px-4 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => handleExport('json')}
                className="px-4 py-2 rounded-full border border-[#DCE0EE] hover:border-[#0F1633] text-[#0F1633] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, phone, ref code..."
              className="h-10 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[12.5px] text-[#0F1633]"
            />
            <select
              value={filterDoc}
              onChange={(e) =>
                setFilterDoc(e.target.value as 'all' | LegalDocumentId)
              }
              className="h-10 px-3 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[12.5px] text-[#0F1633]"
            >
              <option value="all">All documents</option>
              {overview.documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="h-10 px-3 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[12.5px] text-[#0F1633]"
            >
              <option value="all">All consent types</option>
              <option value="registration">Registration</option>
              <option value="guest-request">Guest Request</option>
              <option value="offer-acceptance">Offer Acceptance</option>
              <option value="policy-update">Policy Update</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px] border-collapse">
              <thead>
                <tr className="border-b border-[#E7EAF2] text-[#6E758A]">
                  <th className="py-2.5 pr-3 font-semibold">Subject / Ref</th>
                  <th className="py-2.5 pr-3 font-semibold">Document</th>
                  <th className="py-2.5 pr-3 font-semibold">Version</th>
                  <th className="py-2.5 pr-3 font-semibold">Type</th>
                  <th className="py-2.5 pr-3 font-semibold">Reference</th>
                  <th className="py-2.5 pr-3 font-semibold">Timestamp</th>
                  <th className="py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F7]">
                {filteredConsents.map((rec) => (
                  <tr key={rec.id} className="align-top">
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-[#0F1633]">
                        {rec.subjectName}
                      </div>
                      <div className="text-[11px] text-[#6E758A] tabular-nums">
                        {rec.subjectPhone} · {rec.subjectRole}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-[#0F1633]">
                      {rec.documentName}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums">
                      v{rec.documentVersion}
                    </td>
                    <td className="py-2.5 pr-3 text-[#4C5570]">{rec.consentType}</td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-[#0F1633]">
                      {rec.referenceId}
                    </td>
                    <td className="py-2.5 pr-3 text-[#6E758A] tabular-nums whitespace-nowrap">
                      {new Date(rec.acceptedAt).toLocaleString()}
                    </td>
                    <td className="py-2.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E8FAF3] text-[#118C5B] text-[11px] font-semibold">
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PENDING RE-ACCEPTANCE */}
      {activeTab === 'compliance' && overview && (
        <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 space-y-4">
          <div>
            <h4 className="text-[16px] font-bold text-[#0F1633]">
              User Version Compliance &amp; Pending Re-acceptance
            </h4>
            <p className="text-[12px] text-[#6E758A]">
              Registered users whose latest accepted version lags behind active required policies will be prompted to accept before continuing.
            </p>
          </div>

          <div className="divide-y divide-[#F0F2F7]">
            {overview.complianceMatrix.map((row) => (
              <div
                key={row.subjectKey}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-[13.5px] font-semibold text-[#0F1633]">
                    {row.fullName}{' '}
                    <span className="text-[11px] font-medium text-[#6E758A] uppercase">
                      ({row.role})
                    </span>
                  </div>
                  <div className="text-[12px] text-[#6E758A] tabular-nums">
                    {row.phone} · {row.userId}
                  </div>
                </div>

                {row.acceptedLatestAll ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8FAF3] text-[#118C5B] text-[11.5px] font-semibold self-start sm:self-center">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Up to date
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {row.missingDocuments.map((m) => (
                      <span
                        key={m.documentId}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-semibold"
                      >
                        <Clock className="w-3 h-3" />
                        {m.documentTitle}: needs v{m.requiredVersion} (has{' '}
                        {m.acceptedVersion ? `v${m.acceptedVersion}` : 'none'})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: AUDIT TRAIL */}
      {activeTab === 'audit' && overview && (
        <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 space-y-3">
          <h4 className="text-[16px] font-bold text-[#0F1633]">
            Legal &amp; Consent Audit Trail ({overview.auditLog.length})
          </h4>
          <div className="divide-y divide-[#F0F2F7]">
            {overview.auditLog.map((entry) => (
              <div
                key={entry.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12.5px]"
              >
                <div>
                  <div className="font-semibold text-[#0F1633]">{entry.summary}</div>
                  <div className="text-[11px] text-[#6E758A] mt-0.5">
                    {entry.actor} · {entry.action}
                  </div>
                </div>
                <span className="text-[11px] text-[#8E95A8] tabular-nums whitespace-nowrap">
                  {new Date(entry.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
