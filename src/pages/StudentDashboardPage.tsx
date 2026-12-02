import { AlertCircle, ArrowRight, CheckCircle2, ClipboardList, Clock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { AssignmentDetailModal, AssignmentDetailViewData } from '../components/AssignmentDetailModal';
import { StatusIndicator } from '../components/StatusIndicator';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useDueMate } from '../context/DueMateContext';
import {
  formatDeadline,
  formatRelativeDeadline,
  getStudentAssignments,
  StudentAssignmentRecord,
} from '../utils/assignmentUtils';

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export function StudentDashboardPage() {
  const { store, currentUser, globalSearch, toggleAssignmentCompletion } = useDueMate();
  const [selectedDetail, setSelectedDetail] = useState<AssignmentDetailViewData | null>(null);

  const records = useMemo(() => {
    if (!currentUser) return [];
    const list = getStudentAssignments(store, currentUser.id);
    if (!globalSearch.trim()) return list;
    const q = globalSearch.trim().toLowerCase();
    return list.filter((r) =>
      `${r.assignment.title} ${r.subjectName} ${r.subjectCode} ${r.staffName}`
        .toLowerCase()
        .includes(q)
    );
  }, [store, currentUser, globalSearch]);

  const stats = useMemo(() => {
    const total = records.length;
    const completed = records.filter((r) => r.status === 'completed').length;
    const pending = records.filter((r) => r.status === 'pending').length;
    const overdue = records.filter((r) => r.status === 'overdue').length;
    const rate = total > 0 ? Math.round((completed / total) * 1000) / 10 : 0;
    return { total, completed, pending, overdue, rate };
  }, [records]);

  const upcomingDeadlines = useMemo(() => {
    return records
      .filter((r) => r.status !== 'completed')
      .slice(0, 4);
  }, [records]);

  const recentAssignments = useMemo(() => {
    return [...records]
      .sort(
        (a, b) =>
          new Date(b.assignment.createdAt).getTime() - new Date(a.assignment.createdAt).getTime()
      )
      .slice(0, 5);
  }, [records]);

  const chartData = useMemo(() => {
    return [
      { name: 'Completed', value: stats.completed, color: '#16A34A' },
      { name: 'Pending', value: stats.pending, color: '#6038E8' },
      { name: 'Overdue', value: stats.overdue, color: '#DC2626' },
    ].filter((d) => d.value > 0);
  }, [stats]);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const openDetail = (item: StudentAssignmentRecord) => {
    setSelectedDetail({
      id: item.assignment.id,
      title: item.assignment.title,
      description: item.assignment.description,
      additionalInstructions: item.assignment.additionalInstructions,
      subjectName: item.subjectName,
      subjectCode: item.subjectCode,
      className: item.className,
      staffName: item.staffName,
      createdAt: item.assignment.createdAt,
      dueAt: item.assignment.dueAt,
      attachmentName: item.assignment.attachmentName,
      status: item.status,
      dueToday: item.dueToday,
      completedAt: item.progress.completedAt,
    });
  };

  const firstName = currentUser?.name.split(' ')[0] ?? 'Student';

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-slate-500">{todayFormatted}</p>
          <h2 className="font-display text-2xl font-bold text-[#111C50] tracking-tight mt-1">
            {getGreeting()}, {firstName}. Here&apos;s your assignment overview.
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {stats.pending + stats.overdue === 0
              ? 'All assigned coursework is complete. Keep up the momentum.'
              : `You have ${stats.pending} pending and ${stats.overdue} overdue tasks across your enrolled subjects.`}
          </p>
        </div>

        <Link to="/student/assignments">
          <Button variant="primary" size="md">
            <span>View All Assignments</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Assignments</p>
              <p className="text-2xl font-bold text-[#111C50] font-mono tabular-nums mt-2">
                {stats.total}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-[#E9E5FF] text-[#6038E8]">
              <ClipboardList className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Published to your classes</p>
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500">Pending Assignments</p>
              <p className="text-2xl font-bold text-[#6038E8] font-mono tabular-nums mt-2">
                {stats.pending}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <Clock className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Active upcoming deadlines</p>
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500">Completed Assignments</p>
              <p className="text-2xl font-bold text-emerald-700 font-mono tabular-nums mt-2">
                {stats.completed}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
            {stats.rate}% completion rate
          </p>
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500">Overdue Assignments</p>
              <p className="text-2xl font-bold text-red-700 font-mono tabular-nums mt-2">
                {stats.overdue}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-red-50 text-red-600">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Requires immediate attention</p>
        </Card>
      </div>

      {/* Upcoming Deadlines + Assignment Progress Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Deadlines */}
        <Card padding="none" className="lg:col-span-7 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-semibold text-[#111C50]">
                Upcoming & Priority Deadlines
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Sorted chronologically by earliest due date
              </p>
            </div>
            <Link to="/calendar" className="text-xs font-medium text-[#6038E8] hover:underline">
              Open Calendar →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {upcomingDeadlines.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-medium text-slate-800">No pending deadlines</p>
                <p className="text-xs text-slate-500 mt-1">
                  Every assigned task has been marked completed.
                </p>
              </div>
            ) : (
              upcomingDeadlines.map((item) => {
                const isUrgent = item.status === 'overdue' || item.dueToday;
                return (
                  <div
                    key={item.assignment.id}
                    className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors hover:bg-slate-50 ${
                      isUrgent ? 'bg-amber-50/25' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openDetail(item)}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-[#6038E8]">
                          {item.subjectCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.subjectName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.staffName}</span>
                      </div>
                      <p className="text-sm font-semibold text-[#111C50] mt-1 hover:text-[#6038E8] transition-colors">
                        {item.assignment.title}
                      </p>
                    </button>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <div className="text-left sm:text-right">
                        <p className="text-xs font-mono tabular-nums text-slate-800">
                          {formatDeadline(item.assignment.dueAt)}
                        </p>
                        <p
                          className={`text-xs mt-0.5 font-medium ${
                            item.status === 'overdue'
                              ? 'text-red-600'
                              : item.dueToday
                                ? 'text-amber-700'
                                : 'text-slate-500'
                          }`}
                        >
                          {formatRelativeDeadline(item.assignment.dueAt)}
                        </p>
                      </div>
                      <StatusIndicator status={item.status} dueToday={item.dueToday} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* Assignment Progress + Recharts Status Distribution */}
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-[#111C50]">
                Assignment Progress
              </h3>
              <span className="text-xs font-mono tabular-nums font-semibold text-[#6038E8]">
                {stats.rate}%
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              {stats.completed} completed vs {stats.pending + stats.overdue} remaining
            </p>

            <ProgressBar value={stats.completed} max={Math.max(1, stats.total)} />

            <div className="h-48 mt-5">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={3}
                    >
                      {chartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No assignment data to chart
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-xs text-slate-500">Completed</p>
              <p className="text-sm font-bold font-mono tabular-nums text-emerald-700 mt-0.5">
                {stats.completed}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Pending</p>
              <p className="text-sm font-bold font-mono tabular-nums text-[#6038E8] mt-0.5">
                {stats.pending}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Overdue</p>
              <p className="text-sm font-bold font-mono tabular-nums text-red-600 mt-0.5">
                {stats.overdue}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Assignments Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-display text-sm font-semibold text-[#111C50]">
              Recent Assignments
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest coursework published to your enrolled classes
            </p>
          </div>
          <Link
            to="/student/assignments"
            className="text-xs font-medium text-[#6038E8] hover:underline"
          >
            See full list →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-6">Assignment Name</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {recentAssignments.map((item) => (
                <tr key={item.assignment.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-6 font-semibold text-[#111C50]">
                    {item.assignment.title}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                    <span className="font-mono font-medium text-[#6038E8] mr-1.5">
                      {item.subjectCode}
                    </span>
                    {item.subjectName}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-700 whitespace-nowrap">
                    {formatDeadline(item.assignment.dueAt)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusIndicator status={item.status} dueToday={item.dueToday} />
                  </td>
                  <td className="py-3.5 px-6 text-right whitespace-nowrap">
                    <Button size="sm" variant="outline" onClick={() => openDetail(item)}>
                      View Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <AssignmentDetailModal
        assignment={selectedDetail}
        onClose={() => setSelectedDetail(null)}
        canMarkComplete
        onConfirmToggleComplete={toggleAssignmentCompletion}
      />
    </div>
  );
}
