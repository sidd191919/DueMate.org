/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DueMateProvider, useDueMate } from './context/DueMateContext';
import {
  AdminAssignmentsPage,
  AdminClassesPage,
  AdminDashboardPage,
  AdminSubjectsPage,
  AdminUsersPage,
} from './pages/AdminPages';
import { CalendarPage } from './pages/CalendarPage';
import { CreateAssignmentPage } from './pages/CreateAssignmentPage';
import { LoginPage } from './pages/LoginPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';
import { StaffAssignmentsPage } from './pages/StaffAssignmentsPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';
import { StaffProgressPage } from './pages/StaffProgressPage';
import { StudentAssignmentsPage } from './pages/StudentAssignmentsPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { StudentProgressPage } from './pages/StudentProgressPage';
import { UserRole } from './types/duemate';

function roleHomePath(role: UserRole): string {
  if (role === 'student') return '/student';
  if (role === 'staff') return '/staff';
  return '/admin';
}

function ProtectedRoute({ allowedRoles }: { allowedRoles?: UserRole[] }) {
  const { currentUser } = useDueMate();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={roleHomePath(currentUser.role)} replace />;
  }

  return <Outlet />;
}

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { currentUser } = useDueMate();
  if (currentUser) {
    return <Navigate to={roleHomePath(currentUser.role)} replace />;
  }
  return <>{children}</>;
}

function RootRedirect() {
  const { currentUser } = useDueMate();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={roleHomePath(currentUser.role)} replace />;
}

export default function App() {
  return (
    <DueMateProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <RegisterPage />
              </PublicOnlyRoute>
            }
          />

          {/* Authenticated App Shell */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              {/* Shared Routes */}
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/settings" element={<SettingsPage />} />

              {/* Student Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['student']} />}>
                <Route path="/student" element={<StudentDashboardPage />} />
                <Route path="/student/assignments" element={<StudentAssignmentsPage />} />
                <Route path="/student/progress" element={<StudentProgressPage />} />
              </Route>

              {/* Staff Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['staff']} />}>
                <Route path="/staff" element={<StaffDashboardPage />} />
                <Route path="/staff/assignments" element={<StaffAssignmentsPage />} />
                <Route path="/staff/assignments/new" element={<CreateAssignmentPage />} />
                <Route path="/staff/assignments/:id/edit" element={<CreateAssignmentPage />} />
                <Route path="/staff/progress" element={<StaffProgressPage />} />
              </Route>

              {/* Administrator Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/classes" element={<AdminClassesPage />} />
                <Route path="/admin/subjects" element={<AdminSubjectsPage />} />
                <Route path="/admin/assignments" element={<AdminAssignmentsPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </DueMateProvider>
  );
}
