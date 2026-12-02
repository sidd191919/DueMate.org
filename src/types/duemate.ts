export type UserRole = 'student' | 'staff' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId: string;
  active: boolean;
}

export interface Department {
  id: string;
  departmentName: string;
  code: string;
}

export interface ClassGroup {
  id: string;
  className: string;
  semester: string;
  departmentId: string;
}

export interface Subject {
  id: string;
  subjectName: string;
  subjectCode: string;
  classId: string;
  staffId: string;
}

export interface Enrollment {
  studentId: string;
  classId: string;
}

export type AssignmentPublishState = 'published' | 'draft';

export interface Assignment {
  id: string;
  title: string;
  description: string;
  additionalInstructions?: string;
  subjectId: string;
  staffId: string;
  dueAt: string;
  createdAt: string;
  attachmentName?: string;
  publishState: AssignmentPublishState;
}

export interface AssignmentTarget {
  assignmentId: string;
  classId: string;
}

export type StoredProgressStatus = 'pending' | 'completed';
export type ComputedAssignmentStatus = 'pending' | 'completed' | 'overdue';

export interface AssignmentProgress {
  assignmentId: string;
  studentId: string;
  status: StoredProgressStatus;
  completedAt: string | null;
}

export type NotificationType = 'published' | 'approaching' | 'passed' | 'updated';

export interface NotificationItem {
  id: string;
  userId: string;
  assignmentId: string;
  title: string;
  message: string;
  type: NotificationType;
  createdAt: string;
  readAt: string | null;
}

export interface DueMateStore {
  users: User[];
  departments: Department[];
  classes: ClassGroup[];
  subjects: Subject[];
  enrollments: Enrollment[];
  assignments: Assignment[];
  assignmentTargets: AssignmentTarget[];
  assignmentProgress: AssignmentProgress[];
  notifications: NotificationItem[];
}
