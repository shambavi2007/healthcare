import express from 'express';
import { body, validationResult } from 'express-validator';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, [
  body('doctor').isMongoId(),
  body('type').isIn(['in_person', 'teleconsultation']),
  body('date').isISO8601(),
  body('timeSlot').notEmpty(),
  body('reason').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { doctor, type, date, timeSlot, reason } = req.body;
    const patient = req.user.role === 'patient' ? req.user._id : req.body.patient;
    if (!patient && req.user.role !== 'admin') return res.status(400).json({ success: false, message: 'Patient required' });

    const conflict = await Appointment.findOne({ doctor, date, timeSlot, status: { $in: ['pending', 'confirmed'] } });
    if (conflict) return res.status(400).json({ success: false, message: 'Slot already booked' });

    const apt = await Appointment.create({
      patient: patient || req.user._id,
      doctor,
      type,
      date: new Date(date),
      timeSlot,
      reason
    });
    res.status(201).json({ success: true, appointment: apt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const { role } = req.user;
    const { page = 1, limit = 20, status } = req.query;
    const filter = role === 'patient' ? { patient: req.user._id } : role === 'doctor' ? { doctor: req.user._id } : {};
    if (status) filter.status = status;

    const skip = (Math.max(1, parseInt(page)) - 1) * Math.min(50, parseInt(limit) || 20);
    const appointments = await Appointment.find(filter)
      .populate('patient', 'name email')
      .populate('doctor', 'name email specialization')
      .sort({ date: 1 })
      .skip(skip)
      .limit(Math.min(50, parseInt(limit) || 20))
      .lean();
    const total = await Appointment.countDocuments(filter);
    res.json({ success: true, appointments, total, page: parseInt(page), limit: parseInt(limit) || 20 });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/doctor/:doctorId/schedule', protect, async (req, res) => {
  const { doctorId } = req.params;
  const { date } = req.query;
  const d = date ? new Date(date) : new Date();
  d.setHours(0, 0, 0, 0);
  const next = new Date(d);
  next.setDate(next.getDate() + 1);

  const booked = await Appointment.find({
    doctor: doctorId,
    date: { $gte: d, $lt: next },
    status: { $in: ['pending', 'confirmed'] }
  }).select('timeSlot').lean();
  res.json({ success: true, booked: booked.map(a => a.timeSlot) });
});

const SLOTS = ['09:00-09:30', '09:30-10:00', '10:00-10:30', '10:30-11:00', '11:00-11:30', '11:30-12:00', '14:00-14:30', '14:30-15:00', '15:00-15:30', '15:30-16:00'];

router.get('/doctor/:doctorId/available', protect, async (req, res) => {
  const { doctorId } = req.params;
  const { date } = req.query;
  const d = date ? new Date(date) : new Date();
  d.setHours(0, 0, 0, 0);
  const next = new Date(d);
  next.setDate(next.getDate() + 1);

  const booked = await Appointment.find({
    doctor: doctorId,
    date: { $gte: d, $lt: next },
    status: { $in: ['pending', 'confirmed'] }
  }).select('timeSlot').lean();
  const bookedSet = new Set(booked.map(a => a.timeSlot));
  const available = SLOTS.filter(s => !bookedSet.has(s));
  res.json({ success: true, available, slots: SLOTS });
});

router.patch('/:id/status', protect, [
  body('status').isIn(['pending', 'confirmed', 'completed', 'cancelled'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const apt = await Appointment.findById(req.params.id);
    if (!apt) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (req.user.role !== 'admin' && apt.doctor.toString() !== req.user._id.toString() && apt.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    apt.status = req.body.status;
    await apt.save();
    res.json({ success: true, appointment: apt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/doctors', protect, async (req, res) => {
  const doctors = await User.find({ role: 'doctor', isActive: true }).select('name email specialization').lean();
  res.json({ success: true, doctors });
});

export default router;
