import mongoose from 'mongoose';

const labReportSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: { type: Date, required: true },
  reportType: { type: String, required: true },
  fileName: { type: String },
  fileUrl: { type: String }, // Simulated - could be S3/cloud URL
  notes: { type: String }
}, { timestamps: true });

labReportSchema.index({ patient: 1 });

export default mongoose.model('LabReport', labReportSchema);
