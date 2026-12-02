import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ColumnDef, DataTable } from '../components/ui/DataTable';
import { Pagination } from '../components/ui/Pagination';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useDueMate } from '../context/DueMateContext';
import {
  AssignmentCompletionStats,
  formatDeadline,
  getAssignmentStatsForStaff,
} from '../utils/assignmentUtils';

const PAGE_SIZE = 6;

export function StaffAssignmentsPage() {
  const { store, currentUser, globalSearch, setGlobalSearch, deleteAssignment } = useDueMate();
  const navigate = useNavigate();

  const [stateFilter, setStateFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<AssignmentCompletionStats | null>(null);

  const stats = useMemo(() => {
    if (!currentUser) return [];
    return getAssignmentStatsForStaff(store, currentUser.id);
  }, [store, currentUser]);

  const filtered = useMemo(() => {
    return stats.filter((s) => {
      if (stateFilter !== 'all' && s.assignment.publishState !== stateFilter) return false;
      if (globalSearch.trim()) {
        const q = globalSearch.trim().toLowerCase();
        const hay = `${s.assignment.title} ${s.subjectName} ${s.subjectCode} ${s.className}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [stats, stateFilter, globalSearch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const columns: ColumnDef<AssignmentCompletionStats>[] = [
    {
      key: 'title',
      header: 'Assignment',
      render: (stat) => (
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#111C50]">{stat.assignment.title}</span>
            <Badge variant={stat.assignment.publishState === 'published' ? 'primary' : 'neutral'}>
              {stat.assignment.publishState === 'published' ? 'Published' : 'Draft'}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
            {stat.assignment.description}
          </p>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Subject · Class',
      render: (stat) => (
        <div className="whitespace-nowrap">
          <p className="text-xs font-mono font-semibold text-[#6038E8]">{stat.subjectCode}</p>
          <p className="text-xs text-slate-600">{stat.className}</p>
        </div>
      ),
    },
    {
      key: 'due',
      header: 'Due Date',
      render: (stat) => (
        <span className="text-xs font-mono tabular-nums text-slate-700 whitespace-nowrap">
          {formatDeadline(stat.assignment.dueAt)}
        </span>
      ),
    },
    {
      key: 'progress',
      header: 'Completion',
      render: (stat) => (
        <div className="min-w-[150px] space-y-1">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600">
            <span>
              {stat.completedCount}/{stat.totalStudents}
            </span>
            <span>{stat.completionRate}%</span>
          </div>
          <ProgressBar value={stat.completionRate} size="sm" />
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (stat) => (
        <div className="inline-flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`/staff/progress?assignment=${stat.assignment.id}`)}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Progress</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`/staff/assignments/${stat.assignment.id}/edit`)}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(stat)}>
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
          <h2 className="font-display text-2xl font-bold text-[#111C50]">Manage Assignments</h2>
          <p className="text-sm text-slate-600 mt-1">
            Review published coursework, edit due dates, or publish saved drafts.
          </p>
        </div>

        <Link to="/staff/assignments/new">
          <Button>
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create Assignment</span>
          </Button>
        </Link>
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {(['all', 'published', 'draft'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStateFilter(st);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                  stateFilter === st
                    ? 'bg-white text-[#111C50] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st === 'all' ? 'All' : st === 'published' ? 'Published' : 'Drafts'}
              </button>
            ))}
          </div>

          <div className="relative min-w-[240px]">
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
              placeholder="Search owned assignments..."
              className="w-full pl-9 pr-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6038E8]"
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={paginated}
          keyExtractor={(s) => s.assignment.id}
          emptyState={
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-semibold text-[#111C50]">No assignments found</p>
              <Link to="/staff/assignments/new" className="inline-block mt-3">
                <Button size="sm">Create Assignment</Button>
              </Link>
            </div>
          }
        />

        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </Card>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteAssignment(deleteTarget.assignment.id);
        }}
        title="Delete Assignment?"
        description={`Are you sure you want to delete "${deleteTarget?.assignment.title ?? ''}"?`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
