import { Calendar, CheckCircle2, Download, FileText, Pencil, RotateCcw, User as UserIcon, X } from 'lucide-react';
import { useState } from 'react';
import { ComputedAssignmentStatus, UserRole } from '../types/duemate';
import { formatDeadline, formatRelativeDeadline } from '../utils/assignmentUtils';
import { StatusIndicator } from './StatusIndicator';

export interface AssignmentDrawerData {
  id: string;
  title: string;
  description: string;
  subjectName: string;
  subjectCode: string;
  className: string;
  staffName: string;
  dueAt: string;
  createdAt: string;
  attachmentName?: string;
  status: ComputedAssignmentStatus;
  dueToday: boolean;
  completedAt?: string | null;
}

interface AssignmentDetailDrawerProps {
  assignment: AssignmentDrawerData | null;
  role: UserRole;
  onClose: () => void;
  onToggleComplete?: (assignmentId: string) => void;
  onEdit?: (assignmentId: string) => void;
}

export function AssignmentDetailDrawer({
  assignment,
  role,
  onClose,
  onToggleComplete,
  onEdit,
}: AssignmentDetailDrawerProps) {
  const [downloadedFile, setDownloadedFile] = useState<string | null>(null);

  if (!assignment) return null;

  const handleDownload = (fileName: string) => {
    setDownloadedFile(fileName);
    setTimeout(() => setDownloadedFile(null), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-assignment-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-xl bg-white border-l border-slate-200 h-full flex flex-col shadow-xl">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
              <span className="font-mono font-medium text-indigo-700">{assignment.subjectCode}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{assignment.subjectName}</span>
              <span aria-hidden="true">·</span>
              <span>{assignment.className}</span>
            </div>
            <h2
              id="drawer-assignment-title"
              className="text-lg font-semibold text-slate-900 leading-snug"
            >
              {assignment.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assignment details"
            className="p-2 -mr-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-100">
            <div>
              <p className="text-xs text-slate-500 mb-1">Current Status</p>
              <StatusIndicator status={assignment.status} dueToday={assignment.dueToday} />
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Deadline</p>
              <p className="text-sm font-medium text-slate-900 font-mono tabular-nums">
                {formatDeadline(assignment.dueAt)}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {formatRelativeDeadline(assignment.dueAt)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Published By</p>
              <div className="flex items-center gap-1.5 text-sm text-slate-800">
                <UserIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span>{assignment.staffName}</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Target Class</p>
              <div className="flex items-center gap-1.5 text-sm text-slate-800">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span>{assignment.className}</span>
              </div>
            </div>
          </div>

          {assignment.status === 'completed' && assignment.completedAt && (
            <div className="flex items-center justify-between px-4 py-3 bg-emerald-50/70 border border-emerald-200/80 rounded-lg text-sm">
              <span className="text-emerald-800 font-medium">Marked as completed</span>
              <span className="text-xs font-mono tabular-nums text-emerald-700">
                {formatDeadline(assignment.completedAt)}
              </span>
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-2">Assignment Brief</h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {assignment.description}
            </p>
          </div>

          {assignment.attachmentName && (
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Reference Attachment</h3>
              <div className="flex items-center justify-between gap-3 px-4 py-3 border border-slate-200 rounded-lg bg-slate-50/60">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-mono text-slate-800 truncate">
                    {assignment.attachmentName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownload(assignment.attachmentName!)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{downloadedFile === assignment.attachmentName ? 'Saved' : 'Download'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Close
          </button>

          {role === 'student' && onToggleComplete && (
            <button
              type="button"
              onClick={() => onToggleComplete(assignment.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                assignment.status === 'completed'
                  ? 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {assignment.status === 'completed' ? (
                <>
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Reopen as Pending</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Mark Completed</span>
                </>
              )}
            </button>
          )}

          {role === 'staff' && onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(assignment.id);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
              <span>Edit Assignment</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
