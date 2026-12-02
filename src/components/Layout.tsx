import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FolderPlus,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDueMate } from '../context/DueMateContext';
import { UserRole } from '../types/duemate';
import { formatShortDate } from '../utils/assignmentUtils';
import { Dropdown } from './ui/Dropdown';
import { Sidebar, SidebarItem } from './ui/Sidebar';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function Layout() {
  const {
    currentUser,
    globalSearch,
    setGlobalSearch,
    unreadCount,
    userNotifications,
    markNotificationRead,
    switchDemoRole,
    logout,
    toastMessage,
  } = useDueMate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const sidebarItems: SidebarItem[] = useMemo(() => {
    if (!currentUser) return [];

    if (currentUser.role === 'student') {
      return [
        { to: '/student', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
        { to: '/student/assignments', label: 'Assignments', icon: <ClipboardList className="w-4 h-4" /> },
        { to: '/calendar', label: 'Calendar', icon: <CalendarDays className="w-4 h-4" /> },
        { to: '/student/progress', label: 'Progress', icon: <BarChart3 className="w-4 h-4" /> },
        { to: '/notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" />, badge: unreadCount },
        { to: '/settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
      ];
    }

    if (currentUser.role === 'staff') {
      return [
        { to: '/staff', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
        { to: '/staff/assignments', label: 'Assignments', icon: <ClipboardList className="w-4 h-4" /> },
        { to: '/staff/assignments/new', label: 'Create Assignment', icon: <FolderPlus className="w-4 h-4" /> },
        { to: '/calendar', label: 'Calendar', icon: <CalendarDays className="w-4 h-4" /> },
        { to: '/staff/progress', label: 'Progress', icon: <BarChart3 className="w-4 h-4" /> },
        { to: '/notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" />, badge: unreadCount },
        { to: '/settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
      ];
    }

    return [
      { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
      { to: '/admin/users', label: 'Users', icon: <Users className="w-4 h-4" /> },
      { to: '/admin/classes', label: 'Classes', icon: <ShieldCheck className="w-4 h-4" /> },
      { to: '/admin/subjects', label: 'Subjects', icon: <BookOpen className="w-4 h-4" /> },
      { to: '/admin/assignments', label: 'Assignments', icon: <ClipboardList className="w-4 h-4" /> },
      { to: '/calendar', label: 'Calendar', icon: <CalendarDays className="w-4 h-4" /> },
      { to: '/notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" />, badge: unreadCount },
      { to: '/settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
    ];
  }, [currentUser, unreadCount]);

  const pageTitle = useMemo(() => {
    const path = location.pathname;
    if (path === '/student') return 'Student Dashboard';
    if (path === '/student/assignments') return 'My Assignments';
    if (path === '/student/progress') return 'Academic Progress';
    if (path === '/staff') return 'Staff Dashboard';
    if (path === '/staff/assignments') return 'Manage Assignments';
    if (path === '/staff/assignments/new') return 'Create Assignment';
    if (path.includes('/staff/assignments/') && path.endsWith('/edit')) return 'Edit Assignment';
    if (path === '/staff/progress') return 'Student Progress Monitor';
    if (path === '/admin') return 'Administrator Dashboard';
    if (path === '/admin/users') return 'User Management';
    if (path === '/admin/classes') return 'Class Management';
    if (path === '/admin/subjects') return 'Subject Management';
    if (path === '/admin/assignments') return 'All Assignments';
    if (path === '/calendar') return 'Assignment Calendar';
    if (path === '/notifications') return 'Notifications Center';
    if (path === '/settings') return 'Account Settings';
    return 'DueMate';
  }, [location.pathname]);

  const handleRoleSwitch = (role: UserRole, close: () => void) => {
    const nextUser = switchDemoRole(role);
    close();
    if (nextUser) {
      navigate(role === 'student' ? '/student' : role === 'staff' ? '/staff' : '/admin');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGlobalSearch(e.target.value);
    if (
      currentUser &&
      !location.pathname.includes('assignments') &&
      e.target.value.trim().length > 1
    ) {
      // Keep user on current page if they want, or allow direct search inside pages
    }
  };

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <Sidebar
        items={sidebarItems}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-[#111C50] hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display text-base sm:text-lg font-semibold text-[#111C50] truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {/* Search Field */}
            <div className="relative hidden md:block w-56 lg:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={handleSearchChange}
                placeholder="Search assignments..."
                className="w-full pl-9 pr-3 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#6038E8]"
              />
            </div>

            {/* Notification Bell Dropdown */}
            <Dropdown
              trigger={
                <button
                  type="button"
                  aria-label={`Notifications (${unreadCount} unread)`}
                  className="relative p-2 text-slate-600 hover:text-[#111C50] hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <Bell className="w-4 h-4" aria-hidden="true" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-mono font-semibold text-white bg-[#6038E8] rounded-full tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>
              }
            >
              {(close) => (
                <div className="w-72">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#111C50]">Notifications</span>
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        navigate('/notifications');
                      }}
                      className="text-xs font-medium text-[#6038E8] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {userNotifications.slice(0, 4).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(item.id);
                          close();
                          navigate('/notifications');
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${
                          !item.readAt ? 'bg-[#E9E5FF]/35' : ''
                        }`}
                      >
                        <p className="text-xs font-semibold text-slate-900 truncate">{item.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{item.message}</p>
                        <p className="text-[11px] font-mono text-slate-400 mt-1">
                          {formatShortDate(item.createdAt)}
                        </p>
                      </button>
                    ))}
                    {userNotifications.length === 0 && (
                      <p className="px-4 py-6 text-center text-xs text-slate-500">
                        No notifications yet.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </Dropdown>

            {/* User Profile & Role Switcher Dropdown */}
            <Dropdown
              trigger={
                <button
                  type="button"
                  className="flex items-center gap-2.5 py-1 pl-1 pr-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#111C50] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                    {getInitials(currentUser.name)}
                  </div>
                  <div className="hidden sm:block text-left min-w-0">
                    <p className="text-xs font-semibold text-slate-900 leading-tight truncate max-w-[130px]">
                      {currentUser.name}
                    </p>
                    <p className="text-[11px] text-slate-500 capitalize leading-tight">
                      {currentUser.role === 'admin' ? 'Administrator' : currentUser.role}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                </button>
              }
            >
              {(close) => (
                <div className="py-1.5">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-[#111C50] truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 truncate">
                      {currentUser.email}
                    </p>
                  </div>

                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-[11px] font-medium text-slate-400 mb-1.5">
                      Switch Role Preview
                    </p>
                    <div className="grid grid-cols-3 gap-1">
                      {(['student', 'staff', 'admin'] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => handleRoleSwitch(r, close)}
                          className={`px-2 py-1 text-[11px] font-medium rounded-md capitalize transition-colors ${
                            currentUser.role === r
                              ? 'bg-[#6038E8] text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      close();
                      navigate('/settings');
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Settings className="w-3.5 h-3.5 text-slate-400" />
                    <span>Settings & Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      close();
                      handleLogout();
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </Dropdown>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-[#111C50] text-white text-xs font-medium rounded-lg shadow-lg border border-[#1B2B6F]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
