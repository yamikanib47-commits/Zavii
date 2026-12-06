import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Fingerprint,
  Gem,
  Globe,
  HelpCircle,
  LifeBuoy,
  Lock,
  Phone,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  User,
  Wallet,
  X,
} from 'lucide-react';
import {
  AgentConnection,
  AgentOffer,
  AuthSession,
  ProfileSectionId,
  ProfileStateData,
  PublicBusinessProfileData,
  WalletTransaction,
} from '../../types/leads';
import {
  createInitialProfileState,
  INITIAL_WALLET_TRANSACTIONS,
  PROFILE_NAV_ITEMS,
} from './profileDefaults';
import {
  BuyerPreferencesSection,
  PersonalInfoSection,
  ProfileOverviewSection,
  SellerProfileSection,
  ContactInfoSection,
} from './ProfileSectionsPrimary';
import {
  AgentProfessionalSection,
  AgentSpecialisationsSection,
  AgentWalletSection,
  VerificationCentreSection,
} from './ProfileSectionsAgent';
import {
  AccountManagementSection,
  HelpSupportSection,
  NotificationsSection,
  SecurityPrivacySection,
} from './ProfileSectionsAccount';
import { LegalCentreSection } from '../legal/LegalCentreSection';
import { useLegal } from '../../context/LegalContext';

interface ProfileHubProps {
  session: AuthSession;
  profile?: ProfileStateData;
  onUpdateProfile?: (patch: Partial<ProfileStateData>) => void;
  offers?: AgentOffer[];
  connections?: AgentConnection[];
  onOpenPublicProfilePreview?: (draftProfile?: PublicBusinessProfileData) => void;
  credits?: number;
  requestedSection?: { section: ProfileSectionId; nonce: number } | null;
  onAddCredits?: (amount: number) => void;
  onOpenProModal?: () => void;
  onUpdateSession: (patch: Partial<AuthSession>) => void;
  onSwitchToAgent?: () => void;
  onReplayTour?: () => void;
  onLogout: () => void;
}

