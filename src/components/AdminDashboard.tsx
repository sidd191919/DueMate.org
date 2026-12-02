import { Plus, Search, UserCheck, UserPlus, UserX, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { DueMateStore, UserRole } from '../types/duemate';
import { getAssignmentStatsForStaff } from '../utils/assignmentUtils';

export type AdminTab = 'overview' | 'users' | 'academics';

interface AdminDashboardProps {
  store: DueMateStore;
  activeTab: AdminTab;
  onChangeTab: (tab: AdminTab) => void;
  onCreateUser: (payload: {
    name: string;
    email: string;
    role: UserRole;
    departmentId: string;
    classId?: string;
  }) => void;
  onToggleUserActive: (userId: string) => void;
  onCreateDepartment: (departmentName: string, code: string) => void;
  onCreateClass: (className: string, semester: string, departmentId: string) => void;
  onCreateSubject: (
    subjectName: string,
    subjectCode: string,
    classId: string,
    staffId: string
  ) => void;
}

export function AdminDashboard({
  store,
  activeTab,
  onChangeTab,
  onCreateUser,
  onToggleUserActive,
  onCreateDepartment,
  onCreateClass,
  onCreateSubject,
}: AdminDashboardProps) {
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [userSearch, setUserSearch] = useState('');
  const [showUserModal, setShowUserModal] = useState(false);

  // User modal form
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uRole, setURole] = useState<UserRole>('student');
  const [uDeptId, setUDeptId] = useState(store.departments[0]?.id ?? '');
  const [uClassId, setUClassId] = useState(store.classes[0]?.id ?? '');
  const [uError, setUError] = useState('');

  // Quick academic creation forms
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [clsName, setClsName] = useState('');
  const [clsSem, setClsSem] = useState('Semester 1');
  const [clsDeptId, setClsDeptId] = useState(store.departments[0]?.id ?? '');
  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [subClassId, setSubClassId] = useState(store.classes[0]?.id ?? '');
  const [subStaffId, setSubStaffId] = useState(
    store.users.find((u) => u.role === 'staff')?.id ?? ''
  );

  const staffUsers = useMemo(
    () => store.users.filter((u) => u.role === 'staff' && u.active),
    [store.users]
  );

  const filteredUsers = useMemo(() => {
    return store.users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (userSearch.trim()) {
        const q = userSearch.trim().toLowerCase();
        if (!`${u.name} ${u.email}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [store.users, roleFilter, userSearch]);

  const campusStats = useMemo(() => getAssignmentStatsForStaff(store), [store]);

  const handleProvisionUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uName.trim() || !uEmail.trim()) {
      setUError('Full name and institutional email are required.');
      return;
    }
    if (store.users.some((u) => u.email.toLowerCase() === uEmail.trim().toLowerCase())) {
      setUError('An account with this email already exists.');
      return;
    }
    onCreateUser({
      name: uName.trim(),
      email: uEmail.trim(),
      role: uRole,
      departmentId: uDeptId,
      classId: uRole === 'student' ? uClassId : undefined,
    });
    setUName('');
    setUEmail('');
    setUError('');
    setShowUserModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">
            Administrator Console · Institution Governance & Access Control
          </p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            {activeTab === 'users'
              ? 'User Accounts & Roles'
              : activeTab === 'academics'
                ? 'Departments, Classes & Subjects'
                : 'Institution Overview'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowUserModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          <span>Provision User</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Total Users</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
            {store.users.length}
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {store.users.filter((u) => u.role === 'student').length} students ·{' '}
            {store.users.filter((u) => u.role === 'staff').length} staff
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Departments</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
            {store.departments.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Academic divisions</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Active Classes</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
            {store.classes.length}
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {store.enrollments.length} enrollments
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Subjects & Tasks</p>
          <p className="text-2xl font-bold text-indigo-700 font-mono tabular-nums mt-1.5">
            {store.subjects.length}
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {store.assignments.length} published assignments
          </p>
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Class Enrollment Summary</h2>
              <button
                type="button"
                onClick={() => onChangeTab('academics')}
                className="text-xs font-medium text-indigo-700 hover:text-indigo-800"
              >
                Manage classes →
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {store.classes.map((cls) => {
                const dept = store.departments.find((d) => d.id === cls.departmentId);
                const studentCount = store.enrollments.filter((e) => e.classId === cls.id).length;
                const subjectCount = store.subjects.filter((s) => s.classId === cls.id).length;
                return (
                  <div key={cls.id} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {cls.className} · {cls.semester}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {dept?.departmentName ?? 'Department'}
                      </p>
                    </div>
                    <div className="text-right text-xs font-mono tabular-nums text-slate-600">
                      <p>{studentCount} students</p>
                      <p className="text-slate-400 mt-0.5">{subjectCount} subjects</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Campus Assignment Health</h2>
              <button
                type="button"
                onClick={() => onChangeTab('users')}
                className="text-xs font-medium text-indigo-700 hover:text-indigo-800"
              >
                Manage users →
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {campusStats.slice(0, 5).map((stat) => (
                <div key={stat.assignment.id} className="px-6 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {stat.assignment.title}
                    </p>
                    <span className="text-xs font-mono tabular-nums text-indigo-700 shrink-0">
                      {stat.completionRate}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
                    <span>
                      {stat.subjectCode} · {stat.className}
                    </span>
                    <span className="font-mono tabular-nums">
                      {stat.completedCount}/{stat.totalStudents} completed
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Users Management Tab */}
      {activeTab === 'users' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              {(['all', 'student', 'staff', 'admin'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                    roleFilter === r
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r === 'admin' ? 'Administrators' : r === 'all' ? 'All Roles' : `${r}s`}
                </button>
              ))}
            </div>

            <div className="relative min-w-[230px]">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search name or email..."
                className="w-full pl-9 pr-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-6">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Department / Class</th>
                  <th className="py-3 px-4">Account State</th>
                  <th className="py-3 px-6 text-right">Access Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredUsers.map((u) => {
                  const dept = store.departments.find((d) => d.id === u.departmentId);
                  const enrollment = store.enrollments.find((e) => e.studentId === u.id);
                  const cls = enrollment
                    ? store.classes.find((c) => c.id === enrollment.classId)
                    : null;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-6">
                        <p className="font-semibold text-slate-900">{u.name}</p>
                        <p className="text-xs font-mono text-slate-500">{u.email}</p>
                      </td>
                      <td className="py-3.5 px-4 capitalize text-xs font-medium text-slate-700">
                        {u.role === 'admin' ? 'Administrator' : u.role}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <span>{dept?.code ?? 'GEN'}</span>
                        {cls && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="font-medium text-slate-800">{cls.className}</span>
                          </>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {u.active ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                            <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Suspended</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onToggleUserActive(u.id)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          {u.active ? 'Suspend' : 'Restore'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Academics Tab (Departments, Classes, Subjects) */}
      {activeTab === 'academics' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Departments */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Departments</h2>
              <p className="text-xs text-slate-500 mt-0.5 mb-4">
                Academic divisions configured in DueMate
              </p>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {store.departments.map((d) => (
                  <div key={d.id} className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-900">{d.departmentName}</span>
                    <span className="text-xs font-mono text-indigo-700">{d.code}</span>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!deptName.trim() || !deptCode.trim()) return;
                onCreateDepartment(deptName.trim(), deptCode.trim().toUpperCase());
                setDeptName('');
                setDeptCode('');
              }}
              className="mt-5 pt-4 border-t border-slate-100 space-y-2.5"
            >
              <p className="text-xs font-medium text-slate-700">Add Department</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  placeholder="Department name"
                  className="flex-1 min-w-0 px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                <input
                  type="text"
                  value={deptCode}
                  onChange={(e) => setDeptCode(e.target.value)}
                  placeholder="Code"
                  className="w-20 px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Create Department</span>
              </button>
            </form>
          </section>

          {/* Classes */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Classes</h2>
              <p className="text-xs text-slate-500 mt-0.5 mb-4">
                Target student cohorts for assignments
              </p>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {store.classes.map((c) => {
                  const dept = store.departments.find((d) => d.id === c.departmentId);
                  return (
                    <div key={c.id} className="px-4 py-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{c.className}</p>
                        <p className="text-xs text-slate-500">
                          {dept?.code} · {c.semester}
                        </p>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-600">
                        {store.enrollments.filter((e) => e.classId === c.id).length} enrolled
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!clsName.trim() || !clsDeptId) return;
                onCreateClass(clsName.trim(), clsSem.trim(), clsDeptId);
                setClsName('');
              }}
              className="mt-5 pt-4 border-t border-slate-100 space-y-2.5"
            >
              <p className="text-xs font-medium text-slate-700">Add Class Cohort</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={clsName}
                  onChange={(e) => setClsName(e.target.value)}
                  placeholder="e.g. CSE-1A"
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                <input
                  type="text"
                  value={clsSem}
                  onChange={(e) => setClsSem(e.target.value)}
                  placeholder="Semester"
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
              <select
                value={clsDeptId}
                onChange={(e) => setClsDeptId(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                {store.departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.departmentName}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Create Class</span>
              </button>
            </form>
          </section>

          {/* Subjects & Staff Allocation */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Subjects & Faculty</h2>
              <p className="text-xs text-slate-500 mt-0.5 mb-4">
                Courses linked to classes and instructors
              </p>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-64 overflow-y-auto">
                {store.subjects.map((s) => {
                  const cls = store.classes.find((c) => c.id === s.classId);
                  const staff = store.users.find((u) => u.id === s.staffId);
                  return (
                    <div key={s.id} className="px-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 truncate">
                          {s.subjectName}
                        </span>
                        <span className="text-xs font-mono text-indigo-700 shrink-0">
                          {s.subjectCode}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {cls?.className} · {staff?.name}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!subName.trim() || !subCode.trim() || !subClassId || !subStaffId) return;
                onCreateSubject(
                  subName.trim(),
                  subCode.trim().toUpperCase(),
                  subClassId,
                  subStaffId
                );
                setSubName('');
                setSubCode('');
              }}
              className="mt-5 pt-4 border-t border-slate-100 space-y-2.5"
            >
              <p className="text-xs font-medium text-slate-700">Assign Subject</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="Subject name"
                  className="flex-1 min-w-0 px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                <input
                  type="text"
                  value={subCode}
                  onChange={(e) => setSubCode(e.target.value)}
                  placeholder="CS309"
                  className="w-20 px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={subClassId}
                  onChange={(e) => setSubClassId(e.target.value)}
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  {store.classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.className}
                    </option>
                  ))}
                </select>
                <select
                  value={subStaffId}
                  onChange={(e) => setSubStaffId(e.target.value)}
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  {staffUsers.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Subject</span>
              </button>
            </form>
          </section>
        </div>
      )}

      {/* Provision User Modal */}
      {showUserModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="provision-user-title"
        >
          <div
            className="fixed inset-0"
            onClick={() => setShowUserModal(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 id="provision-user-title" className="text-base font-semibold text-slate-900">
                Provision User Account
              </h2>
              <button
                type="button"
                onClick={() => setShowUserModal(false)}
                aria-label="Close modal"
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleProvisionUser} className="p-6 space-y-4">
              {uError && (
                <div className="px-3.5 py-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  {uError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                  placeholder="e.g. Priya Deshpande"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Institutional Email
                </label>
                <input
                  type="email"
                  value={uEmail}
                  onChange={(e) => setUEmail(e.target.value)}
                  placeholder="priya.d@college.edu"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Role</label>
                  <select
                    value={uRole}
                    onChange={(e) => setURole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <option value="student">Student</option>
                    <option value="staff">Staff</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Department
                  </label>
                  <select
                    value={uDeptId}
                    onChange={(e) => setUDeptId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    {store.departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {uRole === 'student' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Initial Class Enrollment
                  </label>
                  <select
                    value={uClassId}
                    onChange={(e) => setUClassId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    {store.classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.className} ({c.semester})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
