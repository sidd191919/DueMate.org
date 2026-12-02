import { BookOpen, ClipboardList, GraduationCap, Plus, Search, ShieldCheck, Trash2, UserCheck, UserPlus, UserX, Users } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ColumnDef, DataTable } from '../components/ui/DataTable';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Pagination } from '../components/ui/Pagination';
import { Select } from '../components/ui/Select';
import { useDueMate } from '../context/DueMateContext';
import { ClassGroup, Subject, User, UserRole } from '../types/duemate';
import { formatDeadline, getAssignmentStatsForStaff } from '../utils/assignmentUtils';

export function AdminDashboardPage() {
  const { store } = useDueMate();

  const totalStudents = store.users.filter((u) => u.role === 'student').length;
  const totalStaff = store.users.filter((u) => u.role === 'staff').length;
  const totalClasses = store.classes.length;
  const totalAssignments = store.assignments.length;

  const classChartData = useMemo(() => {
    return store.classes.map((cls) => ({
      name: cls.className,
      students: store.enrollments.filter((e) => e.classId === cls.id).length,
      subjects: store.subjects.filter((s) => s.classId === cls.id).length,
      assignments: store.assignmentTargets.filter((t) => t.classId === cls.id).length,
    }));
  }, [store]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111C50]">
            Administrator Overview
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Monitor institutional user accounts, class cohorts, subjects, and assignment distribution.
          </p>
        </div>

        <Link to="/admin/users">
          <Button>
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Manage Users</span>
          </Button>
        </Link>
      </div>

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Students</p>
              <p className="text-2xl font-bold text-[#111C50] font-mono tabular-nums mt-2">
                {totalStudents}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-[#E9E5FF] text-[#6038E8]">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Enrolled across classes</p>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Staff</p>
              <p className="text-2xl font-bold text-[#111C50] font-mono tabular-nums mt-2">
                {totalStaff}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-slate-100 text-[#111C50]">
              <Users className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Active faculty members</p>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Classes</p>
              <p className="text-2xl font-bold text-[#6038E8] font-mono tabular-nums mt-2">
                {totalClasses}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">{store.departments.length} departments</p>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Assignments</p>
              <p className="text-2xl font-bold text-[#111C50] font-mono tabular-nums mt-2">
                {totalAssignments}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <ClipboardList className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">{store.subjects.length} active subjects</p>
        </Card>
      </div>

      {/* Recharts Class Workload */}
      <Card>
        <h3 className="font-display text-sm font-semibold text-[#111C50] mb-1">
          Class Enrollment & Assignment Load
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Students, subjects, and assignments per cohort
        </p>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={classChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="students" name="Students" fill="#111C50" radius={[4, 4, 0, 0]} />
              <Bar dataKey="subjects" name="Subjects" fill="#6038E8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="assignments" name="Assignments" fill="#A78BFA" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

export function AdminUsersPage() {
  const { store, createUser, updateUserRole, toggleUserActive, deleteUser } = useDueMate();
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [deptId, setDeptId] = useState(store.departments[0]?.id ?? '');
  const [classId, setClassId] = useState(store.classes[0]?.id ?? '');
  const [err, setErr] = useState('');

  const filtered = useMemo(() => {
    return store.users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (!`${u.name} ${u.email}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [store.users, roleFilter, search]);

  const PAGE_SIZE = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setErr('Name and institutional email are required.');
      return;
    }
    if (store.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      setErr('Email is already registered.');
      return;
    }
    createUser({
      name: name.trim(),
      email: email.trim(),
      role,
      departmentId: deptId,
      classId: role === 'student' ? classId : undefined,
    });
    setName('');
    setEmail('');
    setErr('');
    setModalOpen(false);
  };

  const columns: ColumnDef<User>[] = [
    {
      key: 'user',
      header: 'User',
      render: (u) => (
        <div>
          <p className="font-semibold text-[#111C50]">{u.name}</p>
          <p className="text-xs font-mono text-slate-500">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <select
          aria-label={`Change role for ${u.name}`}
          value={u.role}
          onChange={(e) => updateUserRole(u.id, e.target.value as UserRole)}
          className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#6038E8]"
        >
          <option value="student">Student</option>
          <option value="staff">Staff</option>
          <option value="admin">Administrator</option>
        </select>
      ),
    },
    {
      key: 'dept',
      header: 'Department · Class',
      render: (u) => {
        const dept = store.departments.find((d) => d.id === u.departmentId);
        const enr = store.enrollments.find((e) => e.studentId === u.id);
        const cls = enr ? store.classes.find((c) => c.id === enr.classId) : null;
        return (
          <span className="text-xs text-slate-600">
            {dept?.code ?? 'GEN'} {cls ? `· ${cls.className}` : ''}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Access',
      render: (u) =>
        u.active ? (
          <Badge variant="success" icon={<UserCheck className="w-3 h-3" />}>
            Active
          </Badge>
        ) : (
          <Badge variant="danger" icon={<UserX className="w-3 h-3" />}>
            Suspended
          </Badge>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (u) => (
        <div className="inline-flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => toggleUserActive(u.id)}>
            {u.active ? 'Suspend' : 'Restore'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(u)}>
            <Trash2 className="w-3.5 h-3.5 text-red-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111C50]">User Management</h2>
          <p className="text-sm text-slate-600 mt-1">
            Provision staff and student accounts, update roles, and control access.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          <span>Provision User</span>
        </Button>
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {(['all', 'student', 'staff', 'admin'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRoleFilter(r);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                  roleFilter === r
                    ? 'bg-white text-[#111C50] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r === 'admin' ? 'Admins' : r === 'all' ? 'All' : `${r}s`}
              </button>
            ))}
          </div>

          <div className="relative min-w-[230px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name or email..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6038E8]"
            />
          </div>
        </div>

        <DataTable columns={columns} data={paginated} keyExtractor={(u) => u.id} />

        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Provision New User"
        subtitle="Create an administrator-verified user account."
      >
        <form onSubmit={handleAddUser} className="space-y-4">
          {err && (
            <div className="px-3.5 py-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {err}
            </div>
          )}
          <Input label="Full Name" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              options={[
                { value: 'student', label: 'Student' },
                { value: 'staff', label: 'Staff' },
                { value: 'admin', label: 'Administrator' },
              ]}
            />
            <Select
              label="Department"
              value={deptId}
              onChange={(e) => setDeptId(e.target.value)}
              options={store.departments.map((d) => ({ value: d.id, label: d.code }))}
            />
          </div>
          {role === 'student' && (
            <Select
              label="Class Cohort"
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              options={store.classes.map((c) => ({
                value: c.id,
                label: `${c.className} (${c.semester})`,
              }))}
            />
          )}
          <div className="pt-2 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Account</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteUser(deleteTarget.id);
        }}
        title="Remove User Account?"
        description={`Remove ${deleteTarget?.name ?? ''} from DueMate?`}
        confirmLabel="Remove User"
        variant="danger"
      />
    </div>
  );
}

export function AdminClassesPage() {
  const { store, createClass, deleteClass } = useDueMate();
  const [className, setClassName] = useState('');
  const [semester, setSemester] = useState('Semester 1');
  const [deptId, setDeptId] = useState(store.departments[0]?.id ?? '');
  const [deleteTarget, setDeleteTarget] = useState<ClassGroup | null>(null);

  const columns: ColumnDef<ClassGroup>[] = [
    {
      key: 'name',
      header: 'Class Name',
      render: (c) => <span className="font-semibold text-[#111C50]">{c.className}</span>,
    },
    {
      key: 'semester',
      header: 'Semester',
      render: (c) => <span className="text-xs text-slate-600">{c.semester}</span>,
    },
    {
      key: 'dept',
      header: 'Department',
      render: (c) => {
        const d = store.departments.find((dep) => dep.id === c.departmentId);
        return <span className="text-xs text-slate-600">{d?.departmentName ?? 'General'}</span>;
      },
    },
    {
      key: 'students',
      header: 'Enrolled Students',
      render: (c) => (
        <span className="text-xs font-mono tabular-nums text-slate-700">
          {store.enrollments.filter((e) => e.classId === c.id).length}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (c) => (
        <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(c)}>
          <Trash2 className="w-3.5 h-3.5 text-red-600" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#111C50]">Class Management</h2>
        <p className="text-sm text-slate-600 mt-1">
          Configure academic cohorts and target classes for assignment distribution.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card padding="none" className="lg:col-span-8 overflow-hidden">
          <DataTable columns={columns} data={store.classes} keyExtractor={(c) => c.id} />
        </Card>

        <Card className="lg:col-span-4">
          <h3 className="font-display text-sm font-semibold text-[#111C50] mb-4">Add New Class</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!className.trim() || !deptId) return;
              createClass(className.trim(), semester.trim(), deptId);
              setClassName('');
            }}
            className="space-y-4"
          >
            <Input
              label="Class Name"
              required
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="e.g. CSE-1B"
            />
            <Input
              label="Semester"
              required
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            />
            <Select
              label="Department"
              value={deptId}
              onChange={(e) => setDeptId(e.target.value)}
              options={store.departments.map((d) => ({
                value: d.id,
                label: d.departmentName,
              }))}
            />
            <Button type="submit" className="w-full">
              <Plus className="w-4 h-4" />
              <span>Create Class</span>
            </Button>
          </form>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteClass(deleteTarget.id);
        }}
        title="Delete Class?"
        description={`Remove class ${deleteTarget?.className ?? ''}?`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}

export function AdminSubjectsPage() {
  const { store, createSubject, deleteSubject } = useDueMate();
  const staffList = store.users.filter((u) => u.role === 'staff' && u.active);

  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [classId, setClassId] = useState(store.classes[0]?.id ?? '');
  const [staffId, setStaffId] = useState(staffList[0]?.id ?? '');
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null);

  const columns: ColumnDef<Subject>[] = [
    {
      key: 'code',
      header: 'Code',
      render: (s) => <span className="font-mono font-semibold text-[#6038E8]">{s.subjectCode}</span>,
    },
    {
      key: 'name',
      header: 'Subject Name',
      render: (s) => <span className="font-semibold text-[#111C50]">{s.subjectName}</span>,
    },
    {
      key: 'class',
      header: 'Class',
      render: (s) => {
        const cls = store.classes.find((c) => c.id === s.classId);
        return <span className="text-xs text-slate-700">{cls?.className ?? '—'}</span>;
      },
    },
    {
      key: 'staff',
      header: 'Assigned Faculty',
      render: (s) => {
        const st = store.users.find((u) => u.id === s.staffId);
        return <span className="text-xs text-slate-600">{st?.name ?? 'Unassigned'}</span>;
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (s) => (
        <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(s)}>
          <Trash2 className="w-3.5 h-3.5 text-red-600" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#111C50]">Subject Management</h2>
        <p className="text-sm text-slate-600 mt-1">
          Map curriculum subjects to target classes and responsible staff members.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card padding="none" className="lg:col-span-8 overflow-hidden">
          <DataTable columns={columns} data={store.subjects} keyExtractor={(s) => s.id} />
        </Card>

        <Card className="lg:col-span-4">
          <h3 className="font-display text-sm font-semibold text-[#111C50] mb-4">
            <BookOpen className="w-4 h-4 inline mr-1.5 text-[#6038E8]" />
            Add Subject
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!subjectName.trim() || !subjectCode.trim()) return;
              createSubject(subjectName.trim(), subjectCode.trim().toUpperCase(), classId, staffId);
              setSubjectName('');
              setSubjectCode('');
            }}
            className="space-y-4"
          >
            <Input
              label="Subject Name"
              required
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              placeholder="e.g. Cloud Computing"
            />
            <Input
              label="Subject Code"
              required
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
              placeholder="e.g. CS308"
            />
            <Select
              label="Class"
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              options={store.classes.map((c) => ({ value: c.id, label: c.className }))}
            />
            <Select
              label="Assigned Staff"
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              options={staffList.map((st) => ({ value: st.id, label: st.name }))}
            />
            <Button type="submit" className="w-full">
              <Plus className="w-4 h-4" />
              <span>Add Subject</span>
            </Button>
          </form>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteSubject(deleteTarget.id);
        }}
        title="Remove Subject?"
        description={`Delete subject ${deleteTarget?.subjectCode ?? ''}?`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}

export function AdminAssignmentsPage() {
  const { store } = useDueMate();
  const [search, setSearch] = useState('');

  const allStats = useMemo(() => {
    const list = getAssignmentStatsForStaff(store);
    if (!search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter((s) =>
      `${s.assignment.title} ${s.subjectCode} ${s.className} ${s.staffName}`
        .toLowerCase()
        .includes(q)
    );
  }, [store, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111C50]">Campus Assignments</h2>
          <p className="text-sm text-slate-600 mt-1">
            Read-only institution audit of assignments across all staff and classes.
          </p>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assignments..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6038E8]"
          />
        </div>
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-6">Title</th>
                <th className="py-3 px-4">Subject · Class</th>
                <th className="py-3 px-4">Staff</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-6 text-right">Completion Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {allStats.map((s) => (
                <tr key={s.assignment.id}>
                  <td className="py-3.5 px-6 font-semibold text-[#111C50]">
                    {s.assignment.title}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <span className="font-mono text-[#6038E8] font-semibold mr-1">
                      {s.subjectCode}
                    </span>
                    · {s.className}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600">{s.staffName}</td>
                  <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-700">
                    {formatDeadline(s.assignment.dueAt)}
                  </td>
                  <td className="py-3.5 px-6 text-right text-xs font-mono tabular-nums font-semibold text-[#6038E8]">
                    {s.completedCount}/{s.totalStudents} ({s.completionRate}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