export const ProfileHub: React.FC<ProfileHubProps> = ({
  session,
  profile: controlledProfile,
  onUpdateProfile,
  offers = [],
  connections = [],
  onOpenPublicProfilePreview,
  credits = 8,
  requestedSection = null,
  onAddCredits,
  onOpenProModal,
  onUpdateSession,
  onSwitchToAgent,
  onReplayTour,
  onLogout,
}) => {
  const { documents, openDocument, setDocuments, refreshLegalStatus } = useLegal();
  const [uncontrolledProfile, setUncontrolledProfile] = useState<ProfileStateData>(() =>
    createInitialProfileState(session)
  );
  const profile = controlledProfile ?? uncontrolledProfile;
  const applyProfilePatch = (patch: Partial<ProfileStateData>) => {
    if (onUpdateProfile) {
      onUpdateProfile(patch);
    } else {
      setUncontrolledProfile((prev) => ({ ...prev, ...patch }));
    }
  };

  const [transactions, setTransactions] = useState<WalletTransaction[]>(
    INITIAL_WALLET_TRANSACTIONS
  );

  // Desktop defaults to 'overview', Mobile starts on the grouped hub list ('hub') matching image_a35bbd4f.png
  const [activeSection, setActiveSection] = useState<ProfileSectionId>(
    requestedSection?.section || 'overview'
  );
  const [mobileShowDetail, setMobileShowDetail] = useState<boolean>(
    Boolean(requestedSection)
  );

  useEffect(() => {
    if (requestedSection) {
      setActiveSection(requestedSection.section);
      setMobileShowDetail(true);
    }
  }, [requestedSection]);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasDirtyChanges, setHasDirtyChanges] = useState(false);
  const [pendingNavTarget, setPendingNavTarget] = useState<ProfileSectionId | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const roleFilteredItems = useMemo(() => {
    const effectiveRole =
      session.accountType === 'BUSINESS' ? 'agent' : session.role;
    return PROFILE_NAV_ITEMS.filter((item) => {
      if (!item.roles.includes(effectiveRole)) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.trim().toLowerCase();
      return (
        item.label.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q))
      );
    });
  }, [session.accountType, session.role, searchQuery]);

  const navigateTo = (section: ProfileSectionId) => {
    if (hasDirtyChanges && section !== activeSection) {
      setPendingNavTarget(section);
      return;
    }
    setActiveSection(section);
    setMobileShowDetail(true);
  };

  const confirmDiscardAndNavigate = () => {
    if (!pendingNavTarget) return;
    setHasDirtyChanges(false);
    setActiveSection(pendingNavTarget);
    setMobileShowDetail(true);
    setPendingNavTarget(null);
  };

  const renderNavIcon = (id: ProfileSectionId) => {
    const cls = 'w-[17px] h-[17px] shrink-0';
    switch (id) {
      case 'overview':
        return <User className={cls} strokeWidth={1.8} />;
      case 'personal':
        return <Settings className={cls} strokeWidth={1.8} />;
      case 'contact':
        return <Phone className={cls} strokeWidth={1.8} />;
      case 'buyer-preferences':
      case 'agent-specialisations':
        return <SlidersHorizontal className={cls} strokeWidth={1.8} />;
      case 'seller-profile':
      case 'agent-professional':
        return <Briefcase className={cls} strokeWidth={1.8} />;
      case 'verification':
        return <ShieldCheck className={cls} strokeWidth={1.8} />;
      case 'wallet':
        return <Wallet className={cls} strokeWidth={1.8} />;
      case 'notifications':
        return <Bell className={cls} strokeWidth={1.8} />;
      case 'security':
        return <Lock className={cls} strokeWidth={1.8} />;
      case 'help':
        return <HelpCircle className={cls} strokeWidth={1.8} />;
      case 'legal':
        return <Scale className={cls} strokeWidth={1.8} />;
      case 'account':
        return <User className={cls} strokeWidth={1.8} />;
    }
  };

  const groupedNav = useMemo(() => {
    const groups: {
      key: 'account' | 'role' | 'trust' | 'support';
      items: typeof roleFilteredItems;
    }[] = [
      { key: 'account', items: roleFilteredItems.filter((i) => i.group === 'account') },
      { key: 'role', items: roleFilteredItems.filter((i) => i.group === 'role') },
      { key: 'trust', items: roleFilteredItems.filter((i) => i.group === 'trust') },
      { key: 'support', items: roleFilteredItems.filter((i) => i.group === 'support') },
    ];
    return groups.filter((g) => g.items.length > 0);
  }, [roleFilteredItems]);

  const initials = session.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const activeNavMeta = PROFILE_NAV_ITEMS.find((i) => i.id === activeSection);

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <ProfileOverviewSection
            session={session}
            profile={profile}
            onNavigate={navigateTo}
            onOpenPublicPreview={
              onOpenPublicProfilePreview
                ? () => onOpenPublicProfilePreview()
                : undefined
            }
            onSwitchRole={session.role !== 'agent' ? onSwitchToAgent : undefined}
          />
        );
      case 'personal':
        return (
          <PersonalInfoSection
            session={session}
            profile={profile}
            onDirtyChange={setHasDirtyChanges}
            onSave={(sPatch, pPatch) => {
              onUpdateSession(sPatch);
              applyProfilePatch(pPatch);
              showToast('Personal information saved.');
            }}
          />
        );
      case 'contact':
        return (
          <ContactInfoSection
            session={session}
            profile={profile}
            onSave={(sPatch, pPatch, msg) => {
              onUpdateSession(sPatch);
              applyProfilePatch(pPatch);
              if (msg) showToast(msg);
            }}
          />
        );
      case 'buyer-preferences':
        return (
          <BuyerPreferencesSection
            profile={profile}
            onSave={(pPatch) => {
              applyProfilePatch(pPatch);
              showToast('Buyer preferences saved.');
            }}
          />
        );
      case 'seller-profile':
        return (
          <SellerProfileSection
            session={session}
            profile={profile}
            onSave={(sPatch, pPatch) => {
              onUpdateSession(sPatch);
              applyProfilePatch(pPatch);
              showToast('Seller profile updated.');
            }}
          />
        );
      case 'agent-professional':
        return (
          <AgentProfessionalSection
            session={session}
            profile={profile}
            offers={offers}
            connections={connections}
            onOpenPublicProfilePreview={onOpenPublicProfilePreview}
            onSave={(sPatch, pPatch) => {
              onUpdateSession(sPatch);
              applyProfilePatch(pPatch);
              showToast('Business profile saved.');
            }}
          />
        );
      case 'agent-specialisations':
        return (
          <AgentSpecialisationsSection
            profile={profile}
            onSave={(pPatch) => {
              applyProfilePatch(pPatch);
              showToast('Specialisations & service areas updated.');
            }}
          />
        );
      case 'verification':
        return (
          <VerificationCentreSection
            session={session}
            profile={profile}
            onUpdateProfile={(pPatch, msg) => {
              applyProfilePatch(pPatch);
              if (msg) showToast(msg);
            }}
            onMarkAccountVerified={() =>
              onUpdateSession({ accountStatus: 'active', restrictionReason: undefined })
            }
          />
        );
      case 'wallet':
        return (
          <AgentWalletSection
            credits={credits}
            transactions={transactions}
            onPurchaseCredits={(amount, label, cost) => {
              onAddCredits?.(amount);
              setTransactions((prev) => [
                {
                  id: `tx-${Date.now()}`,
                  date: 'Today',
                  description: label,
                  amount: cost,
                  status: 'Completed',
                },
                ...prev,
              ]);
              showToast(`${amount} connection credits added.`);
            }}
            onOpenProModal={() => onOpenProModal?.()}
          />
        );
      case 'notifications':
        return (
          <NotificationsSection
            session={session}
            notifications={profile.notifications}
            onSave={(notifications) => {
              applyProfilePatch({ notifications });
              showToast('Notification preferences updated.');
            }}
          />
        );
      case 'security':
        return (
          <SecurityPrivacySection
            session={session}
            profile={profile}
            onNavigate={navigateTo}
            onUpdateProfile={(pPatch, msg) => {
              applyProfilePatch(pPatch);
              if (msg) showToast(msg);
            }}
          />
        );
      case 'help':
        return <HelpSupportSection onFeedback={showToast} onReplayTour={onReplayTour} />;
      case 'legal':
        return (
          <LegalCentreSection
            session={session}
            documents={documents}
            onOpenDoc={openDocument}
            onDocumentsUpdated={setDocuments}
            onStatusRefreshRequested={() => refreshLegalStatus(session)}
          />
        );
      case 'account':
        return (
          <AccountManagementSection
            session={session}
            onLogout={onLogout}
            onDeactivate={() => {
              showToast('Account paused. Returning to guest view...');
              setTimeout(onLogout, 800);
            }}
            onDeleteAccount={() => {
              showToast('Account deletion request recorded.');
              setTimeout(onLogout, 900);
            }}
            onFeedback={showToast}
          />
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-50 bg-[#0F1633] text-white px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 text-[12.5px] font-medium">
          <CheckCircle2 className="w-4 h-4 text-[#66F7C2]" />
          {toast}
        </div>
      )}

      {/* ==================================================================== */}
      {/* MOBILE PROFILE HUB (Inspired by uploaded reference image)            */}
      {/* ==================================================================== */}
      <div className="lg:hidden">
        {!mobileShowDetail ? (
          <div className="space-y-3.5 max-w-lg mx-auto">
            {/* Mobile Header Bar matching inspiration */}
            <div className="flex items-center justify-between gap-3 py-1">
              <div className="w-9" />
              <h1 className="text-[17px] font-semibold text-[#0F1633]">Profile</h1>
              <button
                type="button"
                onClick={() => setSearchOpen((s) => !s)}
                aria-label="Search profile settings"
                className="w-9 h-9 rounded-full bg-white border border-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer"
              >
                {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
              </button>
            </div>

            {searchOpen && (
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search settings, verification, security..."
                className="w-full h-10 px-4 rounded-full border border-[#DCE0EE] bg-white text-[13px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
              />
            )}

            {/* User Pill Card */}
            <button
              type="button"
              onClick={() => navigateTo('overview')}
              className="w-full bg-white rounded-[20px] border border-[#E7EAF2] px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={session.fullName}
                    className="w-11 h-11 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#66F7C2] text-[#0F1633] text-[14px] font-bold flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[14.5px] font-semibold text-[#0F1633] truncate">
                    {session.fullName}
                  </div>
                  <div className="text-[12px] text-[#6E758A] truncate tabular-nums">
                    {session.email || session.phone}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8E95A8] shrink-0" />
            </button>

            {/* Dark ZAVII Pro Card (Agents Only, matching dark card in inspiration) */}
            {session.role === 'agent' && (
              <div className="bg-[#121933] text-white rounded-[20px] p-4 flex items-center justify-between gap-3 shadow-[0_6px_20px_rgba(15,22,51,0.1)]">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <Gem className="w-4 h-4 text-[#66F7C2]" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold">ZAVII Pro</div>
                    <div className="text-[11.5px] text-white/70 truncate">
                      {credits} credits · Priority Lusaka alerts
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('wallet')}
                  className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-[12px] font-medium shrink-0 cursor-pointer"
                >
                  Manage &gt;
                </button>
              </div>
            )}

            {/* Grouped Clean List Cards matching inspiration */}
            {groupedNav.map((group, groupIdx) => (
              <div
                key={group.key}
                data-tour={groupIdx === 0 ? 'profile-nav-list' : undefined}
                className="bg-white rounded-[20px] border border-[#E7EAF2] divide-y divide-[#F0F2F7] overflow-hidden"
              >
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F9FAFC] text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-[#6E758A]">{renderNavIcon(item.id)}</span>
                      <span className="text-[14px] font-medium text-[#0F1633] truncate">
                        {item.label}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8E95A8] shrink-0" />
                  </button>
                ))}

                {/* Inline Fingerprint / Language Rows in Trust & Support cards */}
                {group.key === 'trust' && (
                  <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Fingerprint className="w-[17px] h-[17px] text-[#6E758A]" strokeWidth={1.8} />
                      <span className="text-[14px] font-medium text-[#0F1633]">
                        Enable fingerprint / Face ID
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={profile.biometricLogin}
                      onClick={() => {
                        applyProfilePatch({ biometricLogin: !profile.biometricLogin });
                        showToast('Device unlock updated.');
                      }}
                      className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                        profile.biometricLogin ? 'bg-[#118C5B]' : 'bg-[#CBD1E1]'
                      }`}
                    >
                      <span
                        className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                          profile.biometricLogin ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                )}

                {group.key === 'support' && (
                  <button
                    type="button"
                    onClick={() => navigateTo('personal')}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F9FAFC] text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Globe className="w-[17px] h-[17px] text-[#6E758A]" strokeWidth={1.8} />
                      <span className="text-[14px] font-medium text-[#0F1633]">Language</span>
                    </div>
                    <span className="text-[12.5px] text-[#6E758A] inline-flex items-center gap-1">
                      {profile.language}
                      <ChevronRight className="w-4 h-4 text-[#8E95A8]" />
                    </span>
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  if (hasDirtyChanges) {
                    setPendingNavTarget('overview');
                  } else {
                    setMobileShowDetail(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E7EAF2] text-[12.5px] font-medium text-[#0F1633] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Profile
              </button>
              <span className="text-[13px] font-semibold text-[#6E758A] truncate">
                {activeNavMeta?.label}
              </span>
            </div>

            {renderActiveSection()}

            {activeSection !== 'help' && (
              <button
                type="button"
                onClick={() => navigateTo('help')}
                className="w-full py-2.5 text-center text-[12px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
              >
                Need help with this section? Contact Support →
              </button>
            )}
          </div>
        )}
      </div>

      {/* ==================================================================== */}
      {/* DESKTOP PROFILE SIDEBAR + ACTIVE PANEL (>= lg)                       */}
      {/* ==================================================================== */}
      <div className="hidden lg:grid lg:grid-cols-[296px_1fr] gap-6 items-start">
        {/* Left Grouped Sidebar */}
        <aside className="space-y-3.5 sticky top-6">
          {/* Compact Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#8E95A8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search profile settings..."
              className="w-full h-10 pl-9 pr-3.5 rounded-full border border-[#E7EAF2] bg-white text-[12.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            />
          </div>

          {/* Dark ZAVII Pro Card (Agents Only) */}
          {session.role === 'agent' && (
            <div className="bg-[#121933] text-white rounded-[20px] p-4 flex items-center justify-between gap-3 shadow-[0_8px_22px_rgba(15,22,51,0.1)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <Gem className="w-4 h-4 text-[#66F7C2] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold">ZAVII Pro</div>
                  <div className="text-[11px] text-white/70 tabular-nums">
                    {credits} credits available
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('wallet')}
                className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[11.5px] font-medium shrink-0 cursor-pointer"
              >
                Manage
              </button>
            </div>
          )}

          {/* Grouped White Navigation Cards */}
          {groupedNav.map((group, groupIdx) => (
            <nav
              key={group.key}
              data-tour={groupIdx === 0 ? 'profile-nav-list' : undefined}
              aria-label={`${group.key} settings`}
              className="bg-white rounded-[20px] border border-[#E7EAF2] divide-y divide-[#F0F2F7] overflow-hidden"
            >
              {group.items.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`w-full px-4 py-3 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                      isActive ? 'bg-[#E8FAF3]' : 'hover:bg-[#F9FAFC]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={
                          isActive ? 'text-[#0F1633]' : 'text-[#6E758A]'
                        }
                      >
                        {renderNavIcon(item.id)}
                      </span>
                      <span
                        className={`text-[13px] truncate ${
                          isActive
                            ? 'font-semibold text-[#0F1633]'
                            : 'font-medium text-[#0F1633]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#0F1633]' : 'text-[#B8C0D4]'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>
          ))}
        </aside>

        {/* Right Workspace Panel */}
        <div className="min-w-0 space-y-4">
          {renderActiveSection()}

          {activeSection !== 'help' && (
            <div className="flex items-center justify-between px-2 text-[12px] text-[#6E758A]">
              <span>Questions about your account or safety?</span>
              <button
                type="button"
                onClick={() => navigateTo('help')}
                className="inline-flex items-center gap-1.5 font-semibold text-[#0F1633] hover:underline cursor-pointer"
              >
                <LifeBuoy className="w-3.5 h-3.5" />
                Help &amp; Support
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Unsaved Changes Guard Modal */}
      {pendingNavTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1633]/45 p-4"
          onClick={() => setPendingNavTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] bg-white rounded-[24px] p-6 space-y-4 border border-[#E5E8F0] shadow-2xl"
          >
            <h3 className="text-[16px] font-semibold text-[#0F1633]">
              Discard unsaved changes?
            </h3>
            <p className="text-[13px] text-[#6E758A]">
              You have unsaved edits on this page. Leaving now will discard them.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingNavTarget(null)}
                className="px-4 py-2 rounded-full text-[13px] font-medium text-[#6E758A] cursor-pointer"
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={confirmDiscardAndNavigate}
                className="px-4 py-2 rounded-full bg-[#0F1633] text-white text-[13px] font-semibold cursor-pointer"
              >
                Discard &amp; leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
