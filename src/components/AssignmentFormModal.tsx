import { X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Assignment, ClassGroup, Subject } from '../types/duemate';
import { toLocalDateTimeInputValue } from '../utils/assignmentUtils';

interface AssignmentFormModalProps {
  isOpen: boolean;
  editingAssignment: Assignment | null;
  subjects: Subject[];
  classes: ClassGroup[];
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    description: string;
    subjectId: string;
    classId: string;
    dueAt: string;
    attachmentName?: string;
  }) => void;
}

export function AssignmentFormModal({
  isOpen,
  editingAssignment,
  subjects,
  classes,
  onClose,
  onSave,
}: AssignmentFormModalProps) {
  const defaultSubject = subjects[0];
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState(defaultSubject?.id ?? '');
  const [classId, setClassId] = useState(defaultSubject?.classId ?? classes[0]?.id ?? '');
  const [dueAtLocal, setDueAtLocal] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingAssignment) {
      setTitle(editingAssignment.title);
      setDescription(editingAssignment.description);
      setSubjectId(editingAssignment.subjectId);
      const subj = subjects.find((s) => s.id === editingAssignment.subjectId);
      setClassId(subj?.classId ?? classes[0]?.id ?? '');
      setDueAtLocal(toLocalDateTimeInputValue(editingAssignment.dueAt));
      setAttachmentName(editingAssignment.attachmentName ?? '');
    } else {
      const firstSub = subjects[0];
      setTitle('');
      setDescription('');
      setSubjectId(firstSub?.id ?? '');
      setClassId(firstSub?.classId ?? classes[0]?.id ?? '');
      const defaultDue = new Date();
      defaultDue.setDate(defaultDue.getDate() + 4);
      defaultDue.setHours(23, 59, 0, 0);
      setDueAtLocal(toLocalDateTimeInputValue(defaultDue.toISOString()));
      setAttachmentName('');
    }
  }, [isOpen, editingAssignment, subjects, classes]);

  if (!isOpen) return null;

  const handleSubjectChange = (nextSubjectId: string) => {
    setSubjectId(nextSubjectId);
    const subj = subjects.find((s) => s.id === nextSubjectId);
    if (subj) {
      setClassId(subj.classId);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter an assignment title.');
      return;
    }
    if (!subjectId || !classId) {
      setError('Please select a subject and target class.');
      return;
    }
    if (!dueAtLocal) {
      setError('Please choose a valid due date and time.');
      return;
    }
    const parsedDate = new Date(dueAtLocal);
    if (Number.isNaN(parsedDate.getTime())) {
      setError('Invalid due date format.');
      return;
    }

    onSave({
      id: editingAssignment?.id,
      title: title.trim(),
      description: description.trim() || 'Complete the assigned coursework before the deadline.',
      subjectId,
      classId,
      dueAt: parsedDate.toISOString(),
      attachmentName: attachmentName.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assignment-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="assignment-modal-title" className="text-base font-semibold text-slate-900">
            {editingAssignment ? 'Edit Assignment & Deadline' : 'Publish New Assignment'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="asg-title" className="block text-xs font-medium text-slate-700 mb-1.5">
              Assignment Title
            </label>
            <input
              id="asg-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Distributed Transactions Lab 4"
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="asg-subject" className="block text-xs font-medium text-slate-700 mb-1.5">
                Subject
              </label>
              <select
                id="asg-subject"
                value={subjectId}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                {subjects.map((subj) => (
                  <option key={subj.id} value={subj.id}>
                    {subj.subjectCode} — {subj.subjectName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="asg-class" className="block text-xs font-medium text-slate-700 mb-1.5">
                Target Class
              </label>
              <select
                id="asg-class"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.className} ({cls.semester})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="asg-due" className="block text-xs font-medium text-slate-700 mb-1.5">
                Due Date & Time
              </label>
              <input
                id="asg-due"
                type="datetime-local"
                value={dueAtLocal}
                onChange={(e) => setDueAtLocal(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label htmlFor="asg-file" className="block text-xs font-medium text-slate-700 mb-1.5">
                Attachment Reference (Optional)
              </label>
              <input
                id="asg-file"
                type="text"
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                placeholder="e.g. Lab4_Instructions.pdf"
                className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="asg-desc" className="block text-xs font-medium text-slate-700 mb-1.5">
              Instructions & Deliverables
            </label>
            <textarea
              id="asg-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline requirements, evaluation rubric, or submission format..."
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {editingAssignment ? 'Save Changes' : 'Publish Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
