import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/profile', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

router.put('/profile', protect, [
  body('name').optional().trim().notEmpty(),
  body('phone').optional().trim(),
  body('dateOfBirth').optional().isISO8601(),
  body('address').optional().trim(),
  body('chronicConditions').optional().isArray()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const allowed = ['name', 'phone', 'dateOfBirth', 'address', 'chronicConditions'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Doctor/Admin: List patients with filters
router.get('/patients', protect, authorize('doctor', 'admin', 'health_worker'), async (req, res) => {
  try {
    const { chronicCondition, riskLevel, page = 1, limit = 20 } = req.query;
    const filter = { role: 'patient' };
    if (chronicCondition) filter.chronicConditions = chronicCondition;
    if (riskLevel) filter.riskLevel = riskLevel;

    const skip = (Math.max(1, parseInt(page)) - 1) * Math.min(50, parseInt(limit) || 20);
    const patients = await User.find(filter).select('-password').sort({ riskScore: -1 }).skip(skip).limit(Math.min(50, parseInt(limit) || 20)).lean();
    const total = await User.countDocuments(filter);
    res.json({ success: true, patients, total, page: parseInt(page), limit: parseInt(limit) || 20 });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// High-risk patients
router.get('/patients/high-risk', protect, authorize('doctor', 'admin', 'health_worker'), async (req, res) => {
  const patients = await User.find({ role: 'patient', riskLevel: 'high' }).select('-password').sort({ riskScore: -1 }).lean();
  res.json({ success: true, patients });
});

export default router;
