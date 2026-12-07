import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Car,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  PauseCircle,
  Pencil,
  PlayCircle,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  CarCategory,
  CompensationProposal,
  ConsumerOffer,
  ConsumerRequest,
  RepresentationDetails,
  RequestLifecycleStatus,
  VehicleOwnershipDetails,
  ZambianCity,
} from '../../types/leads';
import { ZAMBIAN_CITIES } from '../../data/leads';
import { useActionFeedback } from '../feedback/ActionFeedback';
import { InlineErrorAlert } from '../feedback/StatePrimitives';
import { ExpandableBusinessProfile } from '../business/ExpandableBusinessProfile';
import { resolvePublicBusinessProfileByName } from '../../data/businessProfiles';
import {
  CompensationSection,
  OpportunityTermsSummary,
  RepresentationSection,
  VehicleOwnershipSection,
  validateCompensation,
  validateRepresentation,
  validateVehicleOwnership,
} from '../common/OpportunityTermsFields';

const BUYER_CATEGORIES: { id: Exclude<CarCategory, 'all'>; label: string }[] = [
  { id: 'sedan', label: 'Saloon / Sedan' },
  { id: 'suv', label: 'SUV' },
  { id: 'hatchback', label: 'Hatchback' },
  { id: 'pickup', label: 'Pickup Truck' },
  { id: 'other', label: 'Van / Wagon / Other' },
];

const VALIDITY_OPTIONS: { days: number; label: string }[] = [
  { days: 3, label: '3 days' },
  { days: 7, label: '7 days' },
  { days: 14, label: '14 days' },
  { days: 30, label: '30 days' },
];

const parseKwachaDigits = (val: string): string => {
  const digits = val.replace(/[^0-9]/g, '');
  return digits;
};

const formatKwacha = (digits: string): string => {
  const num = Number(digits.replace(/[^0-9]/g, ''));
  if (!num) return 'K0';
  return `K${num.toLocaleString('en-US')}`;
};

