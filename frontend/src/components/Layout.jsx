import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useOffline } from '../context/OfflineContext';
import {
  HiOutlineHome,
  HiOutlineCalendar,
  HiOutlineHeart,
  HiOutlineDocumentText,
  HiOutlineUserGroup,
  HiOutlineUser,
  HiOutlineLogout,
  HiOutlineExclamation,
  HiOutlineClipboardList
} from './Icons';

export default function Layout() {
  const { user, logout } = useAuth();
  const { isOnline } = useOffline();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  if (!user) return null;

  const navItems = [
    { to: '/app/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    { to: '/app/appointments', label: 'Appointments', icon: HiOutlineCalendar },
    ...(user.role === 'patient' ? [{ to: '/app/appointments/book', label: 'Book', icon: HiOutlineClipboardList }] : []),
    { to: '/app/health', label: 'Health', icon: HiOutlineHeart },
    { to: '/app/ehr', label: 'Records', icon: HiOutlineDocumentText },
    ...(['doctor', 'admin', 'health_worker'].includes(user.role) ? [{ to: '/app/doctor', label: 'Doctor', icon: HiOutlineUserGroup }] : [])
  ];

  const isActive = (path) => location.pathname === path || (path !== '/app/dashboard' && location.pathname.startsWith(path));

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 via-white to-primary-50/30 medical-pattern">
      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 shadow-lg lg:shadow-none transform transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-slate-100">
            <Link to="/app/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-lg">C</div>
              <span className="font-bold text-slate-800 text-lg">Care Connect</span>
            </Link>
          </div>
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  isActive(to) ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {label}
              </Link>
            ))}
          </nav>
          {!isOnline && (
            <div className="mx-4 mb-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 text-amber-800 text-sm">
              <HiOutlineExclamation className="w-4 h-4 flex-shrink-0" />
              Offline mode
            </div>
          )}
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/30 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200">
          <div className="flex items-center justify-between px-4 lg:px-8 py-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-slate-100">
              <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <div className="flex-1" />
            <div className="relative">
              <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white font-semibold text-sm">
                  {user.name?.charAt(0) || 'U'}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="font-medium text-slate-800 text-sm">{user.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{user.role?.replace('_', ' ')}</p>
                </div>
              </button>
              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 py-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 z-20">
                    <Link to="/app/dashboard" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50">
                      <HiOutlineUser className="w-4 h-4" /> Profile
                    </Link>
                    <button onClick={() => { logout(); navigate('/login'); setProfileOpen(false); }} className="flex items-center gap-2 w-full px-4 py-2 text-left text-red-600 hover:bg-red-50">
                      <HiOutlineLogout className="w-4 h-4" /> Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
