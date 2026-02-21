import express from 'express';
import { body, validationResult } from 'express-validator';
import Diagnosis from '../models/Diagnosis.js';
import Prescription from '../models/Prescription.js';
import Medication from '../models/Medication.js';
import LabReport from '../models/LabReport.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Diagnosis
router.post('/diagnosis', protect, authorize('doctor', 'admin'), [
  body('patient').isMongoId(),
  body('condition').notEmpty(),
  body('description').optional(),
  body('isChronic').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const diagnosis = await Diagnosis.create({ ...req.body, doctor: req.user._id });
    res.status(201).json({ success: true, diagnosis });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/diagnosis', protect, async (req, res) => {
  const patientId = req.query.patient || (req.user.role === 'patient' ? req.user._id : null);
  if (!patientId) return res.status(400).json({ success: false, message: 'Patient required' });
  const diagnosis = await Diagnosis.find({ patient: patientId }).populate('doctor', 'name').sort({ date: -1 }).lean();
  res.json({ success: true, diagnosis });
});

// Prescription
router.post('/prescription', protect, authorize('doctor', 'admin'), [
  body('patient').isMongoId(),
  body('medications').isArray().isLength({ min: 1 }),
  body('medications.*.name').notEmpty(),
  body('medications.*.dosage').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const prescription = await Prescription.create({ ...req.body, doctor: req.user._id });
    res.status(201).json({ success: true, prescription });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/prescription', protect, async (req, res) => {
  const patientId = req.query.patient || (req.user.role === 'patient' ? req.user._id : null);
  if (!patientId) return res.status(400).json({ success: false, message: 'Patient required' });
  const prescription = await Prescription.find({ patient: patientId }).populate('doctor', 'name').sort({ date: -1 }).lean();
  res.json({ success: true, prescription });
});

// Lab reports (simulated file storage)
router.post('/lab-report', protect, [
  body('patient').optional().isMongoId(),
  body('reportType').notEmpty(),
  body('fileName').optional(),
  body('fileUrl').optional()
], async (req, res) => {
  try {
    const patientId = req.body.patient || (req.user.role === 'patient' ? req.user._id : null);
    if (!patientId) return res.status(400).json({ success: false, message: 'Patient required' });
    const report = await LabReport.create({
      patient: patientId,
      uploadedBy: req.user._id,
      date: req.body.date || new Date(),
      reportType: req.body.reportType,
      fileName: req.body.fileName || 'uploaded-report.pdf',
      fileUrl: req.body.fileUrl || '/uploads/simulated',
      notes: req.body.notes
    });
    res.status(201).json({ success: true, report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/lab-report', protect, async (req, res) => {
  const patientId = req.query.patient || (req.user.role === 'patient' ? req.user._id : null);
  if (!patientId) return res.status(400).json({ success: false, message: 'Patient required' });
  const reports = await LabReport.find({ patient: patientId }).sort({ date: -1 }).lean();
  res.json({ success: true, reports });
});

// Medication logs
router.post('/medication', protect, [
  body('patient').optional().isMongoId(),
  body('medicationName').notEmpty(),
  body('dosage').optional(),
  body('scheduledTime').optional(),
  body('date').optional()
], async (req, res) => {
  try {
    const patientId = req.body.patient || (req.user.role === 'patient' ? req.user._id : null);
    if (!patientId) return res.status(400).json({ success: false, message: 'Patient required' });
    const med = await Medication.create({
      patient: patientId,
      medicationName: req.body.medicationName,
      dosage: req.body.dosage,
      scheduledTime: req.body.scheduledTime,
      date: req.body.date ? new Date(req.body.date) : new Date()
    });
    res.status(201).json({ success: true, medication: med });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/medication', protect, async (req, res) => {
  const patientId = req.query.patient || (req.user.role === 'patient' ? req.user._id : null);
  if (!patientId) return res.status(400).json({ success: false, message: 'Patient required' });
  const { from, to } = req.query;
  const filter = { patient: patientId };
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }
  const medications = await Medication.find(filter).sort({ date: -1 }).lean();
  res.json({ success: true, medications });
});

export default router;
