import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Eye,
  Gem,
  Loader2,
  Lock,
  Receipt,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  AuthSession,
  ProfileStateData,
  WalletTransaction,
} from '../../types/leads';
import { PhoneStatusPill, StatusBadge } from './ProfileSectionsPrimary';
import { useActionFeedback } from '../feedback/ActionFeedback';
import { EmptyStateCard, InlineErrorAlert } from '../feedback/StatePrimitives';

const BRAND_OPTIONS = ['Toyota', 'Honda', 'Mazda', 'Nissan', 'Mitsubishi', 'Isuzu', 'Subaru', 'Mercedes-Benz'];
const CATEGORY_OPTIONS = ['Saloons', 'Hatchbacks', 'SUVs', 'Bakkies / 4x4', 'Commercial'];
const TYPE_OPTIONS = ['Personal vehicles', '4x4 & Bakkies', 'Hybrid / Electric', 'Fleet & Corporate'];
const SERVICE_AREAS = ['Lusaka', 'Kitwe', 'Ndola', 'Kabwe', 'Livingstone', 'Other locations'];

/* -------------------------------------------------------------------------- */
/* Screen 6: Agent Professional Profile & Public Preview                      */
/* -------------------------------------------------------------------------- */
interface AgentProfessionalProps {
  session: AuthSession;
  profile: ProfileStateData;
  onSave: (
    nextSessionPatch: Partial<AuthSession>,
    nextProfilePatch: Partial<ProfileStateData>
  ) => void;
}

