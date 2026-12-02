import { ArrowLeft, Calendar, FileText, Paperclip, Save, Send } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Textarea } from '../components/ui/Textarea';
import { useDueMate } from '../context/DueMateContext';
import { AssignmentPublishState } from '../types/duemate';
import {
  formatDeadline,
  toLocalDateInputValue,
  toLocalTimeInputValue,
} from '../utils/assignmentUtils';

export function CreateAssignmentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { store, currentUser, saveAssignment } = useDueMate();

  const editingAssignment = useMemo(
    () => (id ? store.assignments.find((a) => a.id === id) ?? null : null),
    [id, store.assignments]
  );

  const staffSubjects = useMemo(() => {
    const mine = store.subjects.filter((s) => s.staffId === currentUser?.id);
    return mine.length > 0 ? mine : store.subjects;
  }, [store.subjects, currentUser]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [subjectId, setSubjectId] = useState(staffSubjects[0]?.id ?? '');
  const [classId, setClassId] = useState(
    staffSubjects[0]?.classId ?? store.classes[0]?.id ?? ''
  );
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('23:59');
  const [attachmentName, setAttachmentName] = useState('');
  const [allowPastDeadline, setAllowPastDeadline] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editingAssignment) {
      setTitle(editingAssignment.title);
      setDescription(editingAssignment.description);
      setAdditionalInstructions(editingAssignment.additionalInstructions ?? '');
      setSubjectId(editingAssignment.subjectId);
      const target = store.assignmentTargets.find(
        (t) => t.assignmentId === editingAssignment.id
      );
      setClassId(target?.classId ?? store.classes[0]?.id ?? '');
      setDueDate(toLocalDateInputValue(editingAssignment.dueAt));
      setDueTime(toLocalTimeInputValue(editingAssignment.dueAt));
      setAttachmentName(editingAssignment.attachmentName ?? '');
      setAllowPastDeadline(new Date(editingAssignment.dueAt).getTime() < Date.now());
    } else {
      const defDate = new Date();
      defDate.setDate(defDate.getDate() + 5);
      setDueDate(toLocalDateInputValue(defDate.toISOString()));
      setDueTime('23:59');
    }
  }, [editingAssignment, store.assignmentTargets, store.classes]);

  const handleSubjectChange = (nextSubjId: string) => {
    setSubjectId(nextSubjId);
    const subj = staffSubjects.find((s) => s.id === nextSubjId);
    if (subj) setClassId(subj.classId);
  };

  const selectedSubject = staffSubjects.find((s) => s.id === subjectId);
  const selectedClass = store.classes.find((c) => c.id === classId);

  const combinedDueIso = useMemo(() => {
    if (!dueDate || !dueTime) return null;
    const d = new Date(`${dueDate}T${dueTime}`);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }, [dueDate, dueTime]);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = 'Assignment title is required.';
    if (!description.trim()) nextErrors.description = 'Description is required.';
    if (!subjectId) nextErrors.subjectId = 'Please select a subject.';
    if (!classId) nextErrors.classId = 'Please select a target class.';
    if (!dueDate) nextErrors.dueDate = 'Due date is required.';
    if (!dueTime) nextErrors.dueTime = 'Due time is required.';

    if (combinedDueIso && !allowPastDeadline) {
      if (new Date(combinedDueIso).getTime() < Date.now()) {
        nextErrors.dueDate =
          'Deadline cannot be in the past unless "Allow past deadline" is enabled.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (publishState: AssignmentPublishState) => {
    if (!validate() || !combinedDueIso) return;

    saveAssignment({
      id: editingAssignment?.id,
      title: title.trim(),
      description: description.trim(),
      additionalInstructions: additionalInstructions.trim() || undefined,
      subjectId,
      classId,
      dueAt: combinedDueIso,
      attachmentName: attachmentName.trim() || undefined,
      publishState,
    });

    navigate('/staff/assignments');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            to="/staff/assignments"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6038E8] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Assignments</span>
          </Link>
          <h2 className="font-display text-2xl font-bold text-[#111C50]">
            {editingAssignment ? 'Edit Assignment' : 'Create New Assignment'}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Card */}
        <Card padding="lg" className="lg:col-span-7 space-y-5">
          <Input
            label="Assignment Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Distributed Transactions Lab 4"
            error={errors.title}
          />

          <Textarea
            label="Description"
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detail objectives, deliverables, and evaluation criteria..."
            error={errors.description}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Subject"
              required
              value={subjectId}
              onChange={(e) => handleSubjectChange(e.target.value)}
              error={errors.subjectId}
              options={staffSubjects.map((s) => ({
                value: s.id,
                label: `${s.subjectCode} — ${s.subjectName}`,
              }))}
            />

            <Select
              label="Target Class"
              required
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              error={errors.classId}
              options={store.classes.map((c) => ({
                value: c.id,
                label: `${c.className} (${c.semester})`,
              }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Due Date"
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              error={errors.dueDate}
            />

            <Input
              label="Due Time"
              type="time"
              required
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              error={errors.dueTime}
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={allowPastDeadline}
              onChange={(e) => setAllowPastDeadline(e.target.checked)}
              className="rounded border-slate-300 text-[#6038E8] focus:ring-[#6038E8]"
            />
            <span>Allow past deadline (for retroactive or archival recording)</span>
          </label>

          <div className="pt-3 border-t border-slate-100 space-y-4">
            <Input
              label="Attachment Reference (Optional)"
              value={attachmentName}
              onChange={(e) => setAttachmentName(e.target.value)}
              placeholder="e.g. Lab4_Guide.pdf"
              leftIcon={<Paperclip className="w-4 h-4" />}
              helperText="Enter a reference file name or upload handle."
            />

            <Textarea
              label="Additional Instructions (Optional)"
              rows={2}
              value={additionalInstructions}
              onChange={(e) => setAdditionalInstructions(e.target.value)}
              placeholder="Formatting guidelines, late policy notes, or office hours..."
            />
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
            <Button variant="outline" onClick={() => handleSubmit('draft')}>
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Save as Draft</span>
            </Button>
            <Button variant="primary" onClick={() => handleSubmit('published')}>
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{editingAssignment ? 'Update & Publish' : 'Publish Assignment'}</span>
            </Button>
          </div>
        </Card>

        {/* Live Student View Preview */}
        <Card padding="lg" className="lg:col-span-5 sticky top-24 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <p className="text-xs font-semibold text-[#6038E8]">Live Preview</p>
              <h3 className="font-display text-sm font-semibold text-[#111C50]">
                How students will see this assignment
              </h3>
            </div>
            <Badge variant="primary">
              {selectedClass?.className ?? 'Class'}
            </Badge>
          </div>

          <div>
            <p className="text-xs font-mono font-semibold text-[#6038E8]">
              {selectedSubject?.subjectCode ?? 'SUB'} · {selectedSubject?.subjectName ?? 'Subject'}
            </p>
            <h4 className="font-display text-lg font-bold text-[#111C50] mt-1">
              {title.trim() || 'Untitled Assignment'}
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              Assigned by {currentUser?.name ?? 'Staff'}
            </p>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg flex items-center gap-2.5 text-xs">
            <Calendar className="w-4 h-4 text-[#6038E8] shrink-0" aria-hidden="true" />
            <div>
              <p className="text-slate-500">Scheduled Due Date</p>
              <p className="font-mono font-medium text-[#111C50] mt-0.5">
                {combinedDueIso ? formatDeadline(combinedDueIso) : 'Select date & time'}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 mb-1">Description</p>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {description.trim() ||
                'Assignment instructions and deliverables will appear here as you type.'}
            </p>
          </div>

          {additionalInstructions.trim() && (
            <div className="p-3 bg-[#E9E5FF]/40 rounded-lg">
              <p className="text-xs font-semibold text-[#111C50] mb-0.5">
                Additional Instructions
              </p>
              <p className="text-xs text-slate-700">{additionalInstructions}</p>
            </div>
          )}

          {attachmentName.trim() && (
            <div className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono text-slate-700">
              <FileText className="w-3.5 h-3.5 text-[#6038E8] shrink-0" aria-hidden="true" />
              <span className="truncate">{attachmentName}</span>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
