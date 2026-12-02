/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Bell, LogIn, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AdminDashboard, AdminTab } from './components/AdminDashboard';
import {
  AssignmentDetailDrawer,
  AssignmentDrawerData,
} from './components/AssignmentDetailDrawer';
import { AssignmentFormModal } from './components/AssignmentFormModal';
import { LoginView } from './components/LoginView';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { StaffDashboard, StaffTab } from './components/StaffDashboard';
import { StudentDashboard, StudentTab } from './components/StudentDashboard';
import { createInitialSeedStore } from './data/seedData';
import { Assignment, DueMateStore, User, UserRole } from './types/duemate';
import {
  computeAssignmentStatus,
  isDueToday,
  StudentAssignmentRecord,
} from './utils/assignmentUtils';

const STORAGE_KEY = 'duemate_store_v1';

function loadInitialStore(): DueMateStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DueMateStore;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.assignments)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed data if localStorage is unavailable or malformed
  }
  return createInitialSeedStore();
}

export default function App() {
  const [store, setStore] = useState<DueMateStore>(loadInitialStore);
  const [showLogin, setShowLogin] = useState(false);
  const [activeUserId, setActiveUserId] = useState<string>('usr-stu-1');

  const [studentTab, setStudentTab] = useState<StudentTab>('dashboard');
  const [staffTab, setStaffTab] = useState<StaffTab>('dashboard');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');

  const [drawerData, setDrawerData] = useState<AssignmentDrawerData | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const currentUser = useMemo(() => {
    return (
      store.users.find((u) => u.id === activeUserId) ??
      store.users.find((u) => u.active) ??
      store.users[0]
    );
  }, [store.users, activeUserId]);

  const userNotifications = useMemo(() => {
    return store.notifications
      .filter((n) => n.userId === currentUser.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [store.notifications, currentUser.id]);

  const unreadCount = useMemo(
    () => userNotifications.filter((n) => !n.readAt).length,
    [userNotifications]
  );

  const handleSwitchRole = (role: UserRole) => {
    const candidate =
      store.users.find((u) => u.role === role && u.active) ??
      store.users.find((u) => u.role === role);
    if (candidate) {
      setActiveUserId(candidate.id);
      setDrawerData(null);
    }
  };

  const handleLogin = (user: User) => {
    setActiveUserId(user.id);
    setShowLogin(false);
    setDrawerData(null);
    showToast(`Signed in as ${user.name}`);
  };

  const handleResetDemo = () => {
    const fresh = createInitialSeedStore();
    setStore(fresh);
    setActiveUserId('usr-stu-1');
    setStudentTab('dashboard');
    setStaffTab('dashboard');
    setAdminTab('overview');
    setDrawerData(null);
    showToast('Workspace data restored to default');
  };

  // Student: toggle completion status (PATCH /api/assignments/:id/progress)
  const handleToggleComplete = (assignmentId: string) => {
    const nowIso = new Date().toISOString();
    let nextCompletedState = false;

    setStore((prev) => {
      const existing = prev.assignmentProgress.find(
        (p) => p.assignmentId === assignmentId && p.studentId === currentUser.id
      );

      if (existing) {
        const nextStatus = existing.status === 'completed' ? 'pending' : 'completed';
        nextCompletedState = nextStatus === 'completed';
        return {
          ...prev,
          assignmentProgress: prev.assignmentProgress.map((p) =>
            p.assignmentId === assignmentId && p.studentId === currentUser.id
              ? { ...p, status: nextStatus, completedAt: nextStatus === 'completed' ? nowIso : null }
              : p
          ),
        };
      }

      nextCompletedState = true;
      return {
        ...prev,
        assignmentProgress: [
          ...prev.assignmentProgress,
          {
            assignmentId,
            studentId: currentUser.id,
            status: 'completed',
            completedAt: nowIso,
          },
        ],
      };
    });

    // Keep open drawer synchronized
    setDrawerData((prev) => {
      if (!prev || prev.id !== assignmentId) return prev;
      const nextStatus = prev.status === 'completed'
        ? new Date(prev.dueAt).getTime() < Date.now()
          ? 'overdue'
          : 'pending'
        : 'completed';
      return {
        ...prev,
        status: nextStatus,
        completedAt: nextStatus === 'completed' ? nowIso : null,
      };
    });

    showToast(nextCompletedState ? 'Assignment marked as completed' : 'Assignment reopened as pending');
  };

  const openStudentRecordDrawer = (record: StudentAssignmentRecord) => {
    setDrawerData({
      id: record.assignment.id,
      title: record.assignment.title,
      description: record.assignment.description,
      subjectName: record.subjectName,
      subjectCode: record.subjectCode,
      className: record.className,
      staffName: record.staffName,
      dueAt: record.assignment.dueAt,
      createdAt: record.assignment.createdAt,
      attachmentName: record.assignment.attachmentName,
      status: record.status,
      dueToday: record.dueToday,
      completedAt: record.progress.completedAt,
    });
  };

  const openAssignmentById = (assignmentId: string) => {
    const assignment = store.assignments.find((a) => a.id === assignmentId);
    if (!assignment) return;

    const subject = store.subjects.find((s) => s.id === assignment.subjectId);
    const target = store.assignmentTargets.find((t) => t.assignmentId === assignment.id);
    const classGroup = store.classes.find((c) => c.id === target?.classId);
    const staff = store.users.find((u) => u.id === assignment.staffId);
    const progress =
      currentUser.role === 'student'
        ? store.assignmentProgress.find(
            (p) => p.assignmentId === assignment.id && p.studentId === currentUser.id
          )
        : undefined;

    setDrawerData({
      id: assignment.id,
      title: assignment.title,
      description: assignment.description,
      subjectName: subject?.subjectName ?? 'Subject',
      subjectCode: subject?.subjectCode ?? 'SUB',
      className: classGroup?.className ?? 'Class',
      staffName: staff?.name ?? 'Faculty',
      dueAt: assignment.dueAt,
      createdAt: assignment.createdAt,
      attachmentName: assignment.attachmentName,
      status: computeAssignmentStatus(assignment.dueAt, progress),
      dueToday: isDueToday(assignment.dueAt),
      completedAt: progress?.completedAt ?? null,
    });
  };

  // Staff: create or update assignment (POST /api/assignments, PATCH /api/assignments/:id)
  const handleSaveAssignment = (payload: {
    id?: string;
    title: string;
    description: string;
    subjectId: string;
    classId: string;
    dueAt: string;
    attachmentName?: string;
  }) => {
    const nowIso = new Date().toISOString();

    if (payload.id) {
      setStore((prev) => ({
        ...prev,
        assignments: prev.assignments.map((a) =>
          a.id === payload.id
            ? {
                ...a,
                title: payload.title,
                description: payload.description,
                subjectId: payload.subjectId,
                dueAt: payload.dueAt,
                attachmentName: payload.attachmentName,
              }
            : a
        ),
        assignmentTargets: prev.assignmentTargets.map((t) =>
          t.assignmentId === payload.id ? { ...t, classId: payload.classId } : t
        ),
      }));
      showToast('Assignment updated and deadlines recalculated');
    } else {
      const newId = `asg-${Date.now()}`;
      const newAssignment: Assignment = {
        id: newId,
        title: payload.title,
        description: payload.description,
        subjectId: payload.subjectId,
        staffId: currentUser.id,
        dueAt: payload.dueAt,
        createdAt: nowIso,
        attachmentName: payload.attachmentName,
      };

      const enrolledStudentIds = store.enrollments
        .filter((e) => e.classId === payload.classId)
        .map((e) => e.studentId);

      const subject = store.subjects.find((s) => s.id === payload.subjectId);
      const classGroup = store.classes.find((c) => c.id === payload.classId);

      const newProgressRows = enrolledStudentIds.map((studentId) => ({
        assignmentId: newId,
        studentId,
        status: 'pending' as const,
        completedAt: null,
      }));

      const newNotifications = enrolledStudentIds.map((studentId, idx) => ({
        id: `not-${Date.now()}-${idx}`,
        userId: studentId,
        assignmentId: newId,
        title: 'New Assignment Published',
        message: `${currentUser.name} assigned "${payload.title}" (${subject?.subjectCode ?? 'Course'}) to ${classGroup?.className ?? 'your class'}.`,
        type: 'announcement' as const,
        createdAt: nowIso,
        readAt: null,
      }));

      setStore((prev) => ({
        ...prev,
        assignments: [newAssignment, ...prev.assignments],
        assignmentTargets: [
          ...prev.assignmentTargets,
          { assignmentId: newId, classId: payload.classId },
        ],
        assignmentProgress: [...prev.assignmentProgress, ...newProgressRows],
        notifications: [...newNotifications, ...prev.notifications],
      }));
      showToast(`Published to ${enrolledStudentIds.length} enrolled students`);
    }

    setFormModalOpen(false);
    setEditingAssignment(null);
  };

  // Staff: send deadline reminder to pending students in class
  const handleSendReminder = (assignmentId: string, classId: string) => {
    const assignment = store.assignments.find((a) => a.id === assignmentId);
    if (!assignment) return;

    const nowIso = new Date().toISOString();
    const enrolledIds = store.enrollments
      .filter((e) => e.classId === classId)
      .map((e) => e.studentId);

    const pendingStudentIds = enrolledIds.filter((sId) => {
      const prog = store.assignmentProgress.find(
        (p) => p.assignmentId === assignmentId && p.studentId === sId
      );
      return prog?.status !== 'completed';
    });

    if (pendingStudentIds.length === 0) return;

    const newReminders = pendingStudentIds.map((studentId, idx) => ({
      id: `rem-${Date.now()}-${idx}`,
      userId: studentId,
      assignmentId,
      title: 'Deadline Reminder',
      message: `Reminder from ${currentUser.name}: please complete "${assignment.title}" before the deadline.`,
      type: 'reminder' as const,
      createdAt: nowIso,
      readAt: null,
    }));

    setStore((prev) => ({
      ...prev,
      notifications: [...newReminders, ...prev.notifications],
    }));
    showToast(`Sent deadline reminder to ${pendingStudentIds.length} students`);
  };

  // Notifications handlers
  const handleMarkNotificationRead = (notificationId: string) => {
    const nowIso = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId && !n.readAt ? { ...n, readAt: nowIso } : n
      ),
    }));
  };

  const handleMarkAllNotificationsRead = () => {
    const nowIso = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id && !n.readAt ? { ...n, readAt: nowIso } : n
      ),
    }));
  };

  // Admin handlers
  const handleCreateUser = (payload: {
    name: string;
    email: string;
    role: UserRole;
    departmentId: string;
    classId?: string;
  }) => {
    const userId = `usr-${Date.now()}`;
    const newUser: User = {
      id: userId,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      departmentId: payload.departmentId,
      active: true,
    };

    setStore((prev) => {
      const nextEnrollments =
        payload.role === 'student' && payload.classId
          ? [...prev.enrollments, { studentId: userId, classId: payload.classId }]
          : prev.enrollments;

      // Also create progress rows for existing assignments targeted to that class
      const classAssignmentIds =
        payload.role === 'student' && payload.classId
          ? prev.assignmentTargets
              .filter((t) => t.classId === payload.classId)
              .map((t) => t.assignmentId)
          : [];

      const newProgress = classAssignmentIds.map((assignmentId) => ({
        assignmentId,
        studentId: userId,
        status: 'pending' as const,
        completedAt: null,
      }));

      return {
        ...prev,
        users: [...prev.users, newUser],
        enrollments: nextEnrollments,
        assignmentProgress: [...prev.assignmentProgress, ...newProgress],
      };
    });
    showToast(`Provisioned ${payload.role} account for ${payload.name}`);
  };

  const handleToggleUserActive = (userId: string) => {
    setStore((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)),
    }));
    showToast('Updated account access state');
  };

  const handleCreateDepartment = (departmentName: string, code: string) => {
    setStore((prev) => ({
      ...prev,
      departments: [...prev.departments, { id: `dept-${Date.now()}`, departmentName, code }],
    }));
    showToast(`Created department ${code}`);
  };

  const handleCreateClass = (className: string, semester: string, departmentId: string) => {
    setStore((prev) => ({
      ...prev,
      classes: [...prev.classes, { id: `cls-${Date.now()}`, className, semester, departmentId }],
    }));
    showToast(`Created class ${className}`);
  };

  const handleCreateSubject = (
    subjectName: string,
    subjectCode: string,
    classId: string,
    staffId: string
  ) => {
    setStore((prev) => ({
      ...prev,
      subjects: [
        ...prev.subjects,
        { id: `sub-${Date.now()}`, subjectName, subjectCode, classId, staffId },
      ],
    }));
    showToast(`Added subject ${subjectCode}`);
  };

  if (showLogin) {
    return (
      <LoginView
        users={store.users}
        onLogin={handleLogin}
        onCancelToDemo={() => setShowLogin(false)}
      />
    );
  }

  const navItems =
    currentUser.role === 'student'
      ? [
          { id: 'dashboard', label: 'Dashboard', active: studentTab === 'dashboard', onClick: () => setStudentTab('dashboard') },
          { id: 'assignments', label: 'Assignments', active: studentTab === 'assignments', onClick: () => setStudentTab('assignments') },
          { id: 'deadlines', label: 'Deadlines', active: studentTab === 'deadlines', onClick: () => setStudentTab('deadlines') },
        ]
      : currentUser.role === 'staff'
        ? [
            { id: 'dashboard', label: 'Dashboard', active: staffTab === 'dashboard', onClick: () => setStaffTab('dashboard') },
            { id: 'progress', label: 'Class Progress', active: staffTab === 'progress', onClick: () => setStaffTab('progress') },
            { id: 'assignments', label: 'Assignments', active: staffTab === 'assignments', onClick: () => setStaffTab('assignments') },
          ]
        : [
            { id: 'overview', label: 'Overview', active: adminTab === 'overview', onClick: () => setAdminTab('overview') },
            { id: 'users', label: 'Users', active: adminTab === 'users', onClick: () => setAdminTab('users') },
            { id: 'academics', label: 'Academics', active: adminTab === 'academics', onClick: () => setAdminTab('academics') },
          ];

  const staffScopedSubjects = store.subjects.filter((s) => s.staffId === currentUser.id);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar Contract: Zone 1 (Compact Corner Logo + Brand) — Zone 2 (Nav Links) — Zone 3 (Action) */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Compact Logo in Top-Left Corner */}
          <button
            type="button"
            onClick={() => {
              setStudentTab('dashboard');
              setStaffTab('dashboard');
              setAdminTab('overview');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-lg"
          >
            <img
              src="/assets/aistudio/LOGO_2b8ed9de.png"
              alt="DueMate"
              className="h-10 w-10 object-contain rounded-lg shrink-0"
            />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              DueMate
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Text Nav Links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`py-5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  item.active
                    ? 'border-indigo-600 text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Notifications & Account Login Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              aria-label={`Open notifications (${unreadCount} unread)`}
              className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-mono font-semibold text-white bg-indigo-600 rounded-full tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowLogin(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Switch Account</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Role Switcher Toolbar (below header) */}
      <div className="bg-white/60 border-b border-slate-200/80">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600 min-w-0">
            <span className="font-semibold text-slate-900 truncate">{currentUser.name}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-500 truncate">{currentUser.email}</span>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            {/* Mobile nav fallback */}
            <div className="flex md:hidden items-center gap-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                    item.active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['student', 'staff', 'admin'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleSwitchRole(role)}
                  className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                    currentUser.role === role
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {role === 'admin' ? 'Administrator' : role}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetDemo}
              title="Reset sample data"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentUser.role === 'student' && (
          <StudentDashboard
            store={store}
            currentUser={currentUser}
            activeTab={studentTab}
            onChangeTab={setStudentTab}
            onToggleComplete={handleToggleComplete}
            onSelectAssignment={openStudentRecordDrawer}
          />
        )}

        {currentUser.role === 'staff' && (
          <StaffDashboard
            store={store}
            currentUser={currentUser}
            activeTab={staffTab}
            onChangeTab={setStaffTab}
            onOpenCreateModal={() => {
              setEditingAssignment(null);
              setFormModalOpen(true);
            }}
            onOpenEditModal={(assignment) => {
              setEditingAssignment(assignment);
              setFormModalOpen(true);
            }}
            onSelectAssignmentId={openAssignmentById}
            onSendReminder={handleSendReminder}
          />
        )}

        {currentUser.role === 'admin' && (
          <AdminDashboard
            store={store}
            activeTab={adminTab}
            onChangeTab={setAdminTab}
            onCreateUser={handleCreateUser}
            onToggleUserActive={handleToggleUserActive}
            onCreateDepartment={handleCreateDepartment}
            onCreateClass={handleCreateClass}
            onCreateSubject={handleCreateSubject}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>DueMate — Assignments · Deadlines · Progress</span>
          <span>College Academic Portal</span>
        </div>
      </footer>

      {/* Interactive Drawers & Modals */}
      <AssignmentDetailDrawer
        assignment={drawerData}
        role={currentUser.role}
        onClose={() => setDrawerData(null)}
        onToggleComplete={currentUser.role === 'student' ? handleToggleComplete : undefined}
        onEdit={
          currentUser.role === 'staff'
            ? (id) => {
                const found = store.assignments.find((a) => a.id === id) ?? null;
                setEditingAssignment(found);
                setFormModalOpen(true);
              }
            : undefined
        }
      />

      <NotificationsDrawer
        isOpen={notificationsOpen}
        notifications={userNotifications}
        onClose={() => setNotificationsOpen(false)}
        onMarkRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onSelectAssignment={openAssignmentById}
      />

      <AssignmentFormModal
        isOpen={formModalOpen}
        editingAssignment={editingAssignment}
        subjects={staffScopedSubjects.length > 0 ? staffScopedSubjects : store.subjects}
        classes={store.classes}
        onClose={() => {
          setFormModalOpen(false);
          setEditingAssignment(null);
        }}
        onSave={handleSaveAssignment}
      />

      {/* Non-blocking Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-lg border border-slate-800"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
