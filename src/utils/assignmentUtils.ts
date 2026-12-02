import {
  Assignment,
  AssignmentProgress,
  ComputedAssignmentStatus,
  DueMateStore,
} from '../types/duemate';

export function computeAssignmentStatus(
  dueAt: string,
  progress?: AssignmentProgress,
  now: Date = new Date()
): ComputedAssignmentStatus {
  if (progress?.status === 'completed') {
    return 'completed';
  }
  const dueTime = new Date(dueAt).getTime();
  if (dueTime < now.getTime()) {
    return 'overdue';
  }
  return 'pending';
}

export function isDueToday(dueAt: string, now: Date = new Date()): boolean {
  const due = new Date(dueAt);
  return (
    due.getFullYear() === now.getFullYear() &&
    due.getMonth() === now.getMonth() &&
    due.getDate() === now.getDate()
  );
}

export function isDueThisWeek(dueAt: string, now: Date = new Date()): boolean {
  const due = new Date(dueAt).getTime();
  const start = now.getTime();
  const end = start + 7 * 24 * 60 * 60 * 1000;
  return due >= start && due <= end;
}

export function formatDeadline(dueAt: string): string {
  const date = new Date(dueAt);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeDeadline(dueAt: string, now: Date = new Date()): string {
  const diffMs = new Date(dueAt).getTime() - now.getTime();
  const absHours = Math.round(Math.abs(diffMs) / (1000 * 60 * 60));
  const absDays = Math.floor(absHours / 24);

  if (diffMs < 0) {
    if (absHours < 1) return 'Past due moments ago';
    if (absHours < 24) return `${absHours}h overdue`;
    return `${absDays}d overdue`;
  }

  if (absHours < 1) return 'Due within 1 hour';
  if (absHours < 24) return `Due in ${absHours}h`;
  if (absDays === 1) return 'Due tomorrow';
  return `Due in ${absDays} days`;
}

export function toLocalDateInputValue(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toLocalTimeInputValue(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export interface StudentAssignmentRecord {
  assignment: Assignment;
  subjectName: string;
  subjectCode: string;
  className: string;
  classId: string;
  staffName: string;
  progress: AssignmentProgress;
  status: ComputedAssignmentStatus;
  dueToday: boolean;
}

export function getStudentAssignments(
  store: DueMateStore,
  studentId: string,
  now: Date = new Date()
): StudentAssignmentRecord[] {
  const enrolledClassIds = new Set(
    store.enrollments.filter((e) => e.studentId === studentId).map((e) => e.classId)
  );

  const targetRows = store.assignmentTargets.filter((t) => enrolledClassIds.has(t.classId));

  const records: StudentAssignmentRecord[] = [];

  for (const target of targetRows) {
    const assignment = store.assignments.find(
      (a) => a.id === target.assignmentId && a.publishState === 'published'
    );
    if (!assignment) continue;

    const subject = store.subjects.find((s) => s.id === assignment.subjectId);
    const classGroup = store.classes.find((c) => c.id === target.classId);
    const staff = store.users.find((u) => u.id === assignment.staffId);
    const progress = store.assignmentProgress.find(
      (p) => p.assignmentId === assignment.id && p.studentId === studentId
    ) ?? {
      assignmentId: assignment.id,
      studentId,
      status: 'pending',
      completedAt: null,
    };

    const status = computeAssignmentStatus(assignment.dueAt, progress, now);

    records.push({
      assignment,
      subjectName: subject?.subjectName ?? 'General Course',
      subjectCode: subject?.subjectCode ?? 'CRS',
      className: classGroup?.className ?? 'Unassigned',
      classId: target.classId,
      staffName: staff?.name ?? 'Faculty',
      progress,
      status,
      dueToday: isDueToday(assignment.dueAt, now),
    });
  }

  return records.sort(
    (a, b) => new Date(a.assignment.dueAt).getTime() - new Date(b.assignment.dueAt).getTime()
  );
}

export interface AssignmentCompletionStats {
  assignment: Assignment;
  subjectName: string;
  subjectCode: string;
  classId: string;
  className: string;
  staffName: string;
  totalStudents: number;
  completedCount: number;
  pendingCount: number;
  overdueCount: number;
  completionRate: number;
  isDeadlinePassed: boolean;
}

export function getAssignmentStatsForStaff(
  store: DueMateStore,
  staffId?: string,
  now: Date = new Date()
): AssignmentCompletionStats[] {
  const scopedAssignments = staffId
    ? store.assignments.filter((a) => a.staffId === staffId)
    : store.assignments;

  return scopedAssignments
    .map((assignment) => {
      const target = store.assignmentTargets.find((t) => t.assignmentId === assignment.id);
      const classId = target?.classId ?? '';
      const classGroup = store.classes.find((c) => c.id === classId);
      const subject = store.subjects.find((s) => s.id === assignment.subjectId);
      const staff = store.users.find((u) => u.id === assignment.staffId);

      const enrolledStudentIds = store.enrollments
        .filter((e) => e.classId === classId)
        .map((e) => e.studentId);

      const totalStudents = enrolledStudentIds.length;
      const isDeadlinePassed = new Date(assignment.dueAt).getTime() < now.getTime();

      let completedCount = 0;
      let pendingCount = 0;
      let overdueCount = 0;

      for (const sId of enrolledStudentIds) {
        const progress = store.assignmentProgress.find(
          (p) => p.assignmentId === assignment.id && p.studentId === sId
        );
        const computed = computeAssignmentStatus(assignment.dueAt, progress, now);
        if (computed === 'completed') completedCount++;
        else if (computed === 'overdue') overdueCount++;
        else pendingCount++;
      }

      const completionRate =
        totalStudents > 0 ? Math.round((completedCount / totalStudents) * 1000) / 10 : 0;

      return {
        assignment,
        subjectName: subject?.subjectName ?? 'Subject',
        subjectCode: subject?.subjectCode ?? 'SUB',
        classId,
        className: classGroup?.className ?? 'Class',
        staffName: staff?.name ?? 'Faculty',
        totalStudents,
        completedCount,
        pendingCount,
        overdueCount,
        completionRate,
        isDeadlinePassed,
      };
    })
    .sort(
      (a, b) => new Date(a.assignment.dueAt).getTime() - new Date(b.assignment.dueAt).getTime()
    );
}
