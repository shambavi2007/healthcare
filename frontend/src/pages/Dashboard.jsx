import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineCalendar, HiOutlineHeart, HiOutlineDocumentText, HiOutlineBell, HiOutlinePlus } from '../components/Icons';
import { appointmentApi, healthLogApi, notificationApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/EmptyState';
import { SkeletonCard } from '../components/Skeleton';

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ appointments: 0, logs: 0, unread: 0 });
  const [recent, setRecent] = useState({ appointments: [], logs: [] });

  useEffect(() => {
    Promise.all([
      appointmentApi.list({ limit: 5 }),
      healthLogApi.list({ limit: 5 }),
      notificationApi.list({ limit: 1 })
    ]).then(([apt, logs, notif]) => {
      setStats({ appointments: apt.total, logs: logs.total, unread: notif.unreadCount || 0 });
      setRecent({ appointments: apt.appointments || [], logs: logs.logs || [] });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const riskBadge = user?.riskLevel === 'high' ? (
    <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-red-100 text-red-700 border border-red-200">High Risk</span>
  ) : user?.riskLevel === 'medium' ? (
    <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-amber-100 text-amber-700 border border-amber-200">Medium Risk</span>
  ) : (
    <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-emerald-100 text-emerald-700 border border-emerald-200">Normal</span>
  );

  return (
    <div className="space-y-8">
      {/* Hero welcome card */}
      <div
        className="relative rounded-2xl overflow-hidden shadow-lg"
        style={{
          background: 'linear-gradient(135deg, #059669 0%, #047857 50%, #065f46 100%)'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/90 to-primary-800/70" />
        <div className="relative px-6 py-8 md:py-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-white font-bold text-2xl md:text-3xl border border-white/30">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white">Welcome back, {user?.name?.split(' ')[0]}</h1>
                <p className="text-primary-100 text-sm mt-1">Manage your health in one place</p>
                <div className="mt-3">{riskBadge}</div>
              </div>
            </div>
            {user?.role === 'patient' && (
              <Link
                to="/app/appointments/book"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-primary-700 font-semibold hover:bg-primary-50 transition-colors shadow-md"
              >
                <HiOutlinePlus className="w-5 h-5" />
                Book Appointment
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <Link to="/app/appointments" className="group bg-white rounded-2xl shadow-card hover:shadow-card-hover p-6 border border-slate-100 transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 text-sm font-medium">Appointments</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{stats.appointments}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                  <HiOutlineCalendar className="w-6 h-6" />
                </div>
              </div>
            </Link>
            <Link to="/app/health" className="group bg-white rounded-2xl shadow-card hover:shadow-card-hover p-6 border border-slate-100 transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 text-sm font-medium">Health Logs</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{stats.logs}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center group-hover:bg-accent-100 transition-colors">
                  <HiOutlineHeart className="w-6 h-6" />
                </div>
              </div>
            </Link>
            <Link to="/app/ehr" className="group bg-white rounded-2xl shadow-card hover:shadow-card-hover p-6 border border-slate-100 transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 text-sm font-medium">Records</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">View</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center group-hover:bg-slate-200 transition-colors">
                  <HiOutlineDocumentText className="w-6 h-6" />
                </div>
              </div>
            </Link>
            <div className="bg-white rounded-2xl shadow-card p-6 border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 text-sm font-medium">Alerts</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{stats.unread} unread</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <HiOutlineBell className="w-6 h-6" />
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Recent activity */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <HiOutlineCalendar className="w-5 h-5 text-primary-500" />
              Recent Appointments
            </h2>
          </div>
          <div className="p-6">
            {recent.appointments.length ? (
              <ul className="space-y-4">
                {recent.appointments.map((a) => (
                  <li key={a._id} className="flex justify-between items-center pb-4 border-b border-slate-50 last:border-0 last:pb-0">
                    <div>
                      <span className="font-medium text-slate-800">{new Date(a.date).toLocaleDateString()}</span>
                      <span className="text-slate-500 ml-2">{a.timeSlot}</span>
                    </div>
                    <span className={`px-3 py-1 rounded-lg text-xs font-medium ${a.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : a.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                      {a.status}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState type="appointments" title="No appointments" subtitle="Book your first appointment to get started." />
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <HiOutlineHeart className="w-5 h-5 text-accent-500" />
              Recent Health Logs
            </h2>
          </div>
          <div className="p-6">
            {recent.logs.length ? (
              <ul className="space-y-4">
                {recent.logs.slice(0, 5).map((l) => (
                  <li key={l._id} className="flex justify-between items-center pb-4 border-b border-slate-50 last:border-0 last:pb-0">
                    <span className="text-slate-600">{new Date(l.date).toLocaleDateString()}</span>
                    <div className="flex items-center gap-3">
                      {l.bloodPressure && <span className="text-slate-800 font-medium">{l.bloodPressure.systolic}/{l.bloodPressure.diastolic}</span>}
                      {l.isAbnormal && <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">Abnormal</span>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState type="health" title="No health logs" subtitle="Log your vitals to track your health trends." />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
