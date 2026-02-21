import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import {
  HiOutlineHeart,
  HiOutlineQuestionMarkCircle,
  HiOutlineBeaker,
  HiOutlineSparkles,
  HiOutlineThermometer,
  HiOutlineScale,
  HiOutlineLightningBolt
} from '../components/Icons';
import { healthLogApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useOffline } from '../context/OfflineContext';
import { useToast } from '../context/ToastContext';
import { addToQueue } from '../services/offlineSync';
import EmptyState from '../components/EmptyState';
import { SkeletonTable, SkeletonChart } from '../components/Skeleton';

const BP_SYSTOLIC_THRESHOLD = 140;
const SUGAR_THRESHOLD = 180;
const O2_THRESHOLD = 94;
const HR_THRESHOLD = 110;

const HealthField = ({ icon: Icon, label, tooltip, children, abnormal }) => (
  <div className={`rounded-xl border p-4 transition-colors ${abnormal ? 'border-red-200 bg-red-50/50' : 'border-slate-200 bg-white'}`}>
    <div className="flex items-center gap-2 mb-2">
      <Icon className={`w-5 h-5 ${abnormal ? 'text-red-500' : 'text-primary-500'}`} />
      <label className="font-medium text-slate-700">{label}</label>
      {tooltip && (
        <span title={tooltip} className="text-slate-400 hover:text-slate-600 cursor-help">
          <HiOutlineQuestionMarkCircle className="w-4 h-4" />
        </span>
      )}
    </div>
    {children}
  </div>
);

