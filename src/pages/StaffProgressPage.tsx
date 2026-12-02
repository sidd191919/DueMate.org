import { BellRing } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { StatusIndicator } from '../components/StatusIndicator';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Select } from '../components/ui/Select';
import { useDueMate } from '../context/DueMateContext';
import {
  computeAssignmentStatus,
  formatDeadline,
  getAssignmentStatsForStaff,
  isDueToday,
} from '../utils/assignmentUtils';

export function StaffProgressPage() {
  const { store, currentUser, sendClassReminder } = useDueMate();
  const [searchParams] = useSearchParams();
  const initialAssignmentParam = searchParams.get('assignment') ?? '';

  const staffStats = useMemo(() => {
    if (!currentUser) return [];
    return getAssignmentStatsForStaff(store, currentUser.id).filter(
      (s) => s.assignment.publishState === 'published'
    );
  }, [store, currentUser]);

  const [selectedId, setSelectedId] = useState<string>(
    initialAssignmentParam || staffStats[0]?.assignment.id || ''
  );

  const activeStat = useMemo(() => {
    return staffStats.find((s) => s.assignment.id === selectedId) ?? staffStats[0] ?? null;
  }, [staffStats, selectedId]);

  const studentRows = useMemo(() => {
    if (!activeStat) return [];
    const enrolledIds = store.enrollments
      .filter((e) => e.classId === activeStat.classId)
      .map((e) => e.studentId);

    return enrolledIds
      .map((studentId) => {
        const student = store.users.find((u) => u.id === studentId);
        if (!student) return null;
        const progress = store.assignmentProgress.find(
          (p) => p.assignmentId === activeStat.assignment.id && p.studentId === studentId
        );
        const status = computeAssignmentStatus(activeStat.assignment.dueAt, progress);
        return {
          student,
          status,
          completedAt: progress?.completedAt ?? null,
        };
      })
      .filter((row): row is NonNullable<typeof row> => Boolean(row))
      .sort((a, b) => a.student.name.localeCompare(b.student.name));
  }, [activeStat, store.enrollments, store.users, store.assignmentProgress]);

  const completedStudents = studentRows.filter((r) => r.status === 'completed');
  const incompleteStudents = studentRows.filter((r) => r.status !== 'completed');

  const chartData = activeStat
    ? [
        { name: 'Completed', value: activeStat.completedCount, color: '#16A34A' },
        { name: 'Pending', value: activeStat.pendingCount, color: '#6038E8' },
        { name: 'Overdue', value: activeStat.overdueCount, color: '#DC2626' },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111C50]">
            Individual Assignment Progress
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Inspect which students have completed an assignment and nudge remaining students.
          </p>
        </div>

        <div className="w-full sm:w-80">
          <Select
            label="Select Published Assignment"
            value={activeStat?.assignment.id ?? ''}
            onChange={(e) => setSelectedId(e.target.value)}
            options={staffStats.map((s) => ({
              value: s.assignment.id,
              label: `${s.className} · ${s.assignment.title}`,
            }))}
          />
        </div>
      </div>

      {activeStat ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-[#6038E8]">
                    {activeStat.subjectCode} · {activeStat.className}
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    Due {formatDeadline(activeStat.assignment.dueAt)}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#111C50] mt-1.5">
                  {activeStat.assignment.title}
                </h3>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-700">Class Completion Rate</span>
                    <span className="font-mono tabular-nums font-semibold text-[#111C50]">
                      {activeStat.completedCount} of {activeStat.totalStudents} students (
                      {activeStat.completionRate}%)
                    </span>
                  </div>
                  <ProgressBar value={activeStat.completionRate} />
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-6 text-xs">
                  <span>
                    <strong className="font-mono text-emerald-700">
                      {completedStudents.length}
                    </strong>{' '}
                    completed
                  </span>
                  <span>
                    <strong className="font-mono text-amber-700">
                      {incompleteStudents.length}
                    </strong>{' '}
                    not completed
                  </span>
                </div>

                {incompleteStudents.length > 0 && (
                  <Button
                    size="sm"
                    onClick={() =>
                      sendClassReminder(activeStat.assignment.id, activeStat.classId)
                    }
                  >
                    <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Send Reminder to Pending</span>
                  </Button>
                )}
              </div>
            </Card>

            <Card className="lg:col-span-5">
              <h3 className="font-display text-sm font-semibold text-[#111C50] mb-2">
                Student Status Split
              </h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={68}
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
              </div>
            </Card>
          </div>

          {/* Two lists: Not Completed vs Completed Students */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card padding="none" className="overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-[#111C50]">
                  Not Completed ({incompleteStudents.length})
                </h3>
                <span className="text-xs text-slate-500">Pending & Overdue</span>
              </div>
              <div className="divide-y divide-slate-100">
                {incompleteStudents.length === 0 ? (
                  <p className="px-6 py-10 text-center text-xs text-slate-500">
                    Every student in {activeStat.className} has completed this assignment.
                  </p>
                ) : (
                  incompleteStudents.map((row) => (
                    <div
                      key={row.student.id}
                      className="px-6 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#111C50]">{row.student.name}</p>
                        <p className="text-xs font-mono text-slate-500">{row.student.email}</p>
                      </div>
                      <StatusIndicator
                        status={row.status}
                        dueToday={isDueToday(activeStat.assignment.dueAt)}
                      />
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card padding="none" className="overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-[#111C50]">
                  Completed ({completedStudents.length})
                </h3>
                <span className="text-xs text-slate-500">With completion timestamp</span>
              </div>
              <div className="divide-y divide-slate-100">
                {completedStudents.length === 0 ? (
                  <p className="px-6 py-10 text-center text-xs text-slate-500">
                    No students have marked this assignment completed yet.
                  </p>
                ) : (
                  completedStudents.map((row) => (
                    <div
                      key={row.student.id}
                      className="px-6 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#111C50]">{row.student.name}</p>
                        <p className="text-xs font-mono text-slate-500">{row.student.email}</p>
                      </div>
                      <div className="text-right">
                        <StatusIndicator status="completed" />
                        {row.completedAt && (
                          <p className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
                            {formatDeadline(row.completedAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </>
      ) : (
        <Card className="py-12 text-center">
          <p className="text-sm font-semibold text-[#111C50]">No published assignments yet</p>
          <p className="text-xs text-slate-500 mt-1">
            Publish an assignment to monitor class completion progress.
          </p>
        </Card>
      )}
    </div>
  );
}
