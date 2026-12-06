import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  Gem,
  Info,
  Loader2,
  Lock,
  Receipt,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  AgentConnection,
  AgentOffer,
  AuthSession,
  BusinessClassification,
  ProfileStateData,
  PublicBusinessProfileData,
  WalletTransaction,
  ZambianCity,
} from '../../types/leads';
import { PhoneStatusPill, StatusBadge } from './ProfileSectionsPrimary';
import { useActionFeedback } from '../feedback/ActionFeedback';
import { EmptyStateCard, InlineErrorAlert } from '../feedback/StatePrimitives';
import {
  buildOwnPublicBusinessProfile,
  VERIFICATION_SCOPE_DISCLOSURE,
} from '../../data/businessProfiles';
import { PublicBusinessProfileModal } from '../business/PublicBusinessProfileModal';
import { CITY_TO_PROVINCE } from './profileDefaults';

const BRAND_OPTIONS = ['Toyota', 'Honda', 'Mazda', 'Nissan', 'Mitsubishi', 'Isuzu', 'Subaru', 'Mercedes-Benz'];
const CATEGORY_OPTIONS = ['Saloons', 'Hatchbacks', 'SUVs', 'Pickup Trucks', 'Commercial'];
const TYPE_OPTIONS = ['Personal vehicles', '4x4 & Bakkies', 'Hybrid / Electric', 'Fleet & Corporate'];
const SERVICE_AREAS = ['Lusaka', 'Kitwe', 'Ndola', 'Kabwe', 'Livingstone', 'Chingola', 'Solwezi', 'Other locations'];
const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const AVAILABILITY_WINDOWS = [
  'Business hours (08:00–17:00)',
  'Extended hours (07:00–20:00)',
  'Weekends & evenings',
  'Flexible / By appointment',
];
const CITIES: Exclude<ZambianCity, 'All Zambia'>[] = [
  'Lusaka',
  'Kitwe',
  'Ndola',
  'Kabwe',
  'Livingstone',
];

/* -------------------------------------------------------------------------- */
/* Screen 6: Business / Professional Profile Management & Live Preview        */
/* -------------------------------------------------------------------------- */
interface AgentProfessionalProps {
  session: AuthSession;
  profile: ProfileStateData;
  offers?: AgentOffer[];
  connections?: AgentConnection[];
  onOpenPublicProfilePreview?: (draftProfile?: PublicBusinessProfileData) => void;
  onSave: (
    nextSessionPatch: Partial<AuthSession>,
    nextProfilePatch: Partial<ProfileStateData>
  ) => void;
}

