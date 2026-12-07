import React, { useState } from 'react';
import {
  Briefcase,
  Car,
  ChevronDown,
  ChevronUp,
  User,
  Users,
} from 'lucide-react';
import {
  BusinessRepresentationCapacity,
  CommissionPayer,
  CompensationAgreementStatus,
  CompensationCondition,
  CompensationPayer,
  CompensationProposal,
  CompensationType,
  PersonRelationshipCapacity,
  RepresentationDetails,
  RepresentationPermission,
  RepresentingType,
  VehicleOwnerType,
  VehicleOwnershipDetails,
  VehicleSourceType,
} from '../../types/leads';

const PERSON_CAPACITIES: PersonRelationshipCapacity[] = [
  'Agent',
  'Representative',
  'Family',
  'Other',
];

const BUSINESS_CAPACITIES: BusinessRepresentationCapacity[] = [
  'Employee',
  'Agent',
  'Representative',
  'Other',
];

const SOURCE_OPTIONS: { id: VehicleSourceType; label: string }[] = [
  { id: 'owner', label: 'Owner' },
  { id: 'dealership', label: 'Dealership' },
  { id: 'another_agent', label: 'Another agent' },
  { id: 'other', label: 'Other' },
];

const PAID_BY_OPTIONS: { id: CompensationPayer; label: string }[] = [
  { id: 'owner_seller', label: 'Owner / Seller' },
  { id: 'buyer', label: 'Buyer' },
  { id: 'business_dealership', label: 'Business / Dealership' },
  { id: 'other', label: 'Other' },
];

const CONDITION_OPTIONS: { id: CompensationCondition; label: string }[] = [
  { id: 'on_completed_sale', label: 'On completed sale' },
  { id: 'on_successful_connection', label: 'On successful connection' },
  { id: 'other', label: 'Other / To be agreed' },
];

/* -------------------------------------------------------------------------- */
/* Formatting & Validation Helpers                                            */
/* -------------------------------------------------------------------------- */
export function formatRepresentationSummary(
  rep?: RepresentationDetails
): string {
  if (!rep || rep.representing === 'me') {
    return 'Me (for myself)';
  }
  if (rep.representing === 'someone_else') {
    const name = rep.personName?.trim() || 'Another person';
    const role = rep.relationship || 'Representative';
    const perm =
      rep.permissionConfirmed === 'yes'
        ? 'Permission confirmed'
        : 'Permission not yet confirmed';
    return `${name} · ${role} (${perm})`;
  }
  const biz = rep.businessName?.trim() || 'Business';
  const cap = rep.businessCapacity || 'Representative';
  const perm =
    rep.permissionConfirmed === 'yes'
      ? 'Permission confirmed'
      : 'Permission not yet confirmed';
  return `${biz} · ${cap} (${perm})`;
}

export function formatVehicleOwnershipSummary(
  own?: VehicleOwnershipDetails
): { ownerText: string; sourceText: string } | null {
  if (!own) return null;
  let ownerText = 'Me (owner)';
  if (own.belongsTo === 'someone_else') {
    ownerText = own.ownerName?.trim()
      ? `${own.ownerName.trim()} (Owner)`
      : 'Someone else';
  } else if (own.belongsTo === 'business_dealership') {
    ownerText = own.businessName?.trim()
      ? `${own.businessName.trim()} (Dealership / Business)`
      : 'Business / Dealership';
  }
  const sourceLabel =
    SOURCE_OPTIONS.find((s) => s.id === own.source)?.label || 'Owner';
  return { ownerText, sourceText: sourceLabel };
}

export function formatPaidByLabel(
  paidBy?: CompensationPayer,
  custom?: string
): string {
  if (!paidBy) return 'To be agreed';
  if (paidBy === 'other') {
    return custom?.trim() || 'Other';
  }
  return PAID_BY_OPTIONS.find((p) => p.id === paidBy)?.label || 'To be agreed';
}

export function formatConditionLabel(
  condition?: CompensationCondition,
  custom?: string
): string {
  if (!condition) return 'To be agreed';
  if (condition === 'other') {
    return custom?.trim() || 'Other / To be agreed';
  }
  return (
    CONDITION_OPTIONS.find((c) => c.id === condition)?.label || 'To be agreed'
  );
}

