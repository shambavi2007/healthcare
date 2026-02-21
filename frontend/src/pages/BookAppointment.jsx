import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineUser, HiOutlineCalendar, HiOutlineClock, HiOutlineCheckCircle, HiOutlineVideoCamera } from '../components/Icons';
import { appointmentApi } from '../services/api';
import { useToast } from '../context/ToastContext';

const STEPS = ['Doctor', 'Date & Time', 'Confirm'];

export default function BookAppointment() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [form, setForm] = useState({ doctor: '', type: 'in_person', date: '', timeSlot: '', reason: '' });
  const [available, setAvailable] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setLoadingDoctors(true);
    appointmentApi.doctors().then(({ doctors: d }) => setDoctors(d || [])).catch(() => setDoctors([])).finally(() => setLoadingDoctors(false));
  }, []);

  useEffect(() => {
    if (!form.doctor || !form.date) return setAvailable([]);
    setLoadingSlots(true);
    appointmentApi.doctorSchedule(form.doctor, form.date).then(({ available: a }) => setAvailable(a || [])).catch(() => setAvailable([])).finally(() => setLoadingSlots(false));
  }, [form.doctor, form.date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setSubmitting(true);
    try {
      await appointmentApi.create(form);
      setSuccess(true);
      toast('Appointment booked successfully!', 'success');
      setTimeout(() => navigate('/app/appointments'), 2000);
    } catch (e) {
      setErr(e.message || 'Failed to book');
      toast(e.message || 'Failed to book', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().slice(0, 10);
  const currentStep = form.doctor ? (form.date && form.timeSlot ? 3 : 2) : 1;
  const selectedDoctor = doctors.find((d) => d._id === form.doctor);

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-6">
          <HiOutlineCheckCircle className="w-12 h-12 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Appointment Booked!</h2>
        <p className="text-slate-500">Redirecting to appointments...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <HiOutlineCalendar className="w-8 h-8 text-primary-500" />
          Book Appointment
        </h1>
        <p className="text-slate-500 mt-1">Select a doctor and choose your slot</p>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center gap-2">
        {STEPS.map((step, i) => (
          <React.Fragment key={step}>
            <div className={`flex items-center gap-2 ${i + 1 <= currentStep ? 'text-primary-600' : 'text-slate-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${i + 1 <= currentStep ? 'bg-primary-100 text-primary-700' : 'bg-slate-100'}`}>
                {i + 1}
              </div>
              <span className="text-sm font-medium hidden sm:inline">{step}</span>
            </div>
            {i < STEPS.length - 1 && <div className="flex-1 h-0.5 bg-slate-200 max-w-[60px]" />}
          </React.Fragment>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-card border border-slate-100 p-6 md:p-8 space-y-6">
        {err && <div className="p-4 rounded-xl bg-red-50 text-red-700 text-sm">{err}</div>}

        <div>
          <label className="block font-medium text-slate-700 mb-2">Select Doctor</label>
          <select value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value, timeSlot: '' })} required
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            disabled={loadingDoctors}>
            <option value="">Choose a doctor</option>
            {doctors.map((d) => (
              <option key={d._id} value={d._id}>{d.name} — {d.specialization}</option>
            ))}
          </select>
          {selectedDoctor && (
            <div className="mt-3 flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600">
                <HiOutlineUser className="w-6 h-6" />
              </div>
              <div>
                <p className="font-medium text-slate-800">{selectedDoctor.name}</p>
                <p className="text-sm text-slate-500">{selectedDoctor.specialization}</p>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-2">Appointment Type</label>
          <div className="flex gap-4">
            <button type="button" onClick={() => setForm({ ...form, type: 'in_person' })} className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-colors ${form.type === 'in_person' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-200 hover:border-slate-300'}`}>
              <HiOutlineUser className="w-5 h-5" /> In-person
            </button>
            <button type="button" onClick={() => setForm({ ...form, type: 'teleconsultation' })} className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-colors ${form.type === 'teleconsultation' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-200 hover:border-slate-300'}`}>
              <HiOutlineVideoCamera className="w-5 h-5" /> Teleconsultation
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium text-slate-700 mb-2">Date</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value, timeSlot: '' })} required min={minDate}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500" />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-2 flex items-center gap-2">
              <HiOutlineClock className="w-4 h-4" /> Time Slot
            </label>
            <select value={form.timeSlot} onChange={(e) => setForm({ ...form, timeSlot: e.target.value })} required
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              disabled={!available.length || loadingSlots}>
              <option value="">{loadingSlots ? 'Loading...' : 'Select slot'}</option>
              {available.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-2">Reason (optional)</label>
          <input type="text" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Brief reason for visit"
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500" />
        </div>

        <button type="submit" disabled={submitting} className="w-full bg-primary-600 text-white py-3 rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors">
          {submitting ? 'Booking...' : 'Book Appointment'}
        </button>
      </form>
    </div>
  );
}
