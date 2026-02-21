import mongoose from 'mongoose';

const diagnosisSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true, default: Date.now },
  condition: { type: String, required: true },
  icdCode: { type: String },
  description: { type: String },
  isChronic: { type: Boolean, default: false },
  status: { type: String, enum: ['active', 'resolved', 'monitoring'], default: 'active' },
  notes: { type: String }
}, { timestamps: true });

diagnosisSchema.index({ patient: 1 });
diagnosisSchema.index({ isChronic: 1 });

export default mongoose.model('Diagnosis', diagnosisSchema);
