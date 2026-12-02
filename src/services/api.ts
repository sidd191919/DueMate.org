import axios from 'axios';
import { Assignment, User, UserRole } from '../types/duemate';

/**
 * Axios REST API client prepared for Node.js + Express + PostgreSQL backend.
 * Set VITE_API_BASE_URL in .env when connecting to a live server.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('duemate_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage access errors
  }
  return config;
});

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  departmentId: string;
  classId?: string;
}

export interface CreateAssignmentPayload {
  title: string;
  description: string;
  additionalInstructions?: string;
  subjectId: string;
  classId: string;
  dueAt: string;
  attachmentName?: string;
  publishState: 'published' | 'draft';
}

export const dueMateApi = {
  auth: {
    login: (payload: LoginRequest) =>
      apiClient.post<{ user: User; token: string }>('/auth/login', payload),
    register: (payload: RegisterRequest) =>
      apiClient.post<{ user: User; token: string }>('/auth/register', payload),
    logout: () => apiClient.post('/auth/logout'),
  },
  assignments: {
    list: () => apiClient.get<Assignment[]>('/assignments'),
    create: (payload: CreateAssignmentPayload) =>
      apiClient.post<Assignment>('/assignments', payload),
    update: (id: string, payload: Partial<CreateAssignmentPayload>) =>
      apiClient.patch<Assignment>(`/assignments/${id}`, payload),
    remove: (id: string) => apiClient.delete(`/assignments/${id}`),
  },
  progress: {
    getMyProgress: () => apiClient.get('/progress/me'),
    toggleAssignmentCompletion: (assignmentId: string, status: 'pending' | 'completed') =>
      apiClient.patch(`/assignments/${assignmentId}/progress`, { status }),
    getStaffClassProgress: (classId: string) =>
      apiClient.get(`/staff/classes/${classId}/progress`),
  },
  notifications: {
    list: () => apiClient.get('/notifications'),
    markRead: (id: string) => apiClient.patch(`/notifications/${id}/read`),
    markAllRead: () => apiClient.patch('/notifications/read-all'),
  },
  admin: {
    listUsers: () => apiClient.get<User[]>('/admin/users'),
    createUser: (payload: {
      name: string;
      email: string;
      role: UserRole;
      departmentId: string;
      classId?: string;
    }) => apiClient.post<User>('/admin/users', payload),
    updateUserStatus: (userId: string, active: boolean) =>
      apiClient.patch(`/admin/users/${userId}`, { active }),
    createClass: (payload: { className: string; semester: string; departmentId: string }) =>
      apiClient.post('/admin/classes', payload),
    createSubject: (payload: {
      subjectName: string;
      subjectCode: string;
      classId: string;
      staffId: string;
    }) => apiClient.post('/admin/subjects', payload),
  },
};
