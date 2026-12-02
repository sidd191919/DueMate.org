import { CheckCircle2, RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AssignmentDetailModal, AssignmentDetailViewData } from '../components/AssignmentDetailModal';
import { StatusIndicator } from '../components/StatusIndicator';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ColumnDef, DataTable } from '../components/ui/DataTable';
import { Pagination } from '../components/ui/Pagination';
import { Select } from '../components/ui/Select';
import { useDueMate } from '../context/DueMateContext';
import {
  formatDeadline,
  formatRelativeDeadline,
  getStudentAssignments,
  isDueThisWeek,
  StudentAssignmentRecord,
} from '../utils/assignmentUtils';

type StatusFilter = 'all' | 'pending' | 'completed' | 'overdue';
type DueFilter = 'all' | 'today' | 'week' | 'past';

const PAGE_SIZE = 5;

export function StudentAssignmentsPage() {
  const { store, currentUser, globalSearch, setGlobalSearch, toggleAssignmentCompletion } =
    useDueMate();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [dueFilter, setDueFilter] = useState<DueFilter>('all');
  const [page, setPage] = useState(1);

  const [selectedDetail, setSelectedDetail] = useState<AssignmentDetailViewData | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<StudentAssignmentRecord | null>(null);

  const allRecords = useMemo(() => {
    if (!currentUser) return [];
    return getStudentAssignments(store, currentUser.id);
  }, [store, currentUser]);

  const subjectOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of allRecords) {
      map.set(r.assignment.subjectId, `${r.subjectCode} — ${r.subjectName}`);
    }
    return [
      { value: 'all', label: 'All Subjects' },
      ...Array.from(map.entries()).map(([value, label]) => ({ value, label })),
    ];
  }, [allRecords]);

  const filtered = useMemo(() => {
    return allRecords.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (subjectFilter !== 'all' && r.assignment.subjectId !== subjectFilter) return false;

      if (dueFilter === 'today' && !r.dueToday) return false;
      if (dueFilter === 'week' && !isDueThisWeek(r.assignment.dueAt)) return false;
      if (dueFilter === 'past' && new Date(r.assignment.dueAt).getTime() >= Date.now()) return false;

      if (globalSearch.trim()) {
        const q = globalSearch.trim().toLowerCase();
        const hay = `${r.assignment.title} ${r.subjectName} ${r.subjectCode} ${r.staffName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [allRecords, statusFilter, subjectFilter, dueFilter, globalSearch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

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

  const columns: ColumnDef<StudentAssignmentRecord>[] = [
    {
      key: 'title',
      header: 'Assignment Title',
      render: (item) => (
        <button
          type="button"
          onClick={() => openDetail(item)}
          className="text-left group focus-visible:outline-none"
        >
          <p className="font-semibold text-[#111C50] group-hover:text-[#6038E8] transition-colors">
            {item.assignment.title}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{item.assignment.description}</p>
        </button>
      ),
    },
    {
      key: 'subject',
      header: 'Subject',
      render: (item) => (
        <div className="whitespace-nowrap">
          <p className="text-xs font-mono font-semibold text-[#6038E8]">{item.subjectCode}</p>
          <p className="text-xs text-slate-600">{item.subjectName}</p>
        </div>
      ),
    },
    {
      key: 'staff',
      header: 'Assigned By',
      render: (item) => <span className="text-xs text-slate-700 whitespace-nowrap">{item.staffName}</span>,
    },
    {
      key: 'due',
      header: 'Due Date',
      render: (item) => (
        <div className="whitespace-nowrap">
          <p className="text-xs font-mono tabular-nums text-slate-800">
            {formatDeadline(item.assignment.dueAt)}
          </p>
          <p className="text-xs text-slate-500">
            {item.status === 'completed' ? 'Submitted' : formatRelativeDeadline(item.assignment.dueAt)}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => <StatusIndicator status={item.status} dueToday={item.dueToday} />,
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (item) => (
        <div className="flex items-center justify-end gap-2">
          <Button size="sm" variant="outline" onClick={() => openDetail(item)}>
            Details
          </Button>
          <Button
            size="sm"
            variant={item.status === 'completed' ? 'ghost' : 'primary'}
            onClick={() => setConfirmTarget(item)}
          >
            {item.status === 'completed' ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Undo</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Complete</span>
              </>
            )}
          </Button>
        </div>
      ),
    },
  ];

  const statusTabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All Assignments', count: allRecords.length },
    {
      id: 'pending',
      label: 'Pending',
      count: allRecords.filter((r) => r.status === 'pending').length,
    },
    {
      id: 'completed',
      label: 'Completed',
      count: allRecords.filter((r) => r.status === 'completed').length,
    },
    {
      id: 'overdue',
      label: 'Overdue',
      count: allRecords.filter((r) => r.status === 'overdue').length,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#111C50]">Assignments Directory</h2>
        <p className="text-sm text-slate-600 mt-1">
          Filter coursework by status, subject, or due window and mark tasks completed.
        </p>
      </div>

      <Card padding="none" className="overflow-hidden">
        {/* Filters Toolbar */}
        <div className="p-5 border-b border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            {statusTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white text-[#111C50] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}{' '}
                <span className="font-mono tabular-nums text-slate-400 ml-1">{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search title, subject, or staff..."
                className="w-full pl-9 pr-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6038E8]"
              />
            </div>

            <Select
              aria-label="Filter by subject"
              value={subjectFilter}
              onChange={(e) => {
                setSubjectFilter(e.target.value);
                setPage(1);
              }}
              options={subjectOptions}
            />

            <Select
              aria-label="Filter by due date"
              value={dueFilter}
              onChange={(e) => {
                setDueFilter(e.target.value as DueFilter);
                setPage(1);
              }}
              options={[
                { value: 'all', label: 'All Due Dates' },
                { value: 'today', label: 'Due Today' },
                { value: 'week', label: 'Due This Week' },
                { value: 'past', label: 'Past Due' },
              ]}
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block">
          <DataTable
            columns={columns}
            data={paginated}
            keyExtractor={(item) => item.assignment.id}
            emptyState={
              <div className="px-6 py-16 text-center">
                <p className="text-sm font-semibold text-[#111C50]">No assignments match your filters</p>
                <p className="text-xs text-slate-500 mt-1">
                  Adjust your status, subject, or due date filters to view coursework.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-4"
                  onClick={() => {
                    setStatusFilter('all');
                    setSubjectFilter('all');
                    setDueFilter('all');
                    setGlobalSearch('');
                  }}
                >
                  Clear All Filters
                </Button>
              </div>
            }
          />
        </div>

        {/* Mobile Compact Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {paginated.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-semibold text-[#111C50]">No matching assignments</p>
              <Button
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={() => {
                  setStatusFilter('all');
                  setSubjectFilter('all');
                  setDueFilter('all');
                  setGlobalSearch('');
                }}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            paginated.map((item) => (
              <div key={item.assignment.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-mono font-semibold text-[#6038E8]">
                      {item.subjectCode} · {item.subjectName}
                    </p>
                    <h3 className="text-sm font-semibold text-[#111C50] mt-0.5">
                      {item.assignment.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{item.staffName}</p>
                  </div>
                  <StatusIndicator status={item.status} dueToday={item.dueToday} />
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <span className="text-xs font-mono tabular-nums text-slate-600">
                    {formatDeadline(item.assignment.dueAt)}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => openDetail(item)}>
                      Details
                    </Button>
                    <Button
                      size="sm"
                      variant={item.status === 'completed' ? 'ghost' : 'primary'}
                      onClick={() => setConfirmTarget(item)}
                    >
                      {item.status === 'completed' ? 'Undo' : 'Complete'}
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </Card>

      <AssignmentDetailModal
        assignment={selectedDetail}
        onClose={() => setSelectedDetail(null)}
        canMarkComplete
        onConfirmToggleComplete={toggleAssignmentCompletion}
      />

      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={() => {
          if (confirmTarget) toggleAssignmentCompletion(confirmTarget.assignment.id);
        }}
        title={
          confirmTarget?.status === 'completed'
            ? 'Reopen Assignment?'
            : 'Mark Assignment as Completed?'
        }
        description={
          confirmTarget?.status === 'completed'
            ? `Move "${confirmTarget.assignment.title}" back to pending status?`
            : `Confirm completion of "${confirmTarget?.assignment.title ?? ''}". Your completion percentage will update immediately.`
        }
        confirmLabel={confirmTarget?.status === 'completed' ? 'Reopen Pending' : 'Mark Completed'}
      />
    </div>
  );
}