export const RequestStatusPill: React.FC<{
  status: RequestLifecycleStatus;
  approachingExpiry?: boolean;
}> = ({ status, approachingExpiry }) => {
  const styles: Record<RequestLifecycleStatus, string> = {
    Active: 'bg-[#E8FAF3] text-[#118C5B]',
    Paused: 'bg-[#FEF3C7] text-[#B45309]',
    Expired: 'bg-[#EEF0F6] text-[#4C5570]',
    Closed: 'bg-[#FEE2E2] text-[#B91C1C]',
  };

  return (
    <div className="inline-flex items-center gap-1.5 shrink-0">
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-[11.5px] font-semibold whitespace-nowrap ${styles[status]}`}
      >
        {status}
      </span>
      {status === 'Active' && approachingExpiry && (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] text-[11px] font-semibold whitespace-nowrap">
          <Clock className="w-3 h-3" />
          Expiring soon
        </span>
      )}
    </div>
  );
};

interface UnsavedChangesModalProps {
  isOpen: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
}

export const UnsavedChangesModal: React.FC<UnsavedChangesModalProps> = ({
  isOpen,
  onKeepEditing,
  onDiscard,
}) => {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1633]/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onKeepEditing}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="unsaved-changes-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[400px] bg-white rounded-t-[24px] sm:rounded-[24px] border border-[#E7EAF2] p-5 sm:p-6 shadow-2xl space-y-4"
      >
        <div className="w-10 h-1 rounded-full bg-[#D8DCEC] mx-auto sm:hidden" />
        <div className="flex items-start gap-3">
          <span className="w-11 h-11 rounded-full bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </span>
          <div>
            <h2
              id="unsaved-changes-title"
              className="text-[17px] font-semibold text-[#0F1633]"
            >
              Discard unsaved changes?
            </h2>
            <p className="text-[13px] text-[#6E758A] mt-1 leading-relaxed">
              You have edited this request. Leaving now will discard your updates.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onKeepEditing}
            className="min-h-[44px] px-5 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[13px] font-semibold cursor-pointer"
          >
            Keep editing
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="min-h-[44px] px-5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13px] font-semibold cursor-pointer"
          >
            Discard changes
          </button>
        </div>
      </div>
    </div>
  );
};

interface RequestEditFormProps {
  request: ConsumerRequest;
  onSave: (updated: ConsumerRequest) => void;
  onCancel: () => void;
}

export const RequestEditForm: React.FC<RequestEditFormProps> = ({
  request,
  onSave,
  onCancel,
}) => {
  const isSeller = request.direction === 'seller';
  const cities = ZAMBIAN_CITIES.filter(
    (c): c is Exclude<ZambianCity, 'All Zambia'> => c !== 'All Zambia'
  );

  const [makeModel, setMakeModel] = useState(request.makeModel);
  const [category, setCategory] = useState<Exclude<CarCategory, 'all'>>(
    request.category
  );
  const [yearFrom, setYearFrom] = useState(request.yearFrom);
  const [priceDigits, setPriceDigits] = useState(
    parseKwachaDigits(request.budgetOrPrice)
  );
  const [transmission, setTransmission] = useState<
    'Automatic' | 'Manual' | 'Either'
  >(request.transmission);
  const [fuel, setFuel] = useState<
    'Petrol' | 'Diesel' | 'Hybrid / Electric' | 'Any'
  >(request.fuel);
  const [mileage, setMileage] = useState(request.mileage);
  const [colour, setColour] = useState(request.colour);
  const [city, setCity] = useState<Exclude<ZambianCity, 'All Zambia'>>(
    request.location
  );
  const [area, setArea] = useState(request.area);
  const [priceFlexibility, setPriceFlexibility] = useState<
    'Negotiable' | 'Firm' | 'Open to offers'
  >(request.priceFlexibility || 'Negotiable');
  const [condition, setCondition] = useState<'Excellent' | 'Good' | 'Fair'>(
    request.condition || 'Good'
  );
  const [timeframeDays, setTimeframeDays] = useState<number>(
    request.timeframeDays > 0 ? request.timeframeDays : 7
  );
  const [notes, setNotes] = useState(request.notes);
  const [representation, setRepresentation] = useState<RepresentationDetails>(
    request.representation || { representing: 'me' }
  );
  const [vehicleOwnership, setVehicleOwnership] =
    useState<VehicleOwnershipDetails>(
      request.vehicleOwnership || { belongsTo: 'me', source: 'owner' }
    );
  const [compensation, setCompensation] = useState<
    CompensationProposal | undefined
  >(request.compensation);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showUnsavedPrompt, setShowUnsavedPrompt] = useState(false);

  const isDirty = useMemo(() => {
    const initialTimeframe = request.timeframeDays > 0 ? request.timeframeDays : 7;
    return (
      makeModel !== request.makeModel ||
      category !== request.category ||
      yearFrom !== request.yearFrom ||
      priceDigits !== parseKwachaDigits(request.budgetOrPrice) ||
      transmission !== request.transmission ||
      fuel !== request.fuel ||
      mileage !== request.mileage ||
      colour !== request.colour ||
      city !== request.location ||
      area !== request.area ||
      notes !== request.notes ||
      timeframeDays !== initialTimeframe ||
      JSON.stringify(representation) !==
        JSON.stringify(request.representation || { representing: 'me' }) ||
      (isSeller &&
        JSON.stringify(vehicleOwnership) !==
          JSON.stringify(
            request.vehicleOwnership || { belongsTo: 'me', source: 'owner' }
          )) ||
      JSON.stringify(compensation) !== JSON.stringify(request.compensation) ||
      (isSeller &&
        (priceFlexibility !== (request.priceFlexibility || 'Negotiable') ||
          condition !== (request.condition || 'Good')))
    );
  }, [
    area,
    category,
    city,
    colour,
    compensation,
    condition,
    fuel,
    isSeller,
    makeModel,
    mileage,
    notes,
    priceDigits,
    priceFlexibility,
    representation,
    request,
    timeframeDays,
    transmission,
    vehicleOwnership,
    yearFrom,
  ]);

  const handleRequestCancel = () => {
    if (isDirty) {
      setShowUnsavedPrompt(true);
      return;
    }
    onCancel();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericBudget = Number(priceDigits);
    if (!makeModel.trim()) {
      setError('Enter a vehicle make and model.');
      return;
    }
    if (!numericBudget || numericBudget < 5000) {
      setError('Enter a valid amount in Kwacha.');
      return;
    }
    const repErr = validateRepresentation(representation);
    if (repErr) {
      setError(repErr);
      return;
    }
    if (isSeller) {
      const ownErr = validateVehicleOwnership(vehicleOwnership);
      if (ownErr) {
        setError(ownErr);
        return;
      }
    }
    const compErr = validateCompensation(compensation);
    if (compErr) {
      setError(compErr);
      return;
    }

    setError(null);
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 220));
    setIsSaving(false);

    const formattedAmount = formatKwacha(priceDigits);
    const trimmedMake = makeModel.trim();
    const trimmedYear = yearFrom.trim() || (isSeller ? '2016' : '2015 or newer');
    const title = isSeller
      ? `${trimmedYear} ${trimmedMake} — Sell request`
      : `${trimmedMake} wanted`;
    const summary = isSeller
      ? `${mileage.trim() || 'Mileage confirmed'} · ${transmission} · ${fuel} · ${city}`
      : `${trimmedYear} · ${transmission} · ${fuel} · ${city}`;

    const nextTimeframe =
      request.status === 'Expired' ? request.timeframeDays : timeframeDays;
    const nextRemainingHours =
      request.status === 'Expired' ? 0 : nextTimeframe * 24;
    const nextExpiryLabel =
      request.status === 'Expired'
        ? request.expiresAtLabel
        : request.status === 'Paused'
        ? `Paused · ${nextTimeframe} days left`
        : nextTimeframe <= 2
        ? `Expires in ${nextTimeframe * 24}h`
        : `${nextTimeframe} days left`;

    onSave({
      ...request,
      title,
      summary,
      budgetOrPrice: formattedAmount,
      location: city,
      makeModel: trimmedMake,
      category,
      yearFrom: trimmedYear,
      transmission,
      fuel,
      mileage: mileage.trim() || request.mileage,
      colour: colour.trim() || 'Any',
      area: area.trim() || city,
      priceFlexibility: isSeller ? priceFlexibility : undefined,
      condition: isSeller ? condition : undefined,
      timeframeDays: nextTimeframe,
      remainingHours: nextRemainingHours,
      expiresAtLabel: nextExpiryLabel,
      approachingExpiry:
        request.status === 'Active' && nextRemainingHours > 0 && nextRemainingHours <= 48,
      representation,
      vehicleOwnership: isSeller ? vehicleOwnership : undefined,
      compensation,
      notes: notes.trim(),
      updatedAt: 'Updated just now',
    });
  };

  return (
    <section className="max-w-2xl mx-auto space-y-4 pb-10">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleRequestCancel}
          className="min-h-[44px] inline-flex items-center gap-2 text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Request
        </button>
        {isDirty && (
          <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] text-[11px] font-semibold">
            Unsaved edits
          </span>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5"
      >
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
            {isSeller ? 'Edit seller listing' : 'Edit buyer request'} ·{' '}
            {request.refCode || request.id.toUpperCase()}
          </div>
          <h1 className="text-[20px] sm:text-[22px] font-semibold text-[#0F1633] mt-0.5">
            Update Request Details
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="edit-make-model"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              Make &amp; model
            </label>
            <input
              id="edit-make-model"
              type="text"
              value={makeModel}
              onChange={(e) => {
                setMakeModel(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Toyota Mark X"
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            />
          </div>

          {!isSeller && (
            <div>
              <label
                htmlFor="edit-category"
                className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
              >
                Vehicle category
              </label>
              <select
                id="edit-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Exclude<CarCategory, 'all'>)
                }
                className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-white text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
              >
                {BUYER_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="edit-year"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              {isSeller ? 'Model year' : 'Preferred year / range'}
            </label>
            <input
              id="edit-year"
              type="text"
              value={yearFrom}
              onChange={(e) => setYearFrom(e.target.value)}
              placeholder={isSeller ? '2017' : '2014 or newer'}
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            />
          </div>

          <div>
            <label
              htmlFor="edit-budget"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              {isSeller ? 'Asking price (ZMW)' : 'Target budget (ZMW)'}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold text-[#6E758A]">
                ZMW
              </span>
              <input
                id="edit-budget"
                type="number"
                inputMode="numeric"
                value={priceDigits}
                onChange={(e) => {
                  setPriceDigits(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full h-11 pl-14 pr-3.5 rounded-[12px] border border-[#DCE0EE] text-[13.5px] font-semibold text-[#0F1633] tabular-nums focus:outline-none focus:border-[#0F1633]"
              />
            </div>
          </div>

          {isSeller && (
            <>
              <div>
                <label
                  htmlFor="edit-flexibility"
                  className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
                >
                  Price flexibility
                </label>
                <select
                  id="edit-flexibility"
                  value={priceFlexibility}
                  onChange={(e) =>
                    setPriceFlexibility(
                      e.target.value as 'Negotiable' | 'Firm' | 'Open to offers'
                    )
                  }
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-white text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                >
                  <option value="Negotiable">Negotiable</option>
                  <option value="Open to offers">Open to offers</option>
                  <option value="Firm">Firm price</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="edit-condition"
                  className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
                >
                  Condition
                </label>
                <select
                  id="edit-condition"
                  value={condition}
                  onChange={(e) =>
                    setCondition(e.target.value as 'Excellent' | 'Good' | 'Fair')
                  }
                  className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-white text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                >
                  <option value="Excellent">Excellent</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="edit-transmission"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              Transmission
            </label>
            <select
              id="edit-transmission"
              value={transmission}
              onChange={(e) =>
                setTransmission(
                  e.target.value as 'Automatic' | 'Manual' | 'Either'
                )
              }
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-white text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            >
              <option value="Automatic">Automatic</option>
              <option value="Manual">Manual</option>
              {!isSeller && <option value="Either">Either</option>}
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-fuel"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              Fuel type
            </label>
            <select
              id="edit-fuel"
              value={fuel}
              onChange={(e) =>
                setFuel(
                  e.target.value as
                    | 'Petrol'
                    | 'Diesel'
                    | 'Hybrid / Electric'
                    | 'Any'
                )
              }
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-white text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            >
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Hybrid / Electric">Hybrid / Electric</option>
              {!isSeller && <option value="Any">Any</option>}
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-mileage"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              {isSeller ? 'Current mileage' : 'Mileage preference'}
            </label>
            <input
              id="edit-mileage"
              type="text"
              value={mileage}
              onChange={(e) => setMileage(e.target.value)}
              placeholder={isSeller ? '64,000 km' : 'Under 95,000 km'}
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            />
          </div>

          <div>
            <label
              htmlFor="edit-colour"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              {isSeller ? 'Exterior colour' : 'Colour preference'}
            </label>
            <input
              id="edit-colour"
              type="text"
              value={colour}
              onChange={(e) => setColour(e.target.value)}
              placeholder="Pearl White or Black"
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            />
          </div>

          <div>
            <label
              htmlFor="edit-city"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              City
            </label>
            <select
              id="edit-city"
              value={city}
              onChange={(e) =>
                setCity(e.target.value as Exclude<ZambianCity, 'All Zambia'>)
              }
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-white text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-area"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              Area / neighbourhood
            </label>
            <input
              id="edit-area"
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. Kabulonga"
              className="w-full h-11 px-3.5 rounded-[12px] border border-[#DCE0EE] text-[13.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            />
          </div>

          {request.status !== 'Expired' && (
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-semibold text-[#0F1633] mb-1.5">
                How long this stays open
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {VALIDITY_OPTIONS.map((opt) => {
                  const selected = timeframeDays === opt.days;
                  return (
                    <button
                      key={opt.days}
                      type="button"
                      onClick={() => setTimeframeDays(opt.days)}
                      className={`min-h-[42px] px-3 rounded-[12px] border text-[12.5px] font-medium cursor-pointer transition-colors ${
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
          )}

          <div className="sm:col-span-2">
            <label
              htmlFor="edit-notes"
              className="block text-[12px] font-semibold text-[#0F1633] mb-1.5"
            >
              {isSeller ? 'Vehicle description & viewing notes' : 'Additional requirements'}
            </label>
            <textarea
              id="edit-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Include key details for agents..."
              className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#DCE0EE] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            />
          </div>

          <div className="sm:col-span-2 pt-2 border-t border-[#F0F2F7] space-y-4">
            <RepresentationSection
              value={representation}
              onChange={(rep) => {
                setRepresentation(rep);
                if (error) setError(null);
              }}
              compact
            />

            {isSeller && (
              <VehicleOwnershipSection
                value={vehicleOwnership}
                onChange={(own) => {
                  setVehicleOwnership(own);
                  if (error) setError(null);
                }}
              />
            )}

            <CompensationSection
              value={compensation}
              onChange={(comp) => {
                setCompensation(comp);
                if (error) setError(null);
              }}
              defaultExpanded={Boolean(
                request.compensation && request.compensation.type !== 'none'
              )}
              contextHint={
                isSeller
                  ? 'Optional — propose compensation if working with an agent, or leave unspecified.'
                  : 'Optional — leave unspecified or propose who pays.'
              }
            />
          </div>
        </div>

        {error && <InlineErrorAlert message={error} />}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-[#F0F2F7]">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleRequestCancel}
            className="min-h-[44px] px-5 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] disabled:opacity-50 text-[#0F1633] text-[13px] font-medium cursor-pointer"
          >
            Cancel editing
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="min-h-[44px] px-6 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] disabled:opacity-60 text-[#0F1633] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving changes...
              </>
            ) : (
              'Save changes'
            )}
          </button>
        </div>
      </form>

      <UnsavedChangesModal
        isOpen={showUnsavedPrompt}
        onKeepEditing={() => setShowUnsavedPrompt(false)}
        onDiscard={() => {
          setShowUnsavedPrompt(false);
          onCancel();
        }}
      />
    </section>
  );
};

