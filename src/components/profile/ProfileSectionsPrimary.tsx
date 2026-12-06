import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Info,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  AuthSession,
  PhoneVerificationStatus,
  ProfileSectionId,
  ProfileStateData,
  VerificationStatus,
  ZambianCity,
} from '../../types/leads';
import {
  calculateProfileCompletion,
  CITY_TO_PROVINCE,
  SIMULATED_CLAIMED_ZAMBIAN_PHONES,
  ZAMBIAN_PROVINCES,
} from './profileDefaults';
import {
  calculateBusinessProfileCompleteness,
  PROFILE_COMPLETENESS_DISCLOSURE,
} from '../../data/businessProfiles';
import { classificationDisplayLabel } from '../auth/mockAuthStore';
import {
  AccessRestrictionBanner,
  InlineErrorAlert,
} from '../feedback/StatePrimitives';
import {
  formatZambianLocalDigits,
  isValidZambianMobileDigits,
  normalizeZambianMobileDigits,
} from '../../utils/phoneValidation';

const CITIES: Exclude<ZambianCity, 'All Zambia'>[] = [
  'Lusaka',
  'Kitwe',
  'Ndola',
  'Kabwe',
  'Livingstone',
];

const BUYER_BRANDS = ['Toyota', 'Honda', 'Mazda', 'Nissan', 'Mitsubishi', 'Subaru', 'Volkswagen'];
const BUYER_TYPES = ['Saloon', 'Hatchback', 'SUV / 4x4', 'Bakkie / Pickup', 'Electric / Hybrid'];
const BUDGET_RANGES = ['K60k – K100k', 'K100k – K180k', 'K180k – K300k', 'K300k+'];

export const StatusBadge: React.FC<{ status: VerificationStatus }> = ({ status }) => {
  const styles: Record<VerificationStatus, string> = {
    Verified: 'bg-[#E8FAF3] text-[#118C5B]',
    Submitted: 'bg-[#EEF2FF] text-[#283B8F]',
    'Under review': 'bg-[#EEF2FF] text-[#283B8F]',
    'Action required': 'bg-[#FEF3C7] text-[#92400E]',
    Rejected: 'bg-[#FEE2E2] text-[#991B1B]',
    'Not started': 'bg-[#EEF0F6] text-[#6E758A]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${styles[status]}`}
    >
      {status === 'Verified' && <Check className="w-3 h-3" strokeWidth={2.5} />}
      {status}
    </span>
  );
};

