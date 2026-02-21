import mongoose from 'mongoose';

const medicationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dosage: { type: String, required: true },
  frequency: { type: String },
  duration: { type: String },
  instructions: { type: String }
});

const prescriptionSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true, default: Date.now },
  diagnosis: { type: mongoose.Schema.Types.ObjectId, ref: 'Diagnosis' },
  medications: [medicationSchema],
  notes: { type: String },
  pdfUrl: { type: String }
}, { timestamps: true });

prescriptionSchema.index({ patient: 1 });
prescriptionSchema.index({ doctor: 1 });

export default mongoose.model('Prescription', prescriptionSchema);
