import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatusIndicator } from '../components/StatusIndicator';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useDueMate } from '../context/DueMateContext';
import { formatDeadline, getStudentAssignments } from '../utils/assignmentUtils';

export function StudentProgressPage() {
  const { store, currentUser } = useDueMate();

  const records = useMemo(() => {
    if (!currentUser) return [];
    return getStudentAssignments(store, currentUser.id);
  }, [store, currentUser]);

  const subjectChartData = useMemo(() => {
    const map = new Map<
      string,
      { code: string; name: string; completed: number; pending: number; overdue: number }
    >();

    for (const r of records) {
      const curr = map.get(r.assignment.subjectId) ?? {
        code: r.subjectCode,
        name: r.subjectName,
        completed: 0,
        pending: 0,
        overdue: 0,
      };
      if (r.status === 'completed') curr.completed++;
      else if (r.status === 'overdue') curr.overdue++;
      else curr.pending++;
      map.set(r.assignment.subjectId, curr);
    }

    return Array.from(map.values()).map((item) => {
      const total = item.completed + item.pending + item.overdue;
      const rate = total > 0 ? Math.round((item.completed / total) * 100) : 0;
      return { ...item, total, rate };
    });
  }, [records]);

  const total = records.length;
  const completedCount = records.filter((r) => r.status === 'completed').length;
  const overallRate = total > 0 ? Math.round((completedCount / total) * 1000) / 10 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#111C50]">Personal Progress Report</h2>
        <p className="text-sm text-slate-600 mt-1">
          Subject-by-subject assignment completion and submission timeline.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <h3 className="font-display text-sm font-semibold text-[#111C50] mb-1">
            Completion Breakdown by Subject
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Completed vs pending & overdue assignments per subject
          </p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="code" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="completed" name="Completed" fill="#16A34A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#6038E8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="overdue" name="Overdue" fill="#DC2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-[#111C50]">
                Overall Semester Rate
              </h3>
              <span className="font-mono tabular-nums text-lg font-bold text-[#6038E8]">
                {overallRate}%
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              {completedCount} of {total} total assignments completed
            </p>
            <ProgressBar value={completedCount} max={Math.max(1, total)} />

            <div className="mt-6 space-y-4">
              {subjectChartData.map((sub) => (
                <div key={sub.code}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-800">
                      {sub.code} · {sub.name}
                    </span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {sub.completed}/{sub.total} ({sub.rate}%)
                    </span>
                  </div>
                  <ProgressBar value={sub.completed} max={sub.total} size="sm" />
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-display text-sm font-semibold text-[#111C50]">
            Submission & Status Log
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {records.map((item) => (
            <div
              key={item.assignment.id}
              className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="text-sm font-semibold text-[#111C50]">{item.assignment.title}</p>
                <p className="text-xs text-slate-500">
                  {item.subjectCode} · Due {formatDeadline(item.assignment.dueAt)}
                </p>
              </div>
              <div className="flex items-center gap-4">
                {item.progress.completedAt && (
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    Completed {formatDeadline(item.progress.completedAt)}
                  </span>
                )}
                <StatusIndicator status={item.status} dueToday={item.dueToday} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
