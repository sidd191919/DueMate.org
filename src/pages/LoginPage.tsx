import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { useDueMate } from '../context/DueMateContext';
import { User } from '../types/duemate';

export function LoginPage() {
  const { store, loginWithCredentials, loginAsProfile, showToast } = useDueMate();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const demoProfiles = [
    store.users.find((u) => u.role === 'student' && u.active),
    store.users.find((u) => u.role === 'staff' && u.active),
    store.users.find((u) => u.role === 'admin' && u.active),
  ].filter((u): u is User => Boolean(u));

  const redirectForUser = (user: User) => {
    if (user.role === 'student') navigate('/student');
    else if (user.role === 'staff') navigate('/staff');
    else navigate('/admin');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithCredentials(email, password, rememberMe);
    if (!res.ok || !res.user) {
      setError(res.error ?? 'Authentication failed.');
      return;
    }
    setError('');
    redirectForUser(res.user);
  };

  const handleQuickDemo = (user: User) => {
    loginAsProfile(user);
    redirectForUser(user);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Compact Top-Left Corner Logo */}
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
          to="/register"
          className="text-xs font-medium text-[#6038E8] hover:text-[#4E2AC8] whitespace-nowrap"
        >
          Student Registration →
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#6038E8] mb-1.5">
                Every Assignment. Every Deadline. Under Control.
              </p>
              <h1 className="font-display text-2xl font-bold text-[#111C50] tracking-tight">
                Sign in to DueMate
              </h1>
              <p className="text-sm text-slate-600 mt-1.5">
                Enter your college credentials to access your role-specific workspace.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <div className="px-3.5 py-2.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
                    {error}
                  </div>
                )}

                <Input
                  label="College Email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@college.edu"
                  leftIcon={<Mail className="w-4 h-4" />}
                />

                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  leftIcon={<Lock className="w-4 h-4" />}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="text-slate-400 hover:text-slate-700 p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  }
                />

                <div className="flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-[#6038E8] focus:ring-[#6038E8]"
                    />
                    <span>Remember me on this device</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="font-medium text-[#6038E8] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <Button type="submit" variant="primary" className="w-full" size="lg">
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </form>
            </div>

            <p className="text-xs text-slate-500 mt-6 pt-4 border-t border-slate-100">
              Staff and administrator accounts are provisioned by your institution administrator.
            </p>
          </section>

          {/* Preview Role Profiles */}
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#111C50]">
                Preview Role Dashboards
              </h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Explore DueMate across Student, Staff, and Administrator permissions without entering a password.
              </p>

              <div className="mt-5 divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                {demoProfiles.map((profile) => (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => handleQuickDemo(profile)}
                    className="w-full px-4 py-3.5 text-left hover:bg-[#E9E5FF]/35 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#6038E8] capitalize">
                        {profile.role === 'admin' ? 'Administrator' : profile.role}
                      </p>
                      <p className="text-sm font-semibold text-[#111C50] truncate mt-0.5">
                        {profile.name}
                      </p>
                      <p className="text-xs font-mono text-slate-500 truncate">{profile.email}</p>
                    </div>
                    <span className="text-xs font-medium text-[#6038E8] shrink-0">Enter →</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500">
              Need a student account?{' '}
              <Link to="/register" className="font-medium text-[#6038E8] hover:underline">
                Register as Student
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password"
        subtitle="Request a password reset link from your institutional directory."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setForgotOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!resetEmail.trim()) return;
                showToast(`Reset instructions sent to ${resetEmail}`);
                setResetEmail('');
                setForgotOpen(false);
              }}
            >
              Send Reset Link
            </Button>
          </>
        }
      >
        <Input
          label="Institutional Email"
          type="email"
          value={resetEmail}
          onChange={(e) => setResetEmail(e.target.value)}
          placeholder="student@college.edu"
        />
      </Modal>
    </div>
  );
}
