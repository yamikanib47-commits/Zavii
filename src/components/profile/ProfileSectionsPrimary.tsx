import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronRight,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  AuthSession,
  ProfileSectionId,
  ProfileStateData,
  VerificationStatus,
  ZambianCity,
} from '../../types/leads';
import {
  calculateProfileCompletion,
  CITY_TO_PROVINCE,
  ZAMBIAN_PROVINCES,
} from './profileDefaults';
import {
  AccessRestrictionBanner,
  InlineErrorAlert,
} from '../feedback/StatePrimitives';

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

/* -------------------------------------------------------------------------- */
/* Screen 1: Profile Overview                                                 */
/* -------------------------------------------------------------------------- */
interface ProfileOverviewProps {
  session: AuthSession;
  profile: ProfileStateData;
  onNavigate: (section: ProfileSectionId) => void;
  onSwitchRole?: () => void;
}

export const ProfileOverviewSection: React.FC<ProfileOverviewProps> = ({
  session,
  profile,
  onNavigate,
  onSwitchRole,
}) => {
  const completion = calculateProfileCompletion(session, profile);
  const roleLabel =
    session.role === 'agent'
      ? session.agentStatus === 'approved'
        ? 'Approved Agent'
        : 'Pending Agent'
      : session.role === 'seller'
      ? 'Vehicle Seller'
      : 'Vehicle Buyer';

  const initials = session.fullName
    .split(' ')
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
                alt={session.fullName}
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
                  {session.fullName}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF0F6] text-[#0F1633] text-[11px] font-semibold">
                  {roleLabel}
                </span>
              </div>
              <div className="text-[13px] text-[#6E758A] mt-0.5 tabular-nums truncate">
                {session.phone}
                {session.email ? ` · ${session.email}` : ''}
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

          <button
            type="button"
            onClick={() => onNavigate('personal')}
            className="px-4 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit profile
          </button>
        </div>

        {/* Completion Indicator + Verification Status */}
        <div className="mt-5 pt-4 border-t border-[#F0F2F7] grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div>
            <div className="flex items-center justify-between text-[12px] mb-1.5">
              <span className="font-medium text-[#0F1633]">Profile completion</span>
              <span className="font-semibold text-[#0F1633] tabular-nums">{completion}%</span>
            </div>
            <div className="h-2 rounded-full bg-[#EEF0F6] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#66F7C2] transition-all duration-300"
                style={{ width: `${completion}%` }}
              />
            </div>
          </div>

          <div className="flex sm:justify-end items-center gap-2">
            <span className="text-[12px] text-[#6E758A]">Verification:</span>
            <button
              type="button"
              onClick={() => onNavigate('verification')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer ${
                session.accountStatus === 'unverified'
                  ? 'bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]/70'
                  : 'bg-[#E8FAF3] text-[#118C5B] hover:bg-[#d8f6ea]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {session.accountStatus === 'unverified'
                ? 'Verification required'
                : session.role === 'agent'
                ? profile.idVerificationStatus === 'Verified'
                  ? 'Phone + NRC verified'
                  : 'Phone verified'
                : 'Phone verified'}
            </button>
          </div>
        </div>
      </div>

      {/* Role-Specific Summary Card */}
      {session.role === 'agent' ? (
        <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
                Professional summary
              </div>
              <h3 className="text-[16px] font-semibold text-[#0F1633] mt-0.5">
                {profile.businessName} · {profile.businessType}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('agent-professional')}
              className="text-[12.5px] font-medium text-[#0F1633] hover:underline cursor-pointer"
            >
              Manage →
            </button>
          </div>

          <p className="text-[13px] text-[#6E758A] leading-relaxed">
            {profile.professionalBio}
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#F0F2F7] text-[12.5px]">
            <div>
              <dt className="text-[#6E758A]">Experience</dt>
              <dd className="font-semibold text-[#0F1633] mt-0.5">{profile.yearsExperience}</dd>
            </div>
            <div>
              <dt className="text-[#6E758A]">Specialisations</dt>
              <dd className="font-semibold text-[#0F1633] mt-0.5">
                {profile.agentBrands.slice(0, 3).join(', ')}
              </dd>
            </div>
            <div>
              <dt className="text-[#6E758A]">Service areas</dt>
              <dd className="font-semibold text-[#0F1633] mt-0.5">
                {profile.serviceAreas.join(', ')}
              </dd>
            </div>
          </dl>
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

      {session.role !== 'agent' && onSwitchRole && (
        <div className="bg-[#D8DCEC] rounded-[20px] p-4 sm:p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-[13.5px] font-semibold text-[#0F1633]">
              Sourcing or selling vehicles professionally?
            </div>
            <div className="text-[12px] text-[#4C5570] mt-0.5">
              Apply for an agent account to browse opportunities across Zambia.
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchRole}
            className="px-4 py-2 rounded-full bg-[#0F1633] text-white text-[12px] font-semibold whitespace-nowrap cursor-pointer"
          >
            Become an Agent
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
    session.phone.replace(/^\+260\s*/, '')
  );
  const [altPhone, setAltPhone] = useState(profile.altPhone);
  const [email, setEmail] = useState(session.email || '');
  const [preferredContact, setPreferredContact] = useState(profile.preferredContact);
  const [verifyingNewPhone, setVerifyingNewPhone] = useState(false);
  const [otpInput, setOtpInput] = useState('482913');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const nextFormattedPhone = `+260 ${primaryDigits.trim()}`;
  const phoneChanged = nextFormattedPhone !== session.phone;

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (primaryDigits.replace(/\D/g, '').length < 9) {
      setError('Enter a valid 9-digit Zambian mobile number without the leading 0.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address or leave the email field blank.');
      return;
    }
    setError('');

    if (phoneChanged && !verifyingNewPhone) {
      setVerifyingNewPhone(true);
      onSave({}, { phoneStatus: 'Under review' }, 'Verification code sent to new number.');
      return;
    }

    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      onSave(
        {
          email: email.trim(),
          preferredContact:
            preferredContact === 'SMS' ? 'Phone call' : preferredContact,
        },
        {
          altPhone: altPhone.trim(),
          preferredContact,
          emailStatus: email.trim()
            ? email.trim() === session.email
              ? profile.emailStatus
              : 'Submitted'
            : 'Not started',
        },
        'Contact preferences saved.'
      );
    }, 300);
  };

  const handleVerifyNewPhoneOtp = () => {
    if (otpInput.replace(/\D/g, '').length < 6) {
      setError('Enter the 6-digit verification code.');
      return;
    }
    setError('');
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setVerifyingNewPhone(false);
      onSave(
        { phone: nextFormattedPhone },
        { phoneStatus: 'Verified' },
        'New primary phone number verified and saved.'
      );
    }, 300);
  };

  return (
    <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
      <div>
        <h2 className="text-[18px] font-semibold text-[#0F1633]">Contact Information</h2>
        <p className="text-[12.5px] text-[#6E758A] mt-0.5">
          Manage how ZAVII and agreed connections reach you.
        </p>
      </div>

      <form onSubmit={handleSaveContact} className="space-y-4">
        {/* Primary Phone */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11.5px] font-medium text-[#0F1633]">
              Primary phone number
            </label>
            <StatusBadge status={phoneChanged ? 'Action required' : profile.phoneStatus} />
          </div>
          <div className="flex items-center h-11 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] focus-within:border-[#0F1633] focus-within:bg-white overflow-hidden">
            <span className="px-3 text-[12px] font-medium text-[#6E758A] border-r border-[#DCE0EE] h-full flex items-center gap-1.5 shrink-0">
              <Phone className="w-3.5 h-3.5" />
              ZM +260
            </span>
            <input
              type="tel"
              value={primaryDigits}
              onChange={(e) => setPrimaryDigits(e.target.value)}
              className="flex-1 h-full px-3 bg-transparent text-[13.5px] text-[#0F1633] tabular-nums focus:outline-none"
            />
          </div>
          {phoneChanged && (
            <p className="text-[11px] text-[#92400E] mt-1">
              Changing your primary phone requires OTP verification of the new number.
            </p>
          )}
        </div>

        {/* Inline OTP Confirmation for Changed Phone */}
        {verifyingNewPhone && (
          <div className="rounded-[14px] bg-[#E8FAF3] p-4 space-y-3">
            <div className="text-[12.5px] font-semibold text-[#0F1633]">
              Verify {nextFormattedPhone}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                maxLength={6}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                className="w-36 h-10 px-3 rounded-[10px] border border-[#DCE0EE] bg-white text-[14px] font-semibold tabular-nums text-[#0F1633]"
              />
              <button
                type="button"
                onClick={handleVerifyNewPhoneOtp}
                className="px-4 h-10 rounded-[10px] bg-[#0F1633] text-white text-[12.5px] font-semibold cursor-pointer"
              >
                Confirm OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setVerifyingNewPhone(false);
                  setPrimaryDigits(session.phone.replace(/^\+260\s*/, ''));
                }}
                className="text-[12px] text-[#6E758A] hover:text-[#0F1633] px-2 cursor-pointer"
              >
                Cancel
              </button>
            </div>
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

        {/* Email */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11.5px] font-medium text-[#0F1633]">
              Email address
            </label>
            <StatusBadge status={email.trim() ? profile.emailStatus : 'Not started'} />
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Mail className="w-4 h-4 text-[#8E95A8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 pl-10 pr-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
              />
            </div>
            {email.trim() && profile.emailStatus !== 'Verified' && (
              <button
                type="button"
                onClick={() =>
                  onSave(
                    { email: email.trim() },
                    { emailStatus: 'Verified' },
                    'Email address verified.'
                  )
                }
                className="px-3.5 h-11 rounded-[12px] border border-[#0F1633] text-[12px] font-semibold text-[#0F1633] hover:bg-[#F3F5F8] cursor-pointer shrink-0"
              >
                Verify email
              </button>
            )}
          </div>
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

        {/* Privacy Notice */}
        <div className="rounded-[12px] bg-[#F3F5F8] p-3.5 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-[#0F1633] shrink-0 mt-0.5" />
          <p className="text-[11.5px] text-[#6E758A] leading-relaxed">
            Your personal phone number and email are never published publicly. They are only shared after an offer is accepted and terms are agreed.
          </p>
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
              : phoneChanged
              ? 'Verify & save phone'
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

      <div className="rounded-[12px] bg-[#E8FAF3] p-3.5 text-[12px] text-[#0F1633]">
        Updating these preferences improves suggestions and notifications. It will <strong>not</strong> modify any active vehicle requests you have already submitted.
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
          Profile details vs. vehicle ownership verification
        </div>
        <p className="text-[11.5px] text-[#4C5B63] leading-relaxed">
          Your seller profile identifies your account, but does not automatically verify ownership for every car you list. Each vehicle selling request confirms its own registration and authority separately.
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
