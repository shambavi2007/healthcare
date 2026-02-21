import express from 'express';
import { body, validationResult } from 'express-validator';
import HealthLog from '../models/HealthLog.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';
import { checkAbnormal, calculateRiskScore } from '../utils/riskLogic.js';

const router = express.Router();

router.post('/', protect, authorize('patient', 'health_worker', 'doctor', 'admin'), [
  body('patient').optional().isMongoId(),
  body('bloodPressure.systolic').optional().isNumeric(),
  body('bloodPressure.diastolic').optional().isNumeric(),
  body('bloodSugar').optional().isNumeric(),
  body('heartRate').optional().isNumeric(),
  body('oxygenLevel').optional().isNumeric(),
  body('temperature').optional().isNumeric(),
  body('weight').optional().isNumeric()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const patientId = req.body.patient || (req.user.role === 'patient' ? req.user._id : null);
    if (!patientId) return res.status(400).json({ success: false, message: 'Patient required' });

    const data = { ...req.body, patient: patientId, recordedBy: req.user._id };
    delete data.patient;
    const logData = { patient: patientId, recordedBy: req.user._id, ...data };

    const { isAbnormal, abnormalFlags } = checkAbnormal(logData);
    logData.isAbnormal = isAbnormal;
    logData.abnormalFlags = abnormalFlags;

    const log = await HealthLog.create(logData);

    // Create alert for abnormal values
    if (isAbnormal) {
      await Notification.create({
        user: patientId,
        type: 'abnormal_health',
        title: 'Abnormal Health Reading',
        message: `Abnormal values detected: ${abnormalFlags.map(f => f.field).join(', ')}`,
        data: { logId: log._id, flags: abnormalFlags }
      });
    }

    // Risk score update: count abnormal in last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const abnormalCount = await HealthLog.countDocuments({
      patient: patientId,
      date: { $gte: sevenDaysAgo },
      isAbnormal: true
    });
    const { score, level } = calculateRiskScore(abnormalCount, 7);
    await User.findByIdAndUpdate(patientId, { riskScore: score, riskLevel: level });

    if (level === 'high') {
      await Notification.create({
        user: patientId,
        type: 'risk_alert',
        title: 'High Risk Alert',
        message: '3+ abnormal readings in 7 days. Please consult your doctor.',
        data: { riskScore: score }
      });
    }

    res.status(201).json({ success: true, log });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const { patient, page = 1, limit = 30, from, to } = req.query;
    const patientId = patient || (req.user.role === 'patient' ? req.user._id : null);
    if (!patientId && req.user.role === 'patient') return res.status(400).json({ success: false, message: 'Patient required' });
    const filter = patientId ? { patient: patientId } : {};

    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }

    const skip = (Math.max(1, parseInt(page)) - 1) * Math.min(100, parseInt(limit) || 30);
    const logs = await HealthLog.find(filter).sort({ date: -1 }).skip(skip).limit(Math.min(100, parseInt(limit) || 30)).lean();
    const total = await HealthLog.countDocuments(filter);
    res.json({ success: true, logs, total, page: parseInt(page), limit: parseInt(limit) || 30 });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/trends/:patientId', protect, async (req, res) => {
  const { patientId } = req.params;
  const { days = 30 } = req.query;
  const from = new Date();
  from.setDate(from.getDate() - parseInt(days) || 30);

  const logs = await HealthLog.find({ patient: patientId, date: { $gte: from } })
    .sort({ date: 1 })
    .select('date bloodPressure bloodSugar heartRate oxygenLevel temperature weight isAbnormal')
    .lean();
  res.json({ success: true, trends: logs });
});

export default router;