export default function HealthLogs() {
  const { user } = useAuth();
  const { isOnline } = useOffline();
  const { toast } = useToast();
  const [logs, setLogs] = useState([]);
  const [trends, setTrends] = useState([]);
  const [form, setForm] = useState({ bloodPressure: { systolic: '', diastolic: '' }, bloodSugar: '', heartRate: '', oxygenLevel: '', temperature: '', weight: '', notes: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 15;

  useEffect(() => {
    setLoading(true);
    healthLogApi.list({ page, limit }).then(({ logs: l }) => setLogs(l || [])).catch(() => setLogs([])).finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    if (user?.role === 'patient') {
      healthLogApi.trends(user.id || user._id, 30).then(({ trends: t }) => setTrends(t || [])).catch(() => setTrends([]));
    }
  }, [user, logs]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      bloodPressure: form.bloodPressure.systolic && form.bloodPressure.diastolic ? { systolic: +form.bloodPressure.systolic, diastolic: +form.bloodPressure.diastolic } : undefined,
      bloodSugar: form.bloodSugar ? +form.bloodSugar : undefined,
      heartRate: form.heartRate ? +form.heartRate : undefined,
      oxygenLevel: form.oxygenLevel ? +form.oxygenLevel : undefined,
      temperature: form.temperature ? +form.temperature : undefined,
      weight: form.weight ? +form.weight : undefined,
      notes: form.notes || undefined
    };
    if (Object.values(payload).every((v) => v === undefined || (typeof v === 'object' && Object.keys(v).length === 0))) {
      toast('Enter at least one value', 'error');
      setSubmitting(false);
      return;
    }
    try {
      if (!isOnline) {
        addToQueue({ type: 'health_log', payload });
        setForm({ bloodPressure: { systolic: '', diastolic: '' }, bloodSugar: '', heartRate: '', oxygenLevel: '', temperature: '', weight: '', notes: '' });
        toast('Saved offline. Will sync when online.', 'success');
        return;
      }
      await healthLogApi.create(payload);
      setForm({ bloodPressure: { systolic: '', diastolic: '' }, bloodSugar: '', heartRate: '', oxygenLevel: '', temperature: '', weight: '', notes: '' });
      setLogs([]);
      setPage(1);
      healthLogApi.list({ page: 1, limit }).then(({ logs: l }) => setLogs(l || []));
      toast('Health log saved successfully', 'success');
    } catch (e) {
      toast(e.message || 'Failed to save', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const chartData = trends.map((t) => ({
    date: new Date(t.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    bp: t.bloodPressure?.systolic,
    sugar: t.bloodSugar,
    hr: t.heartRate,
    o2: t.oxygenLevel
  })).filter((d) => d.bp || d.sugar || d.hr || d.o2);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <HiOutlineHeart className="w-8 h-8 text-primary-500" />
          Health Monitoring
        </h1>
        <p className="text-slate-500 mt-1">Track your vital signs and view trends</p>
      </div>

      {user?.role === 'patient' && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-card border border-slate-100 p-6 md:p-8">
          <h2 className="text-lg font-semibold text-slate-800 mb-6 flex items-center gap-2">
            <HiOutlineBeaker className="w-5 h-5 text-primary-500" />
            Log Vital Signs
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <HealthField icon={HiOutlineHeart} label="Blood Pressure (mmHg)" tooltip="Normal: &lt;120/80. High: ≥140/90" abnormal={form.bloodPressure.systolic >= BP_SYSTOLIC_THRESHOLD || form.bloodPressure.diastolic >= 90}>
              <div className="flex gap-2">
                <input type="number" placeholder="120" value={form.bloodPressure.systolic} onChange={(e) => setForm({ ...form, bloodPressure: { ...form.bloodPressure, systolic: e.target.value } })} className="flex-1 px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
                <span className="flex items-center text-slate-400">/</span>
                <input type="number" placeholder="80" value={form.bloodPressure.diastolic} onChange={(e) => setForm({ ...form, bloodPressure: { ...form.bloodPressure, diastolic: e.target.value } })} className="flex-1 px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
              </div>
            </HealthField>
            <HealthField icon={HiOutlineBeaker} label="Blood Sugar (mg/dL)" tooltip="Fasting normal: 70-100. High: >180" abnormal={form.bloodSugar >= SUGAR_THRESHOLD}>
              <input type="number" placeholder="100" value={form.bloodSugar} onChange={(e) => setForm({ ...form, bloodSugar: e.target.value })} className="w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500" />
            </HealthField>
            <HealthField icon={HiOutlineLightningBolt} label="Heart Rate (bpm)" tooltip="Normal: 60-100. High: >110" abnormal={form.heartRate > HR_THRESHOLD}>
              <input type="number" placeholder="72" value={form.heartRate} onChange={(e) => setForm({ ...form, heartRate: e.target.value })} className="w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500" />
            </HealthField>
            <HealthField icon={HiOutlineSparkles} label="Oxygen Level (%)" tooltip="Normal: ≥95%. Low: &lt;94%" abnormal={form.oxygenLevel && form.oxygenLevel < O2_THRESHOLD}>
              <input type="number" placeholder="98" value={form.oxygenLevel} onChange={(e) => setForm({ ...form, oxygenLevel: e.target.value })} className="w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500" />
            </HealthField>
            <HealthField icon={HiOutlineThermometer} label="Temperature (°C)">
              <input type="number" step="0.1" placeholder="36.5" value={form.temperature} onChange={(e) => setForm({ ...form, temperature: e.target.value })} className="w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500" />
            </HealthField>
            <HealthField icon={HiOutlineScale} label="Weight (kg)">
              <input type="number" step="0.1" placeholder="70" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} className="w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500" />
            </HealthField>
          </div>
          <div className="mt-6">
            <label className="block font-medium text-slate-700 mb-2">Notes</label>
            <input type="text" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional notes" className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500" />
          </div>
          <button type="submit" disabled={submitting} className="mt-6 bg-primary-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors">
            {submitting ? 'Saving...' : 'Save Log'}
          </button>
        </form>
      )}

      {chartData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Trends (30 days)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" fontSize={12} stroke="#94a3b8" />
                <YAxis fontSize={12} stroke="#94a3b8" />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                {chartData.some((d) => d.bp >= BP_SYSTOLIC_THRESHOLD) && <ReferenceLine y={BP_SYSTOLIC_THRESHOLD} stroke="#ef4444" strokeDasharray="3 3" />}
                <Line type="monotone" dataKey="bp" name="BP (sys)" stroke="#10b981" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="sugar" name="Sugar" stroke="#3b82f6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="hr" name="HR" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="o2" name="O2" stroke="#f59e0b" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500 mt-3">Thresholds: BP&gt;140, Sugar&gt;180, O2&lt;94, HR&gt;110 → Abnormal</p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Recent Logs</h2>
        </div>
        {loading ? (
          <SkeletonTable rows={8} inCard />
        ) : logs.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">BP</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sugar</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">HR</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">O2</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((l) => {
                    const anyAbn = l.isAbnormal;
                    return (
                      <tr key={l._id} className={anyAbn ? 'bg-red-50/50' : 'hover:bg-slate-50/50'}>
                        <td className="px-6 py-4 text-sm text-slate-600">{new Date(l.date).toLocaleString()}</td>
                        <td className="px-6 py-4 text-sm font-medium">{l.bloodPressure ? `${l.bloodPressure.systolic}/${l.bloodPressure.diastolic}` : '-'}</td>
                        <td className="px-6 py-4 text-sm">{l.bloodSugar ?? '-'}</td>
                        <td className="px-6 py-4 text-sm">{l.heartRate ?? '-'}</td>
                        <td className="px-6 py-4 text-sm">{l.oxygenLevel ?? '-'}</td>
                        <td className="px-6 py-4">
                          {l.isAbnormal ? <span className="px-3 py-1 rounded-lg text-xs font-medium bg-red-100 text-red-700">Abnormal</span> : <span className="px-3 py-1 rounded-lg text-xs font-medium bg-emerald-100 text-emerald-700">OK</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {logs.length >= limit && (
              <div className="flex justify-center gap-2 p-4 border-t border-slate-100">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-4 py-2 rounded-lg border border-slate-200 disabled:opacity-50 hover:bg-slate-50">Prev</button>
                <button onClick={() => setPage((p) => p + 1)} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">Next</button>
              </div>
            )}
          </>
        ) : (
          <EmptyState type="health" title="No health logs" subtitle="Add your first vital signs to see them here." />
        )}
      </div>
    </div>
  );
}
