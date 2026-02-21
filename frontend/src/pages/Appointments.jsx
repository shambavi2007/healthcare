import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineCalendar, HiOutlinePlus, HiOutlineVideoCamera, HiOutlineUser, HiOutlineCheck, HiOutlineX } from '../components/Icons';
import { appointmentApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { SkeletonTable } from '../components/Skeleton';

export default function Appointments() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [list, setList] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState(null);
  const limit = 10;

  useEffect(() => {
    setLoading(true);
    appointmentApi.list({ page, limit }).then(({ appointments, total: t }) => {
      setList(appointments || []);
      setTotal(t || 0);
    }).catch(() => setList([])).finally(() => setLoading(false));
  }, [page]);

  const updateStatus = async (id, status) => {
    setConfirm(null);
    try {
      await appointmentApi.updateStatus(id, status);
      setList((prev) => prev.map((a) => (a._id === id ? { ...a, status } : a)));
      toast(status === 'cancelled' ? 'Appointment cancelled' : status === 'confirmed' ? 'Appointment confirmed' : 'Appointment completed', 'success');
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const statusStyles = {
    confirmed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    completed: 'bg-slate-100 text-slate-600 border-slate-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200'
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <HiOutlineCalendar className="w-8 h-8 text-primary-500" />
            Appointments
          </h1>
          <p className="text-slate-500 mt-1">View and manage your appointments</p>
        </div>
        {user?.role === 'patient' && (
          <Link to="/app/appointments/book" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 transition-colors">
            <HiOutlinePlus className="w-5 h-5" />
            Book
          </Link>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
        {loading ? (
          <SkeletonTable rows={6} />
        ) : list.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">{user?.role === 'doctor' ? 'Patient' : 'Doctor'}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                    {user?.role !== 'patient' && <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {list.map((a) => (
                    <tr key={a._id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 text-sm font-medium text-slate-800">{new Date(a.date).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{a.timeSlot}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600">
                            <HiOutlineUser className="w-4 h-4" />
                          </div>
                          <span className="font-medium">{user?.role === 'doctor' ? a.patient?.name : a.doctor?.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs ${a.type === 'teleconsultation' ? 'bg-accent-50 text-accent-700' : 'bg-slate-100 text-slate-700'}`}>
                          {a.type === 'teleconsultation' ? <HiOutlineVideoCamera className="w-3.5 h-3.5" /> : <HiOutlineUser className="w-3.5 h-3.5" />}
                          {a.type === 'teleconsultation' ? 'Tele' : 'In-person'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-lg text-xs font-medium border ${statusStyles[a.status] || 'bg-slate-100 text-slate-600'}`}>
                          {a.status}
                        </span>
                      </td>
                      {user?.role !== 'patient' && ['pending', 'confirmed'].includes(a.status) && (
                        <td className="px-6 py-4 flex gap-2">
                          {a.status === 'pending' && (
                            <button onClick={() => updateStatus(a._id, 'confirmed')} className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100">
                              <HiOutlineCheck className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => setConfirm({ id: a._id, status: 'cancelled', name: user?.role === 'doctor' ? a.patient?.name : a.doctor?.name })} className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100">
                            <HiOutlineX className="w-4 h-4" />
                          </button>
                          {a.status === 'confirmed' && (
                            <button onClick={() => updateStatus(a._id, 'completed')} className="p-2 rounded-lg bg-primary-50 text-primary-600 hover:bg-primary-100">
                              <HiOutlineCheck className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {total > limit && (
              <div className="flex justify-center gap-2 p-4 border-t border-slate-100">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-4 py-2 rounded-lg border border-slate-200 disabled:opacity-50 hover:bg-slate-50">Prev</button>
                <span className="px-4 py-2 text-sm text-slate-600">Page {page} of {Math.ceil(total / limit)}</span>
                <button onClick={() => setPage((p) => p + 1)} disabled={page >= Math.ceil(total / limit)} className="px-4 py-2 rounded-lg border border-slate-200 disabled:opacity-50 hover:bg-slate-50">Next</button>
              </div>
            )}
          </>
        ) : (
          <EmptyState type="appointments" title="No appointments" subtitle="Book your first appointment to get started." />
        )}
      </div>

      <ConfirmDialog
        open={!!confirm}
        title="Cancel appointment?"
        message={confirm ? `Are you sure you want to cancel the appointment with ${confirm.name}?` : ''}
        confirmLabel="Cancel appointment"
        onConfirm={() => confirm && updateStatus(confirm.id, confirm.status)}
        onCancel={() => setConfirm(null)}
        variant="danger"
      />
    </div>
  );
}