export function formatCompensationValue(comp?: CompensationProposal): string {
  if (!comp) return 'Not specified';
  if (comp.type === 'none') return 'None';
  if (comp.type === 'negotiable') return 'Negotiable';
  if (comp.type === 'commission') {
    const clean = (comp.percentage || '').replace(/[^0-9.]/g, '');
    return clean ? `${clean}% commission` : 'Commission (%)';
  }
  if (comp.type === 'fixed_fee') {
    const num = Number((comp.fixedAmount || '').replace(/[^0-9]/g, ''));
    return num > 0 ? `K${num.toLocaleString('en-US')}` : 'Fixed fee';
  }
  return 'Not specified';
}

export function formatCompensationCompact(comp?: CompensationProposal): string {
  if (!comp) return 'Not specified';
  const base = formatCompensationValue(comp);
  if (comp.type === 'none') return 'None';
  const payer = comp.paidBy
    ? ` · Paid by ${formatPaidByLabel(comp.paidBy, comp.paidByCustom)}`
    : '';
  return `${base}${payer}`;
}

export function getCompensationStatus(
  comp?: CompensationProposal,
  explicitStatus?: CompensationAgreementStatus
): CompensationAgreementStatus {
  if (explicitStatus) return explicitStatus;
  if (!comp || comp.type === 'none') return 'Not specified';
  return 'Proposed';
}

export function mapPaidByToLegacyPayer(
  paidBy?: CompensationPayer,
  direction?: 'buyer' | 'seller'
): CommissionPayer {
  if (paidBy === 'buyer') return 'Buyer';
  if (paidBy === 'owner_seller') return 'Seller';
  if (paidBy === 'business_dealership' || paidBy === 'other') {
    return 'Shared / As agreed';
  }
  return direction === 'seller' ? 'Seller' : 'Buyer';
}

export function mapLegacyPayerToPaidBy(
  payer?: CommissionPayer
): CompensationPayer | undefined {
  if (payer === 'Buyer') return 'buyer';
  if (payer === 'Seller') return 'owner_seller';
  if (payer === 'Shared / As agreed') return 'other';
  return undefined;
}

export function validateRepresentation(
  rep?: RepresentationDetails
): string | null {
  if (!rep || rep.representing === 'me') return null;
  if (rep.representing === 'someone_else') {
    if (!rep.personName?.trim()) {
      return "Enter the person's name under Representing.";
    }
    if (!rep.relationship) {
      return 'Select your relationship or capacity.';
    }
    if (!rep.permissionConfirmed) {
      return 'Confirm permission status under Representing.';
    }
  }
  if (rep.representing === 'business') {
    if (!rep.businessName?.trim()) {
      return 'Enter the business name under Representing.';
    }
    if (!rep.businessCapacity) {
      return 'Select your capacity for the business.';
    }
    if (!rep.permissionConfirmed) {
      return 'Confirm permission status for the business.';
    }
  }
  return null;
}

export function validateVehicleOwnership(
  own?: VehicleOwnershipDetails
): string | null {
  if (!own) return 'Select who the vehicle belongs to.';
  if (own.belongsTo === 'someone_else' && !own.ownerName?.trim()) {
    return "Enter the vehicle owner's name.";
  }
  if (own.belongsTo === 'business_dealership' && !own.businessName?.trim()) {
    return 'Enter the business or dealership name for the vehicle.';
  }
  if (!own.source) {
    return 'Select the vehicle source.';
  }
  return null;
}

