import React, { useState, useEffect } from 'react';
import { HiOutlineDocumentText, HiOutlineBeaker, HiOutlineClipboardListIcon, FiPill, HiOutlinePlus } from '../components/Icons';
import { ehrApi, userApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';

export default function EHR() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patients, setPatients] = useState([]);
  const [diagnosis, setDiagnosis] = useState([]);
  const [prescription, setPrescription] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddLab, setShowAddLab] = useState(false);
  const [showAddMed, setShowAddMed] = useState(false);
  const [showAddDiag, setShowAddDiag] = useState(false);
  const [showAddRx, setShowAddRx] = useState(false);
  const [labForm, setLabForm] = useState({ reportType: '', notes: '' });
  const [medForm, setMedForm] = useState({ medicationName: '', dosage: '', scheduledTime: '' });
  const [diagForm, setDiagForm] = useState({ condition: '', description: '', isChronic: false });
  const [rxForm, setRxForm] = useState({ medications: [{ name: '', dosage: '', frequency: '', duration: '' }], notes: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (['doctor', 'admin', 'health_worker'].includes(user?.role)) {
      userApi.patients({}).then(({ patients: p }) => setPatients(p || [])).catch(() => setPatients([]));
    }
  }, [user?.role]);

  useEffect(() => {
    const patientId = user?.role === 'patient' ? (user?.id || user?._id) : selectedPatient?._id;
    if (!patientId) return setLoading(false);
    Promise.all([
      ehrApi.diagnosis(patientId),
      ehrApi.prescription(patientId),
      ehrApi.labReports(patientId),
      ehrApi.medications({ patient: patientId })
    ]).then(([d, p, l, m]) => {
      setDiagnosis(d.diagnosis || []);
      setPrescription(p.prescription || []);
      setLabReports(l.reports || []);
      setMedications(m.medications || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user?.role, user?.id, user?._id, selectedPatient?._id]);

  const patientId = user?.role === 'patient' ? (user?.id || user?._id) : selectedPatient?._id;

  const refreshData = () => {
    const pid = user?.role === 'patient' ? (user?.id || user?._id) : selectedPatient?._id;
    if (!pid) return;
    Promise.all([
      ehrApi.diagnosis(pid),
      ehrApi.prescription(pid),
      ehrApi.labReports(pid),
      ehrApi.medications({ patient: pid })
    ]).then(([d, p, l, m]) => {
      setDiagnosis(d.diagnosis || []);
      setPrescription(p.prescription || []);
      setLabReports(l.reports || []);
      setMedications(m.medications || []);
    }).catch(() => {});
  };

  const handleAddLab = async (e) => {
    e.preventDefault();
    if (!labForm.reportType.trim()) { toast('Report type required', 'error'); return; }
    setSubmitting(true);
    try {
      await ehrApi.createLabReport({ patient: patientId, reportType: labForm.reportType, notes: labForm.notes });
      toast('Lab report added', 'success');
      setLabForm({ reportType: '', notes: '' });
      setShowAddLab(false);
      refreshData();
    } catch (err) { toast(err.message, 'error'); } finally { setSubmitting(false); }
  };

  const handleAddMed = async (e) => {
    e.preventDefault();
    if (!medForm.medicationName.trim()) { toast('Medication name required', 'error'); return; }
    setSubmitting(true);
    try {
      await ehrApi.createMedication({ patient: patientId, ...medForm });
      toast('Medication added', 'success');
      setMedForm({ medicationName: '', dosage: '', scheduledTime: '' });
      setShowAddMed(false);
      refreshData();
    } catch (err) { toast(err.message, 'error'); } finally { setSubmitting(false); }
  };

  const handleAddDiag = async (e) => {
    e.preventDefault();
    if (!diagForm.condition.trim()) { toast('Condition required', 'error'); return; }
    setSubmitting(true);
    try {
      await ehrApi.createDiagnosis({ patient: patientId, ...diagForm });
      toast('Diagnosis added', 'success');
      setDiagForm({ condition: '', description: '', isChronic: false });
      setShowAddDiag(false);
      refreshData();
    } catch (err) { toast(err.message, 'error'); } finally { setSubmitting(false); }
  };

  const handleAddRx = async (e) => {
    e.preventDefault();
    const validMeds = rxForm.medications.filter(m => m.name?.trim() && m.dosage?.trim());
    if (!validMeds.length) { toast('Add at least one medication', 'error'); return; }
    setSubmitting(true);
    try {
      await ehrApi.createPrescription({ patient: patientId, medications: validMeds, notes: rxForm.notes });
      toast('Prescription added', 'success');
      setRxForm({ medications: [{ name: '', dosage: '', frequency: '', duration: '' }], notes: '' });
      setShowAddRx(false);
      refreshData();
    } catch (err) { toast(err.message, 'error'); } finally { setSubmitting(false); }
  };

  if (loading && !selectedPatient && user?.role !== 'patient') return null;
  if (!patientId && ['doctor', 'admin', 'health_worker'].includes(user?.role)) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <HiOutlineDocumentText className="w-8 h-8 text-primary-500" />
          Electronic Health Records
        </h1>
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
          <label className="block font-medium text-slate-700 mb-2">Select Patient</label>
          <select value={selectedPatient?._id || ''} onChange={(e) => setSelectedPatient(patients.find(p => p._id === e.target.value) || null)} className="w-full max-w-md px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500">
            <option value="">Choose patient</option>
            {patients.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
        </div>
      </div>
    );
  }

  if (loading) return <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-12 w-12 border-2 border-primary-500 border-t-transparent" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <HiOutlineDocumentText className="w-8 h-8 text-primary-500" />
          Electronic Health Records
        </h1>
        {selectedPatient && (
          <select value={selectedPatient._id} onChange={(e) => setSelectedPatient(patients.find(p => p._id === e.target.value) || null)} className="px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 max-w-xs">
            {patients.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
        )}
      </div>

      <div className="space-y-6">
        {/* Diagnosis */}
        <section className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <HiOutlineClipboardListIcon className="w-5 h-5 text-primary-500" />
              Diagnosis History
            </h2>
            {['doctor', 'admin'].includes(user?.role) && (
              <button onClick={() => setShowAddDiag(!showAddDiag)} className="inline-flex items-center gap-1 text-primary-600 text-sm font-medium hover:text-primary-700">
                <HiOutlinePlus className="w-4 h-4" /> Add
              </button>
            )}
          </div>
          {showAddDiag && ['doctor', 'admin'].includes(user?.role) && (
            <form onSubmit={handleAddDiag} className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
              <input value={diagForm.condition} onChange={(e) => setDiagForm({ ...diagForm, condition: e.target.value })} placeholder="Condition *" required className="w-full px-4 py-2 border rounded-lg" />
              <input value={diagForm.description} onChange={(e) => setDiagForm({ ...diagForm, description: e.target.value })} placeholder="Description" className="w-full px-4 py-2 border rounded-lg" />
              <label className="flex items-center gap-2"><input type="checkbox" checked={diagForm.isChronic} onChange={(e) => setDiagForm({ ...diagForm, isChronic: e.target.checked })} /> Chronic</label>
              <div className="flex gap-2"><button type="submit" disabled={submitting} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">Save</button><button type="button" onClick={() => setShowAddDiag(false)} className="px-4 py-2 border rounded-lg text-sm">Cancel</button></div>
            </form>
          )}
          {diagnosis.length ? (
            <ul className="space-y-4">
              {diagnosis.map((d) => (
                <li key={d._id} className="border-l-4 border-primary-500 pl-4 py-3 rounded-r-lg bg-slate-50/50">
                  <p className="font-medium text-slate-800">{d.condition}</p>
                  {d.description && <p className="text-sm text-slate-500 mt-1">{d.description}</p>}
                  <p className="text-xs text-slate-400 mt-2">{new Date(d.date).toLocaleDateString()} · {d.doctor?.name} {d.isChronic && <span className="text-amber-600 font-medium">Chronic</span>}</p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState type="records" title="No diagnosis" subtitle="Diagnosis records will appear here." />
          )}
        </section>

        {/* Prescriptions - doctor signature style */}
        <section className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
          <div className="flex items-center justify-between p-6 pb-0">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <FiPill className="w-5 h-5 text-primary-500" />
              Prescriptions
            </h2>
            {['doctor', 'admin'].includes(user?.role) && (
              <button onClick={() => setShowAddRx(!showAddRx)} className="inline-flex items-center gap-1 text-primary-600 text-sm font-medium hover:text-primary-700">
                <HiOutlinePlus className="w-4 h-4" /> Add
              </button>
            )}
          </div>
          {showAddRx && ['doctor', 'admin'].includes(user?.role) && (
            <form onSubmit={handleAddRx} className="m-6 p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
              {rxForm.medications.map((m, i) => (
                <div key={i} className="grid grid-cols-2 gap-2">
                  <input value={m.name} onChange={(e) => { const n = [...rxForm.medications]; n[i] = { ...n[i], name: e.target.value }; setRxForm({ ...rxForm, medications: n }); }} placeholder="Medicine *" className="px-4 py-2 border rounded-lg" />
                  <input value={m.dosage} onChange={(e) => { const n = [...rxForm.medications]; n[i] = { ...n[i], dosage: e.target.value }; setRxForm({ ...rxForm, medications: n }); }} placeholder="Dosage *" className="px-4 py-2 border rounded-lg" />
                  <input value={m.frequency} onChange={(e) => { const n = [...rxForm.medications]; n[i] = { ...n[i], frequency: e.target.value }; setRxForm({ ...rxForm, medications: n }); }} placeholder="Frequency" className="px-4 py-2 border rounded-lg col-span-2" />
                </div>
              ))}
              <button type="button" onClick={() => setRxForm({ ...rxForm, medications: [...rxForm.medications, { name: '', dosage: '', frequency: '', duration: '' }] })} className="text-sm text-primary-600">+ Add another</button>
              <input value={rxForm.notes} onChange={(e) => setRxForm({ ...rxForm, notes: e.target.value })} placeholder="Notes" className="w-full px-4 py-2 border rounded-lg" />
              <div className="flex gap-2"><button type="submit" disabled={submitting} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">Save</button><button type="button" onClick={() => setShowAddRx(false)} className="px-4 py-2 border rounded-lg text-sm">Cancel</button></div>
            </form>
          )}
          {prescription.length ? (
            <div className="p-6 space-y-6">
              {prescription.map((p) => (
                <div key={p._id} className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="bg-slate-50 px-6 py-4 flex justify-between items-center">
                    <span className="text-sm text-slate-500">{new Date(p.date).toLocaleDateString()}</span>
                    <span className="text-sm font-medium text-slate-700">{p.doctor?.name}</span>
                  </div>
                  <div className="p-6">
                    <ul className="space-y-3">
                      {p.medications?.map((m, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                            <FiPill className="w-4 h-4 text-primary-600" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-800">{m.name} — {m.dosage}</p>
                            {(m.frequency || m.duration) && <p className="text-sm text-slate-500">{m.frequency} {m.duration && `· ${m.duration}`}</p>}
                            {m.instructions && <p className="text-xs text-slate-400 mt-1">{m.instructions}</p>}
                          </div>
                        </li>
                      ))}
                    </ul>
                    {p.notes && <p className="mt-4 text-sm text-slate-600 border-t border-slate-100 pt-4">Notes: {p.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6"><EmptyState type="records" title="No prescriptions" subtitle="Prescription records will appear here." /></div>
          )}
        </section>

        {/* Lab reports */}
        <section className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <HiOutlineBeaker className="w-5 h-5 text-primary-500" />
              Lab Reports
            </h2>
            <button onClick={() => setShowAddLab(!showAddLab)} className="inline-flex items-center gap-1 text-primary-600 text-sm font-medium hover:text-primary-700">
              <HiOutlinePlus className="w-4 h-4" /> Upload
            </button>
          </div>
          {showAddLab && (
            <form onSubmit={handleAddLab} className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
              <input value={labForm.reportType} onChange={(e) => setLabForm({ ...labForm, reportType: e.target.value })} placeholder="Report type (e.g. Blood Test, X-Ray) *" required className="w-full px-4 py-2 border rounded-lg" />
              <input value={labForm.notes} onChange={(e) => setLabForm({ ...labForm, notes: e.target.value })} placeholder="Notes" className="w-full px-4 py-2 border rounded-lg" />
              <div className="flex gap-2"><button type="submit" disabled={submitting} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">Add Report</button><button type="button" onClick={() => setShowAddLab(false)} className="px-4 py-2 border rounded-lg text-sm">Cancel</button></div>
            </form>
          )}
          {labReports.length ? (
            <ul className="space-y-3">
              {labReports.map((r) => (
                <li key={r._id} className="flex justify-between items-center p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="font-medium text-slate-800">{r.reportType} — {new Date(r.date).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState type="records" title="No lab reports" subtitle="Lab reports will appear here." />
          )}
        </section>

        {/* Medications */}
        <section className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <FiPill className="w-5 h-5 text-primary-500" />
              Medication Tracking
            </h2>
            <button onClick={() => setShowAddMed(!showAddMed)} className="inline-flex items-center gap-1 text-primary-600 text-sm font-medium hover:text-primary-700">
              <HiOutlinePlus className="w-4 h-4" /> Add
            </button>
          </div>
          {showAddMed && (
            <form onSubmit={handleAddMed} className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
              <input value={medForm.medicationName} onChange={(e) => setMedForm({ ...medForm, medicationName: e.target.value })} placeholder="Medication name *" required className="w-full px-4 py-2 border rounded-lg" />
              <input value={medForm.dosage} onChange={(e) => setMedForm({ ...medForm, dosage: e.target.value })} placeholder="Dosage" className="w-full px-4 py-2 border rounded-lg" />
              <input value={medForm.scheduledTime} onChange={(e) => setMedForm({ ...medForm, scheduledTime: e.target.value })} placeholder="Time (e.g. 08:00)" className="w-full px-4 py-2 border rounded-lg" />
              <div className="flex gap-2"><button type="submit" disabled={submitting} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">Add</button><button type="button" onClick={() => setShowAddMed(false)} className="px-4 py-2 border rounded-lg text-sm">Cancel</button></div>
            </form>
          )}
          {medications.length ? (
            <ul className="space-y-3">
              {medications.map((m) => (
                <li key={m._id} className="flex justify-between items-center p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center">
                      <FiPill className="w-4 h-4 text-primary-600" />
                    </div>
                    <span className="font-medium text-slate-800">{m.medicationName} — {m.dosage}</span>
                  </div>
                  <span className="text-sm text-slate-500">{new Date(m.date).toLocaleDateString()} {m.scheduledTime}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState type="records" title="No medication logs" subtitle="Medication tracking will appear here." />
          )}
        </section>
      </div>
    </div>
  );
}
