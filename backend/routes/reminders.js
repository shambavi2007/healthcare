import express from 'express';
import Appointment from '../models/Appointment.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Simulate appointment reminders - call periodically (e.g. cron)
router.post('/run-appointment-reminders', protect, authorize('admin'), async (req, res) => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const tomorrowEnd = new Date(tomorrow);
  tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);

  const upcoming = await Appointment.find({
    date: { $gte: tomorrow, $lt: tomorrowEnd },
    status: { $in: ['pending', 'confirmed'] },
    reminderSent: false
  }).populate('patient doctor');

  for (const apt of upcoming) {
    await Notification.create({
      user: apt.patient._id,
      type: 'appointment_reminder',
      title: 'Appointment Reminder',
      message: `Your appointment with ${apt.doctor?.name} is tomorrow at ${apt.timeSlot}`,
      data: { appointmentId: apt._id }
    });
    apt.reminderSent = true;
    await apt.save();
  }
  res.json({ success: true, remindersSent: upcoming.length });
});

// Missed appointment check - mark and notify
router.post('/check-missed', protect, authorize('admin'), async (req, res) => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(23, 59, 59, 999);
  const start = new Date(yesterday);
  start.setHours(0, 0, 0, 0);

  const missed = await Appointment.find({
    date: { $gte: start, $lte: yesterday },
    status: { $in: ['pending', 'confirmed'] }
  }).populate('patient');

  for (const apt of missed) {
    await Notification.create({
      user: apt.patient._id,
      type: 'missed_appointment',
      title: 'Missed Appointment',
      message: `You missed your appointment scheduled for ${apt.date.toLocaleDateString()} at ${apt.timeSlot}. Please reschedule.`,
      data: { appointmentId: apt._id }
    });
    apt.status = 'cancelled';
    await apt.save();
  }
  res.json({ success: true, missedProcessed: missed.length });
});

export default router;
