import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialSeedStore } from '../data/seedData';
import {
  Assignment,
  AssignmentPublishState,
  DueMateStore,
  NotificationItem,
  User,
  UserRole,
} from '../types/duemate';

const STORE_KEY = 'duemate_store_v2';
const SESSION_KEY = 'duemate_session_user_id';

interface AssignmentInput {
  id?: string;
  title: string;
  description: string;
  additionalInstructions?: string;
  subjectId: string;
  classId: string;
  dueAt: string;
  attachmentName?: string;
  publishState: AssignmentPublishState;
}

interface DueMateContextValue {
  store: DueMateStore;
  currentUser: User | null;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  loginWithCredentials: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => { ok: boolean; error?: string; user?: User };
  loginAsProfile: (user: User) => void;
  registerStudentAccount: (payload: {
    name: string;
    email: string;
    password: string;
    departmentId: string;
    classId: string;
  }) => { ok: boolean; error?: string; user?: User };
  logout: () => void;
  switchDemoRole: (role: UserRole) => User | null;
  resetDemoData: () => void;
  // Student
  toggleAssignmentCompletion: (assignmentId: string) => void;
  // Staff
  saveAssignment: (payload: AssignmentInput) => Assignment;
  deleteAssignment: (assignmentId: string) => void;
  sendClassReminder: (assignmentId: string, classId: string) => number;
  // Notifications
  userNotifications: NotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  // Admin
  createUser: (payload: {
    name: string;
    email: string;
    role: UserRole;
    departmentId: string;
    classId?: string;
  }) => void;
  updateUserRole: (userId: string, role: UserRole) => void;
  toggleUserActive: (userId: string) => void;
  deleteUser: (userId: string) => void;
  createClass: (className: string, semester: string, departmentId: string) => void;
  deleteClass: (classId: string) => void;
  createSubject: (
    subjectName: string,
    subjectCode: string,
    classId: string,
    staffId: string
  ) => void;
  deleteSubject: (subjectId: string) => void;
}

const DueMateContext = createContext<DueMateContextValue | null>(null);

function loadStore(): DueMateStore {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DueMateStore;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.assignments)) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse error
  }
  return createInitialSeedStore();
}

function loadSessionUserId(): string | null {
  try {
    const saved = localStorage.getItem(SESSION_KEY);
    // If never logged out explicitly, default to first student profile for instant preview
    if (saved === null) return 'usr-stu-1';
    if (saved === '') return null;
    return saved;
  } catch {
    return 'usr-stu-1';
  }
}

