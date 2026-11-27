import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Download,
  FileText,
  LifeBuoy,
  Lock,
  LogOut,
  Shield,
  ShieldAlert,
  Smartphone,
  X,
} from 'lucide-react';
import {
  AuthSession,
  NotificationSettings,
  ProfileSectionId,
  ProfileStateData,
} from '../../types/leads';
import { PROFILE_FAQS } from './profileDefaults';
import { StatusBadge } from './ProfileSectionsPrimary';

const ToggleSwitch: React.FC<{
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  label: string;
}> = ({ checked, disabled, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={onChange}
    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
      disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
    } ${checked ? 'bg-[#118C5B]' : 'bg-[#CBD1E1]'}`}
  >
    <span
      className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

/* -------------------------------------------------------------------------- */
/* Screen 8: Notification Preferences                                         */
/* -------------------------------------------------------------------------- */
interface NotificationsProps {
  session: AuthSession;
  notifications: NotificationSettings;
  onSave: (next: NotificationSettings) => void;
}

export const NotificationsSection: React.FC<NotificationsProps> = ({
  session,
  notifications,
  onSave,
}) => {
  const [draft, setDraft] = useState<NotificationSettings>(notifications);

  const toggleGroup = <K extends keyof NotificationSettings>(
    group: K,
    key: keyof NotificationSettings[K]
  ) => {
    const next = {
      ...draft,
      [group]: {
        ...draft[group],
        [key]: !draft[group][key],
      },
    };
    setDraft(next);
    onSave(next);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6">
        <h2 className="text-[18px] font-semibold text-[#0F1633]">
          Notification Preferences
        </h2>
        <p className="text-[12.5px] text-[#6E758A] mt-0.5">
          Choose which marketplace updates and delivery channels you prefer. Essential security notices remain active.
        </p>
      </div>

      {/* Channels */}
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-3">
        <h3 className="text-[13px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
          Delivery channels
        </h3>
        <div className="divide-y divide-[#F0F2F7]">
          {(
            [
              ['inApp', 'In-app notifications', 'Alerts inside your ZAVII workspace'],
              ['whatsappSms', 'WhatsApp & SMS', `Sent to ${session.phone}`],
              ['email', 'Email notifications', session.email || 'Add email in Contact Info'],
            ] as const
          ).map(([key, title, desc]) => (
            <div key={key} className="py-3 flex items-center justify-between gap-4">
              <div>
                <div className="text-[13.5px] font-medium text-[#0F1633]">{title}</div>
                <div className="text-[12px] text-[#6E758A]">{desc}</div>
              </div>
              <ToggleSwitch
                checked={draft.channels[key]}
                onChange={() => toggleGroup('channels', key)}
                label={title}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Marketplace */}
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-3">
        <h3 className="text-[13px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
          Marketplace
        </h3>
        <div className="divide-y divide-[#F0F2F7]">
          {(
            [
              ['newOffers', 'New offers & proposals'],
              ['offerAcceptance', 'Offer acceptance notices'],
              ['offerRejection', 'Offer declined updates'],
              ['requestUpdates', 'Request status updates'],
              ['connectionUpdates', 'Connection updates'],
            ] as const
          ).map(([key, title]) => (
            <div key={key} className="py-3 flex items-center justify-between gap-4">
              <span className="text-[13.5px] font-medium text-[#0F1633]">{title}</span>
              <ToggleSwitch
                checked={draft.marketplace[key]}
                onChange={() => toggleGroup('marketplace', key)}
                label={title}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Connections */}
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-3">
        <h3 className="text-[13px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
          Connections
        </h3>
        <div className="divide-y divide-[#F0F2F7]">
          {(
            [
              ['contactReminders', 'Contact reminders'],
              ['meetingReminders', 'Viewing & meeting reminders'],
              ['progressConfirmations', 'Progress confirmation requests'],
              ['disputeUpdates', 'Dispute & support updates'],
            ] as const
          ).map(([key, title]) => (
            <div key={key} className="py-3 flex items-center justify-between gap-4">
              <span className="text-[13.5px] font-medium text-[#0F1633]">{title}</span>
              <ToggleSwitch
                checked={draft.connections[key]}
                onChange={() => toggleGroup('connections', key)}
                label={title}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Account & Promotional Separation */}
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-3">
        <h3 className="text-[13px] font-semibold uppercase tracking-[0.05em] text-[#6E758A]">
          Account, Security &amp; Optional Updates
        </h3>
        <div className="divide-y divide-[#F0F2F7]">
          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <div className="text-[13.5px] font-medium text-[#0F1633]">
                Essential security &amp; verification notices
              </div>
              <div className="text-[11.5px] text-[#6E758A]">
                Login alerts and verification updates remain active to protect your account.
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#E8FAF3] text-[#118C5B] text-[11px] font-semibold">
              Required
            </span>
          </div>

          {session.role === 'agent' && (
            <>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[13.5px] font-medium text-[#0F1633]">
                  Subscription renewals
                </span>
                <ToggleSwitch
                  checked={draft.account.subscriptionRenewals}
                  onChange={() => toggleGroup('account', 'subscriptionRenewals')}
                  label="Subscription renewals"
                />
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[13.5px] font-medium text-[#0F1633]">
                  Payment &amp; credit confirmations
                </span>
                <ToggleSwitch
                  checked={draft.account.paymentConfirmations}
                  onChange={() => toggleGroup('account', 'paymentConfirmations')}
                  label="Payment confirmations"
                />
              </div>
            </>
          )}

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <div className="text-[13.5px] font-medium text-[#0F1633]">
                ZAVII market tips &amp; promotional updates
              </div>
              <div className="text-[11.5px] text-[#6E758A]">
                Optional — separate from transactional and security notices.
              </div>
            </div>
            <ToggleSwitch
              checked={draft.account.promotionalUpdates}
              onChange={() => toggleGroup('account', 'promotionalUpdates')}
              label="Promotional updates"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Screen 9: Security & Privacy                                               */
/* -------------------------------------------------------------------------- */
interface SecurityPrivacyProps {
  session: AuthSession;
  profile: ProfileStateData;
  onNavigate: (section: ProfileSectionId) => void;
  onUpdateProfile: (patch: Partial<ProfileStateData>, msg?: string) => void;
}

export const SecurityPrivacySection: React.FC<SecurityPrivacyProps> = ({
  session,
  profile,
  onNavigate,
  onUpdateProfile,
}) => {
  const [otherDevicesSignedOut, setOtherDevicesSignedOut] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw.length < 8) {
      setPwMsg('New password must be at least 8 characters.');
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setPwMsg('Password updated.');
    onUpdateProfile({}, 'Account password updated.');
  };

  return (
    <div className="space-y-4">
      {/* Verification & Auth */}
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
        <h2 className="text-[18px] font-semibold text-[#0F1633]">
          Security &amp; Privacy
        </h2>

        <div className="divide-y divide-[#F0F2F7]">
          <div className="py-3 flex items-center justify-between gap-3">
            <div>
              <div className="text-[13.5px] font-medium text-[#0F1633]">
                Phone OTP sign-in &amp; verification
              </div>
              <div className="text-[12px] text-[#6E758A] tabular-nums">{session.phone}</div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={profile.phoneStatus} />
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-[12px] font-medium text-[#0F1633] hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <div>
              <div className="text-[13.5px] font-medium text-[#0F1633]">
                Email verification
              </div>
              <div className="text-[12px] text-[#6E758A]">
                {session.email || 'No email address added yet'}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge
                status={session.email ? profile.emailStatus : 'Not started'}
              />
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-[12px] font-medium text-[#0F1633] hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <div>
              <div className="text-[13.5px] font-medium text-[#0F1633]">
                Quick biometric / device passkey unlock
              </div>
              <div className="text-[12px] text-[#6E758A]">
                Use fingerprint or Face ID on trusted devices
              </div>
            </div>
            <ToggleSwitch
              checked={profile.biometricLogin}
              onChange={() =>
                onUpdateProfile(
                  { biometricLogin: !profile.biometricLogin },
                  'Device unlock preference updated.'
                )
              }
              label="Enable biometric unlock"
            />
          </div>
        </div>

        {/* Password Section for Agents (or note for Passwordless Consumer OTP) */}
        {session.role === 'agent' ? (
          <form
            onSubmit={handlePasswordChange}
            className="pt-4 border-t border-[#F0F2F7] space-y-3"
          >
            <div className="text-[13px] font-semibold text-[#0F1633]">
              Change account password
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="password"
                placeholder="Current password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                required
                className="h-10 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px]"
              />
              <input
                type="password"
                placeholder="New password (8+ chars)"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                required
                className="h-10 px-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px]"
              />
            </div>
            {pwMsg && <div className="text-[12px] text-[#0F1633]">{pwMsg}</div>}
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-[#0F1633] text-white text-[12px] font-medium cursor-pointer"
            >
              Update password
            </button>
          </form>
        ) : (
          <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E7EAF2] p-3.5 text-[12px] text-[#6E758A]">
            Your account uses secure phone OTP verification instead of a password.
          </div>
        )}
      </div>

      {/* Active Sessions & Login Activity */}
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[14px] font-semibold text-[#0F1633]">
            Active sessions &amp; login activity
          </h3>
          {!otherDevicesSignedOut && (
            <button
              type="button"
              onClick={() => {
                setOtherDevicesSignedOut(true);
                onUpdateProfile({}, 'Signed out of all other devices.');
              }}
              className="text-[12px] font-semibold text-[#991B1B] hover:underline cursor-pointer"
            >
              Sign out of other devices
            </button>
          )}
        </div>

        <div className="divide-y divide-[#F0F2F7] text-[13px]">
          <div className="py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-4 h-4 text-[#0F1633]" />
              <div>
                <div className="font-medium text-[#0F1633]">
                  Current browser · {session.city}, Zambia
                </div>
                <div className="text-[11.5px] text-[#6E758A]">Active now · OTP verified</div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#E8FAF3] text-[#118C5B] text-[11px] font-semibold">
              Current
            </span>
          </div>

          {!otherDevicesSignedOut && (
            <div className="py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-4 h-4 text-[#8E95A8]" />
                <div>
                  <div className="font-medium text-[#0F1633]">
                    Mobile Safari · Lusaka, Zambia
                  </div>
                  <div className="text-[11.5px] text-[#6E758A]">Last active 2 hours ago</div>
                </div>
              </div>
              <span className="text-[11.5px] text-[#8E95A8]">Signed in</span>
            </div>
          )}
        </div>
      </div>

      {/* Privacy Controls & Data Explanation */}
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-3.5">
        <h3 className="text-[14px] font-semibold text-[#0F1633]">Privacy &amp; Data Use</h3>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-[13px] font-medium text-[#0F1633]">Profile visibility</div>
            <div className="text-[12px] text-[#6E758A]">
              {session.role === 'agent'
                ? 'Choose whether matched buyers & sellers can preview your trading profile'
                : 'Contact details are locked private before you accept an offer'}
            </div>
          </div>
          <select
            value={profile.profileVisibility}
            onChange={(e) =>
              onUpdateProfile(
                {
                  profileVisibility: e.target.value as ProfileStateData['profileVisibility'],
                },
                'Visibility preference saved.'
              )
            }
            className="h-9 px-3 rounded-full border border-[#DCE0EE] bg-[#F9FAFC] text-[12px] font-medium text-[#0F1633]"
          >
            <option value="Visible to verified matches">Visible to matches</option>
            <option value="Private">Private</option>
          </select>
        </div>

        <div className="rounded-[12px] bg-[#E8FAF3] p-3.5 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-[#118C5B] shrink-0 mt-0.5" />
          <div className="text-[11.5px] text-[#4C5B63] leading-relaxed">
            <strong className="text-[#0F1633] block mb-0.5">
              How ZAVII protects your contact details
            </strong>
            Buyers&apos; and sellers&apos; phone numbers and email addresses are never exposed to agents during request discovery. Only after an offer is accepted and terms agreed does ZAVII unlock direct contact for that connection.
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Screen 11: Account Management                                              */
/* -------------------------------------------------------------------------- */
interface AccountManagementProps {
  session: AuthSession;
  onLogout: () => void;
  onDeactivate: () => void;
  onDeleteAccount: () => void;
  onFeedback: (message: string) => void;
}

export const AccountManagementSection: React.FC<AccountManagementProps> = ({
  session,
  onLogout,
  onDeactivate,
  onDeleteAccount,
  onFeedback,
}) => {
  const [modalMode, setModalMode] = useState<'deactivate' | 'delete' | 'legal' | null>(
    null
  );
  const [legalTab, setLegalTab] = useState<'terms' | 'privacy'>('terms');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const handleDownloadData = () => {
    onFeedback(`Personal data summary prepared for ${session.phone}.`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
        <h2 className="text-[18px] font-semibold text-[#0F1633]">
          Account Management
        </h2>

        <div className="divide-y divide-[#F0F2F7]">
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-[14px] font-medium text-[#0F1633]">
                Download personal data
              </div>
              <div className="text-[12px] text-[#6E758A]">
                Request a copy of your profile, requests, offers, and connections
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownloadData}
              className="px-4 py-2 rounded-full border border-[#DCE0EE] hover:border-[#0F1633] text-[12px] font-medium text-[#0F1633] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Request data
            </button>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-[14px] font-medium text-[#0F1633]">
                Terms of Service &amp; Privacy Policy
              </div>
              <div className="text-[12px] text-[#6E758A]">
                ZAVII Zambia marketplace rules &amp; data protection notice
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setLegalTab('terms');
                  setModalMode('legal');
                }}
                className="text-[12px] font-semibold text-[#0F1633] hover:underline cursor-pointer"
              >
                Terms
              </button>
              <span className="text-[#CBD1E1]">·</span>
              <button
                type="button"
                onClick={() => {
                  setLegalTab('privacy');
                  setModalMode('legal');
                }}
                className="text-[12px] font-semibold text-[#0F1633] hover:underline cursor-pointer"
              >
                Privacy
              </button>
            </div>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-[14px] font-medium text-[#0F1633]">Log out</div>
              <div className="text-[12px] text-[#6E758A]">
                Return to ZAVII guest browsing
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="px-4 py-2 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[12px] font-semibold text-[#0F1633] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log out
            </button>
          </div>
        </div>
      </div>

      {/* Deactivate & Delete */}
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[14px] font-semibold text-[#0F1633]">
              Temporarily deactivate account
            </div>
            <div className="text-[12px] text-[#6E758A]">
              Pause new offers and alerts while keeping your connection records intact.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setModalMode('deactivate')}
            className="px-4 py-2 rounded-full border border-[#DCE0EE] hover:border-[#0F1633] text-[12px] font-medium text-[#0F1633] shrink-0 self-start sm:self-center cursor-pointer"
          >
            Deactivate
          </button>
        </div>

        <div className="pt-4 border-t border-[#F0F2F7] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[14px] font-semibold text-[#991B1B]">
                Request account deletion
              </div>
              <div className="text-[12px] text-[#6E758A]">
                Close your account and remove personal profile visibility.
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setDeleteConfirmText('');
                setModalMode('delete');
              }}
              className="px-4 py-2 rounded-full bg-[#FEE2E2] hover:bg-[#fecaca] text-[#991B1B] text-[12px] font-semibold shrink-0 self-start sm:self-center cursor-pointer"
            >
              Request deletion
            </button>
          </div>

          <div className="rounded-[12px] bg-[#F8F9FC] p-3.5 text-[11.5px] text-[#6E758A] space-y-1">
            <div className="font-semibold text-[#0F1633]">
              Before you delete your account:
            </div>
            <ul className="list-disc pl-4 space-y-0.5">
              <li>Active open requests are closed and stopped from receiving new offers.</li>
              <li>Existing connections remain accessible to counter-parties for dispute resolution.</li>
              <li>Agreed connection, commission, and payment records may be retained for legitimate legal and operational compliance.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Confirmation Modals */}
      {modalMode === 'deactivate' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1633]/45 p-4"
          onClick={() => setModalMode(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] bg-white rounded-[24px] p-6 space-y-4 border border-[#E5E8F0] shadow-2xl"
          >
            <h3 className="text-[17px] font-semibold text-[#0F1633]">
              Temporarily deactivate account?
            </h3>
            <p className="text-[13px] text-[#6E758A]">
              Your profile and alerts will be paused until you sign back in with your phone number.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="px-4 py-2 rounded-full text-[13px] font-medium text-[#6E758A] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalMode(null);
                  onDeactivate();
                }}
                className="px-5 py-2 rounded-full bg-[#0F1633] text-white text-[13px] font-semibold cursor-pointer"
              >
                Confirm deactivation
              </button>
            </div>
          </div>
        </div>
      )}

      {modalMode === 'delete' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1633]/45 p-4"
          onClick={() => setModalMode(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] bg-white rounded-[24px] p-6 space-y-4 border border-[#E5E8F0] shadow-2xl"
          >
            <div className="flex items-center gap-2 text-[#991B1B]">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-[17px] font-semibold">Confirm account deletion request</h3>
            </div>
            <p className="text-[12.5px] text-[#6E758A] leading-relaxed">
              Pending requests will close. Completed connection and transaction records are retained where required for legal and dispute-resolution purposes rather than silently erased.
            </p>
            <div>
              <label className="block text-[11.5px] font-medium text-[#0F1633] mb-1">
                Type <strong>DELETE</strong> to confirm
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full h-10 px-3.5 rounded-[12px] border border-[#DCE0EE] text-[13px]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="px-4 py-2 rounded-full text-[13px] font-medium text-[#6E758A] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                onClick={() => {
                  setModalMode(null);
                  onDeleteAccount();
                }}
                className="px-5 py-2 rounded-full bg-[#991B1B] text-white text-[13px] font-semibold disabled:opacity-40 cursor-pointer"
              >
                Submit deletion request
              </button>
            </div>
          </div>
        </div>
      )}

      {modalMode === 'legal' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1633]/45 p-4"
          onClick={() => setModalMode(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] bg-white rounded-[24px] p-6 space-y-4 border border-[#E5E8F0] shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EEF0F6]">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#0F1633]" />
                <h3 className="text-[16px] font-semibold text-[#0F1633]">
                  {legalTab === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="w-8 h-8 rounded-full bg-[#F3F5F8] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] text-[#6E758A] leading-relaxed">
              {legalTab === 'terms'
                ? 'ZAVII acts as a structured matchmaking platform connecting vehicle buyers, sellers, and approved agents in Zambia. Parties agree commission terms transparently before establishing a connection.'
                : 'ZAVII collects only essential personal and vehicle details needed to verify your identity, deliver matched offers, and maintain records of agreed connections. Private phone numbers and verification documents are never exposed publicly.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Screen 12: Help & Support                                                  */
/* -------------------------------------------------------------------------- */
interface HelpSupportProps {
  onFeedback: (msg: string) => void;
}

export const HelpSupportSection: React.FC<HelpSupportProps> = ({ onFeedback }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [topic, setTopic] = useState<
    | 'Contact support'
    | 'Report a problem'
    | 'Report an account issue'
    | 'Report a suspicious user'
    | 'Connection dispute support'
  >('Contact support');
  const [details, setDetails] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (details.trim().length < 8) return;
    const id = `ZAV-SUP-${Math.floor(1000 + Math.random() * 9000)}`;
    setTicketId(id);
    setDetails('');
    onFeedback(`Support ticket ${id} submitted.`);
  };

  return (
    <div className="space-y-4">
      {/* Safety Guidance */}
      <div className="bg-[#121933] text-white rounded-[20px] p-5 sm:p-6 flex items-start gap-3.5">
        <Shield className="w-5 h-5 text-[#66F7C2] shrink-0 mt-0.5" />
        <div>
          <h3 className="text-[15px] font-semibold">ZAVII Safety Guidance</h3>
          <p className="text-[12.5px] text-white/75 mt-1 leading-relaxed">
            Always inspect the vehicle, verify ZRA duty clearance and the original registration book in person in a safe public location, and agree commission terms on ZAVII before making any payment.
          </p>
        </div>
      </div>

      {/* FAQs */}
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-2">
        <h2 className="text-[16px] font-semibold text-[#0F1633] mb-2">
          Frequently asked questions
        </h2>
        <div className="divide-y divide-[#F0F2F7]">
          {PROFILE_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="py-3">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="text-[13.5px] font-medium text-[#0F1633]">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6E758A] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-[12.5px] text-[#6E758A] mt-2 leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Contact / Report / Dispute Form */}
      <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <LifeBuoy className="w-4 h-4 text-[#0F1633]" />
          <h3 className="text-[16px] font-semibold text-[#0F1633]">
            Contact support or report an issue
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                'Contact support',
                'Report a problem',
                'Report an account issue',
                'Report a suspicious user',
                'Connection dispute support',
              ] as const
            ).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className={`px-3 py-1.5 rounded-full text-[11.5px] font-medium border cursor-pointer ${
                  topic === t
                    ? 'bg-[#0F1633] text-white border-[#0F1633]'
                    : 'bg-white text-[#6E758A] border-[#DCE0EE]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={`Describe your ${topic.toLowerCase()} (include connection ref code if applicable)...`}
            required
            className="w-full p-3.5 rounded-[12px] border border-[#DCE0EE] bg-[#F9FAFC] text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633] focus:bg-white"
          />

          {ticketId && (
            <div className="rounded-xl bg-[#E8FAF3] px-3.5 py-2.5 text-[12px] text-[#118C5B] font-medium flex items-center gap-2">
              <Check className="w-4 h-4" />
              Received ({ticketId}). Our Lusaka support desk will respond shortly.
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <span className="text-[11.5px] text-[#6E758A] inline-flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              Lusaka Support · Mon–Sat
            </span>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12.5px] font-semibold cursor-pointer"
            >
              Send to support
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
