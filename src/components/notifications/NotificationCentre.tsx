import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  BellOff,
  Car,
  Check,
  CheckCheck,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  Link2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import {
  NotificationTone,
  ZaviiNotification,
} from '../../types/leads';

export interface UnavailableDestinationNotice {
  notificationId: string;
  title: string;
  reason: string;
  fallbackLabel?: string;
  onFallback?: () => void;
}

interface NotificationCentreProps {
  notifications: ZaviiNotification[];
  backLabel?: string;
  showWalletFilter?: boolean;
  unavailableNotice?: UnavailableDestinationNotice | null;
  onDismissUnavailableNotice?: () => void;
  onBack: () => void;
  onOpenNotification: (notification: ZaviiNotification) => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDismissNotification: (id: string) => void;
  onUndoDismiss?: (id: string) => void;
  onRestoreAllDismissed?: () => void;
  onOpenPreferences: () => void;
}

type ReadFilter = 'all' | 'unread' | 'read';

const DATE_GROUPS: ('Today' | 'Yesterday' | 'Earlier')[] = [
  'Today',
  'Yesterday',
  'Earlier',
];

const getIconContainerClass = (tone: NotificationTone) => {
  switch (tone) {
    case 'positive':
      return 'bg-[#E8FAF3] text-[#118C5B]';
    case 'warning':
      return 'bg-[#FEF3C7] text-[#B45309]';
    case 'danger':
      return 'bg-[#FEF2F2] text-[#B91C1C]';
    case 'neutral':
    default:
      return 'bg-[#F3F5F8] text-[#0F1633]';
  }
};

const getInlineStatusClass = (tone: NotificationTone) => {
  switch (tone) {
    case 'positive':
      return 'text-[#118C5B]';
    case 'warning':
      return 'text-[#B45309]';
    case 'danger':
      return 'text-[#B91C1C]';
    case 'neutral':
    default:
      return 'text-[#4C5570]';
  }
};

const renderNotificationIcon = (notif: ZaviiNotification) => {
  const cls = 'w-4 h-4';
  switch (notif.eventType) {
    case 'request_expiring':
    case 'request_expired':
    case 'membership_expiring':
      return <Clock className={cls} strokeWidth={1.9} />;
    case 'request_paused_or_closed':
    case 'new_offer_received':
      return <Car className={cls} strokeWidth={1.9} />;
    case 'offer_received':
    case 'counteroffer_received':
      return <FileText className={cls} strokeWidth={1.9} />;
    case 'counteroffer_accepted':
    case 'connection_created':
    case 'connection_progress':
    case 'viewing_coordination':
    case 'transaction_completed':
      return <Link2 className={cls} strokeWidth={1.9} />;
    case 'offer_declined':
    case 'offer_withdrawn':
    case 'connection_cancelled':
      return <XCircle className={cls} strokeWidth={1.9} />;
    case 'report_dispute_update':
      return <AlertTriangle className={cls} strokeWidth={1.9} />;
    case 'credits_purchased':
    case 'payment_successful':
    case 'payment_pending':
    case 'payment_failed':
      return <CreditCard className={cls} strokeWidth={1.9} />;
    case 'membership_activated':
      return <Wallet className={cls} strokeWidth={1.9} />;
    case 'verification_update':
      return <ShieldCheck className={cls} strokeWidth={1.9} />;
    case 'phone_transfer_request':
    case 'security_alert':
      return <ShieldAlert className={cls} strokeWidth={1.9} />;
    case 'platform_announcement':
      return <Sparkles className={cls} strokeWidth={1.9} />;
    default:
      return <Bell className={cls} strokeWidth={1.9} />;
  }
};

