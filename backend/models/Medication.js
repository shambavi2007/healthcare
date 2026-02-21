import mongoose from 'mongoose';

const medicationLogSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  prescription: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription' },
  medicationName: { type: String, required: true },
  dosage: { type: String },
  scheduledTime: { type: String }, // "08:00" for morning dose
  takenAt: { type: Date },
  skipped: { type: Boolean, default: false },
  reminderSent: { type: Boolean, default: false },
  date: { type: Date, required: true }
}, { timestamps: true });

medicationLogSchema.index({ patient: 1, date: 1 });

export default mongoose.model('MedicationLog', medicationLogSchema);