export function validateCompensation(
  comp?: CompensationProposal
): string | null {
  if (!comp || comp.type === 'none' || comp.type === 'negotiable') return null;
  if (comp.type === 'commission') {
    const pct = Number((comp.percentage || '').replace(/[^0-9.]/g, ''));
    if (!pct || pct <= 0 || pct > 100) {
      return 'Enter a valid commission percentage between 0.1 and 100.';
    }
  }
  if (comp.type === 'fixed_fee') {
    const amt = Number((comp.fixedAmount || '').replace(/[^0-9]/g, ''));
    if (!amt || amt <= 0) {
      return 'Enter a valid fixed fee amount in Kwacha.';
    }
  }
  if (comp.paidBy === 'other' && !comp.paidByCustom?.trim()) {
    return 'Specify who pays under Compensation.';
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/* 1. Representation Section                                                  */
/* -------------------------------------------------------------------------- */
interface RepresentationSectionProps {
  value: RepresentationDetails;
  onChange: (next: RepresentationDetails) => void;
  defaultBusinessName?: string;
  compact?: boolean;
}

export const RepresentationSection: React.FC<RepresentationSectionProps> = ({
  value,
  onChange,
  defaultBusinessName,
  compact = false,
}) => {
  const options: {
    id: RepresentingType;
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'me', label: 'Me', icon: <User className="w-3.5 h-3.5" /> },
    {
      id: 'someone_else',
      label: 'Someone else',
      icon: <Users className="w-3.5 h-3.5" />,
    },
    {
      id: 'business',
      label: 'Business',
      icon: <Briefcase className="w-3.5 h-3.5" />,
    },
  ];

  const handleSelectType = (type: RepresentingType) => {
    if (type === 'me') {
      onChange({ representing: 'me' });
      return;
    }
    if (type === 'someone_else') {
      onChange({
        representing: 'someone_else',
        personName: value.personName || '',
        relationship: value.relationship || 'Agent',
        permissionConfirmed: value.permissionConfirmed || 'yes',
      });
      return;
    }
    onChange({
      representing: 'business',
      businessName: value.businessName || defaultBusinessName || '',
      businessCapacity: value.businessCapacity || 'Agent',
      permissionConfirmed: value.permissionConfirmed || 'yes',
    });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold text-[#0F1633]">
          Representing
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {options.map((opt) => {
          const active = value.representing === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectType(opt.id)}
              className={`min-h-[42px] px-2.5 rounded-[12px] border text-[12px] font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'border-[#0F1633] bg-[#E8FAF3] text-[#0F1633] font-semibold'
                  : 'border-[#DCE0EE] bg-white text-[#4C5570] hover:border-[#0F1633]/40'
              }`}
            >
              {opt.icon}
              <span className="truncate">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {value.representing === 'someone_else' && (
        <div
          className={`rounded-[14px] border border-[#E7EAF2] bg-[#F8F9FC] ${
            compact ? 'p-3' : 'p-3.5'
          } space-y-3`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Person&apos;s name
              </label>
              <input
                type="text"
                value={value.personName || ''}
                onChange={(e) =>
                  onChange({ ...value, personName: e.target.value })
                }
                placeholder="e.g. Kelvin Phiri"
                className="w-full h-10 px-3 rounded-[10px] border border-[#DCE0EE] bg-white text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Relationship / capacity
              </label>
              <select
                value={value.relationship || 'Agent'}
                onChange={(e) =>
                  onChange({
                    ...value,
                    relationship: e.target.value as PersonRelationshipCapacity,
                  })
                }
                className="w-full h-10 px-3 rounded-[10px] border border-[#DCE0EE] bg-white text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
              >
                {PERSON_CAPACITIES.map((cap) => (
                  <option key={cap} value={cap}>
                    {cap}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-[11.5px] font-medium text-[#0F1633] mb-1.5">
              Permission to represent them
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'yes', label: 'Yes' },
                  { id: 'not_yet_confirmed', label: 'Not yet confirmed' },
                ] as { id: RepresentationPermission; label: string }[]
              ).map((perm) => {
                const selected = value.permissionConfirmed === perm.id;
                return (
                  <button
                    key={perm.id}
                    type="button"
                    onClick={() =>
                      onChange({ ...value, permissionConfirmed: perm.id })
                    }
                    className={`min-h-[38px] px-3 rounded-[10px] border text-[12px] font-medium cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#0F1633] bg-white text-[#0F1633] font-semibold'
                        : 'border-[#DCE0EE] bg-white/70 text-[#6E758A]'
                    }`}
                  >
                    {perm.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {value.representing === 'business' && (
        <div
          className={`rounded-[14px] border border-[#E7EAF2] bg-[#F8F9FC] ${
            compact ? 'p-3' : 'p-3.5'
          } space-y-3`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Business name
              </label>
              <input
                type="text"
                value={value.businessName || ''}
                onChange={(e) =>
                  onChange({ ...value, businessName: e.target.value })
                }
                placeholder="e.g. Lusaka Verified Motors"
                className="w-full h-10 px-3 rounded-[10px] border border-[#DCE0EE] bg-white text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Capacity
              </label>
              <select
                value={value.businessCapacity || 'Agent'}
                onChange={(e) =>
                  onChange({
                    ...value,
                    businessCapacity: e.target
                      .value as BusinessRepresentationCapacity,
                  })
                }
                className="w-full h-10 px-3 rounded-[10px] border border-[#DCE0EE] bg-white text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
              >
                {BUSINESS_CAPACITIES.map((cap) => (
                  <option key={cap} value={cap}>
                    {cap}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-[11.5px] font-medium text-[#0F1633] mb-1.5">
              Permission to represent the business
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'yes', label: 'Yes' },
                  { id: 'not_yet_confirmed', label: 'Not yet confirmed' },
                ] as { id: RepresentationPermission; label: string }[]
              ).map((perm) => {
                const selected = value.permissionConfirmed === perm.id;
                return (
                  <button
                    key={perm.id}
                    type="button"
                    onClick={() =>
                      onChange({ ...value, permissionConfirmed: perm.id })
                    }
                    className={`min-h-[38px] px-3 rounded-[10px] border text-[12px] font-medium cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#0F1633] bg-white text-[#0F1633] font-semibold'
                        : 'border-[#DCE0EE] bg-white/70 text-[#6E758A]'
                    }`}
                  >
                    {perm.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Vehicle Ownership & Source Section                                      */
/* -------------------------------------------------------------------------- */
interface VehicleOwnershipSectionProps {
  value: VehicleOwnershipDetails;
  onChange: (next: VehicleOwnershipDetails) => void;
  defaultBusinessName?: string;
}

export const VehicleOwnershipSection: React.FC<
  VehicleOwnershipSectionProps
> = ({ value, onChange, defaultBusinessName }) => {
  const ownerOptions: { id: VehicleOwnerType; label: string }[] = [
    { id: 'me', label: 'Me' },
    { id: 'someone_else', label: 'Someone else' },
    { id: 'business_dealership', label: 'Business / Dealership' },
  ];

  const handleSelectOwner = (belongsTo: VehicleOwnerType) => {
    if (belongsTo === 'me') {
      onChange({
        belongsTo: 'me',
        source: value.source || 'owner',
      });
      return;
    }
    if (belongsTo === 'someone_else') {
      onChange({
        belongsTo: 'someone_else',
        ownerName: value.ownerName || '',
        source: value.source === 'dealership' ? 'owner' : value.source || 'owner',
      });
      return;
    }
    onChange({
      belongsTo: 'business_dealership',
      businessName: value.businessName || defaultBusinessName || '',
      source: value.source || 'dealership',
    });
  };

  return (
    <div className="space-y-3">
      <div>
        <span className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
          Vehicle belongs to
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {ownerOptions.map((opt) => {
            const active = value.belongsTo === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectOwner(opt.id)}
                className={`min-h-[42px] px-2 rounded-[12px] border text-[11.5px] sm:text-[12px] font-medium text-center leading-tight cursor-pointer transition-colors ${
                  active
                    ? 'border-[#0F1633] bg-[#E8FAF3] text-[#0F1633] font-semibold'
                    : 'border-[#DCE0EE] bg-white text-[#4C5570] hover:border-[#0F1633]/40'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {value.belongsTo === 'someone_else' && (
        <div>
          <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
            Owner&apos;s name or display name
          </label>
          <input
            type="text"
            value={value.ownerName || ''}
            onChange={(e) => onChange({ ...value, ownerName: e.target.value })}
            placeholder="e.g. Banda L. (Private owner)"
            className="w-full h-10 px-3 rounded-[10px] border border-[#DCE0EE] bg-white text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
          />
        </div>
      )}

      {value.belongsTo === 'business_dealership' && (
        <div>
          <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
            Business / dealership name
          </label>
          <input
            type="text"
            value={value.businessName || ''}
            onChange={(e) =>
              onChange({ ...value, businessName: e.target.value })
            }
            placeholder="e.g. Kafue Road Imports"
            className="w-full h-10 px-3 rounded-[10px] border border-[#DCE0EE] bg-white text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
          />
        </div>
      )}

      <div>
        <span className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
          Vehicle source
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {SOURCE_OPTIONS.map((src) => {
            const active = value.source === src.id;
            return (
              <button
                key={src.id}
                type="button"
                onClick={() => onChange({ ...value, source: src.id })}
                className={`min-h-[38px] px-2.5 rounded-[10px] border text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'border-[#0F1633] bg-[#0F1633] text-white font-semibold'
                    : 'border-[#DCE0EE] bg-white text-[#4C5570] hover:border-[#0F1633]/40'
                }`}
              >
                {src.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Optional Collapsible Compensation Section                               */
/* -------------------------------------------------------------------------- */
interface CompensationSectionProps {
  value?: CompensationProposal;
  onChange: (next?: CompensationProposal) => void;
  defaultExpanded?: boolean;
  contextHint?: string;
}

export const CompensationSection: React.FC<CompensationSectionProps> = ({
  value,
  onChange,
  defaultExpanded = false,
  contextHint,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const activeComp: CompensationProposal = value || { type: 'none' };
  const hasProposal = Boolean(value && value.type !== 'none');

  const statusText = value
    ? formatCompensationCompact(value)
    : 'Not specified';

  const typeOptions: { id: CompensationType; label: string }[] = [
    { id: 'commission', label: 'Commission' },
    { id: 'fixed_fee', label: 'Fixed fee' },
    { id: 'negotiable', label: 'Negotiable' },
    { id: 'none', label: 'None' },
  ];

  const handleTypeSelect = (type: CompensationType) => {
    if (type === 'none') {
      onChange({ type: 'none' });
      return;
    }
    onChange({
      ...activeComp,
      type,
      condition: activeComp.condition || 'on_completed_sale',
    });
  };

  return (
    <div className="rounded-[14px] border border-[#E7EAF2] bg-[#F8F9FC] overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full min-h-[46px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#F3F5F8]/70 transition-colors"
      >
        <div className="min-w-0">
          <span className="text-[12.5px] font-semibold text-[#0F1633]">
            Compensation
          </span>
          <span className="text-[11.5px] text-[#6E758A] ml-2">Optional</span>
        </div>

        <div className="flex items-center gap-2 shrink-0 max-w-[60%]">
          <span
            className={`text-[12px] truncate ${
              hasProposal
                ? 'font-semibold text-[#118C5B]'
                : 'font-medium text-[#6E758A]'
            }`}
          >
            {statusText}
          </span>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-[#6E758A] shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#6E758A] shrink-0" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-3.5 pb-3.5 pt-2 border-t border-[#E7EAF2] bg-white space-y-3.5">
          {contextHint && (
            <p className="text-[11.5px] text-[#6E758A]">{contextHint}</p>
          )}

          {/* Compensation Type */}
          <div>
            <span className="block text-[11.5px] font-semibold text-[#0F1633] mb-1.5">
              Compensation type
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {typeOptions.map((opt) => {
                const selected = activeComp.type === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleTypeSelect(opt.id)}
                    className={`min-h-[38px] px-2.5 rounded-[10px] border text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#0F1633] bg-[#E8FAF3] text-[#0F1633] font-semibold'
                        : 'border-[#DCE0EE] bg-white text-[#4C5570] hover:border-[#0F1633]/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeComp.type === 'commission' && (
            <div>
              <label className="block text-[11.5px] font-semibold text-[#0F1633] mb-1">
                Proposed percentage (%)
              </label>
              <div className="flex items-center h-10 rounded-[10px] border border-[#DCE0EE] bg-[#F9FAFC] focus-within:border-[#0F1633] focus-within:bg-white overflow-hidden">
                <input
                  type="number"
                  inputMode="decimal"
                  min={0.1}
                  max={100}
                  step="0.1"
                  value={activeComp.percentage || ''}
                  onChange={(e) =>
                    onChange({
                      ...activeComp,
                      type: 'commission',
                      percentage: e.target.value,
                    })
                  }
                  placeholder="e.g. 3"
                  className="flex-1 h-full px-3 bg-transparent text-[13.5px] font-semibold text-[#0F1633] tabular-nums focus:outline-none"
                />
                <span className="px-3 text-[12.5px] font-semibold text-[#6E758A] border-l border-[#DCE0EE] h-full flex items-center">
                  %
                </span>
              </div>
            </div>
          )}

          {activeComp.type === 'fixed_fee' && (
            <div>
              <label className="block text-[11.5px] font-semibold text-[#0F1633] mb-1">
                Proposed amount (K)
              </label>
              <div className="flex items-center h-10 rounded-[10px] border border-[#DCE0EE] bg-[#F9FAFC] focus-within:border-[#0F1633] focus-within:bg-white overflow-hidden">
                <span className="px-3 text-[12.5px] font-semibold text-[#6E758A] border-r border-[#DCE0EE] h-full flex items-center">
                  K
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={activeComp.fixedAmount || ''}
                  onChange={(e) =>
                    onChange({
                      ...activeComp,
                      type: 'fixed_fee',
                      fixedAmount: e.target.value,
                    })
                  }
                  placeholder="e.g. 4500"
                  className="flex-1 h-full px-3 bg-transparent text-[13.5px] font-semibold text-[#0F1633] tabular-nums focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeComp.type !== 'none' && (
            <>
              {/* Payment Responsibility */}
              <div className="space-y-2">
                <span className="block text-[11.5px] font-semibold text-[#0F1633]">
                  Paid by
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {PAID_BY_OPTIONS.map((opt) => {
                    const selected = activeComp.paidBy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...activeComp,
                            paidBy: opt.id,
                            paidByCustom:
                              opt.id === 'other'
                                ? activeComp.paidByCustom || ''
                                : undefined,
                          })
                        }
                        className={`min-h-[38px] px-2.5 rounded-[10px] border text-[12px] font-medium cursor-pointer transition-colors ${
                          selected
                            ? 'border-[#0F1633] bg-[#0F1633] text-white font-semibold'
                            : 'border-[#DCE0EE] bg-white text-[#4C5570] hover:border-[#0F1633]/40'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {activeComp.paidBy === 'other' && (
                  <input
                    type="text"
                    value={activeComp.paidByCustom || ''}
                    onChange={(e) =>
                      onChange({ ...activeComp, paidByCustom: e.target.value })
                    }
                    placeholder="Specify paying party (e.g. Split 50/50)"
                    className="w-full h-10 px-3 rounded-[10px] border border-[#DCE0EE] bg-white text-[12.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                  />
                )}
              </div>

              {/* Payment Condition */}
              <div>
                <label className="block text-[11.5px] font-semibold text-[#0F1633] mb-1">
                  Payment condition
                </label>
                <select
                  value={activeComp.condition || 'on_completed_sale'}
                  onChange={(e) =>
                    onChange({
                      ...activeComp,
                      condition: e.target.value as CompensationCondition,
                    })
                  }
                  className="w-full h-10 px-3 rounded-[10px] border border-[#DCE0EE] bg-white text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                >
                  {CONDITION_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Compact Read-Only Summary Strip for Detail Views                        */
/* -------------------------------------------------------------------------- */
interface OpportunityTermsSummaryProps {
  representation?: RepresentationDetails;
  vehicleOwnership?: VehicleOwnershipDetails;
  compensation?: CompensationProposal;
  compensationStatus?: CompensationAgreementStatus;
  showCompensation?: boolean;
}

export const OpportunityTermsSummary: React.FC<
  OpportunityTermsSummaryProps
> = ({
  representation,
  vehicleOwnership,
  compensation,
  compensationStatus,
  showCompensation = true,
}) => {
  const ownershipText = formatVehicleOwnershipSummary(vehicleOwnership);
  const compStatus = getCompensationStatus(compensation, compensationStatus);

  if (!representation && !ownershipText && !showCompensation) {
    return null;
  }

  return (
    <dl className="space-y-2.5 text-[12.5px] pt-3 border-t border-[#F0F2F7]">
      {representation && (
        <div className="flex items-start justify-between gap-4">
          <dt className="text-[#6E758A] shrink-0">Representing</dt>
          <dd className="font-medium text-[#0F1633] text-right">
            {formatRepresentationSummary(representation)}
          </dd>
        </div>
      )}

      {ownershipText && (
        <>
          <div className="flex items-start justify-between gap-4">
            <dt className="text-[#6E758A] shrink-0 inline-flex items-center gap-1.5">
              <Car className="w-3.5 h-3.5 text-[#8E95A8]" />
              Vehicle belongs to
            </dt>
            <dd className="font-medium text-[#0F1633] text-right">
              {ownershipText.ownerText}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="text-[#6E758A] shrink-0">Vehicle source</dt>
            <dd className="font-medium text-[#0F1633] text-right">
              {ownershipText.sourceText}
            </dd>
          </div>
        </>
      )}

      {showCompensation && (
        <div className="flex items-start justify-between gap-4">
          <dt className="text-[#6E758A] shrink-0">Compensation</dt>
          <dd className="text-right">
            <span className="font-medium text-[#0F1633]">
              {compensation
                ? formatCompensationCompact(compensation)
                : 'Not specified'}
            </span>
            {compensation && compensation.type !== 'none' && (
              <span className="block text-[11px] text-[#6E758A]">
                {formatConditionLabel(
                  compensation.condition,
                  compensation.conditionCustom
                )}{' '}
                · Status: {compStatus}
              </span>
            )}
          </dd>
        </div>
      )}
    </dl>
  );
};