export const NotificationCentre: React.FC<NotificationCentreProps> = ({
  notifications,
  backLabel = 'Back',
  unavailableNotice,
  onDismissUnavailableNotice,
  onBack,
  onOpenNotification,
  onMarkAsRead,
  onMarkAllAsRead,
  onDismissNotification,
  onUndoDismiss,
  onRestoreAllDismissed,
  onOpenPreferences,
}) => {
  const [readFilter, setReadFilter] = useState<ReadFilter>('all');
  const [lastDismissedId, setLastDismissedId] = useState<string | null>(null);

  const visibleNotifications = useMemo(
    () => notifications.filter((n) => !n.dismissed),
    [notifications]
  );

  const dismissedNotifications = useMemo(
    () => notifications.filter((n) => Boolean(n.dismissed)),
    [notifications]
  );

  const unreadCount = useMemo(
    () => visibleNotifications.filter((n) => !n.isRead).length,
    [visibleNotifications]
  );

  const readCount = visibleNotifications.length - unreadCount;

  const filteredNotifications = useMemo(() => {
    return visibleNotifications.filter((n) => {
      if (readFilter === 'unread') return !n.isRead;
      if (readFilter === 'read') return n.isRead;
      return true;
    });
  }, [visibleNotifications, readFilter]);

  const groupedNotifications = useMemo(() => {
    return DATE_GROUPS.map((group) => ({
      group,
      items: filteredNotifications.filter((n) => n.dateGroup === group),
    })).filter((section) => section.items.length > 0);
  }, [filteredNotifications]);

  const lastDismissedItem = useMemo(
    () =>
      lastDismissedId
        ? dismissedNotifications.find((n) => n.id === lastDismissedId) || null
        : null,
    [dismissedNotifications, lastDismissedId]
  );

  const handleDismiss = (id: string) => {
    setLastDismissedId(id);
    onDismissNotification(id);
  };

  return (
    <section
      aria-label="Notifications"
      className="max-w-2xl mx-auto space-y-4 pb-6"
    >
      {/* Compact Header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-2 -ml-2 rounded-full text-[13px] font-medium text-[#4C5570] hover:text-[#0F1633] hover:bg-white/80 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span>{backLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenPreferences}
            aria-label="Notification preferences"
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-white border border-[#E7EAF2] hover:border-[#CBD1E1] text-[12px] font-medium text-[#0F1633] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#4C5570]" strokeWidth={1.9} />
            <span>Preferences</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] text-[#0F1633] leading-tight">
              Notifications
            </h1>
            {visibleNotifications.length > 0 && (
              <span
                className={`text-[12.5px] font-medium tabular-nums whitespace-nowrap ${
                  unreadCount > 0 ? 'text-[#118C5B]' : 'text-[#6E758A]'
                }`}
              >
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
              </span>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllAsRead}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full text-[12px] font-semibold text-[#0F1633] hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <CheckCheck className="w-3.5 h-3.5 text-[#118C5B]" strokeWidth={2} />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        {/* Single Filter Row: All / Unread / Read */}
        {visibleNotifications.length > 0 && (
          <div
            data-tour="notif-filter-tabs"
            role="tablist"
            aria-label="Filter notifications"
            className="bg-white rounded-full p-1 inline-grid grid-cols-3 border border-[#E7EAF2] w-full sm:w-[276px]"
          >
            {(
              [
                { id: 'all', label: 'All', count: visibleNotifications.length },
                { id: 'unread', label: 'Unread', count: unreadCount },
                { id: 'read', label: 'Read', count: readCount },
              ] as const
            ).map((tab) => {
              const active = readFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setReadFilter(tab.id)}
                  className={`min-h-[34px] px-2.5 rounded-full text-[12px] inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#66F7C2] text-[#0F1633] font-semibold'
                      : 'text-[#4C5570] hover:text-[#0F1633] font-medium'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      active ? 'text-[#0F1633]/75' : 'text-[#8A91A5]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Unavailable Destination Fallback */}
      {unavailableNotice && (
        <div
          role="status"
          className="bg-white rounded-[16px] border border-[#E7EAF2] px-4 py-3 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-[#0F1633]">
                {unavailableNotice.title}
              </div>
              <div className="text-[12px] text-[#6E758A] truncate">
                {unavailableNotice.reason}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {unavailableNotice.onFallback && unavailableNotice.fallbackLabel && (
              <button
                type="button"
                onClick={unavailableNotice.onFallback}
                className="min-h-[34px] px-3 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12px] font-medium inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <span>{unavailableNotice.fallbackLabel}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
            {onDismissUnavailableNotice && (
              <button
                type="button"
                onClick={onDismissUnavailableNotice}
                aria-label="Dismiss notice"
                className="w-8 h-8 rounded-full hover:bg-[#F3F5F8] text-[#6E758A] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compact Undo / Restore Strip */}
      {dismissedNotifications.length > 0 && visibleNotifications.length > 0 && (
        <div className="flex items-center justify-between gap-2 px-1 text-[12px] text-[#6E758A]">
          <span>
            {lastDismissedItem
              ? 'Dismissed'
              : `${dismissedNotifications.length} dismissed`}
          </span>
          <div className="flex items-center gap-3">
            {lastDismissedItem && onUndoDismiss && (
              <button
                type="button"
                onClick={() => {
                  onUndoDismiss(lastDismissedItem.id);
                  setLastDismissedId(null);
                }}
                className="inline-flex items-center gap-1 font-semibold text-[#118C5B] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Undo
              </button>
            )}
            {dismissedNotifications.length > 1 && onRestoreAllDismissed && (
              <button
                type="button"
                onClick={() => {
                  onRestoreAllDismissed();
                  setLastDismissedId(null);
                }}
                className="font-medium text-[#0F1633] hover:underline cursor-pointer"
              >
                Restore all ({dismissedNotifications.length})
              </button>
            )}
          </div>
        </div>
      )}

      {/* Empty States */}
      {visibleNotifications.length === 0 ? (
        <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-8 text-center space-y-2.5">
          <div className="w-10 h-10 rounded-full bg-[#F3F5F8] text-[#0F1633] mx-auto flex items-center justify-center">
            <BellOff className="w-4 h-4" strokeWidth={1.8} />
          </div>
          <div className="space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[#0F1633]">
              No notifications
            </h2>
            <p className="text-[12.5px] text-[#6E758A]">
              {dismissedNotifications.length > 0
                ? 'Your notification feed is clear.'
                : 'New activity will show up here.'}
            </p>
          </div>
          {dismissedNotifications.length > 0 && onRestoreAllDismissed && (
            <button
              type="button"
              onClick={() => {
                onRestoreAllDismissed();
                setLastDismissedId(null);
              }}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12px] font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore ({dismissedNotifications.length})
            </button>
          )}
        </div>
      ) : filteredNotifications.length === 0 ? (
        <div className="bg-white rounded-[20px] border border-[#E7EAF2] p-8 text-center space-y-2.5">
          <div className="w-10 h-10 rounded-full bg-[#E8FAF3] text-[#118C5B] mx-auto flex items-center justify-center">
            {readFilter === 'unread' ? (
              <CheckCheck className="w-4 h-4" strokeWidth={1.9} />
            ) : (
              <Bell className="w-4 h-4 text-[#0F1633]" strokeWidth={1.8} />
            )}
          </div>
          <div className="space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[#0F1633]">
              {readFilter === 'unread'
                ? 'No unread notifications'
                : 'No read notifications'}
            </h2>
            <p className="text-[12.5px] text-[#6E758A]">
              {readFilter === 'unread'
                ? "You're all caught up."
                : 'Read updates will appear here.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReadFilter('all')}
            className="inline-flex items-center min-h-[38px] px-4 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12px] font-semibold cursor-pointer"
          >
            Show all
          </button>
        </div>
      ) : (
        /* Scannable Chronological List */
        <div className="space-y-4">
          {groupedNotifications.map(({ group, items }) => (
            <div key={group} className="space-y-1.5">
              <div className="px-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
                {group}
              </div>

              <div className="bg-white rounded-[18px] border border-[#E7EAF2] divide-y divide-[#F0F2F7] overflow-hidden">
                {items.map((notif) => {
                  const isUnread = !notif.isRead;
                  return (
                    <div
                      key={notif.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onOpenNotification(notif)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onOpenNotification(notif);
                        }
                      }}
                      className={`group w-full text-left px-3.5 py-3 sm:px-4 flex items-center gap-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0F1633] ${
                        isUnread
                          ? 'bg-[#FAFDFB] hover:bg-[#F3FAF6]'
                          : 'bg-white hover:bg-[#F8F9FC]'
                      }`}
                    >
                      {/* Unread Gutter + Contextual Icon */}
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          aria-label={isUnread ? 'Unread' : undefined}
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            isUnread ? 'bg-[#118C5B]' : 'bg-transparent'
                          }`}
                        />
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${getIconContainerClass(
                            notif.tone
                          )}`}
                        >
                          {renderNotificationIcon(notif)}
                        </span>
                      </div>

                      {/* Two-Line Scannable Text */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={`text-[13.5px] truncate ${
                              isUnread
                                ? 'font-semibold text-[#0F1633]'
                                : 'font-medium text-[#2A324D]'
                            }`}
                          >
                            {notif.title}
                          </span>
                          {notif.statusLabel && (
                            <span
                              className={`text-[11.5px] font-semibold shrink-0 whitespace-nowrap ${getInlineStatusClass(
                                notif.tone
                              )}`}
                            >
                              · {notif.statusLabel}
                            </span>
                          )}
                        </div>

                        <p className="text-[12px] text-[#6E758A] truncate mt-0.5">
                          {notif.description}
                        </p>
                      </div>

                      {/* Right Meta & Compact Controls */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {notif.actionLabel && isUnread && (
                          <span className="hidden sm:inline-flex items-center text-[11.5px] font-semibold text-[#118C5B] mr-1 whitespace-nowrap">
                            {notif.actionLabel}
                          </span>
                        )}

                        <span className="text-[11px] text-[#8A91A5] tabular-nums whitespace-nowrap">
                          {notif.timeLabel}
                        </span>

                        <div
                          className="flex items-center gap-0.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {isUnread && (
                            <button
                              type="button"
                              onClick={() => onMarkAsRead(notif.id)}
                              aria-label="Mark as read"
                              title="Mark as read"
                              className="w-7 h-7 rounded-full hover:bg-[#E8FAF3] text-[#118C5B] flex items-center justify-center cursor-pointer transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDismiss(notif.id)}
                            aria-label={`Dismiss ${notif.title}`}
                            title="Dismiss"
                            className="w-7 h-7 rounded-full hover:bg-[#EEF0F6] text-[#8A91A5] hover:text-[#0F1633] flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <X className="w-3.5 h-3.5" strokeWidth={2} />
                          </button>
                        </div>

                        <ChevronRight
                          className="w-3.5 h-3.5 text-[#B4BAC9] group-hover:text-[#0F1633] transition-colors shrink-0"
                          strokeWidth={2}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
