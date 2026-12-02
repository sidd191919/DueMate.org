import { Calendar, CheckCircle2, FileText, LayoutList, RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DueMateStore, User } from '../types/duemate';
import {
  formatDeadline,
  formatRelativeDeadline,
  getStudentAssignments,
  StudentAssignmentRecord,
} from '../utils/assignmentUtils';
import { StatusIndicator } from './StatusIndicator';

export type StudentTab = 'dashboard' | 'assignments' | 'deadlines';
type StatusFilter = 'all' | 'due-today' | 'pending' | 'overdue' | 'completed';

interface StudentDashboardProps {
  store: DueMateStore;
  currentUser: User;
  activeTab: StudentTab;
  onChangeTab: (tab: StudentTab) => void;
  onToggleComplete: (assignmentId: string) => void;
  onSelectAssignment: (record: StudentAssignmentRecord) => void;
}

export function StudentDashboard({
  store,
  currentUser,
  activeTab,
  onChangeTab,
  onToggleComplete,
  onSelectAssignment,
}: StudentDashboardProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const records = useMemo(
    () => getStudentAssignments(store, currentUser.id),
    [store, currentUser.id]
  );

  const enrolledClasses = useMemo(() => {
    const classIds = new Set(
      store.enrollments.filter((e) => e.studentId === currentUser.id).map((e) => e.classId)
    );
    return store.classes.filter((c) => classIds.has(c.id));
  }, [store.enrollments, store.classes, currentUser.id]);

  const metrics = useMemo(() => {
    const total = records.length;
    const completed = records.filter((r) => r.status === 'completed').length;
    const overdue = records.filter((r) => r.status === 'overdue').length;
    const pending = records.filter((r) => r.status === 'pending').length;
    const dueToday = records.filter((r) => r.status === 'pending' && r.dueToday).length;
    const rate = total > 0 ? Math.round((completed / total) * 1000) / 10 : 0;
    return { total, completed, overdue, pending, dueToday, rate };
  }, [records]);

  const subjectOptions = useMemo(() => {
    const map = new Map<string, { code: string; name: string }>();
    for (const r of records) {
      map.set(r.assignment.subjectId, { code: r.subjectCode, name: r.subjectName });
    }
    return Array.from(map.entries()).map(([id, info]) => ({ id, ...info }));
  }, [records]);

  const subjectBreakdown = useMemo(() => {
    return subjectOptions.map((subj) => {
      const items = records.filter((r) => r.assignment.subjectId === subj.id);
      const done = items.filter((r) => r.status === 'completed').length;
      const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
      return { ...subj, total: items.length, done, pct };
    });
  }, [subjectOptions, records]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (statusFilter === 'due-today' && !(r.status === 'pending' && r.dueToday)) return false;
      if (statusFilter === 'pending' && r.status !== 'pending') return false;
      if (statusFilter === 'overdue' && r.status !== 'overdue') return false;
      if (statusFilter === 'completed' && r.status !== 'completed') return false;

      if (subjectFilter !== 'all' && r.assignment.subjectId !== subjectFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${r.assignment.title} ${r.subjectName} ${r.subjectCode} ${r.staffName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, statusFilter, subjectFilter, searchQuery]);

  const timelineGroups = useMemo(() => {
    return [
      {
        key: 'overdue',
        title: 'Overdue Action Needed',
        items: records.filter((r) => r.status === 'overdue'),
      },
      {
        key: 'today',
        title: 'Due Today',
        items: records.filter((r) => r.status === 'pending' && r.dueToday),
      },
      {
        key: 'upcoming',
        title: 'Upcoming Deadlines',
        items: records.filter((r) => r.status === 'pending' && !r.dueToday),
      },
      {
        key: 'completed',
        title: 'Completed Work',
        items: records.filter((r) => r.status === 'completed'),
      },
    ];
  }, [records]);

  const filterButtons: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: metrics.total },
    { id: 'due-today', label: 'Due Today', count: metrics.dueToday },
    { id: 'pending', label: 'Pending', count: metrics.pending },
    { id: 'overdue', label: 'Overdue', count: metrics.overdue },
    { id: 'completed', label: 'Completed', count: metrics.completed },
  ];

  return (
    <div className="space-y-6">
      {/* Contextual header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">
            Student Workspace · {enrolledClasses.map((c) => `${c.className} (${c.semester})`).join(', ') || 'Enrolled Courses'}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            {activeTab === 'deadlines'
              ? 'Deadline Schedule'
              : activeTab === 'assignments'
                ? 'My Assignments'
                : `Welcome back, ${currentUser.name.split(' ')[0]}`}
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onChangeTab('dashboard')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'dashboard'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Overview</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('deadlines')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'deadlines'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Timeline</span>
          </button>
        </div>
      </div>

      {/* KPI Strip on Dashboard view */}
      {activeTab === 'dashboard' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Total Assigned</p>
              <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
                {metrics.total}
              </p>
              <p className="text-xs text-slate-500 mt-1">Across {subjectOptions.length} subjects</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Pending</p>
              <p className="text-2xl font-bold text-amber-700 font-mono tabular-nums mt-1.5">
                {metrics.pending}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                {metrics.dueToday} due today
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Overdue</p>
              <p className="text-2xl font-bold text-red-700 font-mono tabular-nums mt-1.5">
                {metrics.overdue}
              </p>
              <p className="text-xs text-slate-500 mt-1">Past deadline</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Completed</p>
              <p className="text-2xl font-bold text-emerald-700 font-mono tabular-nums mt-1.5">
                {metrics.completed}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                {metrics.rate}% completion rate
              </p>
            </div>
          </div>

          {/* Personal Progress + Subject Completion Breakdown */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Semester Completion Progress</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Personal completion across enrolled coursework
                </p>
              </div>
              <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                {metrics.completed} / {metrics.total} completed ({metrics.rate}%)
              </p>
            </div>

            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                style={{ width: `${metrics.rate}%` }}
              />
            </div>

            {subjectBreakdown.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-6 pt-5 border-t border-slate-100">
                {subjectBreakdown.map((sub) => (
                  <div key={sub.id}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-800 truncate pr-2">
                        {sub.code} · {sub.name}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600 shrink-0">
                        {sub.done}/{sub.total}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                        style={{ width: `${sub.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Timeline View */}
      {activeTab === 'deadlines' ? (
        <div className="space-y-6">
          {timelineGroups.map((group) => (
            <section
              key={group.key}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <div className="px-6 py-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">{group.title}</h2>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {group.items.length} {group.items.length === 1 ? 'task' : 'tasks'}
                </span>
              </div>

              {group.items.length === 0 ? (
                <div className="px-6 py-8 text-xs text-slate-500">
                  No assignments in this stage.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {group.items.map((item) => (
                    <div
                      key={item.assignment.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectAssignment(item)}
                        className="text-left flex-1 min-w-0 focus-visible:outline-none"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                          <span className="font-mono font-medium text-indigo-700">
                            {item.subjectCode}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.subjectName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.staffName}</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 hover:text-indigo-700 transition-colors">
                          {item.assignment.title}
                        </p>
                      </button>

                      <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                        <div className="text-left sm:text-right">
                          <p className="text-xs font-mono tabular-nums text-slate-800">
                            {formatDeadline(item.assignment.dueAt)}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {item.status === 'completed'
                              ? 'Completed'
                              : formatRelativeDeadline(item.assignment.dueAt)}
                          </p>
                        </div>
                        <StatusIndicator status={item.status} dueToday={item.dueToday} />
                        <button
                          type="button"
                          onClick={() => onToggleComplete(item.assignment.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                            item.status === 'completed'
                              ? 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                              : 'bg-indigo-600 text-white hover:bg-indigo-700'
                          }`}
                        >
                          {item.status === 'completed' ? (
                            <>
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Undo</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Mark Done</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      ) : (
        /* Filterable Assignment List View */
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Segmented Filter Controls */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              {filterButtons.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setStatusFilter(btn.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === btn.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {btn.label}{' '}
                  <span className="font-mono tabular-nums text-slate-400 ml-1">
                    {btn.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <select
                aria-label="Filter by subject"
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                <option value="all">All Subjects</option>
                {subjectOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} — {s.name}
                  </option>
                ))}
              </select>

              <div className="relative min-w-[220px]">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search assignments..."
                  className="w-full pl-9 pr-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-sm font-semibold text-slate-900">No matching assignments</p>
              <p className="text-xs text-slate-500 mt-1">
                Try clearing your active status filter or search term.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setSubjectFilter('all');
                  setSearchQuery('');
                }}
                className="mt-4 px-4 py-2 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-3 px-6">Assignment</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredRecords.map((item) => (
                    <tr
                      key={item.assignment.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <button
                          type="button"
                          onClick={() => onSelectAssignment(item)}
                          className="text-left group focus-visible:outline-none"
                        >
                          <p className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                            {item.assignment.title}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                            <span>{item.staffName}</span>
                            {item.assignment.attachmentName && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 font-mono">
                                  <FileText className="w-3 h-3 text-slate-400" aria-hidden="true" />
                                  {item.assignment.attachmentName}
                                </span>
                              </>
                            )}
                          </div>
                        </button>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <p className="text-xs font-mono font-medium text-indigo-700">
                          {item.subjectCode}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 max-w-[180px] truncate">
                          {item.subjectName}
                        </p>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <p className="text-xs font-mono tabular-nums text-slate-800">
                          {formatDeadline(item.assignment.dueAt)}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.status === 'completed'
                            ? 'Submitted'
                            : formatRelativeDeadline(item.assignment.dueAt)}
                        </p>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <StatusIndicator status={item.status} dueToday={item.dueToday} />
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onToggleComplete(item.assignment.id)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                            item.status === 'completed'
                              ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                              : 'bg-indigo-600 text-white hover:bg-indigo-700'
                          }`}
                        >
                          {item.status === 'completed' ? (
                            <>
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Completed</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Mark Done</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
