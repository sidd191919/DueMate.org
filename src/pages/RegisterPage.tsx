import { ArrowRight, Lock, Mail, User as UserIcon } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { useDueMate } from '../context/DueMateContext';

export function RegisterPage() {
  const { store, registerStudentAccount } = useDueMate();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [departmentId, setDepartmentId] = useState(store.departments[0]?.id ?? '');
  const [classId, setClassId] = useState(store.classes[0]?.id ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const res = registerStudentAccount({
      name,
      email,
      password,
      departmentId,
      classId,
    });
    if (!res.ok) {
      setError(res.error ?? 'Could not complete registration.');
      return;
    }
    navigate('/student');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between">
        <Link to="/login" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <img
            src="/assets/aistudio/LOGO_2b8ed9de.png"
            alt="DueMate"
            className="h-9 w-9 object-contain rounded-lg shrink-0"
          />
          <span className="font-display text-lg font-bold tracking-tight text-[#111C50]">
            DueMate
          </span>
        </Link>

        <Link
          to="/login"
          className="text-xs font-medium text-[#6038E8] hover:text-[#4E2AC8] whitespace-nowrap"
        >
          Back to Sign In
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <section className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8">
          <p className="text-xs font-medium text-[#6038E8] mb-1">Student Account Registration</p>
          <h1 className="font-display text-2xl font-bold text-[#111C50]">Create your account</h1>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Self-registration is enabled for Students. Staff and Administrator accounts must be provisioned by an Administrator.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="px-3.5 py-2.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
                {error}
              </div>
            )}

            <Input
              label="Full Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Siddharth Gaikwad"
              leftIcon={<UserIcon className="w-4 h-4" />}
            />

            <Input
              label="Institutional Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@college.edu"
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Department"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                options={store.departments.map((d) => ({
                  value: d.id,
                  label: d.code,
                }))}
              />
              <Select
                label="Class Cohort"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                options={store.classes.map((c) => ({
                  value: c.id,
                  label: `${c.className} (${c.semester})`,
                }))}
              />
            </div>

            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              leftIcon={<Lock className="w-4 h-4" />}
            />

            <Input
              label="Confirm Password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              leftIcon={<Lock className="w-4 h-4" />}
            />

            <Button type="submit" className="w-full" size="lg">
              <span>Register Student Account</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </form>

          <p className="text-xs text-slate-500 mt-5 text-center">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-[#6038E8] hover:underline">
              Sign in
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