interface RequestDetailViewProps {
  request: ConsumerRequest;
  offersForRequest: ConsumerOffer[];
  onBack: () => void;
  onUpdateRequest: (updated: ConsumerRequest) => void;
  onPauseRequest: (reqId: string) => void;
  onReactivateRequest: (reqId: string) => void;
  onRenewRequest: (reqId: string, days?: number) => void;
  onCloseRequest: (reqId: string) => void;
  onDeleteRequest: (reqId: string) => void;
  onViewOffersForRequest: (reqId: string) => void;
  onInspectBusinessProfile?: (
    businessName: string,
    offerContext?: ConsumerOffer
  ) => void;
}

export const RequestDetailView: React.FC<RequestDetailViewProps> = ({
  request,
  offersForRequest,
  onBack,
  onUpdateRequest,
  onPauseRequest,
  onReactivateRequest,
  onRenewRequest,
  onCloseRequest,
  onDeleteRequest,
  onViewOffersForRequest,
  onInspectBusinessProfile,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const { requestConfirmation, showSuccess, closeAll } = useActionFeedback();

  const isSeller = request.direction === 'seller';
  const isActive = request.status === 'Active';
  const isPaused = request.status === 'Paused';
  const isExpired = request.status === 'Expired';
  const isClosed = request.status === 'Closed';
  const activeOfferCount = offersForRequest.filter(
    (o) => o.status !== 'Declined' && o.status !== 'Withdrawn' && o.status !== 'Expired'
  ).length;

  if (isEditing) {
    return (
      <RequestEditForm
        request={request}
        onSave={(updated) => {
          onUpdateRequest(updated);
          setIsEditing(false);
          showSuccess({
            kind: 'edit-request',
            title: 'Request updated',
            heroValue: updated.budgetOrPrice,
            subtitle: 'Updated vehicle details saved.',
            summaryLabel: updated.refCode || 'Updated request',
            summaryTitle: updated.title,
            summarySubtitle: `${updated.location} · ${updated.expiresAtLabel}`,
            primaryLabel: 'View Request',
            onPrimary: closeAll,
          });
        }}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  return (
    <section className="max-w-2xl mx-auto space-y-4 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to My Requests"
            className="w-10 h-10 rounded-full bg-white border border-[#E7EAF2] hover:bg-[#F3F5F8] text-[#0F1633] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[18px] sm:text-[20px] font-semibold text-[#0F1633] truncate">
              Request Details
            </h1>
            <div className="text-[11.5px] font-medium text-[#6E758A] tabular-nums">
              {request.refCode || request.id.toUpperCase()} · {request.createdAt}
            </div>
          </div>
        </div>

        {!isClosed && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#DCE0EE] hover:bg-[#F8F9FC] text-[12.5px] font-semibold text-[#0F1633] cursor-pointer shrink-0"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </button>
        )}
      </div>

      {/* Lifecycle / Expiry Banner */}
      {isActive && request.approachingExpiry && (
        <div className="rounded-[18px] bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[12.5px] text-[#92400E]">
            <CalendarClock className="w-4 h-4 shrink-0" />
            <span>
              <strong>Expiring soon:</strong> {request.expiresAtLabel}. Renew anytime.
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              requestConfirmation({
                kind: 'renew-request',
                title: 'Extend request validity?',
                description: `Extend ${request.title} by 7 days so agents can keep submitting offers.`,
                details: [
                  { label: 'Request', value: request.title },
                  { label: 'New validity', value: '7 days from today', highlight: true },
                ],
                primaryLabel: 'Extend 7 Days',
                secondaryLabel: 'Cancel',
                onConfirm: async () => {
                  await new Promise((r) => setTimeout(r, 220));
                  onRenewRequest(request.id, 7);
                  return {
                    status: 'success',
                    success: {
                      kind: 'renew-request',
                      title: 'Validity extended',
                      subtitle: `${request.title} is now active for another 7 days.`,
                      summaryLabel: 'Active request',
                      summaryTitle: request.title,
                      summarySubtitle: '7 days left · Accepting offers',
                      primaryLabel: 'Done',
                      onPrimary: closeAll,
                    },
                  };
                },
              })
            }
            className="px-3.5 py-1.5 rounded-full bg-[#0F1633] text-white text-[11.5px] font-semibold whitespace-nowrap cursor-pointer shrink-0"
          >
            Extend 7d
          </button>
        </div>
      )}

      {isPaused && (
        <div className="rounded-[18px] bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 flex items-center justify-between gap-3">
          <div className="text-[12.5px] text-[#92400E]">
            <strong>Request paused:</strong> New offers paused until you reactivate.
          </div>
          <button
            type="button"
            onClick={() =>
              requestConfirmation({
                kind: 'reactivate-request',
                title: 'Reactivate this request?',
                description: `${request.title} will become visible again and agents can submit offers.`,
                primaryLabel: 'Reactivate Request',
                secondaryLabel: 'Keep Paused',
                onConfirm: async () => {
                  await new Promise((r) => setTimeout(r, 220));
                  onReactivateRequest(request.id);
                  return {
                    status: 'success',
                    success: {
                      kind: 'reactivate-request',
                      title: 'Request reactivated',
                      subtitle: 'Agents can now view this request and submit new offers.',
                      summaryLabel: 'Active request',
                      summaryTitle: request.title,
                      summarySubtitle: `${request.budgetOrPrice} · ${request.location}`,
                      primaryLabel: 'Done',
                      onPrimary: closeAll,
                    },
                  };
                },
              })
            }
            className="px-3.5 py-1.5 rounded-full bg-[#66F7C2] text-[#0F1633] text-[11.5px] font-semibold whitespace-nowrap cursor-pointer shrink-0"
          >
            Reactivate
          </button>
        </div>
      )}

      {isExpired && (
        <div className="rounded-[18px] bg-[#EEF0F6] border border-[#DCE0EE] px-4 py-3 flex items-center justify-between gap-3">
          <div className="text-[12.5px] text-[#4C5570]">
            <strong className="text-[#0F1633]">Request expired:</strong> Renew for 7 days to accept offers again.
          </div>
          <button
            type="button"
            onClick={() =>
              requestConfirmation({
                kind: 'renew-request',
                title: 'Renew expired request?',
                description: `Renewing ${request.title} reopens it as Active for 7 days.`,
                details: [
                  { label: 'Request', value: request.title },
                  { label: 'Validity', value: '7 days', highlight: true },
                ],
                primaryLabel: 'Renew Request',
                secondaryLabel: 'Cancel',
                onConfirm: async () => {
                  await new Promise((r) => setTimeout(r, 240));
                  onRenewRequest(request.id, 7);
                  return {
                    status: 'success',
                    success: {
                      kind: 'renew-request',
                      title: 'Request renewed',
                      subtitle: `${request.title} is Active again for 7 days.`,
                      summaryLabel: 'Renewed request',
                      summaryTitle: request.title,
                      summarySubtitle: `${request.budgetOrPrice} · ${request.location}`,
                      primaryLabel: 'Done',
                      onPrimary: closeAll,
                    },
                  };
                },
              })
            }
            className="px-3.5 py-1.5 rounded-full bg-[#66F7C2] text-[#0F1633] text-[11.5px] font-semibold whitespace-nowrap cursor-pointer shrink-0"
          >
            Renew 7d
          </button>
        </div>
      )}

      {isClosed && (
        <div className="rounded-[18px] bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-[12.5px] text-[#991B1B]">
          <strong>Request closed:</strong> Offers closed. Existing matches stay under Connections.
        </div>
      )}

      {/* Main Summary Card */}
      <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-full bg-[#F3F5F8] text-[#0F1633] flex items-center justify-center shrink-0">
              <Car className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-[17px] sm:text-[19px] font-semibold text-[#0F1633] truncate">
                {request.title}
              </h2>
              <div className="text-[12px] text-[#6E758A]">
                {isSeller ? 'Seller listing' : 'Buyer request'}
                {request.updatedAt ? ` · ${request.updatedAt}` : ''}
              </div>
            </div>
          </div>
          <RequestStatusPill
            status={request.status}
            approachingExpiry={request.approachingExpiry}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4">
          <div>
            <div className="text-[11px] text-[#6E758A]">
              {isSeller ? 'Asking price' : 'Buyer budget'}
            </div>
            <div className="text-[22px] sm:text-[24px] font-semibold text-[#0F1633] tabular-nums mt-0.5">
              {request.budgetOrPrice}
            </div>
            {isSeller && request.priceFlexibility && (
              <div className="text-[11.5px] text-[#6E758A]">
                {request.priceFlexibility}
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-[11px] text-[#6E758A]">Time left</div>
            <div className="text-[15px] sm:text-[16px] font-semibold text-[#0F1633] mt-1 tabular-nums">
              {request.expiresAtLabel}
            </div>
            <div className="text-[11.5px] text-[#6E758A]">
              {activeOfferCount} active {activeOfferCount === 1 ? 'offer' : 'offers'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] text-[#6E758A]">
          <span className="inline-flex items-center gap-1.5 text-[#0F1633] font-medium">
            <MapPin className="w-3.5 h-3.5" />
            {request.area ? `${request.area}, ${request.location}` : request.location}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#EEF0F6] text-[#0F1633] text-[11px] font-semibold uppercase">
            {request.category}
          </span>
        </div>
      </div>

      {/* Specs & Requirements */}
      <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
        <h3 className="text-[14px] font-semibold text-[#0F1633]">
          {isSeller ? 'Vehicle Details' : 'Vehicle Requirements'}
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-[12.5px]">
          <div>
            <span className="text-[#6E758A] block">Make &amp; model</span>
            <span className="font-medium text-[#0F1633]">{request.makeModel}</span>
          </div>
          <div>
            <span className="text-[#6E758A] block">
              {isSeller ? 'Year' : 'Year range'}
            </span>
            <span className="font-medium text-[#0F1633]">{request.yearFrom}</span>
          </div>
          <div>
            <span className="text-[#6E758A] block">Transmission</span>
            <span className="font-medium text-[#0F1633]">{request.transmission}</span>
          </div>
          <div>
            <span className="text-[#6E758A] block">Fuel</span>
            <span className="font-medium text-[#0F1633]">{request.fuel}</span>
          </div>
          <div>
            <span className="text-[#6E758A] block">Mileage</span>
            <span className="font-medium text-[#0F1633]">{request.mileage}</span>
          </div>
          <div>
            <span className="text-[#6E758A] block">Colour</span>
            <span className="font-medium text-[#0F1633]">{request.colour}</span>
          </div>
          {isSeller && request.condition && (
            <div>
              <span className="text-[#6E758A] block">Condition</span>
              <span className="font-medium text-[#0F1633]">{request.condition}</span>
            </div>
          )}
        </div>

        {request.notes && (
          <div className="pt-3 border-t border-[#F0F2F7]">
            <div className="text-[11px] font-semibold text-[#6E758A] mb-1">
              {isSeller ? 'Description & viewing notes' : 'Additional requirements'}
            </div>
            <p className="text-[13px] text-[#4C5570] leading-relaxed">
              {request.notes}
            </p>
          </div>
        )}

        <OpportunityTermsSummary
          representation={request.representation || { representing: 'me' }}
          vehicleOwnership={request.vehicleOwnership}
          compensation={request.compensation}
          showCompensation
        />
      </div>

      {/* Linked Offers Card */}
      <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[14px] font-semibold text-[#0F1633]">
              {offersForRequest.length === 0
                ? 'No offers received yet'
                : `${offersForRequest.length} ${
                    offersForRequest.length === 1 ? 'offer' : 'offers'
                  } linked to this request`}
            </div>
            <p className="text-[12px] text-[#6E758A] mt-0.5">
              {offersForRequest.length === 0
                ? isActive
                  ? 'Verified agents are reviewing your request.'
                  : 'Reactivate or renew to receive offers.'
                : 'Compare prices, fees, and replies.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onViewOffersForRequest(request.id)}
            className="min-h-[42px] px-5 py-2 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            View Offers
          </button>
        </div>

        {onInspectBusinessProfile && offersForRequest.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-[#F0F2F7]">
            {offersForRequest.slice(0, 2).map((offer) => {
              const bizProfile = resolvePublicBusinessProfileByName(offer.agentName);
              if (!bizProfile) return null;
              return (
                <ExpandableBusinessProfile
                  key={offer.id}
                  profile={bizProfile}
                  isBusinessAccount
                  roleContextLabel={`${offer.vehicleOrPlanPrice} · ${offer.status}`}
                  onViewFullProfile={(p) =>
                    onInspectBusinessProfile(p.businessName, offer)
                  }
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Lifecycle Controls */}
      <div
        data-tour="req-detail-controls"
        className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 space-y-3"
      >
        <div className="text-[12px] font-semibold text-[#6E758A] uppercase tracking-[0.05em]">
          Manage Request
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isClosed && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="min-h-[42px] px-4 py-2 rounded-full border border-[#DCE0EE] bg-white hover:bg-[#F8F9FC] text-[#0F1633] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit details
            </button>
          )}

          {isActive && (
            <button
              type="button"
              onClick={() =>
                requestConfirmation({
                  kind: 'pause-request',
                  title: 'Pause this request?',
                  description: `Pausing ${request.title} hides it from new agent offers until you reactivate.`,
                  details: [
                    { label: 'Request', value: request.title },
                    { label: 'Current status', value: 'Active' },
                  ],
                  primaryLabel: 'Pause Request',
                  secondaryLabel: 'Keep Active',
                  onConfirm: async () => {
                    await new Promise((r) => setTimeout(r, 240));
                    onPauseRequest(request.id);
                    return {
                      status: 'success',
                      success: {
                        kind: 'pause-request',
                        title: 'Request paused',
                        subtitle: 'New offers are paused. You can reactivate anytime.',
                        summaryLabel: 'Paused request',
                        summaryTitle: request.title,
                        summarySubtitle: `${request.budgetOrPrice} · ${request.location}`,
                        primaryLabel: 'Done',
                        onPrimary: closeAll,
                      },
                    };
                  },
                })
              }
              className="min-h-[42px] px-4 py-2 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <PauseCircle className="w-3.5 h-3.5" />
              Pause
            </button>
          )}

          {isPaused && (
            <button
              type="button"
              onClick={() =>
                requestConfirmation({
                  kind: 'reactivate-request',
                  title: 'Reactivate this request?',
                  description: `${request.title} will reopen so verified agents can submit offers.`,
                  primaryLabel: 'Reactivate',
                  secondaryLabel: 'Cancel',
                  onConfirm: async () => {
                    await new Promise((r) => setTimeout(r, 240));
                    onReactivateRequest(request.id);
                    return {
                      status: 'success',
                      success: {
                        kind: 'reactivate-request',
                        title: 'Request reactivated',
                        subtitle: 'Your request is Active again.',
                        summaryLabel: 'Active request',
                        summaryTitle: request.title,
                        summarySubtitle: `${request.budgetOrPrice} · ${request.location}`,
                        primaryLabel: 'Done',
                        onPrimary: closeAll,
                      },
                    };
                  },
                })
              }
              className="min-h-[42px] px-4 py-2 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              Reactivate
            </button>
          )}

          {isExpired && (
            <button
              type="button"
              onClick={() =>
                requestConfirmation({
                  kind: 'renew-request',
                  title: 'Renew expired request?',
                  description: `Reopen ${request.title} as Active for 7 days.`,
                  primaryLabel: 'Renew for 7 Days',
                  secondaryLabel: 'Cancel',
                  onConfirm: async () => {
                    await new Promise((r) => setTimeout(r, 240));
                    onRenewRequest(request.id, 7);
                    return {
                      status: 'success',
                      success: {
                        kind: 'renew-request',
                        title: 'Request renewed',
                        subtitle: `${request.title} is Active for 7 days.`,
                        summaryLabel: 'Active request',
                        summaryTitle: request.title,
                        summarySubtitle: '7 days remaining',
                        primaryLabel: 'Done',
                        onPrimary: closeAll,
                      },
                    };
                  },
                })
              }
              className="min-h-[42px] px-4 py-2 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Renew request
            </button>
          )}

          {!isClosed && (
            <button
              type="button"
              onClick={() =>
                requestConfirmation({
                  kind: 'close-request',
                  tone: 'danger',
                  title: 'Close this request?',
                  description: `Closing ${request.title} permanently stops new offers from arriving.`,
                  details: [
                    { label: 'Request', value: request.title },
                    {
                      label: isSeller ? 'Asking price' : 'Budget',
                      value: request.budgetOrPrice,
                    },
                  ],
                  primaryLabel: 'Confirm & Close',
                  secondaryLabel: 'Keep Open',
                  onConfirm: async () => {
                    await new Promise((r) => setTimeout(r, 260));
                    onCloseRequest(request.id);
                    return {
                      status: 'success',
                      success: {
                        kind: 'close-request',
                        title: 'Request closed',
                        subtitle: 'Agents will no longer submit offers on this request.',
                        summaryLabel: 'Closed request',
                        summaryTitle: request.title,
                        summarySubtitle: `${request.budgetOrPrice} · ${request.location}`,
                        primaryLabel: 'Done',
                        onPrimary: closeAll,
                      },
                    };
                  },
                })
              }
              className="min-h-[42px] px-4 py-2 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Close request
            </button>
          )}

          {(isSeller || isClosed || isExpired) && (
            <button
              type="button"
              onClick={() =>
                requestConfirmation({
                  kind: 'delete-request',
                  tone: 'danger',
                  title: isSeller ? 'Delete this listing?' : 'Delete this request?',
                  description: `Deleting removes ${request.title} from your list. Existing connections remain accessible.`,
                  primaryLabel: 'Confirm & Delete',
                  secondaryLabel: 'Cancel',
                  onConfirm: async () => {
                    await new Promise((r) => setTimeout(r, 240));
                    onDeleteRequest(request.id);
                    return {
                      status: 'success',
                      success: {
                        kind: 'delete-request',
                        title: isSeller ? 'Listing deleted' : 'Request deleted',
                        subtitle: `${request.title} has been removed from My Requests.`,
                        primaryLabel: 'Back to My Requests',
                        onPrimary: () => {
                          closeAll();
                          onBack();
                        },
                      },
                    };
                  },
                })
              }
              className="min-h-[42px] px-4 py-2 rounded-full text-[#B91C1C] hover:bg-[#FEF2F2] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer sm:ml-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
