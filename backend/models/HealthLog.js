import mongoose from 'mongoose';

// Time-series optimized schema for health monitoring
const healthLogSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Patient or Health Worker
  date: { type: Date, required: true, default: Date.now },
  // Vital signs
  bloodPressure: {
    systolic: { type: Number },
    diastolic: { type: Number }
  },
  bloodSugar: { type: Number }, // mg/dL fasting
  heartRate: { type: Number }, // bpm
  oxygenLevel: { type: Number }, // SpO2 %
  temperature: { type: Number }, // Celsius
  weight: { type: Number }, // kg
  notes: { type: String },
  // Computed flags for quick queries
  isAbnormal: { type: Boolean, default: false },
  abnormalFlags: [{
    field: String,
    value: Number,
    threshold: String
  }]
}, { timestamps: true });

// Indexes for time-series queries and filtering
healthLogSchema.index({ patient: 1, date: -1 });
healthLogSchema.index({ patient: 1, date: 1 });
healthLogSchema.index({ isAbnormal: 1, patient: 1 });

export default mongoose.model('HealthLog', healthLogSchema);
