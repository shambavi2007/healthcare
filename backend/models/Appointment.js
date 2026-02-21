import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['in_person', 'teleconsultation'], required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true }, // e.g., "09:00-10:00"
  duration: { type: Number, default: 30 }, // minutes
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'completed', 'cancelled'], 
    default: 'pending' 
  },
  reason: { type: String },
  notes: { type: String },
  meetingLink: { type: String }, // For teleconsultation
  reminderSent: { type: Boolean, default: false }
}, { timestamps: true });

appointmentSchema.index({ patient: 1, date: 1 });
appointmentSchema.index({ doctor: 1, date: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ date: 1 });

export default mongoose.model('Appointment', appointmentSchema);
