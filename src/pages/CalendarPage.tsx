import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AssignmentDetailModal, AssignmentDetailViewData } from '../components/AssignmentDetailModal';
import { StatusIndicator } from '../components/StatusIndicator';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useDueMate } from '../context/DueMateContext';
import { ComputedAssignmentStatus } from '../types/duemate';
import {
  computeAssignmentStatus,
  formatDeadline,
  getStudentAssignments,
  isDueToday,
} from '../utils/assignmentUtils';

interface CalendarAssignmentEntry {
  id: string;
  title: string;
  description: string;
  additionalInstructions?: string;
  subjectName: string;
  subjectCode: string;
  className: string;
  staffName: string;
  createdAt: string;
  dueAt: string;
  attachmentName?: string;
  status: ComputedAssignmentStatus;
  dueToday: boolean;
  completedAt?: string | null;
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function CalendarPage() {
  const { store, currentUser, toggleAssignmentCompletion } = useDueMate();
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [selectedDetail, setSelectedDetail] = useState<AssignmentDetailViewData | null>(null);

  const entries: CalendarAssignmentEntry[] = useMemo(() => {
    if (!currentUser) return [];

    if (currentUser.role === 'student') {
      return getStudentAssignments(store, currentUser.id).map((r) => ({
        id: r.assignment.id,
        title: r.assignment.title,
        description: r.assignment.description,
        additionalInstructions: r.assignment.additionalInstructions,
        subjectName: r.subjectName,
        subjectCode: r.subjectCode,
        className: r.className,
        staffName: r.staffName,
        createdAt: r.assignment.createdAt,
        dueAt: r.assignment.dueAt,
        attachmentName: r.assignment.attachmentName,
        status: r.status,
        dueToday: r.dueToday,
        completedAt: r.progress.completedAt,
      }));
    }

    const relevantAssignments =
      currentUser.role === 'staff'
        ? store.assignments.filter(
            (a) => a.staffId === currentUser.id && a.publishState === 'published'
          )
        : store.assignments.filter((a) => a.publishState === 'published');

    return relevantAssignments.map((a) => {
      const subject = store.subjects.find((s) => s.id === a.subjectId);
      const target = store.assignmentTargets.find((t) => t.assignmentId === a.id);
      const cls = store.classes.find((c) => c.id === target?.classId);
      const staff = store.users.find((u) => u.id === a.staffId);
      return {
        id: a.id,
        title: a.title,
        description: a.description,
        additionalInstructions: a.additionalInstructions,
        subjectName: subject?.subjectName ?? 'Subject',
        subjectCode: subject?.subjectCode ?? 'SUB',
        className: cls?.className ?? 'Class',
        staffName: staff?.name ?? 'Faculty',
        createdAt: a.createdAt,
        dueAt: a.dueAt,
        attachmentName: a.attachmentName,
        status: computeAssignmentStatus(a.dueAt),
        dueToday: isDueToday(a.dueAt),
      };
    });
  }, [store, currentUser]);

  const monthDays = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 35 }, (_, idx) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + idx);
      return d;
    });
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const start = new Date(cursorDate);
    start.setDate(cursorDate.getDate() - cursorDate.getDay());
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(start);
      d.setDate(start.getDate() + idx);
      return d;
    });
  }, [cursorDate]);

  const upcomingList = useMemo(() => {
    return [...entries]
      .filter((e) => e.status !== 'completed')
      .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
      .slice(0, 6);
  }, [entries]);

  const shiftPeriod = (direction: -1 | 1) => {
    setCursorDate((prev) => {
      const next = new Date(prev);
      if (viewMode === 'month') next.setMonth(prev.getMonth() + direction);
      else next.setDate(prev.getDate() + direction * 7);
      return next;
    });
  };

  const entryPillStyle = (entry: CalendarAssignmentEntry) => {
    if (entry.status === 'completed') {
      return 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100';
    }
    if (entry.status === 'overdue') {
      return 'bg-red-50 text-red-800 border-red-200 hover:bg-red-100';
    }
    if (entry.dueToday) {
      return 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100';
    }
    return 'bg-[#E9E5FF] text-[#111C50] border-[#6038E8]/25 hover:bg-[#E9E5FF]/80';
  };

  const periodTitle =
    viewMode === 'month'
      ? cursorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : `Week of ${weekDays[0].toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })} – ${weekDays[6].toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })}`;

  const today = new Date();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111C50]">Assignment Calendar</h2>
          <p className="text-sm text-slate-600 mt-1">
            Visualize deadlines across the month or week and click any task for details.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                viewMode === 'month'
                  ? 'bg-white text-[#111C50] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                viewMode === 'week'
                  ? 'bg-white text-[#111C50] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Weekly
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <Card padding="none" className="xl:col-span-9 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h3 className="font-display text-base font-semibold text-[#111C50]">
                {periodTitle}
              </h3>
              <Button size="sm" variant="outline" onClick={() => setCursorDate(new Date())}>
                Today
              </Button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => shiftPeriod(-1)}
                aria-label="Previous period"
                className="p-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => shiftPeriod(1)}
                aria-label="Next period"
                className="p-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/70">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div
                key={day}
                className="py-2.5 px-2 text-center text-xs font-medium text-slate-500"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          {viewMode === 'month' ? (
            <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
              {monthDays.map((day) => {
                const inMonth = day.getMonth() === cursorDate.getMonth();
                const isToday = sameDay(day, today);
                const dayEntries = entries.filter((e) => sameDay(new Date(e.dueAt), day));

                return (
                  <div
                    key={day.toISOString()}
                    className={`min-h-[112px] p-2 flex flex-col gap-1 ${
                      inMonth ? 'bg-white' : 'bg-slate-50/60'
                    }`}
                  >
                    <span
                      className={`text-xs font-mono tabular-nums self-end px-1.5 py-0.5 rounded-md ${
                        isToday
                          ? 'bg-[#6038E8] text-white font-semibold'
                          : inMonth
                            ? 'text-slate-700'
                            : 'text-slate-400'
                      }`}
                    >
                      {day.getDate()}
                    </span>

                    <div className="space-y-1">
                      {dayEntries.map((entry) => (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => setSelectedDetail(entry)}
                          className={`w-full text-left px-1.5 py-1 text-[11px] font-medium border rounded transition-colors truncate ${entryPillStyle(
                            entry
                          )}`}
                          title={`${entry.subjectCode}: ${entry.title}`}
                        >
                          <span className="font-mono mr-1">{entry.subjectCode}</span>
                          {entry.title}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-7 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
              {weekDays.map((day) => {
                const isToday = sameDay(day, today);
                const dayEntries = entries.filter((e) => sameDay(new Date(e.dueAt), day));
                return (
                  <div key={day.toISOString()} className="min-h-[240px] p-3 space-y-2 bg-white">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="text-xs font-medium text-slate-500">
                        {day.toLocaleDateString('en-US', { weekday: 'short' })}
                      </span>
                      <span
                        className={`text-xs font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                          isToday ? 'bg-[#6038E8] text-white font-semibold' : 'text-slate-800'
                        }`}
                      >
                        {day.getDate()}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {dayEntries.length === 0 ? (
                        <p className="text-[11px] text-slate-400 pt-2">No deadlines</p>
                      ) : (
                        dayEntries.map((entry) => (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() => setSelectedDetail(entry)}
                            className={`w-full text-left p-2 text-xs border rounded-lg transition-colors ${entryPillStyle(
                              entry
                            )}`}
                          >
                            <p className="font-mono text-[10px] font-semibold">
                              {entry.subjectCode}
                            </p>
                            <p className="font-semibold line-clamp-2 mt-0.5">{entry.title}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Upcoming Assignments Sidebar */}
        <Card padding="none" className="xl:col-span-3 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="font-display text-sm font-semibold text-[#111C50]">
              Upcoming Assignments
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Color-coded deadline queue</p>
          </div>

          <div className="divide-y divide-slate-100">
            {upcomingList.length === 0 ? (
              <p className="px-5 py-10 text-center text-xs text-slate-500">
                No upcoming deadlines scheduled.
              </p>
            ) : (
              upcomingList.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedDetail(item)}
                  className="w-full text-left px-5 py-3.5 hover:bg-slate-50 transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-[#6038E8]">
                      {item.subjectCode}
                    </span>
                    <StatusIndicator status={item.status} dueToday={item.dueToday} />
                  </div>
                  <p className="text-xs font-semibold text-[#111C50] leading-snug">{item.title}</p>
                  <p className="text-[11px] font-mono tabular-nums text-slate-500">
                    {formatDeadline(item.dueAt)}
                  </p>
                </button>
              ))
            )}
          </div>
        </Card>
      </div>

      <AssignmentDetailModal
        assignment={selectedDetail}
        onClose={() => setSelectedDetail(null)}
        canMarkComplete={currentUser?.role === 'student'}
        onConfirmToggleComplete={toggleAssignmentCompletion}
      />
    </div>
  );
}
