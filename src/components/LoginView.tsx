import { ArrowRight, Lock, Mail } from 'lucide-react';
import React, { useState } from 'react';
import { User } from '../types/duemate';

interface LoginViewProps {
  users: User[];
  onLogin: (user: User) => void;
  onCancelToDemo?: () => void;
}

export function LoginView({ users, onLogin, onCancelToDemo }: LoginViewProps) {
  const [email, setEmail] = useState('aarav.k@college.edu');
  const [password, setPassword] = useState('••••••••••••');
  const [error, setError] = useState('');

  const quickAccounts = [
    users.find((u) => u.role === 'student' && u.active),
    users.find((u) => u.role === 'staff' && u.active),
    users.find((u) => u.role === 'admin' && u.active),
  ].filter((u): u is User => Boolean(u));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!matched) {
      setError('No account found with that institutional email. Select a demo profile below.');
      return;
    }
    if (!matched.active) {
      setError('This account has been deactivated by an administrator.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }
    setError('');
    onLogin(matched);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Compact top-left corner logo */}
      <header className="w-full px-6 py-4 flex items-center justify-between border-b border-slate-200 bg-white">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/LOGO_2b8ed9de.png"
            alt="DueMate"
            className="h-10 w-10 object-contain rounded-lg shrink-0"
          />
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            DueMate
          </span>
        </div>
        {onCancelToDemo && (
          <button
            type="button"
            onClick={onCancelToDemo}
            className="text-sm font-medium text-indigo-700 hover:text-indigo-800 whitespace-nowrap shrink-0"
          >
            Return to Workspace
          </button>
        )}
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-indigo-700 mb-2">
                College Assignment Portal
              </p>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
                Sign in to manage coursework and deadlines
              </h1>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Access your role-specific dashboard with administrator-provisioned institutional credentials.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <div className="px-3.5 py-2.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Institutional Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@college.edu"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      id="login-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            <p className="text-xs text-slate-500 mt-6 pt-5 border-t border-slate-100">
              Accounts are provisioned by your department administrator with role-based permissions.
            </p>
          </section>

          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Quick Role Access
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Select any provisioned college profile to preview role-specific permissions and dashboards.
              </p>

              <div className="mt-5 divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                {quickAccounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => onLogin(acc)}
                    className="w-full px-4 py-3.5 bg-white hover:bg-slate-50 transition-colors flex items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="capitalize font-semibold text-indigo-700">
                          {acc.role === 'admin' ? 'Administrator' : acc.role}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono truncate">{acc.email}</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                        {acc.name}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-indigo-700 whitespace-nowrap shrink-0">
                      Sign in →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-3 gap-4 text-left">
              <div>
                <p className="text-xs font-semibold text-slate-900">Students</p>
                <p className="text-xs text-slate-500 mt-0.5">Track due dates and mark work completed</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">Staff</p>
                <p className="text-xs text-slate-500 mt-0.5">Publish tasks and monitor class rates</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">Admin</p>
                <p className="text-xs text-slate-500 mt-0.5">Manage classes, subjects, and users</p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
