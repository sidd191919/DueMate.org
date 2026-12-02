import { Calendar, CheckCircle2, Download, FileText, RotateCcw, User as UserIcon } from 'lucide-react';
import { useState } from 'react';
import { ComputedAssignmentStatus } from '../types/duemate';
import { formatDeadline, formatRelativeDeadline } from '../utils/assignmentUtils';
import { StatusIndicator } from './StatusIndicator';
import { Button } from './ui/Button';
import { ConfirmDialog } from './ui/ConfirmDialog';
import { Modal } from './ui/Modal';

export interface AssignmentDetailViewData {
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

interface AssignmentDetailModalProps {
  assignment: AssignmentDetailViewData | null;
  onClose: () => void;
  canMarkComplete?: boolean;
  onConfirmToggleComplete?: (assignmentId: string) => void;
}

export function AssignmentDetailModal({
  assignment,
  onClose,
  canMarkComplete = false,
  onConfirmToggleComplete,
}: AssignmentDetailModalProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [savedFile, setSavedFile] = useState(false);

  if (!assignment) return null;

  const isCompleted = assignment.status === 'completed';

  return (
    <>
      <Modal
        isOpen={Boolean(assignment)}
        onClose={onClose}
        title={assignment.title}
        subtitle={`${assignment.subjectCode} · ${assignment.subjectName} · ${assignment.className}`}
        size="lg"
        footer={
          <div className="w-full flex items-center justify-between gap-3">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            {canMarkComplete && onConfirmToggleComplete && (
              <Button
                variant={isCompleted ? 'outline' : 'primary'}
                onClick={() => setConfirmOpen(true)}
              >
                {isCompleted ? (
                  <>
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Reopen as Pending</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Mark as Completed</span>
                  </>
                )}
              </Button>
            )}
          </div>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 border border-slate-200/80 rounded-xl">
            <div>
              <p className="text-xs text-slate-500 mb-1">Completion Status</p>
              <StatusIndicator status={assignment.status} dueToday={assignment.dueToday} />
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Due Date & Time</p>
              <p className="text-sm font-medium text-[#111C50] font-mono tabular-nums">
                {formatDeadline(assignment.dueAt)}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {isCompleted ? 'Completed' : formatRelativeDeadline(assignment.dueAt)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Assigned By</p>
              <div className="flex items-center gap-1.5 text-sm text-slate-800">
                <UserIcon className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>{assignment.staffName}</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Assigned Date</p>
              <div className="flex items-center gap-1.5 text-sm text-slate-800 font-mono tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>{formatDeadline(assignment.createdAt)}</span>
              </div>
            </div>
          </div>

          {isCompleted && assignment.completedAt && (
            <div className="flex items-center justify-between px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs">
              <span className="font-medium text-emerald-800">Marked completed on</span>
              <span className="font-mono tabular-nums text-emerald-700">
                {formatDeadline(assignment.completedAt)}
              </span>
            </div>
          )}

          <div>
            <h3 className="text-xs font-semibold text-slate-900 mb-1.5">Description</h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {assignment.description}
            </p>
          </div>

          {assignment.additionalInstructions && (
            <div>
              <h3 className="text-xs font-semibold text-slate-900 mb-1.5">
                Additional Instructions
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {assignment.additionalInstructions}
              </p>
            </div>
          )}

          {assignment.attachmentName && (
            <div>
              <h3 className="text-xs font-semibold text-slate-900 mb-1.5">Attached File</h3>
              <div className="flex items-center justify-between gap-3 px-4 py-3 border border-slate-200 rounded-lg bg-slate-50">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-[#6038E8] shrink-0" aria-hidden="true" />
                  <span className="text-sm font-mono text-slate-800 truncate">
                    {assignment.attachmentName}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSavedFile(true);
                    setTimeout(() => setSavedFile(false), 2000);
                  }}
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{savedFile ? 'Downloaded' : 'Download'}</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          onConfirmToggleComplete?.(assignment.id);
          onClose();
        }}
        title={isCompleted ? 'Reopen Assignment?' : 'Mark Assignment as Completed?'}
        description={
          isCompleted
            ? `This will move "${assignment.title}" back to your pending assignments list.`
            : `Confirm that you have completed "${assignment.title}". Your progress dashboard and staff completion metrics will update immediately.`
        }
        confirmLabel={isCompleted ? 'Reopen Pending' : 'Confirm Completion'}
      />
    </>
  );
}
