import { BarChart3, CheckCircle2, ClipboardList, Clock, Eye, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
import { ProgressBar } from '../components/ui/ProgressBar';
import { useDueMate } from '../context/DueMateContext';
import { AssignmentCompletionStats, formatDeadline, getAssignmentStatsForStaff } from '../utils/assignmentUtils';

export function StaffDashboardPage() {
  const { store, currentUser, deleteAssignment } = useDueMate();
  const navigate = useNavigate();

  const [deleteTarget, setDeleteTarget] = useState<AssignmentCompletionStats | null>(null);

  const staffSubjects = useMemo(() => {
    if (!currentUser) return [];
    return store.subjects.filter((s) => s.staffId === currentUser.id);
  }, [store.subjects, currentUser]);

  const allStaffStats = useMemo(() => {
    if (!currentUser) return [];
    return getAssignmentStatsForStaff(store, currentUser.id);
  }, [store, currentUser]);

  const publishedStats = useMemo(
    () => allStaffStats.filter((s) => s.assignment.publishState === 'published'),
    [allStaffStats]
  );

  const metrics = useMemo(() => {
    const totalCreated = allStaffStats.length;
    const activeCount = publishedStats.filter((s) => !s.isDeadlinePassed).length;

    const classIds = new Set(staffSubjects.map((s) => s.classId));
    const uniqueStudents = new Set(
      store.enrollments.filter((e) => classIds.has(e.classId)).map((e) => e.studentId)
    );

    const pendingCompletions = publishedStats.reduce(
      (acc, s) => acc + s.pendingCount + s.overdueCount,
      0
    );

    return {
      totalCreated,
      activeCount,
      totalStudents: uniqueStudents.size,
      pendingCompletions,
    };
  }, [allStaffStats.length, publishedStats, staffSubjects, store.enrollments]);

  const chartData = useMemo(() => {
    return publishedStats.map((stat) => ({
      name: stat.assignment.title.length > 20
        ? `${stat.assignment.title.slice(0, 18)}…`
        : stat.assignment.title,
      completed: stat.completedCount,
      remaining: stat.pendingCount + stat.overdueCount,
      rate: stat.completionRate,
    }));
  }, [publishedStats]);

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">
            Assigned Subjects:{' '}
            {staffSubjects.map((s) => `${s.subjectCode} (${s.subjectName})`).join(' · ') ||
              'No subjects assigned'}
          </p>
          <h2 className="font-display text-2xl font-bold text-[#111C50] tracking-tight mt-1">
            Welcome, {currentUser?.name}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Manage published coursework, deadlines, and student completion rates across your classes.
          </p>
        </div>

        <Link to="/staff/assignments/new">
          <Button variant="primary" size="md">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create Assignment</span>
          </Button>
        </Link>
      </div>

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Assignments Created</p>
              <p className="text-2xl font-bold text-[#111C50] font-mono tabular-nums mt-2">
                {metrics.totalCreated}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-[#E9E5FF] text-[#6038E8]">
              <ClipboardList className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {allStaffStats.filter((s) => s.assignment.publishState === 'draft').length} saved drafts
          </p>
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500">Active Assignments</p>
              <p className="text-2xl font-bold text-[#6038E8] font-mono tabular-nums mt-2">
                {metrics.activeCount}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Open before due date</p>
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Students</p>
              <p className="text-2xl font-bold text-[#111C50] font-mono tabular-nums mt-2">
                {metrics.totalStudents}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-slate-100 text-[#111C50]">
              <Users className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Across your assigned classes</p>
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500">Pending Completions</p>
              <p className="text-2xl font-bold text-amber-700 font-mono tabular-nums mt-2">
                {metrics.pendingCompletions}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <Clock className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Student tasks remaining</p>
        </Card>
      </div>

      {/* Completion Rate Chart */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-display text-sm font-semibold text-[#111C50]">
              Completion Monitoring Across Assignments
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Completed vs remaining student submissions per published assignment
            </p>
          </div>
          <Link
            to="/staff/progress"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#6038E8] hover:underline"
          >
            <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Inspect Student Details →</span>
          </Link>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="completed" name="Completed Students" fill="#6038E8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="remaining" name="Not Completed" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Assignment Overview Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-display text-sm font-semibold text-[#111C50]">
              Assignment Overview
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time completion statistics for all owned assignments
            </p>
          </div>
          <Link
            to="/staff/assignments"
            className="text-xs font-medium text-[#6038E8] hover:underline"
          >
            Manage All →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-6">Assignment Title</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Assigned Class</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Completed</th>
                <th className="py-3 px-4">Pending</th>
                <th className="py-3 px-4">Completion %</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {allStaffStats.map((stat) => (
                <tr key={stat.assignment.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#111C50]">{stat.assignment.title}</span>
                      {stat.assignment.publishState === 'draft' && (
                        <Badge variant="neutral">Draft</Badge>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                    <span className="font-mono font-semibold text-[#6038E8] mr-1">
                      {stat.subjectCode}
                    </span>
                    <span className="text-slate-600">{stat.subjectName}</span>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                    {stat.className}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-700 whitespace-nowrap">
                    {formatDeadline(stat.assignment.dueAt)}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-emerald-700 font-semibold">
                    {stat.completedCount}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-amber-700 font-semibold">
                    {stat.pendingCount + stat.overdueCount}
                  </td>
                  <td className="py-3.5 px-4 min-w-[140px]">
                    <div className="flex items-center gap-2.5">
                      <div className="flex-1">
                        <ProgressBar value={stat.completionRate} size="sm" />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-700 w-11 text-right">
                        {stat.completionRate}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-6 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/staff/progress?assignment=${stat.assignment.id}`)}
                        title="Monitor student progress"
                        className="p-1.5 text-slate-500 hover:text-[#6038E8] hover:bg-[#E9E5FF]/50 rounded-md transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/staff/assignments/${stat.assignment.id}/edit`)}
                        title="Edit assignment"
                        className="p-1.5 text-slate-500 hover:text-[#111C50] hover:bg-slate-100 rounded-md transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(stat)}
                        title="Delete assignment"
                        className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteAssignment(deleteTarget.assignment.id);
        }}
        title="Delete Assignment?"
        description={`This will permanently remove "${deleteTarget?.assignment.title ?? ''}" and all associated student progress records.`}
        confirmLabel="Delete Assignment"
        variant="danger"
      />
    </div>
  );
}
