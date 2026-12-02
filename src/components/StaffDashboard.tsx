import { BellRing, Pencil, Plus, Search, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Assignment, DueMateStore, User } from '../types/duemate';
import {
  computeAssignmentStatus,
  formatDeadline,
  getAssignmentStatsForStaff,
  isDueToday,
} from '../utils/assignmentUtils';
import { StatusIndicator } from './StatusIndicator';

export type StaffTab = 'dashboard' | 'progress' | 'assignments';

interface StaffDashboardProps {
  store: DueMateStore;
  currentUser: User;
  activeTab: StaffTab;
  onChangeTab: (tab: StaffTab) => void;
  onOpenCreateModal: () => void;
  onOpenEditModal: (assignment: Assignment) => void;
  onSelectAssignmentId: (assignmentId: string) => void;
  onSendReminder: (assignmentId: string, classId: string) => void;
}

export function StaffDashboard({
  store,
  currentUser,
  activeTab,
  onChangeTab,
  onOpenCreateModal,
  onOpenEditModal,
  onSelectAssignmentId,
  onSendReminder,
}: StaffDashboardProps) {
  const staffSubjects = useMemo(
    () => store.subjects.filter((s) => s.staffId === currentUser.id),
    [store.subjects, currentUser.id]
  );

  const assignedClasses = useMemo(() => {
    const classIds = new Set(staffSubjects.map((s) => s.classId));
    return store.classes.filter((c) => classIds.has(c.id));
  }, [staffSubjects, store.classes]);

  const assignmentStats = useMemo(
    () => getAssignmentStatsForStaff(store, currentUser.id),
    [store, currentUser.id]
  );

  const [selectedClassId, setSelectedClassId] = useState<string>(
    assignedClasses[0]?.id ?? store.classes[0]?.id ?? ''
  );
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>(
    assignmentStats[0]?.assignment.id ?? ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [remindedIds, setRemindedIds] = useState<Record<string, boolean>>({});

  const effectiveClassId =
    assignedClasses.some((c) => c.id === selectedClassId)
      ? selectedClassId
      : assignedClasses[0]?.id ?? '';

  const classAssignments = useMemo(
    () => assignmentStats.filter((stat) => stat.classId === effectiveClassId),
    [assignmentStats, effectiveClassId]
  );

  const inspectedStat = useMemo(() => {
    return (
      classAssignments.find((s) => s.assignment.id === selectedAssignmentId) ??
      classAssignments[0] ??
      null
    );
  }, [classAssignments, selectedAssignmentId]);

  const studentProgressRows = useMemo(() => {
    if (!inspectedStat) return [];
    const enrolledIds = store.enrollments
      .filter((e) => e.classId === inspectedStat.classId)
      .map((e) => e.studentId);

    return enrolledIds
      .map((studentId) => {
        const student = store.users.find((u) => u.id === studentId);
        if (!student) return null;
        const progress = store.assignmentProgress.find(
          (p) => p.assignmentId === inspectedStat.assignment.id && p.studentId === studentId
        );
        const status = computeAssignmentStatus(inspectedStat.assignment.dueAt, progress);
        return {
          student,
          status,
          completedAt: progress?.completedAt ?? null,
        };
      })
      .filter((row): row is NonNullable<typeof row> => Boolean(row))
      .sort((a, b) => a.student.name.localeCompare(b.student.name));
  }, [inspectedStat, store.enrollments, store.users, store.assignmentProgress]);

  const overallMetrics = useMemo(() => {
    const totalPublished = assignmentStats.length;
    const totalTracked = assignmentStats.reduce((acc, s) => acc + s.totalStudents, 0);
    const totalCompleted = assignmentStats.reduce((acc, s) => acc + s.completedCount, 0);
    const totalPendingOrOverdue = totalTracked - totalCompleted;
    const avgRate =
      totalTracked > 0 ? Math.round((totalCompleted / totalTracked) * 1000) / 10 : 0;
    return {
      totalPublished,
      assignedClassCount: assignedClasses.length,
      avgRate,
      totalPendingOrOverdue,
    };
  }, [assignmentStats, assignedClasses.length]);

  const filteredAssignments = useMemo(() => {
    return assignmentStats.filter((stat) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.trim().toLowerCase();
      return `${stat.assignment.title} ${stat.subjectCode} ${stat.subjectName} ${stat.className}`
        .toLowerCase()
        .includes(q);
    });
  }, [assignmentStats, searchQuery]);

  const triggerReminder = (assignmentId: string, classId: string) => {
    onSendReminder(assignmentId, classId);
    setRemindedIds((prev) => ({ ...prev, [assignmentId]: true }));
    setTimeout(() => {
      setRemindedIds((prev) => ({ ...prev, [assignmentId]: false }));
    }, 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">
            Staff Portal · {staffSubjects.length} Assigned Subjects ·{' '}
            {assignedClasses.map((c) => c.className).join(', ')}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            {activeTab === 'progress'
              ? 'Class Completion Monitor'
              : activeTab === 'assignments'
                ? 'Published Assignments'
                : 'Staff Teaching Dashboard'}
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Publish Assignment</span>
        </button>
      </div>

      {/* Staff KPI Strip */}
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Published Assignments</p>
            <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
              {overallMetrics.totalPublished}
            </p>
            <p className="text-xs text-slate-500 mt-1">Active coursework</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Assigned Classes</p>
            <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
              {overallMetrics.assignedClassCount}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {assignedClasses.map((c) => c.className).join(' · ') || 'None'}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Avg. Completion Rate</p>
            <p className="text-2xl font-bold text-indigo-700 font-mono tabular-nums mt-1.5">
              {overallMetrics.avgRate}%
            </p>
            <p className="text-xs text-slate-500 mt-1">Across all submissions</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Pending Student Tasks</p>
            <p className="text-2xl font-bold text-amber-700 font-mono tabular-nums mt-1.5">
              {overallMetrics.totalPendingOrOverdue}
            </p>
            <p className="text-xs text-slate-500 mt-1">Awaiting completion</p>
          </div>
        </div>
      )}

      {/* Class Progress Inspector */}
      {(activeTab === 'dashboard' || activeTab === 'progress') && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Class Progress & Completion Breakdown
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select a class and assignment to inspect individual student completion status
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              {assignedClasses.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setSelectedClassId(cls.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    effectiveClassId === cls.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cls.className}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            {/* Assignment completion selector list */}
            <div className="lg:col-span-5 divide-y divide-slate-100">
              {classAssignments.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm font-medium text-slate-800">No assignments for this class</p>
                  <button
                    type="button"
                    onClick={onOpenCreateModal}
                    className="mt-3 text-xs font-medium text-indigo-700 hover:underline"
                  >
                    Publish first assignment
                  </button>
                </div>
              ) : (
                classAssignments.map((stat) => {
                  const active = inspectedStat?.assignment.id === stat.assignment.id;
                  return (
                    <button
                      key={stat.assignment.id}
                      type="button"
                      onClick={() => setSelectedAssignmentId(stat.assignment.id)}
                      className={`w-full text-left px-6 py-4 transition-colors ${
                        active ? 'bg-indigo-50/60' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                        <span className="font-mono font-medium text-indigo-700">
                          {stat.subjectCode}
                        </span>
                        <span className="font-mono tabular-nums">
                          {stat.completedCount} / {stat.totalStudents} completed ·{' '}
                          {stat.completionRate}%
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">
                        {stat.assignment.title}
                      </p>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                          style={{ width: `${stat.completionRate}%` }}
                        />
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Individual Student Progress Detail */}
            <div className="lg:col-span-7 p-6">
              {inspectedStat ? (
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{inspectedStat.className}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          Due {formatDeadline(inspectedStat.assignment.dueAt)}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-900 mt-1">
                        {inspectedStat.assignment.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 font-mono tabular-nums">
                        {inspectedStat.completedCount} completed ·{' '}
                        {inspectedStat.pendingCount + inspectedStat.overdueCount} remaining ·{' '}
                        {inspectedStat.completionRate}% completion rate
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenEditModal(inspectedStat.assignment)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit Deadline</span>
                      </button>
                      {inspectedStat.pendingCount + inspectedStat.overdueCount > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            triggerReminder(inspectedStat.assignment.id, inspectedStat.classId)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                        >
                          <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {remindedIds[inspectedStat.assignment.id]
                              ? 'Reminder Sent'
                              : 'Send Reminder'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="text-xs font-medium text-slate-500 border-b border-slate-100">
                          <th className="py-2.5 pr-4">Student</th>
                          <th className="py-2.5 px-4">Status</th>
                          <th className="py-2.5 pl-4 text-right">Completed At</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {studentProgressRows.map((row) => (
                          <tr key={row.student.id}>
                            <td className="py-3 pr-4">
                              <p className="text-sm font-medium text-slate-900">
                                {row.student.name}
                              </p>
                              <p className="text-xs font-mono text-slate-500">{row.student.email}</p>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <StatusIndicator
                                status={row.status}
                                dueToday={isDueToday(inspectedStat.assignment.dueAt)}
                              />
                            </td>
                            <td className="py-3 pl-4 text-right whitespace-nowrap text-xs font-mono tabular-nums text-slate-600">
                              {row.completedAt ? formatDeadline(row.completedAt) : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-slate-500">
                  Select an assignment on the left to inspect student completion records.
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Published Assignments Management Table */}
      {(activeTab === 'dashboard' || activeTab === 'assignments') && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900">
                All Published Assignments
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative min-w-[230px]">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by title or class..."
                  className="w-full pl-9 pr-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
              {activeTab === 'dashboard' && (
                <button
                  type="button"
                  onClick={() => onChangeTab('assignments')}
                  className="text-xs font-medium text-indigo-700 hover:text-indigo-800 whitespace-nowrap shrink-0"
                >
                  Full view →
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-6">Assignment</th>
                  <th className="py-3 px-4">Target Class</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Completion</th>
                  <th className="py-3 px-6 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredAssignments.map((stat) => (
                  <tr key={stat.assignment.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6">
                      <button
                        type="button"
                        onClick={() => onSelectAssignmentId(stat.assignment.id)}
                        className="text-left group focus-visible:outline-none"
                      >
                        <p className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                          {stat.assignment.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          <span className="font-mono text-indigo-700">{stat.subjectCode}</span> ·{' '}
                          {stat.subjectName}
                        </p>
                      </button>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap text-xs font-medium text-slate-700">
                      {stat.className}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <p className="text-xs font-mono tabular-nums text-slate-800">
                        {formatDeadline(stat.assignment.dueAt)}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {stat.isDeadlinePassed ? 'Deadline passed' : 'Active window'}
                      </p>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 rounded-full"
                            style={{ width: `${stat.completionRate}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-700">
                          {stat.completedCount}/{stat.totalStudents} ({stat.completionRate}%)
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenEditModal(stat.assignment)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
