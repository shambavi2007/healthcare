import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HiOutlineUserGroup, HiOutlineExclamation, HiOutlineFilter, HiOutlineCalendar, HiOutlineChartBar } from '../components/Icons';
import { userApi, healthLogApi, appointmentApi } from '../services/api';
import EmptyState from '../components/EmptyState';

export default function DoctorDashboard() {
  const [highRisk, setHighRisk] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [trends, setTrends] = useState([]);
  const [filter, setFilter] = useState({ chronicCondition: '', riskLevel: '' });

  useEffect(() => {
    userApi.highRiskPatients().then(({ patients: p }) => setHighRisk(p || [])).catch(() => setHighRisk([]));
    appointmentApi.list({ limit: 10 }).then(({ appointments: a }) => setAppointments(a || [])).catch(() => setAppointments([]));
  }, []);

  useEffect(() => {
    const params = {};
    if (filter.chronicCondition) params.chronicCondition = filter.chronicCondition;
    if (filter.riskLevel) params.riskLevel = filter.riskLevel;
    userApi.patients(params).then(({ patients: p }) => setPatients(p || [])).catch(() => setPatients([]));
  }, [filter.chronicCondition, filter.riskLevel]);

  useEffect(() => {
    if (!selectedPatient) return setTrends([]);
    healthLogApi.trends(selectedPatient._id, 14).then(({ trends: t }) => setTrends(t || [])).catch(() => setTrends([]));
  }, [selectedPatient]);

  const chartData = trends.map((t) => ({
    date: new Date(t.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    bp: t.bloodPressure?.systolic,
    sugar: t.bloodSugar,
    hr: t.heartRate,
    o2: t.oxygenLevel
  })).filter((d) => d.bp || d.sugar || d.hr || d.o2);

  const todayAppointments = appointments.filter((a) => new Date(a.date).toDateString() === new Date().toDateString());

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <HiOutlineUserGroup className="w-8 h-8 text-primary-500" />
          Doctor Dashboard
        </h1>
        <p className="text-slate-500 mt-1">Manage patients and view analytics</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <HiOutlineExclamation className="w-5 h-5 text-red-500" />
            <h2 className="font-semibold text-slate-800">High-Risk Patients</h2>
          </div>
          <div className="p-6">
            {highRisk.length ? (
              <ul className="space-y-3">
                {highRisk.map((p) => (
                  <li key={p._id}>
                    <button onClick={() => setSelectedPatient(p)} className="w-full flex justify-between items-center p-3 rounded-xl hover:bg-red-50/50 transition-colors text-left">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-medium">
                          {p.name?.charAt(0)}
                        </div>
                        <span className="font-medium text-slate-800">{p.name}</span>
                      </div>
                      <span className="px-3 py-1 rounded-lg text-sm font-medium bg-red-100 text-red-700">Score: {p.riskScore}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState type="records" title="No high-risk patients" subtitle="Patients with 3+ abnormal readings in 7 days appear here." />
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
          <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <HiOutlineFilter className="w-5 h-5 text-primary-500" />
            Filter Patients
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Chronic Condition</label>
              <input type="text" placeholder="e.g. Diabetes" value={filter.chronicCondition} onChange={(e) => setFilter({ ...filter, chronicCondition: e.target.value })} className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Risk Level</label>
              <select value={filter.riskLevel} onChange={(e) => setFilter({ ...filter, riskLevel: e.target.value })} className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500">
                <option value="">All</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Patients</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Chronic Conditions</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Risk</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patients.slice(0, 15).map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4">
                    <button onClick={() => setSelectedPatient(p)} className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium">
                      <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 text-sm">{p.name?.charAt(0)}</div>
                      {p.name}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{p.chronicConditions?.join(', ') || '-'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                      p.riskLevel === 'high' ? 'bg-red-100 text-red-700' :
                      p.riskLevel === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>{p.riskLevel || 'low'}</span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">{p.riskScore ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedPatient && chartData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <HiOutlineChartBar className="w-5 h-5 text-primary-500" />
            Health Trends: {selectedPatient.name}
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" fontSize={12} stroke="#94a3b8" />
                <YAxis fontSize={12} stroke="#94a3b8" />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                <Line type="monotone" dataKey="bp" name="BP" stroke="#10b981" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="sugar" name="Sugar" stroke="#3b82f6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="hr" name="HR" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="o2" name="O2" stroke="#f59e0b" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
        <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <HiOutlineCalendar className="w-5 h-5 text-primary-500" />
          Today&apos;s Appointments
        </h2>
        {todayAppointments.length ? (
          <ul className="space-y-3">
            {todayAppointments.map((a) => (
              <li key={a._id} className="flex justify-between items-center p-4 rounded-xl bg-slate-50 border border-slate-100">
                <span className="font-medium text-slate-800">{a.patient?.name}</span>
                <span className="text-slate-500">{a.timeSlot}</span>
                <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                  a.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' :
                  a.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                }`}>{a.status}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState type="appointments" title="No appointments today" subtitle="Your schedule is clear for today." />
        )}
      </div>
    </div>
  );
}