export const AgentProfessionalSection: React.FC<AgentProfessionalProps> = ({
  session,
  profile,
  onSave,
}) => {
  const [editing, setEditing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [businessName, setBusinessName] = useState(profile.businessName);
  const [businessType, setBusinessType] = useState(profile.businessType);
  const [yearsExperience, setYearsExperience] = useState(profile.yearsExperience);
  const [bio, setBio] = useState(profile.professionalBio);
  const [dealershipInfo, setDealershipInfo] = useState(profile.dealershipInfo);
  const [publicFields, setPublicFields] = useState(profile.publicFields);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (businessName.trim().length < 2) {
      setFormError('Enter your agent or trading business name.');
      return;
    }
    setFormError('');
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setEditing(false);
      onSave(
        { businessName: businessName.trim() },
        {
          businessName: businessName.trim(),
          businessType,
          yearsExperience,
          professionalBio: bio.trim(),
          dealershipInfo: dealershipInfo.trim(),
          publicFields,
        }
      );
    }, 300);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[#0F1633]">
              Professional Profile
            </h2>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Control your business identity and what buyers and sellers see publicly.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="px-3.5 py-2 rounded-full border border-[#DCE0EE] hover:border-[#0F1633] text-[12px] font-medium text-[#0F1633] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              Preview public profile
            </button>
            {!editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="px-4 py-2 rounded-full bg-[#0F1633] text-white text-[12px] font-medium cursor-pointer"
              >
                Edit profile
              </button>
            )}
          </div>
        </div>

        {/* Account holder summary */}
        <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12.5px]">
          <div>
            <span className="text-[#6E758A] block">Account holder</span>
            <span className="font-semibold text-[#0F1633]">{session.fullName}</span>
          </div>
          <div>
            <span className="text-[#6E758A] block">Phone &amp; email</span>
            <span className="font-medium text-[#0F1633] tabular-nums">
              {session.phone}
            </span>
          </div>
          <div>
            <span className="text-[#6E758A] block">Base location</span>
            <span className="font-medium text-[#0F1633]">{session.city}, Zambia</span>
          </div>
        </div>

        <form noValidate onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Agent / business name
              </label>
              <input
                type="text"
                disabled={!editing}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Business type
              </label>
              <select
                disabled={!editing}
                value={businessType}
                onChange={(e) =>
                  setBusinessType(e.target.value as ProfileStateData['businessType'])
                }
                className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
              >
                <option value="Independent agent">Independent agent</option>
                <option value="Dealership">Dealership</option>
                <option value="Vehicle supplier">Vehicle supplier</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Years of experience
              </label>
              <select
                disabled={!editing}
                value={yearsExperience}
                onChange={(e) => setYearsExperience(e.target.value)}
                className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
              >
                <option value="Less than 1 year">Less than 1 year</option>
                <option value="1–2 years">1–2 years</option>
                <option value="3–5 years">3–5 years</option>
                <option value="5+ years">5+ years</option>
              </select>
            </div>

            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Dealership / showroom note
              </label>
              <input
                type="text"
                disabled={!editing}
                value={dealershipInfo}
                onChange={(e) => setDealershipInfo(e.target.value)}
                className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
              Professional description
            </label>
            <textarea
              rows={3}
              disabled={!editing}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13px] text-[#0F1633]"
            />
          </div>

          {/* Public visibility controls */}
          <div className="pt-3 border-t border-[#F0F2F7] space-y-2.5">
            <div className="text-[12.5px] font-semibold text-[#0F1633]">
              Public profile visibility
            </div>
            {(
              [
                ['showBusinessName', 'Display trading / business name on offers'],
                ['showDescription', 'Show professional description & showroom note'],
                ['showExperience', 'Show years of experience badge'],
                ['showServiceAreas', 'Show Zambian cities covered'],
              ] as const
            ).map(([key, label]) => {
              const checked = publicFields[key];
              return (
                <label
                  key={key}
                  className="flex items-center justify-between gap-3 py-1 cursor-pointer"
                >
                  <span className="text-[12.5px] text-[#0F1633]">{label}</span>
                  <input
                    type="checkbox"
                    disabled={!editing}
                    checked={checked}
                    onChange={(e) =>
                      setPublicFields({ ...publicFields, [key]: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#0F1633] cursor-pointer"
                  />
                </label>
              );
            })}
          </div>

          {formError && <InlineErrorAlert message={formError} />}

          {editing && (
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setBusinessName(profile.businessName);
                  setBusinessType(profile.businessType);
                  setYearsExperience(profile.yearsExperience);
                  setBio(profile.professionalBio);
                  setDealershipInfo(profile.dealershipInfo);
                  setPublicFields(profile.publicFields);
                  setFormError('');
                  setEditing(false);
                }}
                className="px-4 py-2 rounded-full text-[13px] font-medium text-[#6E758A] cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {saving ? 'Saving...' : 'Save professional profile'}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Public Profile Preview Modal */}
      {showPreview && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1633]/45 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={() => setShowPreview(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[440px] bg-white rounded-t-[24px] sm:rounded-[24px] border border-[#E5E8F0] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EEF0F6]">
              <h3 className="text-[16px] font-semibold text-[#0F1633]">
                Public Profile Preview
              </h3>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="w-8 h-8 rounded-full bg-[#F3F5F8] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-[18px] border border-[#E7EAF2] bg-[#F8F9FC] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[16px] font-semibold text-[#0F1633]">
                    {publicFields.showBusinessName ? businessName : session.fullName}
                  </div>
                  <div className="text-[12px] text-[#6E758A]">
                    {businessType}
                    {publicFields.showExperience ? ` · ${yearsExperience}` : ''}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8FAF3] text-[#118C5B] text-[11px] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {profile.idVerificationStatus === 'Verified'
                    ? 'ID Verified'
                    : 'Phone Verified'}
                </span>
              </div>

              {publicFields.showDescription && (
                <p className="text-[12.5px] text-[#0F1633]/85 leading-relaxed">
                  {bio}
                </p>
              )}

              {publicFields.showServiceAreas && (
                <div className="text-[12px] text-[#6E758A]">
                  <strong className="text-[#0F1633]">Covers:</strong>{' '}
                  {profile.serviceAreas.join(', ')}
                </div>
              )}

              <div className="pt-2 border-t border-[#E7EAF2] text-[11.5px] text-[#6E758A] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Direct phone &amp; NRC documents remain private until an offer is mutually accepted and a connection is established.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Agent Specialisations & Service Areas                                      */
/* -------------------------------------------------------------------------- */
interface AgentSpecialisationsProps {
  profile: ProfileStateData;
  onSave: (patch: Partial<ProfileStateData>) => void;
}

export const AgentSpecialisationsSection: React.FC<AgentSpecialisationsProps> = ({
  profile,
  onSave,
}) => {
  const [brands, setBrands] = useState<string[]>(profile.agentBrands);
  const [categories, setCategories] = useState<string[]>(profile.agentCategories);
  const [vehicleTypes, setVehicleTypes] = useState<string[]>(profile.agentVehicleTypes);
  const [areas, setAreas] = useState<string[]>(profile.serviceAreas);
  const [saving, setSaving] = useState(false);

  const toggle = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    item: string
  ) => {
    setter((prev) =>
      prev.includes(item)
        ? prev.length > 1
          ? prev.filter((x) => x !== item)
          : prev
        : [...prev, item]
    );
  };

  return (
    <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
      <div>
        <h2 className="text-[18px] font-semibold text-[#0F1633]">
          Specialisations &amp; Service Areas
        </h2>
        <p className="text-[12.5px] text-[#6E758A] mt-0.5">
          Select the makes, vehicle types, and Zambian towns where you operate.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-[#0F1633] mb-2">
            Vehicle brands
          </label>
          <div className="flex flex-wrap gap-2">
            {BRAND_OPTIONS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => toggle(brands, setBrands, b)}
                className={`px-3 py-1.5 rounded-[10px] text-[12px] font-medium border cursor-pointer ${
                  brands.includes(b)
                    ? 'bg-[#121933] text-white border-[#121933]'
                    : 'bg-white text-[#0F1633] border-[#DCE0EE]'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#0F1633] mb-2">
            Vehicle categories
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_OPTIONS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => toggle(categories, setCategories, c)}
                className={`px-3 py-1.5 rounded-[10px] text-[12px] font-medium border cursor-pointer ${
                  categories.includes(c)
                    ? 'bg-[#121933] text-white border-[#121933]'
                    : 'bg-white text-[#0F1633] border-[#DCE0EE]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#0F1633] mb-2">
            Vehicle types
          </label>
          <div className="flex flex-wrap gap-2">
            {TYPE_OPTIONS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => toggle(vehicleTypes, setVehicleTypes, t)}
                className={`px-3 py-1.5 rounded-[10px] text-[12px] font-medium border cursor-pointer ${
                  vehicleTypes.includes(t)
                    ? 'bg-[#121933] text-white border-[#121933]'
                    : 'bg-white text-[#0F1633] border-[#DCE0EE]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#0F1633] mb-2">
            Service areas across Zambia
          </label>
          <div className="flex flex-wrap gap-2">
            {SERVICE_AREAS.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => toggle(areas, setAreas, area)}
                className={`px-3 py-1.5 rounded-[10px] text-[12px] font-medium border cursor-pointer ${
                  areas.includes(area)
                    ? 'bg-[#66F7C2] text-[#0F1633] border-[#66F7C2] font-semibold'
                    : 'bg-white text-[#6E758A] border-[#DCE0EE]'
                }`}
              >
                {area}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setSaving(true);
              setTimeout(() => {
                setSaving(false);
                onSave({
                  agentBrands: brands,
                  agentCategories: categories,
                  agentVehicleTypes: vehicleTypes,
                  serviceAreas: areas,
                });
              }, 300);
            }}
            className="px-5 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {saving ? 'Saving...' : 'Save specialisations & areas'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Screen 7: Verification Centre                                              */
/* -------------------------------------------------------------------------- */
interface VerificationCentreProps {
  session: AuthSession;
  profile: ProfileStateData;
  onUpdateProfile: (patch: Partial<ProfileStateData>, message?: string) => void;
  onMarkAccountVerified?: () => void;
}

export const VerificationCentreSection: React.FC<VerificationCentreProps> = ({
  session,
  profile,
  onUpdateProfile,
  onMarkAccountVerified,
}) => {
  const [uploadTarget, setUploadTarget] = useState<'id' | 'business' | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [lastFile, setLastFile] = useState<{
    target: 'id' | 'business';
    name: string;
  } | null>(null);

  const simulateUpload = (
    target: 'id' | 'business',
    fileName: string,
    fileSizeBytes?: number
  ) => {
    setUploadError(null);
    if (fileSizeBytes && fileSizeBytes > 10 * 1024 * 1024) {
      setUploadError('File exceeds 10 MB. Upload a smaller image or PDF.');
      return;
    }
    setLastFile({ target, name: fileName });
    setUploadTarget(target);
    setProgress(25);
    setTimeout(() => setProgress(70), 250);
    setTimeout(() => {
      setProgress(100);
      setUploadTarget(null);
      if (target === 'id') {
        onUpdateProfile(
          {
            idVerificationStatus: 'Under review',
            idDocumentLabel: `${fileName} · Submitted for review`,
          },
          'Identity document submitted for review.'
        );
      } else {
        onUpdateProfile(
          {
            businessVerificationStatus: 'Submitted',
            businessDocumentLabel: `${fileName} · Submitted for PACRA verification`,
          },
          'Business verification document submitted.'
        );
      }
    }, 650);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold text-[#0F1633]">Verification Centre</h2>
          <p className="text-[12.5px] text-[#6E758A] mt-0.5">
            Track completed checks and submit any required verification documents.
          </p>
        </div>

        {uploadError && (
          <InlineErrorAlert
            message={uploadError}
            actionLabel={lastFile ? 'Try again' : undefined}
            onAction={
              lastFile
                ? () => simulateUpload(lastFile.target, lastFile.name)
                : undefined
            }
            onDismiss={() => setUploadError(null)}
          />
        )}

        {/* 1. Contact Phone Verification */}
        <div className="rounded-[16px] border border-[#E7EAF2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold text-[#0F1633]">
                Contact phone verification
              </span>
              <PhoneStatusPill status={profile.phoneVerificationStatus} />
            </div>
            <p className="text-[12.5px] text-[#6E758A] mt-1 tabular-nums">
              {profile.phoneVerificationStatus === 'not_added'
                ? 'No contact phone number added yet.'
                : profile.phoneVerificationStatus === 'pending_verification'
                ? `${session.phone} saved as profile contact info. Verification activates in Phase 2.`
                : `${session.phone} confirmed as your active contact number.`}
            </p>
          </div>
          <span
            className={`text-[12px] font-semibold shrink-0 ${
              profile.phoneVerificationStatus === 'verified'
                ? 'text-[#118C5B]'
                : 'text-[#6E758A]'
            }`}
          >
            {profile.phoneVerificationStatus === 'verified'
              ? 'Completed'
              : profile.phoneVerificationStatus === 'pending_verification'
              ? 'Phase 2 check'
              : 'Not added'}
          </span>
        </div>

        {/* 2. Identity Verification */}
        <div className="rounded-[16px] border border-[#E7EAF2] p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[14px] font-semibold text-[#0F1633]">
                  Identity verification (NRC / Passport)
                </span>
                <StatusBadge status={profile.idVerificationStatus} />
              </div>
              <p className="text-[12.5px] text-[#6E758A] mt-1">
                {session.role === 'agent'
                  ? 'Required for all ZAVII agents to unlock buyer and seller requests.'
                  : 'Optional trust check confirming your account identity.'}
              </p>
              {profile.idDocumentLabel && (
                <div className="text-[12px] font-medium text-[#0F1633] mt-1">
                  {profile.idDocumentLabel}
                </div>
              )}
            </div>
          </div>

          {uploadTarget === 'id' && (
            <div className="h-2 rounded-full bg-[#EEF0F6] overflow-hidden">
              <div
                className="h-full bg-[#66F7C2] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {profile.idVerificationStatus !== 'Verified' && (
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12px] font-medium cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {profile.idVerificationStatus === 'Not started'
                  ? 'Upload NRC / Passport'
                  : 'Resubmit ID document'}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) simulateUpload('id', file.name, file.size);
                  }}
                />
              </label>
              {/* PHASE 2 (Zo): Remove preview completion helper once admin KYC webhook updates status. */}
              {(profile.idVerificationStatus === 'Under review' ||
                session.accountStatus === 'unverified') &&
                onMarkAccountVerified && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateProfile(
                        { idVerificationStatus: 'Verified' },
                        'Identity verified.'
                      );
                      onMarkAccountVerified();
                    }}
                    className="px-3.5 py-2 rounded-full bg-[#E8FAF3] text-[#118C5B] text-[12px] font-semibold cursor-pointer"
                  >
                    Mark verified (Preview)
                  </button>
                )}
            </div>
          )}
        </div>

        {/* 3. Business Verification (Agents only) */}
        {session.role === 'agent' && (
          <div className="rounded-[16px] border border-[#E7EAF2] p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#0F1633]" />
                  <span className="text-[14px] font-semibold text-[#0F1633]">
                    Business verification (PACRA / Dealership licence)
                  </span>
                  <StatusBadge status={profile.businessVerificationStatus} />
                </div>
                <p className="text-[12.5px] text-[#6E758A] mt-1">
                  Separate from personal NRC identity verification. Confirms trading registration for dealerships and suppliers.
                </p>
                {profile.businessDocumentLabel && (
                  <div className="text-[12px] font-medium text-[#92400E] mt-1 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    {profile.businessDocumentLabel}
                  </div>
                )}
              </div>
            </div>

            {uploadTarget === 'business' && (
              <div className="h-2 rounded-full bg-[#EEF0F6] overflow-hidden">
                <div
                  className="h-full bg-[#66F7C2] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12px] font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              {profile.businessVerificationStatus === 'Action required' ||
              profile.businessVerificationStatus === 'Rejected'
                ? 'Resubmit PACRA certificate'
                : 'Upload business certificate'}
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  simulateUpload('business', file ? file.name : 'pacra_cert.pdf');
                }}
              />
            </label>
          </div>
        )}

        {/* Seller Disclaimer */}
        {session.role === 'seller' && (
          <div className="rounded-[12px] bg-[#E8FAF3] p-3.5 text-[12px] text-[#0F1633]">
            <strong>Note for sellers:</strong> Account identity verification confirms your profile only—it does not verify ownership of every individual vehicle you submit.
          </div>
        )}

        <div className="rounded-[12px] bg-[#F3F5F8] p-3.5 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-[#0F1633] shrink-0 mt-0.5" />
          <p className="text-[11.5px] text-[#6E758A] leading-relaxed">
            Sensitive identity and business documents are stored privately for verification checks only and are never shown on public profiles. Verification badges reflect checks actually completed.
          </p>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Screen 10: Subscription & Wallet (Agents Only)                             */
/* -------------------------------------------------------------------------- */
interface AgentWalletProps {
  credits: number;
  transactions: WalletTransaction[];
  onPurchaseCredits: (amount: number, label: string, cost: string) => void;
  onOpenProModal: () => void;
}

export const AgentWalletSection: React.FC<AgentWalletProps> = ({
  credits,
  transactions,
  onPurchaseCredits,
  onOpenProModal,
}) => {
  const { requestConfirmation, closeAll } = useActionFeedback();

  const handleConfirmCreditBundle = (amount: number, label: string, cost: string) => {
    requestConfirmation({
      kind: 'purchase-credits',
      title: 'Purchase connection credits?',
      description: `You're about to add ${amount} connection credits to your ZAVII Wallet.`,
      details: [
        { label: 'Bundle', value: label },
        { label: 'Credits added', value: `+${amount} credits`, highlight: true },
        { label: 'Amount payable', value: cost },
      ],
      primaryLabel: `Confirm & Pay · ${cost}`,
      secondaryLabel: 'Go Back',
      onConfirm: async () => {
        await new Promise((r) => setTimeout(r, 300));
        onPurchaseCredits(amount, label, cost);
        return {
          status: 'success',
          success: {
            kind: 'purchase-credits',
            title: 'Payment complete!',
            heroValue: cost,
            subtitle: `+${amount} connection credits added to your ZAVII Wallet.`,
            summaryLabel: 'Paid for',
            summaryTitle: label,
            summarySubtitle: `New balance: ${credits + amount} credits`,
            primaryLabel: 'Done',
            onPrimary: closeAll,
          },
        };
      },
    });
  };

  return (
  <div className="space-y-4">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="bg-[#121933] text-white rounded-[20px] p-5 flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#66F7C2]">
              Current plan
            </div>
            <h3 className="text-[20px] font-semibold mt-1">ZAVII Pro</h3>
            <p className="text-[12px] text-white/70 mt-0.5">
              Active · Renews 02 Dec 2026 (K450/mo)
            </p>
          </div>
          <span className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center shrink-0">
            <Gem className="w-4 h-4 text-[#66F7C2]" />
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenProModal}
          className="px-4 py-2 rounded-full bg-white text-[#0F1633] text-[12px] font-semibold self-start cursor-pointer hover:bg-[#F3F5F8]"
        >
          Manage subscription
        </button>
      </div>

      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
            Connection credits
          </div>
          <div className="text-[30px] font-semibold text-[#0F1633] tabular-nums mt-1">
            {credits} credits
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleConfirmCreditBundle(5, '5 connection credits bundle', 'K150')}
            className="px-3.5 py-2 rounded-full bg-[#0F1633] text-white text-[12px] font-medium cursor-pointer tabular-nums"
          >
            +5 credits · K150
          </button>
          <button
            type="button"
            onClick={() => handleConfirmCreditBundle(15, '15 connection credits bundle', 'K390')}
            className="px-3.5 py-2 rounded-full bg-[#66F7C2] text-[#0F1633] text-[12px] font-semibold cursor-pointer tabular-nums"
          >
            +15 credits · K390
          </button>
        </div>
      </div>
    </div>

    <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6">
      <h3 className="text-[15px] font-semibold text-[#0F1633] mb-3">
        Transaction &amp; payment history
      </h3>
      {transactions.length === 0 ? (
        <EmptyStateCard
          icon={<Receipt className="w-4 h-4" />}
          title="No transactions yet"
          description="Credit bundle purchases and subscription charges appear here."
          primaryLabel="Buy 5 credits"
          onPrimary={() =>
            handleConfirmCreditBundle(5, '5 connection credits bundle', 'K150')
          }
        />
      ) : (
        <div className="divide-y divide-[#F0F2F7]">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="py-3 flex items-center justify-between gap-4 text-[13px]"
            >
              <div>
                <div className="font-medium text-[#0F1633]">{tx.description}</div>
                <div className="text-[11.5px] text-[#8E95A8]">{tx.date}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-semibold text-[#0F1633] tabular-nums">{tx.amount}</div>
                <div className="text-[11px] text-[#118C5B] font-medium">{tx.status}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
  );
};