export const AgentProfessionalSection: React.FC<AgentProfessionalProps> = ({
  session,
  profile,
  offers = [],
  connections = [],
  onOpenPublicProfilePreview,
  onSave,
}) => {
  const [editing, setEditing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatarUrl);
  const [displayName, setDisplayName] = useState(
    profile.displayName || session.fullName
  );
  const [businessName, setBusinessName] = useState(profile.businessName);
  const [classification, setClassification] = useState<BusinessClassification>(
    profile.businessClassification ||
      session.businessProfile?.classification ||
      'INDEPENDENT_AGENT'
  );
  const [aboutBio, setAboutBio] = useState(
    profile.aboutBio || profile.professionalBio || ''
  );
  const [city, setCity] = useState<Exclude<ZambianCity, 'All Zambia'>>(
    session.city
  );
  const [operatingMode, setOperatingMode] = useState<
    'independent' | 'representing_business'
  >(profile.agentOperatingMode || 'independent');
  const [yearsExperience, setYearsExperience] = useState(profile.yearsExperience);
  const [dealershipLocation, setDealershipLocation] = useState(
    profile.dealershipLocation || profile.dealershipInfo
  );
  const [dealershipKind, setDealershipKind] = useState<'authorised' | 'independent'>(
    profile.dealershipKind || 'independent'
  );
  const [otherDescription, setOtherDescription] = useState(
    profile.otherBusinessDescription || ''
  );
  const [otherServicesInput, setOtherServicesInput] = useState(
    (profile.otherBusinessServices || []).join(', ')
  );
  const [availabilityDays, setAvailabilityDays] = useState<string[]>(
    profile.availabilityDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  );
  const [availabilityWindow, setAvailabilityWindow] = useState(
    profile.availabilityWindow || 'Business hours (08:00–17:00)'
  );
  const [publicFields, setPublicFields] = useState(profile.publicFields);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
        setEditing(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleDay = (day: string) => {
    setAvailabilityDays((prev) =>
      prev.includes(day)
        ? prev.length > 1
          ? prev.filter((d) => d !== day)
          : prev
        : [...prev, day]
    );
  };

  const classificationChangedFromVerified =
    classification !== profile.businessClassification &&
    (profile.businessVerificationStatus === 'Verified' ||
      profile.businessVerificationStatus === 'Under review' ||
      profile.dealershipVerificationStatus === 'Verified');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (displayName.trim().length < 2) {
      setFormError('Enter your display or contact person name.');
      return;
    }
    if (businessName.trim().length < 2) {
      setFormError('Enter your trading or business name.');
      return;
    }
    if (classification === 'DEALERSHIP' && dealershipLocation.trim().length < 3) {
      setFormError('Add your showroom or dealership location.');
      return;
    }
    if (classification === 'OTHER' && otherDescription.trim().length < 4) {
      setFormError('Briefly describe the vehicle services your business offers.');
      return;
    }

    setFormError('');
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setEditing(false);
      const parsedServices = otherServicesInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const legacyBusinessType: ProfileStateData['businessType'] =
        classification === 'DEALERSHIP'
          ? 'Dealership'
          : classification === 'OTHER'
          ? 'Vehicle supplier'
          : 'Independent agent';

      const nextProvince = CITY_TO_PROVINCE[city] || profile.province;
      const trimmedAbout = aboutBio.trim().slice(0, 240);

      const nextBusinessProfile = session.businessProfile
        ? {
            ...session.businessProfile,
            classification,
            city,
            province: nextProvince,
            availability: {
              daysAvailable: availabilityDays,
              generalAvailability: availabilityWindow,
              responseAreas: profile.serviceAreas,
            },
          }
        : undefined;

      onSave(
        {
          city,
          province: nextProvince,
          businessName: businessName.trim(),
          ...(nextBusinessProfile ? { businessProfile: nextBusinessProfile } : {}),
        },
        {
          avatarUrl,
          displayName: displayName.trim(),
          province: nextProvince,
          businessName: businessName.trim(),
          businessType: legacyBusinessType,
          businessClassification: classification,
          aboutBio: trimmedAbout,
          professionalBio: trimmedAbout,
          agentOperatingMode: operatingMode,
          agentTradingName: businessName.trim(),
          yearsExperience,
          dealershipLocation: dealershipLocation.trim(),
          dealershipInfo: dealershipLocation.trim(),
          dealershipKind,
          otherBusinessDescription: otherDescription.trim(),
          otherBusinessServices: parsedServices,
          availabilityDays,
          availabilityWindow,
          publicFields,
          ...(classificationChangedFromVerified
            ? {
                businessVerificationStatus: 'Not started',
                businessDocumentLabel:
                  'Business type changed — re-verification needed',
                dealershipVerificationStatus: 'Not started',
              }
            : {}),
        }
      );
    }, 280);
  };

  // Build live draft PublicBusinessProfileData so instant preview reflects unsaved edits too
  const draftProfileSnapshot: ProfileStateData = {
    ...profile,
    avatarUrl,
    displayName: displayName.trim() || session.fullName,
    province: CITY_TO_PROVINCE[city] || profile.province,
    businessName: businessName.trim() || profile.businessName,
    businessClassification: classification,
    aboutBio: aboutBio.trim().slice(0, 240),
    professionalBio: aboutBio.trim().slice(0, 240),
    agentOperatingMode: operatingMode,
    agentTradingName: businessName.trim(),
    yearsExperience,
    dealershipLocation: dealershipLocation.trim(),
    dealershipKind,
    otherBusinessDescription: otherDescription.trim(),
    otherBusinessServices: otherServicesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    availabilityDays,
    availabilityWindow,
    publicFields,
  };

  const livePreviewData = buildOwnPublicBusinessProfile(
    {
      ...session,
      city,
      province: CITY_TO_PROVINCE[city] || session.province,
      businessName: draftProfileSnapshot.businessName,
    },
    draftProfileSnapshot,
    offers,
    connections
  );

  const initials = (businessName || displayName || session.fullName)
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[#0F1633]">
              Business Profile
            </h2>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Edit how buyers and sellers see your business across Zavii.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (onOpenPublicProfilePreview && livePreviewData) {
                  onOpenPublicProfilePreview(livePreviewData);
                } else {
                  setShowPreview(true);
                }
              }}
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

        {/* Photo / Business Logo + Private Contact Reminder */}
        <div className="rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={businessName}
                className="w-14 h-14 rounded-2xl object-cover border border-[#DCE0EE] shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-[#121933] text-white text-[16px] font-semibold flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}
            <div>
              <div className="text-[13.5px] font-semibold text-[#0F1633]">
                Business logo or profile photo
              </div>
              <div className="text-[11.5px] text-[#6E758A] mt-0.5">
                Shown on your public business profile and offers.
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
              className="px-3.5 py-2 rounded-full border border-[#DCE0EE] bg-white hover:border-[#0F1633] text-[12px] font-medium text-[#0F1633] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              {avatarUrl ? 'Change photo' : 'Upload photo'}
            </button>
          </div>
        </div>

        <form noValidate onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Business / trading name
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
                Display name (contact person)
              </label>
              <input
                type="text"
                disabled={!editing}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Business classification
              </label>
              <select
                disabled={!editing}
                value={classification}
                onChange={(e) =>
                  setClassification(e.target.value as BusinessClassification)
                }
                className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
              >
                <option value="INDEPENDENT_AGENT">Independent Agent</option>
                <option value="DEALERSHIP">Dealership</option>
                <option value="OTHER">Other vehicle business</option>
              </select>
            </div>

            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Primary city
              </label>
              <select
                disabled={!editing}
                value={city}
                onChange={(e) =>
                  setCity(e.target.value as Exclude<ZambianCity, 'All Zambia'>)
                }
                className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}, Zambia
                  </option>
                ))}
              </select>
            </div>
          </div>

          {classificationChangedFromVerified && (
            <div className="rounded-[12px] bg-[#FEF3C7] border border-[#FDE68A] px-3.5 py-2.5 text-[12px] text-[#92400E] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Changing your business classification clears your current business
                verification status until re-checked.
              </span>
            </div>
          )}

          {/* Conditional Fields by Business Classification */}
          {classification === 'INDEPENDENT_AGENT' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                  Operating mode
                </label>
                <select
                  disabled={!editing}
                  value={operatingMode}
                  onChange={(e) =>
                    setOperatingMode(
                      e.target.value as 'independent' | 'representing_business'
                    )
                  }
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
                >
                  <option value="independent">Operating independently</option>
                  <option value="representing_business">
                    Representing a vehicle business
                  </option>
                </select>
              </div>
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
            </div>
          )}

          {classification === 'DEALERSHIP' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                  Showroom / yard location
                </label>
                <input
                  type="text"
                  disabled={!editing}
                  value={dealershipLocation}
                  onChange={(e) => setDealershipLocation(e.target.value)}
                  placeholder="e.g. Great East Road, Lusaka"
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                  Dealership type
                </label>
                <select
                  disabled={!editing}
                  value={dealershipKind}
                  onChange={(e) =>
                    setDealershipKind(
                      e.target.value as 'authorised' | 'independent'
                    )
                  }
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
                >
                  <option value="independent">Independent dealership</option>
                  <option value="authorised">Authorised dealership</option>
                </select>
              </div>
            </div>
          )}

          {classification === 'OTHER' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                  Service description
                </label>
                <input
                  type="text"
                  disabled={!editing}
                  value={otherDescription}
                  onChange={(e) => setOtherDescription(e.target.value)}
                  placeholder="e.g. Fleet broker & import inspection"
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                  Services offered (comma-separated)
                </label>
                <input
                  type="text"
                  disabled={!editing}
                  value={otherServicesInput}
                  onChange={(e) => setOtherServicesInput(e.target.value)}
                  placeholder="e.g. Vehicle sourcing, Pre-purchase checks"
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
                />
              </div>
            </div>
          )}

          {/* Short About bio (240-char limit) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11.5px] font-medium text-[#0F1633]">
                About your business
              </label>
              <span className="text-[11px] text-[#8E95A8] tabular-nums">
                {aboutBio.length}/240
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={240}
              disabled={!editing}
              value={aboutBio}
              onChange={(e) => setAboutBio(e.target.value.slice(0, 240))}
              placeholder="Tell people a little about your business."
              className="w-full p-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13px] text-[#0F1633]"
            />
          </div>

          {/* Operating Availability */}
          <div className="pt-2 border-t border-[#F0F2F7] space-y-3">
            <div className="text-[12.5px] font-semibold text-[#0F1633]">
              Operating availability
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DAYS_OF_WEEK.map((day) => {
                const active = availabilityDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    disabled={!editing}
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-colors ${
                      active
                        ? 'bg-[#121933] text-white border-[#121933]'
                        : 'bg-white text-[#6E758A] border-[#DCE0EE]'
                    } disabled:opacity-75 cursor-pointer`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Typical response &amp; viewing hours
              </label>
              <select
                disabled={!editing}
                value={availabilityWindow}
                onChange={(e) => setAvailabilityWindow(e.target.value)}
                className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] disabled:opacity-75 text-[13.5px] text-[#0F1633]"
              >
                {AVAILABILITY_WINDOWS.map((win) => (
                  <option key={win} value={win}>
                    {win}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Public visibility controls */}
          <div className="pt-3 border-t border-[#F0F2F7] space-y-2.5">
            <div className="text-[12.5px] font-semibold text-[#0F1633]">
              Public profile controls
            </div>
            {(
              [
                ['showBusinessName', 'Display trading / business name publicly'],
                ['showDescription', 'Show About summary on public profile'],
                ['showExperience', 'Show years of experience (Independent Agents)'],
                ['showServiceAreas', 'Show Zambian cities & areas served'],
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
            <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E7EAF2] px-3.5 py-2.5 flex items-center gap-2 text-[11.5px] text-[#6E758A]">
              <Lock className="w-3.5 h-3.5 text-[#0F1633] shrink-0" />
              <span>
                Your phone number and email are never shown on your public profile.
              </span>
            </div>
          </div>

          {formError && <InlineErrorAlert message={formError} />}

          {editing && (
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setAvatarUrl(profile.avatarUrl);
                  setDisplayName(profile.displayName || session.fullName);
                  setBusinessName(profile.businessName);
                  setClassification(profile.businessClassification);
                  setAboutBio(profile.aboutBio || profile.professionalBio);
                  setCity(session.city);
                  setOperatingMode(profile.agentOperatingMode);
                  setYearsExperience(profile.yearsExperience);
                  setDealershipLocation(profile.dealershipLocation);
                  setDealershipKind(profile.dealershipKind);
                  setOtherDescription(profile.otherBusinessDescription);
                  setOtherServicesInput(profile.otherBusinessServices.join(', '));
                  setAvailabilityDays(profile.availabilityDays);
                  setAvailabilityWindow(profile.availabilityWindow);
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
                {saving ? 'Saving...' : 'Save business profile'}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Read-only Reputation & Platform Standing (Calculated automatically) */}
      {livePreviewData && (
        <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[15.5px] font-semibold text-[#0F1633]">
                Platform Standing &amp; Reputation
              </h3>
              <p className="text-[12px] text-[#6E758A] mt-0.5">
                Calculated automatically from completed platform activity and verification.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F3F5F8] border border-[#E7EAF2] text-[11px] font-semibold text-[#4C5570]">
              <Lock className="w-3 h-3" />
              Read-only
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3">
              <div className="text-[11px] font-medium text-[#6E758A]">Zavii Rank</div>
              <div className="text-[14px] font-semibold text-[#0F1633] mt-0.5">
                {livePreviewData.rank}
              </div>
            </div>
            <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3">
              <div className="text-[11px] font-medium text-[#6E758A]">
                Successful Offers
              </div>
              <div className="text-[14px] font-semibold text-[#0F1633] mt-0.5 tabular-nums">
                {livePreviewData.successfulOffersCount}
              </div>
            </div>
            <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3">
              <div className="text-[11px] font-medium text-[#6E758A]">
                Confirmed Deals
              </div>
              <div className="text-[14px] font-semibold text-[#0F1633] mt-0.5 tabular-nums">
                {livePreviewData.platformActivity.confirmedTransactionsCount}
              </div>
            </div>
            <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3">
              <div className="text-[11px] font-medium text-[#6E758A]">
                People&apos;s Experience
              </div>
              <div className="text-[14px] font-semibold text-[#0F1633] mt-0.5 tabular-nums">
                {livePreviewData.peoplesExperience.hasSufficientData &&
                livePreviewData.peoplesExperience.scores
                  ? `${livePreviewData.peoplesExperience.scores.overallExperience.toFixed(1)} / 5 (${livePreviewData.peoplesExperience.contributingCount})`
                  : 'Building Reputation'}
              </div>
            </div>
            <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3">
              <div className="text-[11px] font-medium text-[#6E758A]">
                Zavii Performance
              </div>
              <div className="text-[14px] font-semibold text-[#0F1633] mt-0.5">
                {livePreviewData.zaviiPerformance.hasSufficientData
                  ? livePreviewData.zaviiPerformance.responsiveness.rating ||
                    'Active record'
                  : 'Building record'}
              </div>
            </div>
            <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] p-3">
              <div className="text-[11px] font-medium text-[#6E758A]">
                Verification Checks
              </div>
              <div className="text-[14px] font-semibold text-[#0F1633] mt-0.5 tabular-nums">
                {
                  [
                    livePreviewData.verificationBadges.identity.state === 'verified',
                    livePreviewData.verificationBadges.business.state === 'verified',
                    ...(livePreviewData.classification === 'DEALERSHIP'
                      ? [
                          livePreviewData.verificationBadges.dealership.state ===
                            'verified',
                        ]
                      : []),
                  ].filter(Boolean).length
                }
                /
                {livePreviewData.classification === 'DEALERSHIP' ? 3 : 2} verified
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fallback Preview Modal when rendered standalone */}
      {showPreview && livePreviewData && (
        <PublicBusinessProfileModal
          profile={livePreviewData}
          isOwnProfile
          isPreviewMode
          onClose={() => setShowPreview(false)}
          onEditProfile={() => {
            setShowPreview(false);
            setEditing(true);
          }}
        />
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
          Select the makes, vehicle categories, and Zambian towns where you operate.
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
                  dealershipVehicleTypes: categories,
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
}) => {
  const isBusiness =
    session.accountType === 'BUSINESS' || session.role === 'agent';
  const isDealership = profile.businessClassification === 'DEALERSHIP';

  const [uploadTarget, setUploadTarget] = useState<
    'id' | 'business' | 'dealership' | null
  >(null);
  const [progress, setProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [expandedScope, setExpandedScope] = useState<
    'identity' | 'business' | 'dealership' | null
  >(null);
  const [lastFile, setLastFile] = useState<{
    target: 'id' | 'business' | 'dealership';
    name: string;
  } | null>(null);

  const simulateSubmission = (
    target: 'id' | 'business' | 'dealership',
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
    setTimeout(() => setProgress(70), 220);
    setTimeout(() => {
      setProgress(100);
      setUploadTarget(null);
      if (target === 'id') {
        onUpdateProfile(
          {
            idVerificationStatus: 'Under review',
            idDocumentLabel: `${fileName} · Saved for Phase 2 KYC verification`,
          },
          'Identity document recorded for review.'
        );
      } else if (target === 'business') {
        onUpdateProfile(
          {
            businessVerificationStatus: 'Under review',
            businessDocumentLabel: `${fileName} · Saved for PACRA verification review`,
          },
          'Business document recorded for review.'
        );
      } else {
        onUpdateProfile(
          {
            dealershipVerificationStatus: 'Under review',
            dealershipDocumentLabel: `${fileName} · Saved for dealership showroom review`,
          },
          'Dealership proof recorded for review.'
        );
      }
    }, 550);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[#0F1633]">
              Verification Centre
            </h2>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Track what Zavii has checked. Verification is separate from profile completeness and platform reputation.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#EEF0F6] text-[#0F1633] text-[11px] font-semibold">
            Prototype · Phase 2 KYC
          </span>
        </div>

        <div className="rounded-[14px] bg-[#F8F9FC] border border-[#E7EAF2] px-3.5 py-3 flex items-start gap-2.5 text-[12px] text-[#4C5570]">
          <Info className="w-4 h-4 text-[#0F1633] shrink-0 mt-0.5" />
          <span>{VERIFICATION_SCOPE_DISCLOSURE}</span>
        </div>

        {uploadError && (
          <InlineErrorAlert
            message={uploadError}
            actionLabel={lastFile ? 'Try again' : undefined}
            onAction={
              lastFile
                ? () => simulateSubmission(lastFile.target, lastFile.name)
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
                Contact phone status
              </span>
              <PhoneStatusPill status={profile.phoneVerificationStatus} />
            </div>
            <p className="text-[12.5px] text-[#6E758A] mt-1 tabular-nums">
              {profile.phoneVerificationStatus === 'not_added'
                ? 'No contact phone number added yet.'
                : profile.phoneVerificationStatus === 'pending_verification'
                ? `${session.phone} saved as profile contact info. Phone verification launches in Phase 2.`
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
              ? 'Verified'
              : profile.phoneVerificationStatus === 'pending_verification'
              ? 'Phase 2 check'
              : 'Not added'}
          </span>
        </div>

        {/* 2. Identity Verification Badge Track */}
        <div className="rounded-[16px] border border-[#E7EAF2] p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[14px] font-semibold text-[#0F1633]">
                  Identity Verified (NRC / Passport)
                </span>
                <StatusBadge status={profile.idVerificationStatus} />
              </div>
              <p className="text-[12.5px] text-[#6E758A] mt-1">
                Confirms the primary account holder&apos;s identity.
              </p>
              {profile.idDocumentLabel && (
                <div className="text-[12px] font-medium text-[#0F1633] mt-1">
                  {profile.idDocumentLabel}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() =>
                setExpandedScope(expandedScope === 'identity' ? null : 'identity')
              }
              className="text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              Scope
              {expandedScope === 'identity' ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {expandedScope === 'identity' && (
            <div className="rounded-[12px] bg-[#F8F9FC] px-3 py-2.5 text-[12px] text-[#4C5570]">
              Zavii checks that a valid Zambian NRC or Passport matches the account
              holder. Live KYC runs in Phase 2 — files uploaded here stay in preview
              review state and do not auto-verify.
            </div>
          )}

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
                    if (file) simulateSubmission('id', file.name, file.size);
                  }}
                />
              </label>
            </div>
          )}
        </div>

        {/* 3. Business Verification Badge Track (Business Accounts) */}
        {isBusiness && (
          <div className="rounded-[16px] border border-[#E7EAF2] p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#0F1633] shrink-0" />
                  <span className="text-[14px] font-semibold text-[#0F1633]">
                    Business Verified (PACRA / Trading registration)
                  </span>
                  <StatusBadge status={profile.businessVerificationStatus} />
                </div>
                <p className="text-[12.5px] text-[#6E758A] mt-1">
                  Separate check confirming business or trading registration details.
                </p>
                {profile.businessDocumentLabel && (
                  <div className="text-[12px] font-medium text-[#92400E] mt-1 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    {profile.businessDocumentLabel}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  setExpandedScope(expandedScope === 'business' ? null : 'business')
                }
                className="text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                Scope
                {expandedScope === 'business' ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {expandedScope === 'business' && (
              <div className="rounded-[12px] bg-[#F8F9FC] px-3 py-2.5 text-[12px] text-[#4C5570]">
                Confirms PACRA printout or trading registration matches your business
                name. Live document review moves to Zavii Admin in Phase 2.
              </div>
            )}

            {uploadTarget === 'business' && (
              <div className="h-2 rounded-full bg-[#EEF0F6] overflow-hidden">
                <div
                  className="h-full bg-[#66F7C2] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            {profile.businessVerificationStatus !== 'Verified' && (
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
                    if (file) simulateSubmission('business', file.name, file.size);
                  }}
                />
              </label>
            )}
          </div>
        )}

        {/* 4. Dealership Verification Badge Track (Dealership Classification) */}
        {isBusiness && isDealership && (
          <div className="rounded-[16px] border border-[#E7EAF2] p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0F1633] shrink-0" />
                  <span className="text-[14px] font-semibold text-[#0F1633]">
                    Dealership Verified (Showroom &amp; yard presence)
                  </span>
                  <StatusBadge status={profile.dealershipVerificationStatus} />
                </div>
                <p className="text-[12.5px] text-[#6E758A] mt-1">
                  Confirms physical dealership showroom or yard operating location.
                </p>
                {profile.dealershipDocumentLabel && (
                  <div className="text-[12px] font-medium text-[#0F1633] mt-1">
                    {profile.dealershipDocumentLabel}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  setExpandedScope(
                    expandedScope === 'dealership' ? null : 'dealership'
                  )
                }
                className="text-[11.5px] font-medium text-[#6E758A] hover:text-[#0F1633] inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                Scope
                {expandedScope === 'dealership' ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {expandedScope === 'dealership' && (
              <div className="rounded-[12px] bg-[#F8F9FC] px-3 py-2.5 text-[12px] text-[#4C5570]">
                Confirms your physical car yard or showroom address in Zambia. Live
                site and licence verification connects in Phase 2.
              </div>
            )}

            {uploadTarget === 'dealership' && (
              <div className="h-2 rounded-full bg-[#EEF0F6] overflow-hidden">
                <div
                  className="h-full bg-[#66F7C2] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            {profile.dealershipVerificationStatus !== 'Verified' && (
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#DCE0EE] hover:border-[#0F1633] text-[#0F1633] text-[12px] font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload showroom lease / licence
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file)
                      simulateSubmission('dealership', file.name, file.size);
                  }}
                />
              </label>
            )}
          </div>
        )}

        {/* Seller Disclaimer */}
        {session.role === 'seller' && (
          <div className="rounded-[12px] bg-[#E8FAF3] p-3.5 text-[12px] text-[#0F1633]">
            <strong>Note for sellers:</strong> Profile ID checks your account; car ownership is verified per listing.
          </div>
        )}

        <div className="rounded-[12px] bg-[#F3F5F8] p-3.5 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-[#0F1633] shrink-0 mt-0.5" />
          <p className="text-[11.5px] text-[#6E758A] leading-relaxed">
            ID and business documents stay private for verification checks only — never shown publicly.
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