export const PhoneStatusPill: React.FC<{ status: PhoneVerificationStatus }> = ({
  status,
}) => {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap bg-[#E8FAF3] text-[#118C5B]">
        <Check className="w-3 h-3" strokeWidth={2.5} />
        Verified
      </span>
    );
  }
  if (status === 'pending_verification') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap bg-[#FEF3C7] text-[#92400E]">
        <Clock className="w-3 h-3" />
        Pending verification
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap bg-[#EEF0F6] text-[#6E758A]">
      Not added
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* Screen 1: Profile Overview                                                 */
/* -------------------------------------------------------------------------- */
interface ProfileOverviewProps {
  session: AuthSession;
  profile: ProfileStateData;
  onNavigate: (section: ProfileSectionId) => void;
  onOpenPublicPreview?: () => void;
  onSwitchRole?: () => void;
}

export const ProfileOverviewSection: React.FC<ProfileOverviewProps> = ({
  session,
  profile,
  onNavigate,
  onOpenPublicPreview,
  onSwitchRole,
}) => {
  const isBusiness =
    session.accountType === 'BUSINESS' || session.role === 'agent';
  const completion = calculateProfileCompletion(session, profile);
  const businessCompleteness = isBusiness
    ? calculateBusinessProfileCompleteness(session, profile)
    : null;

  const roleLabel = isBusiness
    ? `Business · ${classificationDisplayLabel(
        profile.businessClassification || session.businessProfile?.classification
      )}`
    : session.role === 'seller'
    ? 'Personal Account · Seller'
    : 'Personal Account · Buyer';

  const initials = (isBusiness ? profile.businessName || session.fullName : session.fullName)
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-4">
      {session.accountStatus && session.accountStatus !== 'active' && (
        <AccessRestrictionBanner
          kind={session.accountStatus}
          description={session.restrictionReason}
          actionLabel={
            session.accountStatus === 'unverified'
              ? 'Verify account'
              : 'Contact support'
          }
          onAction={() =>
            onNavigate(
              session.accountStatus === 'unverified' ? 'verification' : 'help'
            )
          }
        />
      )}

      {/* Main Summary Card */}
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={isBusiness ? profile.businessName : session.fullName}
                className="w-16 h-16 rounded-full object-cover border border-[#DCE0EE] shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#121933] text-white text-[18px] font-semibold flex items-center justify-center shrink-0">
                {initials || <User className="w-6 h-6" />}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[19px] font-semibold text-[#0F1633] truncate">
                  {isBusiness
                    ? profile.businessName || session.fullName
                    : session.fullName}
                </h2>
                <span className="px-2.5 py-0.5 rounded-lg bg-[#EEF0F6] text-[#0F1633] text-[11px] font-semibold">
                  {roleLabel}
                </span>
              </div>
              <div className="text-[13px] text-[#6E758A] mt-0.5 tabular-nums truncate">
                {isBusiness
                  ? `${profile.displayName || session.fullName} · ${
                      session.email || 'Google account connected'
                    }`
                  : session.personalParticipation?.referenceCode
                  ? `Personal Ref ${session.personalParticipation.referenceCode}`
                  : 'Personal submission account'}
                {session.phone ? ` · ${session.phone}` : ' · No contact phone added'}
              </div>
              <div className="text-[12px] text-[#8E95A8] mt-0.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {session.city}, Zambia
                </span>
                <span>·</span>
                <span>Joined {profile.createdAt}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
            {isBusiness && onOpenPublicPreview && (
              <button
                type="button"
                onClick={onOpenPublicPreview}
                className="px-3.5 py-2 rounded-full border border-[#DCE0EE] hover:border-[#0F1633] text-[#0F1633] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                View public profile
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onNavigate(isBusiness ? 'agent-professional' : 'personal')
              }
              className="px-4 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit profile
            </button>
          </div>
        </div>

        {/* Completion Indicator + Verification Status (Explicitly separated) */}
        <div className="mt-5 pt-4 border-t border-[#F0F2F7] grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <div>
            <div className="flex items-center justify-between text-[12px] mb-1.5">
              <span className="font-medium text-[#0F1633]">
                {isBusiness ? 'Profile setup completeness' : 'Profile completion'}
              </span>
              <span className="font-semibold text-[#0F1633] tabular-nums">
                {businessCompleteness ? businessCompleteness.percent : completion}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EEF0F6] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#66F7C2] transition-all duration-300"
                style={{
                  width: `${
                    businessCompleteness
                      ? businessCompleteness.percent
                      : completion
                  }%`,
                }}
              />
            </div>
            {isBusiness && (
              <p className="text-[11px] text-[#6E758A] mt-1.5">
                {PROFILE_COMPLETENESS_DISCLOSURE}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:items-end gap-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-[#6E758A]">
                {isBusiness ? 'Verification checks:' : 'Contact status:'}
              </span>
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    !isBusiness && profile.phoneVerificationStatus === 'not_added'
                      ? 'contact'
                      : 'verification'
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer ${
                  isBusiness
                    ? profile.idVerificationStatus === 'Verified'
                      ? 'bg-[#E8FAF3] text-[#118C5B] hover:bg-[#d8f6ea]'
                      : 'bg-[#EEF0F6] text-[#0F1633] hover:bg-[#E1E5F0]'
                    : session.accountStatus === 'unverified' ||
                      profile.phoneVerificationStatus === 'pending_verification'
                    ? 'bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]/70'
                    : profile.phoneVerificationStatus === 'not_added'
                    ? 'bg-[#EEF0F6] text-[#0F1633] hover:bg-[#E1E5F0]'
                    : 'bg-[#E8FAF3] text-[#118C5B] hover:bg-[#d8f6ea]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {isBusiness
                  ? profile.idVerificationStatus === 'Verified'
                    ? profile.businessVerificationStatus === 'Verified'
                      ? 'Identity + Business verified'
                      : 'Identity verified · Manage checks'
                    : 'View verification checks'
                  : profile.phoneVerificationStatus === 'not_added'
                  ? 'Add phone number'
                  : profile.phoneVerificationStatus === 'pending_verification'
                  ? 'Phone pending verification'
                  : 'Phone verified'}
              </button>
            </div>
            {!isBusiness && (
              <div className="inline-flex items-center gap-1.5 text-[11px] text-[#6E758A]">
                <Lock className="w-3 h-3 text-[#0F1633]" />
                Private Personal Account — no public profile or public phone number.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Role-Specific Summary Card */}
      {isBusiness ? (
        <div className="space-y-4">
          <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
                  Public Business Identity
                </div>
                <h3 className="text-[16px] font-semibold text-[#0F1633] mt-0.5">
                  {profile.businessName || session.fullName} ·{' '}
                  {classificationDisplayLabel(profile.businessClassification)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('agent-professional')}
                className="text-[12.5px] font-medium text-[#0F1633] hover:underline cursor-pointer"
              >
                Edit details →
              </button>
            </div>

            <p className="text-[13px] text-[#6E758A] leading-relaxed">
              {(profile.aboutBio || profile.professionalBio).trim() ||
                'Add a short About summary so buyers and sellers understand how your business works.'}
            </p>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#F0F2F7] text-[12.5px]">
              <div>
                <dt className="text-[#6E758A]">Availability</dt>
                <dd className="font-semibold text-[#0F1633] mt-0.5">
                  {profile.availabilityDays.join(', ')}
                </dd>
              </div>
              <div>
                <dt className="text-[#6E758A]">Specialisations</dt>
                <dd className="font-semibold text-[#0F1633] mt-0.5">
                  {profile.agentBrands.slice(0, 3).join(', ')}
                </dd>
              </div>
              <div>
                <dt className="text-[#6E758A]">Areas served</dt>
                <dd className="font-semibold text-[#0F1633] mt-0.5">
                  {profile.serviceAreas.join(', ')}
                </dd>
              </div>
            </dl>
          </div>

          {businessCompleteness && businessCompleteness.percent < 100 && (
            <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14px] font-semibold text-[#0F1633]">
                  Profile setup checklist
                </h3>
                <span className="text-[11.5px] text-[#6E758A]">
                  Separate from verification
                </span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12.5px]">
                {businessCompleteness.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-2 text-[#0F1633]"
                  >
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                        item.completed
                          ? 'bg-[#E8FAF3] text-[#118C5B]'
                          : 'bg-[#EEF0F6] text-[#8E95A8]'
                      }`}
                    >
                      {item.completed && <Check className="w-2.5 h-2.5" strokeWidth={3} />}
                    </span>
                    <span className={item.completed ? 'text-[#6E758A]' : 'font-medium'}>
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-[20px] border border-[#E7EAF2] divide-y divide-[#F0F2F7]">
          <button
            type="button"
            onClick={() =>
              onNavigate(session.role === 'buyer' ? 'buyer-preferences' : 'seller-profile')
            }
            className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-[#F9FAFC] text-left cursor-pointer first:rounded-t-[20px]"
          >
            <div>
              <div className="text-[14px] font-semibold text-[#0F1633]">
                {session.role === 'buyer' ? 'Vehicle & Budget Preferences' : 'Seller Profile & Authority'}
              </div>
              <div className="text-[12.5px] text-[#6E758A] mt-0.5">
                {session.role === 'buyer'
                  ? `${profile.buyerBrands.join(', ')} · ${profile.buyerBudgetRange}`
                  : profile.sellerType === 'owner'
                  ? 'Vehicle owner'
                  : profile.sellerType === 'authorised'
                  ? 'Authorised representative'
                  : 'Helping someone sell'}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#8E95A8]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-[#F9FAFC] text-left cursor-pointer last:rounded-b-[20px]"
          >
            <div>
              <div className="text-[14px] font-semibold text-[#0F1633]">
                Contact &amp; Privacy Status
              </div>
              <div className="text-[12.5px] text-[#6E758A] mt-0.5">
                Preferred: {profile.preferredContact} · Kept private until connection
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#8E95A8]" />
          </button>
        </div>
      )}

      {session.accountType === 'PERSONAL' && onSwitchRole && (
        <div className="bg-[#D8DCEC] rounded-[20px] p-4 sm:p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-[13.5px] font-semibold text-[#0F1633]">
              Ready to do more on Zavii?
            </div>
            <div className="text-[12px] text-[#4C5570] mt-0.5">
              Create a Business Account to manage multiple requests, offers and connections.
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchRole}
            className="px-4 py-2 rounded-full bg-[#0F1633] text-white text-[12px] font-semibold whitespace-nowrap cursor-pointer"
          >
            Create Business Account
          </button>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Screen 2: Personal Information                                             */
/* -------------------------------------------------------------------------- */
interface PersonalInfoProps {
  session: AuthSession;
  profile: ProfileStateData;
  onDirtyChange: (dirty: boolean) => void;
  onSave: (
    nextSessionPatch: Partial<AuthSession>,
    nextProfilePatch: Partial<ProfileStateData>
  ) => void;
}

export const PersonalInfoSection: React.FC<PersonalInfoProps> = ({
  session,
  profile,
  onDirtyChange,
  onSave,
}) => {
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(session.fullName);
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [city, setCity] = useState<Exclude<ZambianCity, 'All Zambia'>>(session.city);
  const [province, setProvince] = useState(profile.province);
  const [language, setLanguage] = useState(profile.language);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatarUrl);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
        setEditing(true);
        onDirtyChange(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCityChange = (nextCity: Exclude<ZambianCity, 'All Zambia'>) => {
    setCity(nextCity);
    setProvince(CITY_TO_PROVINCE[nextCity] || province);
    onDirtyChange(true);
  };

  const handleCancel = () => {
    setFullName(session.fullName);
    setDisplayName(profile.displayName);
    setCity(session.city);
    setProvince(profile.province);
    setLanguage(profile.language);
    setAvatarUrl(profile.avatarUrl);
    setError('');
    setEditing(false);
    onDirtyChange(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    setError('');
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setEditing(false);
      onDirtyChange(false);
      onSave(
        { fullName: fullName.trim(), city },
        {
          displayName: displayName.trim() || fullName.trim().split(' ')[0],
          province,
          language,
          avatarUrl,
        }
      );
    }, 350);
  };

  return (
    <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-[18px] font-semibold text-[#0F1633]">Personal Information</h2>
          <p className="text-[12.5px] text-[#6E758A] mt-0.5">
            Keep your name and Zambian location accurate for requests and connections.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="px-4 py-2 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[12.5px] font-medium cursor-pointer"
          >
            Edit
          </button>
        )}
      </div>

      {/* Photo Upload Row */}
      <div className="flex items-center gap-4 pt-2">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={fullName}
            className="w-16 h-16 rounded-full object-cover border border-[#DCE0EE]"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-[#EEF0F6] text-[#0F1633] text-[16px] font-semibold flex items-center justify-center">
            {fullName
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase() || 'ZM'}
          </div>
        )}
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-3.5 py-2 rounded-full border border-[#DCE0EE] hover:border-[#0F1633] text-[12px] font-medium text-[#0F1633] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            {avatarUrl ? 'Change photo' : 'Upload profile photo'}
          </button>
          <p className="text-[11px] text-[#8E95A8] mt-1">
            JPG or PNG. Shown only on approved connections or agent profiles.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
              Full name
            </label>
            <input
              type="text"
              value={fullName}
              disabled={!editing}
              onChange={(e) => {
                setFullName(e.target.value);
                onDirtyChange(true);
              }}
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
              Preferred display name
            </label>
            <input
              type="text"
              value={displayName}
              disabled={!editing}
              onChange={(e) => {
                setDisplayName(e.target.value);
                onDirtyChange(true);
              }}
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
              Town / city
            </label>
            <select
              value={city}
              disabled={!editing}
              onChange={(e) =>
                handleCityChange(e.target.value as Exclude<ZambianCity, 'All Zambia'>)
              }
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
              Province
            </label>
            <select
              value={province}
              disabled={!editing}
              onChange={(e) => {
                setProvince(e.target.value);
                onDirtyChange(true);
              }}
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            >
              {ZAMBIAN_PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
            Preferred language
          </label>
          <select
            value={language}
            disabled={!editing}
            onChange={(e) => {
              setLanguage(e.target.value as ProfileStateData['language']);
              onDirtyChange(true);
            }}
            className="w-full sm:w-1/2 h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
          >
            <option value="English">English</option>
            <option value="Bemba">Bemba</option>
            <option value="Nyanja">Nyanja</option>
          </select>
        </div>

        {error && <InlineErrorAlert message={error} />}

        {editing && (
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={saving}
              onClick={handleCancel}
              className="px-4 py-2 rounded-full text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Screen 3: Contact Information                                              */
/* -------------------------------------------------------------------------- */
interface ContactInfoProps {
  session: AuthSession;
  profile: ProfileStateData;
  onSave: (
    nextSessionPatch: Partial<AuthSession>,
    nextProfilePatch: Partial<ProfileStateData>,
    message?: string
  ) => void;
}

export const ContactInfoSection: React.FC<ContactInfoProps> = ({
  session,
  profile,
  onSave,
}) => {
  const [primaryDigits, setPrimaryDigits] = useState(
    session.phone ? session.phone.replace(/^\+260\s*/, '') : ''
  );
  const [altPhone, setAltPhone] = useState(profile.altPhone);
  const [preferredContact, setPreferredContact] = useState(profile.preferredContact);
  const [duplicateCandidate, setDuplicateCandidate] = useState<string | null>(null);
  const [showRecoveryForm, setShowRecoveryForm] = useState(false);
  const [recoveryReason, setRecoveryReason] = useState<
    'lost-google' | 'changed-email' | 'recycled-number'
  >('lost-google');
  const [recoveryNotes, setRecoveryNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Incoming transfer simulation for existing verified phone holders
  const [incomingRequestDismissed, setIncomingRequestDismissed] = useState(false);
  const [incomingOutcome, setIncomingOutcome] = useState<
    'approved' | 'rejected' | 'reported' | null
  >(null);

  const normalizedInputDigits = normalizeZambianMobileDigits(primaryDigits);
  const formattedNextPhone = normalizedInputDigits
    ? `+260 ${formatZambianLocalDigits(normalizedInputDigits)}`
    : '';
  const currentSessionDigits = normalizeZambianMobileDigits(session.phone || '');
  const phoneChanged = normalizedInputDigits !== currentSessionDigits;

  const hasVerifiedPhone =
    Boolean(session.phone.trim()) &&
    profile.phoneVerificationStatus === 'verified';
  const showIncomingTransferCard =
    hasVerifiedPhone && !incomingRequestDismissed && !incomingOutcome;

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setDuplicateCandidate(null);
    setShowRecoveryForm(false);

    if (!primaryDigits.trim()) {
      setSaving(true);
      setTimeout(() => {
        setSaving(false);
        onSave(
          {
            phone: '',
            phoneVerificationStatus: 'not_added',
            phoneUpdatedAt: 'Just now',
            phoneTransferStatus: 'none',
            pendingPhoneCandidate: undefined,
            preferredContact:
              preferredContact === 'SMS' ? 'Phone call' : preferredContact,
          },
          {
            altPhone: altPhone.trim(),
            preferredContact,
            phoneStatus: 'Not started',
            phoneVerificationStatus: 'not_added',
            phoneUpdatedAt: 'Just now',
            phoneTransferStatus: 'none',
            pendingPhoneCandidate: undefined,
          },
          'Contact preferences updated.'
        );
      }, 260);
      return;
    }

    if (!isValidZambianMobileDigits(normalizedInputDigits)) {
      setError(
        'Enter a valid 9-digit Zambian mobile number without the leading 0 (e.g. 97 123 4567).'
      );
      return;
    }

    const formattedDisplayDigits = formatZambianLocalDigits(normalizedInputDigits);
    setPrimaryDigits(formattedDisplayDigits);

    // Duplicate phone number check against simulated verified accounts (excluding current user's own number)
    if (
      phoneChanged &&
      SIMULATED_CLAIMED_ZAMBIAN_PHONES.includes(normalizedInputDigits)
    ) {
      setDuplicateCandidate(`+260 ${formattedDisplayDigits}`);
      return;
    }

    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      const nextPhoneStatus = phoneChanged
        ? 'pending_verification'
        : profile.phoneVerificationStatus === 'not_added'
        ? 'pending_verification'
        : profile.phoneVerificationStatus;
      const mappedBadge: VerificationStatus =
        nextPhoneStatus === 'verified'
          ? 'Verified'
          : nextPhoneStatus === 'pending_verification'
          ? 'Under review'
          : 'Not started';

      onSave(
        {
          phone: `+260 ${formattedDisplayDigits}`,
          phoneVerificationStatus: nextPhoneStatus,
          phoneUpdatedAt: phoneChanged ? 'Just now' : profile.phoneUpdatedAt,
          phoneTransferStatus: 'none',
          pendingPhoneCandidate: undefined,
          preferredContact:
            preferredContact === 'SMS' ? 'Phone call' : preferredContact,
        },
        {
          altPhone: altPhone.trim(),
          preferredContact,
          phoneStatus: mappedBadge,
          phoneVerificationStatus: nextPhoneStatus,
          phoneUpdatedAt: phoneChanged ? 'Just now' : profile.phoneUpdatedAt,
          phoneTransferStatus: 'none',
          pendingPhoneCandidate: undefined,
        },
        phoneChanged
          ? 'Phone number saved as Pending verification. SMS verification activates in Phase 2.'
          : 'Contact preferences saved.'
      );
    }, 280);
  };

  const handleRequestTransfer = () => {
    if (!duplicateCandidate) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setDuplicateCandidate(null);
      setShowRecoveryForm(false);
      onSave(
        {
          phoneTransferStatus: 'pending_transfer_review',
          pendingPhoneCandidate: duplicateCandidate,
        },
        {
          phoneTransferStatus: 'pending_transfer_review',
          pendingPhoneCandidate: duplicateCandidate,
        },
        'Transfer request submitted. Waiting for confirmation from the current account holder.'
      );
    }, 280);
  };

  const handleSubmitRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!duplicateCandidate) return;
    const caseRef = `REC-ZM-${Math.floor(1000 + Math.random() * 8999)}`;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setDuplicateCandidate(null);
      setShowRecoveryForm(false);
      setRecoveryNotes('');
      onSave(
        {
          phoneTransferStatus: 'recovery_requested',
          pendingPhoneCandidate: duplicateCandidate,
        },
        {
          phoneTransferStatus: 'recovery_requested',
          pendingPhoneCandidate: duplicateCandidate,
          recoveryCaseRef: caseRef,
        },
        `Account recovery request ${caseRef} recorded for review.`
      );
    }, 280);
  };

  const handleOwnerTransferAction = (
    action: 'approved' | 'rejected' | 'reported'
  ) => {
    setIncomingOutcome(action);
    if (action === 'approved') {
      setPrimaryDigits('');
      onSave(
        {
          phone: '',
          phoneVerificationStatus: 'not_added',
          phoneTransferStatus: 'approved',
          phoneUpdatedAt: 'Just now',
        },
        {
          phoneStatus: 'Not started',
          phoneVerificationStatus: 'not_added',
          phoneTransferStatus: 'approved',
          phoneUpdatedAt: 'Just now',
        },
        'Phone transfer approved. Number released from your profile.'
      );
    } else if (action === 'rejected') {
      onSave(
        { phoneTransferStatus: 'rejected' },
        { phoneTransferStatus: 'rejected' },
        'Transfer request rejected. Your phone number stays on your account.'
      );
    } else {
      onSave(
        { phoneTransferStatus: 'reported' },
        { phoneTransferStatus: 'reported' },
        'Unauthorised transfer attempt reported for review.'
      );
    }
  };

  return (
    <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
      <div>
        <h2 className="text-[18px] font-semibold text-[#0F1633]">Contact Information</h2>
        <p className="text-[12.5px] text-[#6E758A] mt-0.5">
          Manage your contact number and messaging preference (never used to sign in).
        </p>
      </div>

      {/* Incoming Phone Transfer Alert (Original Owner Experience) */}
      {showIncomingTransferCard && (
        <div className="rounded-[16px] border border-[#FCD34D] bg-[#FFFBEB] p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
              <div>
                <div className="text-[13.5px] font-semibold text-[#0F1633]">
                  Incoming phone transfer request
                </div>
                <p className="text-[12px] text-[#6E758A] mt-0.5 leading-relaxed">
                  Another account wants to link{' '}
                  <strong className="text-[#0F1633] tabular-nums">{session.phone}</strong>. Your details stayed private. Allow this transfer?
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleOwnerTransferAction('approved')}
              className="px-3.5 py-1.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12px] font-semibold cursor-pointer"
            >
              Approve transfer
            </button>
            <button
              type="button"
              onClick={() => handleOwnerTransferAction('rejected')}
              className="px-3.5 py-1.5 rounded-full bg-white border border-[#DCE0EE] hover:border-[#0F1633] text-[#0F1633] text-[12px] font-medium cursor-pointer"
            >
              Reject transfer
            </button>
            <button
              type="button"
              onClick={() => handleOwnerTransferAction('reported')}
              className="px-3.5 py-1.5 rounded-full bg-[#FEE2E2] hover:bg-[#fecaca] text-[#991B1B] text-[12px] font-semibold cursor-pointer"
            >
              Report unauthorised attempt
            </button>
          </div>
        </div>
      )}

      {incomingOutcome && (
        <div
          className={`rounded-[14px] p-3.5 flex items-start gap-2.5 text-[12px] ${
            incomingOutcome === 'reported'
              ? 'bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]'
              : 'bg-[#E8FAF3] text-[#0F1633]'
          }`}
        >
          <CheckCircle2
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              incomingOutcome === 'reported' ? 'text-[#991B1B]' : 'text-[#118C5B]'
            }`}
          />
          <div className="flex-1">
            {incomingOutcome === 'approved' && (
              <span>
                <strong>Transfer approved (Preview):</strong> Previous number released. Add a new one below anytime.
              </span>
            )}
            {incomingOutcome === 'rejected' && (
              <span>
                <strong>Transfer rejected:</strong> Your verified phone number remains linked to your account.
              </span>
            )}
            {incomingOutcome === 'reported' && (
              <span>
                <strong>Unauthorised attempt reported:</strong> Transfer requests for your number have been flagged for security review.
              </span>
            )}
          </div>
        </div>
      )}

      {/* Authenticated Google Identity (Read-only Sign-in Email) */}
      <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-8 h-8 rounded-full bg-white border border-[#DCE0EE] flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4 text-[#0F1633]" />
          </span>
          <div className="min-w-0">
            <div className="text-[11.5px] font-medium text-[#6E758A]">
              Sign-in email (Google OAuth)
            </div>
            <div className="text-[13.5px] font-semibold text-[#0F1633] truncate">
              {session.email || 'Connected via Google'}
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8FAF3] text-[#118C5B] text-[11px] font-semibold whitespace-nowrap shrink-0">
          <Check className="w-3 h-3" strokeWidth={2.5} />
          Google verified
        </span>
      </div>

      {/* Outgoing Pending Transfer Review / Recovery Banner */}
      {profile.phoneTransferStatus === 'pending_transfer_review' &&
        profile.pendingPhoneCandidate && (
          <div className="rounded-[14px] border border-[#FCD34D] bg-[#FFFBEB] p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#B45309]" />
                <span className="text-[13px] font-semibold text-[#0F1633]">
                  Pending transfer review ·{' '}
                  <span className="tabular-nums">{profile.pendingPhoneCandidate}</span>
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-semibold">
                Awaiting current owner
              </span>
            </div>
            <p className="text-[12px] text-[#6E758A] leading-relaxed">
              Waiting for the current owner to approve or reject. Your current contact stays active until then.
            </p>
            <button
              type="button"
              onClick={() =>
                onSave(
                  { phoneTransferStatus: 'none', pendingPhoneCandidate: undefined },
                  { phoneTransferStatus: 'none', pendingPhoneCandidate: undefined },
                  'Transfer request cancelled.'
                )
              }
              className="text-[12px] font-semibold text-[#0F1633] hover:underline cursor-pointer"
            >
              Cancel transfer request
            </button>
          </div>
        )}

      {profile.phoneTransferStatus === 'recovery_requested' && (
        <div className="rounded-[14px] border border-[#C7D2FE] bg-[#EEF2FF] p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[13px] font-semibold text-[#0F1633]">
              Account recovery request submitted
              {profile.recoveryCaseRef ? ` · ${profile.recoveryCaseRef}` : ''}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white text-[#283B8F] text-[11px] font-semibold">
              Manual review
            </span>
          </div>
          <p className="text-[12px] text-[#4C5570] leading-relaxed">
            Our team checks ownership claims separately before reassigning any number.
          </p>
        </div>
      )}

      <form onSubmit={handleSaveContact} noValidate className="space-y-4">
        {/* Primary Contact Phone */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11.5px] font-medium text-[#0F1633]">
              Primary contact phone number
            </label>
            <PhoneStatusPill status={profile.phoneVerificationStatus} />
          </div>
          <div className="flex items-center h-11 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] focus-within:border-[#0F1633] focus-within:bg-white overflow-hidden">
            <span className="px-3 text-[12px] font-medium text-[#6E758A] border-r border-[#DCE0EE] h-full flex items-center gap-1.5 shrink-0">
              <Phone className="w-3.5 h-3.5" />
              ZM +260
            </span>
            <input
              type="tel"
              value={primaryDigits}
              onChange={(e) => {
                setPrimaryDigits(e.target.value);
                if (error) setError('');
                if (duplicateCandidate) setDuplicateCandidate(null);
              }}
              placeholder="97 123 4567"
              className="flex-1 h-full px-3 bg-transparent text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none"
            />
          </div>

          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E758A]">
            <span>
              {profile.phoneVerificationStatus === 'not_added'
                ? 'Add a number so agreed connections can reach you. Saved as Pending verification.'
                : profile.phoneVerificationStatus === 'pending_verification'
                ? 'Saved as contact info. SMS ownership verification connects in Phase 2.'
                : `Verified contact number${
                    profile.phoneUpdatedAt ? ` · Updated ${profile.phoneUpdatedAt}` : ''
                  }.`}
            </span>
            <button
              type="button"
              onClick={() => {
                setPrimaryDigits('97 555 0199');
                setError('');
                setDuplicateCandidate(null);
              }}
              className="font-medium text-[#0F1633] hover:underline cursor-pointer"
            >
              Test duplicate (+260 97 555 0199)
            </button>
          </div>
        </div>

        {/* Duplicate Number Protection & Transfer / Recovery Options */}
        {duplicateCandidate && (
          <div
            role="alert"
            className="rounded-[16px] border border-[#FCD34D] bg-[#FFFBEB] p-4 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-[13.5px] font-semibold text-[#0F1633]">
                  Number already linked to another account
                </div>
                <p className="text-[12px] text-[#4C5570] leading-relaxed">
                  Request a transfer from the current owner, or recover access if you lost your old Google account.
                </p>
              </div>
            </div>

            {!showRecoveryForm ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleRequestTransfer}
                  className="px-4 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12px] font-semibold cursor-pointer disabled:opacity-60"
                >
                  Request number transfer
                </button>
                <button
                  type="button"
                  onClick={() => setShowRecoveryForm(true)}
                  className="px-4 py-2 rounded-full bg-white border border-[#DCE0EE] hover:border-[#0F1633] text-[#0F1633] text-[12px] font-medium cursor-pointer"
                >
                  Lost access to old account? Recover access
                </button>
              </div>
            ) : (
              <div className="rounded-[12px] bg-white border border-[#E7EAF2] p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-semibold text-[#0F1633]">
                    Separate account recovery request
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowRecoveryForm(false)}
                    className="text-[11.5px] text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                  >
                    Back
                  </button>
                </div>
                <p className="text-[11.5px] text-[#6E758A]">
                  Use this only if you previously verified {duplicateCandidate} and can no longer sign in to that Google account.
                </p>
                <select
                  value={recoveryReason}
                  onChange={(e) =>
                    setRecoveryReason(
                      e.target.value as 'lost-google' | 'changed-email' | 'recycled-number'
                    )
                  }
                  className="w-full h-10 px-3 rounded-[10px] border border-[#DCE0EE] bg-[#F9FAFC] text-[12.5px] text-[#0F1633]"
                >
                  <option value="lost-google">Lost access to previous Google account</option>
                  <option value="changed-email">Changed primary Google email</option>
                  <option value="recycled-number">Newly issued / recycled mobile number</option>
                </select>
                <textarea
                  rows={2}
                  value={recoveryNotes}
                  onChange={(e) => setRecoveryNotes(e.target.value)}
                  placeholder="Optional details to help our support team review..."
                  className="w-full p-2.5 rounded-[10px] border border-[#DCE0EE] bg-[#F9FAFC] text-[12px] text-[#0F1633]"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSubmitRecovery}
                    className="px-4 py-2 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12px] font-semibold cursor-pointer"
                  >
                    Submit recovery request
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Alternative Phone */}
        <div>
          <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
            Alternative phone number (optional)
          </label>
          <input
            type="tel"
            value={altPhone}
            onChange={(e) => setAltPhone(e.target.value)}
            placeholder="+260 96 ..."
            className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none focus:border-[#0F1633] focus:bg-white"
          />
        </div>

        {/* Preferred Contact Method */}
        <div>
          <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1.5">
            Preferred contact method
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {(['WhatsApp', 'Phone call', 'SMS'] as const).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setPreferredContact(method)}
                className={`h-10 rounded-[12px] text-[12.5px] font-medium border cursor-pointer ${
                  preferredContact === method
                    ? 'bg-[#121933] text-white border-[#121933]'
                    : 'bg-white text-[#0F1633] border-[#DCE0EE]'
                }`}
              >
                {method}
              </button>
            ))}
          </div>
        </div>

        {/* Privacy & Prototype Notice */}
        <div className="rounded-[12px] bg-[#F3F5F8] p-3.5 flex items-start gap-2.5 text-[11.5px] text-[#6E758A] leading-relaxed">
          <Lock className="w-4 h-4 text-[#0F1633] shrink-0 mt-0.5" />
          <span>
            Hidden until you accept an offer. Prototype: numbers save as Pending verification until Phase 2 SMS checks launch.
          </span>
        </div>

        {error && <InlineErrorAlert message={error} />}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {saving
              ? 'Saving...'
              : phoneChanged && formattedNextPhone
              ? 'Save phone number'
              : 'Save contact details'}
          </button>
        </div>
      </form>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Screen 4: Buyer Preferences                                                */
/* -------------------------------------------------------------------------- */
interface BuyerPreferencesProps {
  profile: ProfileStateData;
  onSave: (patch: Partial<ProfileStateData>) => void;
}

export const BuyerPreferencesSection: React.FC<BuyerPreferencesProps> = ({
  profile,
  onSave,
}) => {
  const [brands, setBrands] = useState<string[]>(profile.buyerBrands);
  const [types, setTypes] = useState<string[]>(profile.buyerTypes);
  const [locations, setLocations] = useState<Exclude<ZambianCity, 'All Zambia'>[]>(
    profile.buyerLocations
  );
  const [budgetRange, setBudgetRange] = useState(profile.buyerBudgetRange);
  const [preferredContact, setPreferredContact] = useState(profile.preferredContact);
  const [offerAlerts, setOfferAlerts] = useState(profile.notifications.marketplace.newOffers);
  const [saving, setSaving] = useState(false);
  const [prefError, setPrefError] = useState('');

  const toggleItem = <T extends string>(
    list: T[],
    setter: React.Dispatch<React.SetStateAction<T[]>>,
    item: T
  ) => {
    setter((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  return (
    <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
      <div>
        <h2 className="text-[18px] font-semibold text-[#0F1633]">Buyer Preferences</h2>
        <p className="text-[12.5px] text-[#6E758A] mt-0.5">
          Help ZAVII prioritise relevant vehicle offers and alerts for you.
        </p>
      </div>

      <div className="rounded-[12px] bg-[#E8FAF3] p-3 text-[12px] text-[#0F1633]">
        Improves suggestions only — does <strong>not</strong> change existing open requests.
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-[#0F1633] mb-2">
            Preferred vehicle brands
          </label>
          <div className="flex flex-wrap gap-2">
            {BUYER_BRANDS.map((b) => {
              const active = brands.includes(b);
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => toggleItem(brands, setBrands, b)}
                  className={`px-3 py-1.5 rounded-[10px] text-[12px] font-medium border cursor-pointer ${
                    active
                      ? 'bg-[#121933] text-white border-[#121933]'
                      : 'bg-white text-[#0F1633] border-[#DCE0EE]'
                  }`}
                >
                  {b}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#0F1633] mb-2">
            Preferred vehicle types
          </label>
          <div className="flex flex-wrap gap-2">
            {BUYER_TYPES.map((t) => {
              const active = types.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleItem(types, setTypes, t)}
                  className={`px-3 py-1.5 rounded-[10px] text-[12px] font-medium border cursor-pointer ${
                    active
                      ? 'bg-[#121933] text-white border-[#121933]'
                      : 'bg-white text-[#0F1633] border-[#DCE0EE]'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#0F1633] mb-2">
            Preferred Zambian locations
          </label>
          <div className="flex flex-wrap gap-2">
            {CITIES.map((c) => {
              const active = locations.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleItem(locations, setLocations, c)}
                  className={`px-3 py-1.5 rounded-[10px] text-[12px] font-medium border cursor-pointer ${
                    active
                      ? 'bg-[#66F7C2] text-[#0F1633] border-[#66F7C2] font-semibold'
                      : 'bg-white text-[#6E758A] border-[#DCE0EE]'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
              Typical budget range
            </label>
            <select
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633]"
            >
              {BUDGET_RANGES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#0F1633] mb-1.5">
              Preferred contact method
            </label>
            <select
              value={preferredContact}
              onChange={(e) =>
                setPreferredContact(e.target.value as ProfileStateData['preferredContact'])
              }
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633]"
            >
              <option value="WhatsApp">WhatsApp</option>
              <option value="Phone call">Phone call</option>
              <option value="SMS">SMS</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#F0F2F7]">
          <div>
            <div className="text-[13px] font-medium text-[#0F1633]">
              Notify me when agents send matching offers
            </div>
            <div className="text-[11.5px] text-[#6E758A]">
              Receives instant alerts via {preferredContact}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={offerAlerts}
            onClick={() => setOfferAlerts((v) => !v)}
            className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
              offerAlerts ? 'bg-[#118C5B]' : 'bg-[#CBD1E1]'
            }`}
          >
            <span
              className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                offerAlerts ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {prefError && <InlineErrorAlert message={prefError} />}

        <div className="flex justify-end pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              if (locations.length === 0) {
                setPrefError('Select at least one Zambian city.');
                return;
              }
              setPrefError('');
              setSaving(true);
              setTimeout(() => {
                setSaving(false);
                onSave({
                  buyerBrands: brands,
                  buyerTypes: types,
                  buyerLocations: locations,
                  buyerBudgetRange: budgetRange,
                  preferredContact,
                  notifications: {
                    ...profile.notifications,
                    marketplace: {
                      ...profile.notifications.marketplace,
                      newOffers: offerAlerts,
                    },
                  },
                });
              }, 300);
            }}
            className="px-5 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {saving ? 'Saving...' : 'Save preferences'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Screen 5: Seller Profile                                                   */
/* -------------------------------------------------------------------------- */
interface SellerProfileProps {
  session: AuthSession;
  profile: ProfileStateData;
  onSave: (
    nextSessionPatch: Partial<AuthSession>,
    nextProfilePatch: Partial<ProfileStateData>
  ) => void;
}

export const SellerProfileSection: React.FC<SellerProfileProps> = ({
  session,
  profile,
  onSave,
}) => {
  const [sellerName, setSellerName] = useState(session.fullName);
  const [city, setCity] = useState<Exclude<ZambianCity, 'All Zambia'>>(session.city);
  const [sellerType, setSellerType] = useState(profile.sellerType);
  const [saving, setSaving] = useState(false);
  const [sellerError, setSellerError] = useState('');

  return (
    <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
      <div>
        <h2 className="text-[18px] font-semibold text-[#0F1633]">Seller Profile</h2>
        <p className="text-[12.5px] text-[#6E758A] mt-0.5">
          Manage your seller details without affecting any active connections or agreements.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
            Seller name
          </label>
          <input
            type="text"
            value={sellerName}
            onChange={(e) => setSellerName(e.target.value)}
            className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
          />
        </div>
        <div>
          <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
            Location
          </label>
          <select
            value={city}
            onChange={(e) =>
              setCity(e.target.value as Exclude<ZambianCity, 'All Zambia'>)
            }
            className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633]"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E7EAF2] p-3.5 text-[12.5px] flex items-center justify-between">
        <span className="text-[#6E758A]">Verified contact</span>
        <span className="font-semibold text-[#0F1633] tabular-nums">
          {session.phone} · {profile.preferredContact}
        </span>
      </div>

      <div>
        <label className="block text-[12px] font-medium text-[#0F1633] mb-2">
          Default seller role
        </label>
        <div className="space-y-2">
          {[
            { id: 'owner', label: 'Vehicle owner' },
            { id: 'authorised', label: 'Authorised representative' },
            { id: 'helping', label: 'Someone assisting an owner' },
          ].map((opt) => {
            const active = sellerType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  setSellerType(opt.id as ProfileStateData['sellerType'])
                }
                className={`w-full h-11 px-3.5 rounded-[12px] border flex items-center gap-3 text-left text-[13px] cursor-pointer ${
                  active
                    ? 'border-[#0F1633] bg-white font-medium text-[#0F1633]'
                    : 'border-[#DCE0EE] bg-white text-[#6E758A]'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                    active ? 'border-[#0F1633]' : 'border-[#CBD1E1]'
                  }`}
                >
                  {active && <span className="w-2 h-2 rounded-full bg-[#0F1633]" />}
                </span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-[12px] bg-[#E8FAF3] p-3.5 space-y-1">
        <div className="text-[12px] font-semibold text-[#0F1633]">
          Account vs. vehicle checks
        </div>
        <p className="text-[11.5px] text-[#4C5B63] leading-relaxed">
          Your seller profile identifies your account. Car ownership is checked separately per listing.
        </p>
      </div>

      {sellerError && <InlineErrorAlert message={sellerError} />}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={() => {
            if (sellerName.trim().length < 2) {
              setSellerError('Please enter your seller name.');
              return;
            }
            setSellerError('');
            setSaving(true);
            setTimeout(() => {
              setSaving(false);
              onSave({ fullName: sellerName.trim(), city }, { sellerType });
            }, 300);
          }}
          className="px-5 py-2.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {saving ? 'Saving...' : 'Save seller profile'}
        </button>
      </div>
    </div>
  );
};
