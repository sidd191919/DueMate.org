import { Bell, CheckCheck, X } from 'lucide-react';
import { NotificationItem } from '../types/duemate';
import { formatShortDate } from '../utils/assignmentUtils';

interface NotificationsDrawerProps {
  isOpen: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkRead: (notificationId: string) => void;
  onMarkAllRead: () => void;
  onSelectAssignment: (assignmentId: string) => void;
}

export function NotificationsDrawer({
  isOpen,
  notifications,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onSelectAssignment,
}: NotificationsDrawerProps) {
  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/25 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-drawer-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-md bg-white border-l border-slate-200 h-full flex flex-col shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-indigo-600" aria-hidden="true" />
            <h2 id="notifications-drawer-title" className="text-base font-semibold text-slate-900">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="text-xs font-mono tabular-nums text-indigo-700 font-medium">
                {unreadCount} unread
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mark all read</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-sm font-medium text-slate-800">All caught up</p>
              <p className="text-xs text-slate-500 mt-1">
                Deadline reminders and assignment announcements will appear here.
              </p>
            </div>
          ) : (
            notifications.map((item) => {
              const isUnread = !item.readAt;
              return (
                <div
                  key={item.id}
                  className={`px-6 py-4 transition-colors ${
                    isUnread ? 'bg-indigo-50/40' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onMarkRead(item.id);
                        onSelectAssignment(item.assignmentId);
                        onClose();
                      }}
                      className="text-left flex-1 min-w-0 focus-visible:outline-none"
                    >
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                        <span className="capitalize font-medium text-slate-700">{item.type}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatShortDate(item.createdAt)}
                        </span>
                        {isUnread && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-indigo-700 font-medium">New</span>
                          </>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.message}</p>
                    </button>
                    {isUnread && (
                      <button
                        type="button"
                        onClick={() => onMarkRead(item.id)}
                        className="text-xs font-medium text-slate-500 hover:text-indigo-700 whitespace-nowrap shrink-0 mt-1"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
