import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import HealthLog from '../models/HealthLog.js';
import Diagnosis from '../models/Diagnosis.js';
import Prescription from '../models/Prescription.js';

dotenv.config();

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/healthcare_db');
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Appointment.deleteMany({});
    await HealthLog.deleteMany({});
    await Diagnosis.deleteMany({});
    await Prescription.deleteMany({});

    const patients = await User.create([
      { name: 'Ravi Kumar', email: 'ravi@patient.com', password: 'password123', role: 'patient', phone: '9876543210', chronicConditions: ['Diabetes', 'Hypertension'] },
      { name: 'Priya Sharma', email: 'priya@patient.com', password: 'password123', role: 'patient', phone: '9876543211', chronicConditions: ['Asthma'] }
    ]);

    const doctors = await User.create([
      { name: 'Dr. Amit Singh', email: 'amit@doctor.com', password: 'password123', role: 'doctor', specialization: 'General Physician', licenseNumber: 'MBBS-12345' },
      { name: 'Dr. Sunita Reddy', email: 'sunita@doctor.com', password: 'password123', role: 'doctor', specialization: 'Cardiologist', licenseNumber: 'MD-67890' }
    ]);

    const healthWorker = await User.create([
      { name: 'Vijay ASHA', email: 'vijay@healthworker.com', password: 'password123', role: 'health_worker' }
    ]);

    const admin = await User.create([
      { name: 'Admin User', email: 'admin@admin.com', password: 'password123', role: 'admin' }
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await Appointment.create([
      { patient: patients[0]._id, doctor: doctors[0]._id, type: 'in_person', date: today, timeSlot: '10:00-10:30', status: 'confirmed', reason: 'Routine checkup' },
      { patient: patients[1]._id, doctor: doctors[1]._id, type: 'teleconsultation', date: today, timeSlot: '14:00-14:30', status: 'pending', reason: 'Cardiac consultation' }
    ]);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    await HealthLog.create([
      { patient: patients[0]._id, recordedBy: patients[0]._id, date: new Date(), bloodPressure: { systolic: 145, diastolic: 92 }, bloodSugar: 185, heartRate: 88, oxygenLevel: 96, temperature: 36.8, weight: 72, isAbnormal: true, abnormalFlags: [{ field: 'bloodPressure', value: 145, threshold: '>140/90' }, { field: 'bloodSugar', value: 185, threshold: '>180' }] },
      { patient: patients[0]._id, recordedBy: patients[0]._id, date: new Date(Date.now() - 2 * 86400000), bloodPressure: { systolic: 142, diastolic: 90 }, bloodSugar: 175, heartRate: 85, oxygenLevel: 97, isAbnormal: true, abnormalFlags: [{ field: 'bloodPressure', value: 142, threshold: '>140/90' }] },
      { patient: patients[0]._id, recordedBy: patients[0]._id, date: new Date(Date.now() - 4 * 86400000), bloodPressure: { systolic: 138, diastolic: 88 }, bloodSugar: 165, heartRate: 82, oxygenLevel: 98, isAbnormal: false },
      { patient: patients[1]._id, recordedBy: patients[1]._id, date: new Date(), bloodPressure: { systolic: 120, diastolic: 80 }, bloodSugar: 95, heartRate: 72, oxygenLevel: 98, temperature: 36.5, weight: 58, isAbnormal: false }
    ]);

    await User.findByIdAndUpdate(patients[0]._id, { riskScore: 85, riskLevel: 'high' });

    await Diagnosis.create([
      { patient: patients[0]._id, doctor: doctors[0]._id, condition: 'Type 2 Diabetes', isChronic: true, status: 'active' },
      { patient: patients[0]._id, doctor: doctors[0]._id, condition: 'Hypertension', isChronic: true, status: 'active' }
    ]);

    await Prescription.create([
      { patient: patients[0]._id, doctor: doctors[0]._id, medications: [{ name: 'Metformin', dosage: '500mg', frequency: 'twice daily', duration: '30 days' }, { name: 'Amlodipine', dosage: '5mg', frequency: 'once daily', duration: '30 days' }] }
    ]);

    console.log('Seed completed. Test accounts:');
    console.log('Patient: ravi@patient.com / password123');
    console.log('Doctor: amit@doctor.com / password123');
    console.log('Health Worker: vijay@healthworker.com / password123');
    console.log('Admin: admin@admin.com / password123');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seed();
