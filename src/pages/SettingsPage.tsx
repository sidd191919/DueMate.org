import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Select } from '../components/ui/Select';
import { useDueMate } from '../context/DueMateContext';

export function SettingsPage() {
  const { store, currentUser, resetDemoData, showToast } = useDueMate();
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [reminderWindow, setReminderWindow] = useState('24h');
  const [confirmReset, setConfirmReset] = useState(false);

  const dept = store.departments.find((d) => d.id === currentUser?.departmentId);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#111C50]">Account Settings</h2>
        <p className="text-sm text-slate-600 mt-1">
          Review your institutional profile, deadline notification preferences, and demo state.
        </p>
      </div>

      <Card padding="lg" className="space-y-4">
        <h3 className="font-display text-sm font-semibold text-[#111C50]">Profile Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Full Name</p>
            <p className="font-medium text-slate-900 mt-0.5">{currentUser?.name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Institutional Email</p>
            <p className="font-mono text-slate-900 mt-0.5">{currentUser?.email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Assigned Role</p>
            <p className="font-medium capitalize text-[#6038E8] mt-0.5">
              {currentUser?.role === 'admin' ? 'Administrator' : currentUser?.role}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Department</p>
            <p className="font-medium text-slate-900 mt-0.5">
              {dept?.departmentName ?? 'General'}
            </p>
          </div>
        </div>
      </Card>

      <Card padding="lg" className="space-y-4">
        <h3 className="font-display text-sm font-semibold text-[#111C50]">
          Deadline & Notification Preferences
        </h3>

        <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
          <div>
            <p className="text-sm font-medium text-slate-800">Email Deadline Reminders</p>
            <p className="text-xs text-slate-500">
              Receive email alerts when assignments are published or due soon
            </p>
          </div>
          <input
            type="checkbox"
            checked={emailAlerts}
            onChange={(e) => {
              setEmailAlerts(e.target.checked);
              showToast('Notification preference updated');
            }}
            className="h-4 w-4 rounded border-slate-300 text-[#6038E8] focus:ring-[#6038E8]"
          />
        </label>

        <div className="max-w-xs">
          <Select
            label="Default Reminder Lead Time"
            value={reminderWindow}
            onChange={(e) => {
              setReminderWindow(e.target.value);
              showToast('Reminder lead time saved');
            }}
            options={[
              { value: '12h', label: '12 hours before deadline' },
              { value: '24h', label: '24 hours before deadline' },
              { value: '48h', label: '48 hours before deadline' },
            ]}
          />
        </div>
      </Card>

      <Card padding="lg" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-sm font-semibold text-[#111C50]">
            Reset Workspace Seed Data
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Restore initial sample classes, assignments, progress, and notifications.
          </p>
        </div>

        <Button variant="outline" onClick={() => setConfirmReset(true)}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Reset Demo Data</span>
        </Button>
      </Card>

      <ConfirmDialog
        isOpen={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemoData}
        title="Reset Workspace Data?"
        description="This will restore all sample assignments, users, and progress back to the original demo dataset."
        confirmLabel="Reset Data"
      />
    </div>
  );
}
