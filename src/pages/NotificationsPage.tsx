import { AlertTriangle, Bell, Check, CheckCheck, Clock, FilePlus2, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AssignmentDetailModal, AssignmentDetailViewData } from '../components/AssignmentDetailModal';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useDueMate } from '../context/DueMateContext';
import { NotificationType } from '../types/duemate';
import {
  computeAssignmentStatus,
  formatShortDate,
  isDueToday,
} from '../utils/assignmentUtils';

function notificationIcon(type: NotificationType) {
  switch (type) {
    case 'published':
      return <FilePlus2 className="w-4 h-4 text-[#6038E8]" aria-hidden="true" />;
    case 'approaching':
      return <Clock className="w-4 h-4 text-amber-600" aria-hidden="true" />;
    case 'passed':
      return <AlertTriangle className="w-4 h-4 text-red-600" aria-hidden="true" />;
    case 'updated':
      return <RefreshCw className="w-4 h-4 text-[#111C50]" aria-hidden="true" />;
  }
}

export function NotificationsPage() {
  const {
    store,
    currentUser,
    userNotifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    toggleAssignmentCompletion,
  } = useDueMate();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [selectedDetail, setSelectedDetail] = useState<AssignmentDetailViewData | null>(null);

  const visible = useMemo(() => {
    if (filter === 'unread') return userNotifications.filter((n) => !n.readAt);
    return userNotifications;
  }, [userNotifications, filter]);

  const openLinkedAssignment = (assignmentId: string, notificationId: string) => {
    markNotificationRead(notificationId);
    const assignment = store.assignments.find((a) => a.id === assignmentId);
    if (!assignment) return;

    const subject = store.subjects.find((s) => s.id === assignment.subjectId);
    const target = store.assignmentTargets.find((t) => t.assignmentId === assignment.id);
    const cls = store.classes.find((c) => c.id === target?.classId);
    const staff = store.users.find((u) => u.id === assignment.staffId);
    const progress =
      currentUser?.role === 'student'
        ? store.assignmentProgress.find(
            (p) => p.assignmentId === assignment.id && p.studentId === currentUser.id
          )
        : undefined;

    setSelectedDetail({
      id: assignment.id,
      title: assignment.title,
      description: assignment.description,
      additionalInstructions: assignment.additionalInstructions,
      subjectName: subject?.subjectName ?? 'Subject',
      subjectCode: subject?.subjectCode ?? 'SUB',
      className: cls?.className ?? 'Class',
      staffName: staff?.name ?? 'Faculty',
      createdAt: assignment.createdAt,
      dueAt: assignment.dueAt,
      attachmentName: assignment.attachmentName,
      status: computeAssignmentStatus(assignment.dueAt, progress),
      dueToday: isDueToday(assignment.dueAt),
      completedAt: progress?.completedAt ?? null,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111C50]">Notifications Center</h2>
          <p className="text-sm text-slate-600 mt-1">
            Assignment announcements, approaching deadline alerts, and schedule updates.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllNotificationsRead}>
            <CheckCheck className="w-4 h-4" aria-hidden="true" />
            <span>Mark all as read</span>
          </Button>
        )}
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                filter === 'all'
                  ? 'bg-white text-[#111C50] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({userNotifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                filter === 'unread'
                  ? 'bg-white text-[#111C50] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {visible.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#111C50]">All caught up</p>
              <p className="text-xs text-slate-500 mt-1">
                No {filter === 'unread' ? 'unread ' : ''}notifications to display.
              </p>
            </div>
          ) : (
            visible.map((item) => {
              const isUnread = !item.readAt;
              return (
                <div
                  key={item.id}
                  className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    isUnread ? 'bg-[#E9E5FF]/25' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="p-2 rounded-lg bg-slate-100 shrink-0 mt-0.5">
                      {notificationIcon(item.type)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-[#111C50]">{item.title}</p>
                        {isUnread && <Badge variant="primary">Unread</Badge>}
                      </div>
                      <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                        {item.message}
                      </p>
                      <p className="text-xs font-mono tabular-nums text-slate-400 mt-1">
                        {formatShortDate(item.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openLinkedAssignment(item.assignmentId, item.id)}
                    >
                      Open Assignment
                    </Button>
                    {isUnread && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => markNotificationRead(item.id)}
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mark Read</span>
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>

      <AssignmentDetailModal
        assignment={selectedDetail}
        onClose={() => setSelectedDetail(null)}
        canMarkComplete={currentUser?.role === 'student'}
        onConfirmToggleComplete={toggleAssignmentCompletion}
      />
    </div>
  );
}