export function DueMateProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<DueMateStore>(loadStore);
  const [sessionUserId, setSessionUserId] = useState<string | null>(loadSessionUserId);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const currentUser = useMemo(() => {
    if (!sessionUserId) return null;
    return store.users.find((u) => u.id === sessionUserId) ?? null;
  }, [store.users, sessionUserId]);

  const persistSession = (userId: string | null) => {
    setSessionUserId(userId);
    try {
      localStorage.setItem(SESSION_KEY, userId ?? '');
    } catch {
      // Ignore storage error
    }
  };

  const loginWithCredentials = (email: string, password: string) => {
    if (!email.trim() || !password.trim()) {
      return { ok: false, error: 'Email and password are required.' };
    }
    if (password.trim().length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' };
    }
    const matched = store.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!matched) {
      return {
        ok: false,
        error: 'No provisioned account matched that email. Use a quick demo profile below.',
      };
    }
    if (!matched.active) {
      return { ok: false, error: 'Your account has been suspended by an administrator.' };
    }
    persistSession(matched.id);
    showToast(`Welcome back, ${matched.name}`);
    return { ok: true, user: matched };
  };

  const loginAsProfile = (user: User) => {
    if (!user.active) {
      showToast('This account is currently suspended.');
      return;
    }
    persistSession(user.id);
    showToast(`Signed in as ${user.name}`);
  };

  const registerStudentAccount = (payload: {
    name: string;
    email: string;
    password: string;
    departmentId: string;
    classId: string;
  }) => {
    if (!payload.name.trim() || !payload.email.trim()) {
      return { ok: false, error: 'Full name and email are required.' };
    }
    if (payload.password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    if (store.users.some((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const userId = `usr-${Date.now()}`;
    const newUser: User = {
      id: userId,
      name: payload.name.trim(),
      email: payload.email.trim(),
      role: 'student',
      departmentId: payload.departmentId,
      active: true,
    };

    setStore((prev) => {
      const classAssignmentIds = prev.assignmentTargets
        .filter((t) => t.classId === payload.classId)
        .map((t) => t.assignmentId);

      const newProgress = classAssignmentIds.map((assignmentId) => ({
        assignmentId,
        studentId: userId,
        status: 'pending' as const,
        completedAt: null,
      }));

      return {
        ...prev,
        users: [...prev.users, newUser],
        enrollments: [...prev.enrollments, { studentId: userId, classId: payload.classId }],
        assignmentProgress: [...prev.assignmentProgress, ...newProgress],
      };
    });

    persistSession(userId);
    showToast(`Account created for ${newUser.name}`);
    return { ok: true, user: newUser };
  };

  const logout = () => {
    persistSession(null);
    setGlobalSearch('');
    showToast('Signed out of DueMate');
  };

  const switchDemoRole = (role: UserRole): User | null => {
    const candidate =
      store.users.find((u) => u.role === role && u.active) ??
      store.users.find((u) => u.role === role) ??
      null;
    if (candidate) {
      persistSession(candidate.id);
      showToast(`Switched to ${candidate.name} (${role})`);
    }
    return candidate;
  };

  const resetDemoData = () => {
    const fresh = createInitialSeedStore();
    setStore(fresh);
    persistSession('usr-stu-1');
    setGlobalSearch('');
    showToast('Demo data reset to initial state');
  };

  const toggleAssignmentCompletion = (assignmentId: string) => {
    if (!currentUser) return;
    const nowIso = new Date().toISOString();
    let markedDone = false;

    setStore((prev) => {
      const existing = prev.assignmentProgress.find(
        (p) => p.assignmentId === assignmentId && p.studentId === currentUser.id
      );

      if (existing) {
        const nextStatus = existing.status === 'completed' ? 'pending' : 'completed';
        markedDone = nextStatus === 'completed';
        return {
          ...prev,
          assignmentProgress: prev.assignmentProgress.map((p) =>
            p.assignmentId === assignmentId && p.studentId === currentUser.id
              ? {
                  ...p,
                  status: nextStatus,
                  completedAt: nextStatus === 'completed' ? nowIso : null,
                }
              : p
          ),
        };
      }

      markedDone = true;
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

    showToast(markedDone ? 'Assignment marked as completed' : 'Assignment moved back to pending');
  };

  const saveAssignment = (payload: AssignmentInput): Assignment => {
    const nowIso = new Date().toISOString();
    const staffId = currentUser?.id ?? 'usr-stf-1';

    if (payload.id) {
      let updated!: Assignment;
      setStore((prev) => {
        const enrolledStudentIds = prev.enrollments
          .filter((e) => e.classId === payload.classId)
          .map((e) => e.studentId);

        const nextAssignments = prev.assignments.map((a) => {
          if (a.id !== payload.id) return a;
          updated = {
            ...a,
            title: payload.title,
            description: payload.description,
            additionalInstructions: payload.additionalInstructions,
            subjectId: payload.subjectId,
            dueAt: payload.dueAt,
            attachmentName: payload.attachmentName,
            publishState: payload.publishState,
          };
          return updated;
        });

        const existingTarget = prev.assignmentTargets.find((t) => t.assignmentId === payload.id);
        const nextTargets = existingTarget
          ? prev.assignmentTargets.map((t) =>
              t.assignmentId === payload.id ? { ...t, classId: payload.classId } : t
            )
          : [...prev.assignmentTargets, { assignmentId: payload.id!, classId: payload.classId }];

        // Ensure progress entries exist if newly published or target class changed
        const existingProgressStudents = new Set(
          prev.assignmentProgress
            .filter((p) => p.assignmentId === payload.id)
            .map((p) => p.studentId)
        );
        const addedProgress = enrolledStudentIds
          .filter((sId) => !existingProgressStudents.has(sId))
          .map((studentId) => ({
            assignmentId: payload.id!,
            studentId,
            status: 'pending' as const,
            completedAt: null,
          }));

        const updateNotifications: NotificationItem[] =
          payload.publishState === 'published'
            ? enrolledStudentIds.map((studentId, idx) => ({
                id: `not-upd-${Date.now()}-${idx}`,
                userId: studentId,
                assignmentId: payload.id!,
                title: 'Assignment details updated',
                message: `${currentUser?.name ?? 'Staff'} updated "${payload.title}".`,
                type: 'updated',
                createdAt: nowIso,
                readAt: null,
              }))
            : [];

        return {
          ...prev,
          assignments: nextAssignments,
          assignmentTargets: nextTargets,
          assignmentProgress: [...prev.assignmentProgress, ...addedProgress],
          notifications: [...updateNotifications, ...prev.notifications],
        };
      });

      showToast(
        payload.publishState === 'draft'
          ? 'Assignment saved as draft'
          : 'Assignment updated and published'
      );
      return updated!;
    }

    const newId = `asg-${Date.now()}`;
    const newAssignment: Assignment = {
      id: newId,
      title: payload.title,
      description: payload.description,
      additionalInstructions: payload.additionalInstructions,
      subjectId: payload.subjectId,
      staffId,
      dueAt: payload.dueAt,
      createdAt: nowIso,
      attachmentName: payload.attachmentName,
      publishState: payload.publishState,
    };

    setStore((prev) => {
      const enrolledStudentIds = prev.enrollments
        .filter((e) => e.classId === payload.classId)
        .map((e) => e.studentId);

      const subject = prev.subjects.find((s) => s.id === payload.subjectId);
      const classGroup = prev.classes.find((c) => c.id === payload.classId);

      const newProgress = enrolledStudentIds.map((studentId) => ({
        assignmentId: newId,
        studentId,
        status: 'pending' as const,
        completedAt: null,
      }));

      const newNotifications: NotificationItem[] =
        payload.publishState === 'published'
          ? enrolledStudentIds.map((studentId, idx) => ({
              id: `not-pub-${Date.now()}-${idx}`,
              userId: studentId,
              assignmentId: newId,
              title: 'New assignment published',
              message: `${currentUser?.name ?? 'Staff'} published "${payload.title}" (${subject?.subjectCode ?? 'Course'}) for ${classGroup?.className ?? 'your class'}.`,
              type: 'published',
              createdAt: nowIso,
              readAt: null,
            }))
          : [];

      return {
        ...prev,
        assignments: [newAssignment, ...prev.assignments],
        assignmentTargets: [
          ...prev.assignmentTargets,
          { assignmentId: newId, classId: payload.classId },
        ],
        assignmentProgress: [...prev.assignmentProgress, ...newProgress],
        notifications: [...newNotifications, ...prev.notifications],
      };
    });

    showToast(
      payload.publishState === 'draft'
        ? 'Assignment saved as draft'
        : 'Assignment published to target class'
    );
    return newAssignment;
  };

  const deleteAssignment = (assignmentId: string) => {
    setStore((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== assignmentId),
      assignmentTargets: prev.assignmentTargets.filter((t) => t.assignmentId !== assignmentId),
      assignmentProgress: prev.assignmentProgress.filter((p) => p.assignmentId !== assignmentId),
      notifications: prev.notifications.filter((n) => n.assignmentId !== assignmentId),
    }));
    showToast('Assignment deleted');
  };

  const sendClassReminder = (assignmentId: string, classId: string) => {
    const assignment = store.assignments.find((a) => a.id === assignmentId);
    if (!assignment) return 0;

    const nowIso = new Date().toISOString();
    const enrolledIds = store.enrollments
      .filter((e) => e.classId === classId)
      .map((e) => e.studentId);

    const pendingIds = enrolledIds.filter((studentId) => {
      const prog = store.assignmentProgress.find(
        (p) => p.assignmentId === assignmentId && p.studentId === studentId
      );
      return prog?.status !== 'completed';
    });

    if (pendingIds.length === 0) {
      showToast('All students in this class have already completed this assignment');
      return 0;
    }

    const newNotifications: NotificationItem[] = pendingIds.map((studentId, idx) => ({
      id: `not-rem-${Date.now()}-${idx}`,
      userId: studentId,
      assignmentId,
      title: 'Assignment deadline approaching',
      message: `${currentUser?.name ?? 'Instructor'} sent a reminder for "${assignment.title}".`,
      type: 'approaching',
      createdAt: nowIso,
      readAt: null,
    }));

    setStore((prev) => ({
      ...prev,
      notifications: [...newNotifications, ...prev.notifications],
    }));
    showToast(`Reminder sent to ${pendingIds.length} pending students`);
    return pendingIds.length;
  };

  const userNotifications = useMemo(() => {
    if (!currentUser) return [];
    return store.notifications
      .filter((n) => n.userId === currentUser.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [store.notifications, currentUser]);

  const unreadCount = useMemo(
    () => userNotifications.filter((n) => !n.readAt).length,
    [userNotifications]
  );

  const markNotificationRead = (id: string) => {
    const nowIso = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id && !n.readAt ? { ...n, readAt: nowIso } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    const nowIso = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id && !n.readAt ? { ...n, readAt: nowIso } : n
      ),
    }));
    showToast('All notifications marked as read');
  };

  const createUser = (payload: {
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

  const updateUserRole = (userId: string, role: UserRole) => {
    setStore((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, role } : u)),
    }));
    showToast('Updated user role');
  };

  const toggleUserActive = (userId: string) => {
    setStore((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)),
    }));
    showToast('Updated user account access');
  };

  const deleteUser = (userId: string) => {
    setStore((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== userId),
      enrollments: prev.enrollments.filter((e) => e.studentId !== userId),
      assignmentProgress: prev.assignmentProgress.filter((p) => p.studentId !== userId),
    }));
    showToast('User removed');
  };

  const createClass = (className: string, semester: string, departmentId: string) => {
    setStore((prev) => ({
      ...prev,
      classes: [...prev.classes, { id: `cls-${Date.now()}`, className, semester, departmentId }],
    }));
    showToast(`Created class ${className}`);
  };

  const deleteClass = (classId: string) => {
    setStore((prev) => ({
      ...prev,
      classes: prev.classes.filter((c) => c.id !== classId),
    }));
    showToast('Class removed');
  };

  const createSubject = (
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
    showToast(`Created subject ${subjectCode}`);
  };

  const deleteSubject = (subjectId: string) => {
    setStore((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== subjectId),
    }));
    showToast('Subject removed');
  };

  return (
    <DueMateContext.Provider
      value={{
        store,
        currentUser,
        globalSearch,
        setGlobalSearch,
        toastMessage,
        showToast,
        loginWithCredentials,
        loginAsProfile,
        registerStudentAccount,
        logout,
        switchDemoRole,
        resetDemoData,
        toggleAssignmentCompletion,
        saveAssignment,
        deleteAssignment,
        sendClassReminder,
        userNotifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        createUser,
        updateUserRole,
        toggleUserActive,
        deleteUser,
        createClass,
        deleteClass,
        createSubject,
        deleteSubject,
      }}
    >
      {children}
    </DueMateContext.Provider>
  );
}

export function useDueMate() {
  const ctx = useContext(DueMateContext);
  if (!ctx) throw new Error('useDueMate must be used inside DueMateProvider');
  return ctx;
}
