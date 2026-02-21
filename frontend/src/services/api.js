const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5001/api');

function getToken() {
  return localStorage.getItem('token');
}

async function fetchApi(endpoint, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const authApi = {
  login: (email, password) => fetchApi('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (body) => fetchApi('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me: () => fetchApi('/auth/me')
};

export const userApi = {
  profile: () => fetchApi('/users/profile'),
  updateProfile: (body) => fetchApi('/users/profile', { method: 'PUT', body: JSON.stringify(body) }),
  patients: (params) => fetchApi('/users/patients?' + new URLSearchParams(params)),
  highRiskPatients: () => fetchApi('/users/patients/high-risk')
};

export const appointmentApi = {
  list: (params) => fetchApi('/appointments?' + new URLSearchParams(params)),
  create: (body) => fetchApi('/appointments', { method: 'POST', body: JSON.stringify(body) }),
  updateStatus: (id, status) => fetchApi(`/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  doctorSchedule: (doctorId, date) => fetchApi(`/appointments/doctor/${doctorId}/available?date=${date || ''}`),
  doctors: () => fetchApi('/appointments/doctors')
};

export const healthLogApi = {
  list: (params) => fetchApi('/health-logs?' + new URLSearchParams(params)),
  create: (body) => fetchApi('/health-logs', { method: 'POST', body: JSON.stringify(body) }),
  trends: (patientId, days = 30) => fetchApi(`/health-logs/trends/${patientId}?days=${days}`)
};

export const ehrApi = {
  diagnosis: (patient) => fetchApi('/ehr/diagnosis?' + (patient ? `patient=${patient}` : '')),
  createDiagnosis: (body) => fetchApi('/ehr/diagnosis', { method: 'POST', body: JSON.stringify(body) }),
  prescription: (patient) => fetchApi('/ehr/prescription?' + (patient ? `patient=${patient}` : '')),
  createPrescription: (body) => fetchApi('/ehr/prescription', { method: 'POST', body: JSON.stringify(body) }),
  labReports: (patient) => fetchApi('/ehr/lab-report?' + (patient ? `patient=${patient}` : '')),
  createLabReport: (body) => fetchApi('/ehr/lab-report', { method: 'POST', body: JSON.stringify(body) }),
  medications: (params) => fetchApi('/ehr/medication?' + new URLSearchParams(params)),
  createMedication: (body) => fetchApi('/ehr/medication', { method: 'POST', body: JSON.stringify(body) })
};

export const notificationApi = {
  list: (params) => fetchApi('/notifications?' + new URLSearchParams(params)),
  markRead: (id) => fetchApi(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => fetchApi('/notifications/read-all', { method: 'PATCH' })
};
