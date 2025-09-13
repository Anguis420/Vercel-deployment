const express = require('express');
const { body, validationResult } = require('express-validator');
const Schedule = require('../models/Schedule');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/schedules
// @desc    Get schedules
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { teacher, dayOfWeek, isActive, page = 1, limit = 10 } = req.query;
    const query = {};

    // Teachers can only see their own schedules
    if (req.user.role === 'teacher') {
      query.teacher = req.user._id;
    } else if (teacher) {
      query.teacher = teacher;
    }

    if (dayOfWeek) query.dayOfWeek = dayOfWeek;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const schedules = await Schedule.find(query)
      .populate('teacher', 'firstName lastName subjects')
      .sort({ dayOfWeek: 1, startTime: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Schedule.countDocuments(query);

    res.json({
      schedules,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get schedules error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/schedules
// @desc    Create new schedule
// @access  Private
router.post('/', auth, [
  body('dayOfWeek').isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  body('startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('subject').trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { dayOfWeek, startTime, endTime, subject, isRecurring, timezone, maxStudents, description } = req.body;

    // Teachers can only create schedules for themselves
    const teacherId = req.user.role === 'teacher' ? req.user._id : req.body.teacher;
    
    if (!teacherId) {
      return res.status(400).json({ message: 'Teacher ID is required' });
    }

    // Verify teacher exists
    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(400).json({ message: 'Teacher not found' });
    }

    // Check for time conflicts
    const conflict = await Schedule.findOne({
      teacher: teacherId,
      dayOfWeek,
      isActive: true,
      $or: [
        {
          startTime: { $lt: endTime },
          endTime: { $gt: startTime }
        }
      ]
    });

    if (conflict) {
      return res.status(400).json({ message: 'Time slot conflicts with existing schedule' });
    }

    const schedule = new Schedule({
      teacher: teacherId,
      dayOfWeek,
      startTime,
      endTime,
      subject,
      isRecurring: isRecurring !== undefined ? isRecurring : true,
      timezone: timezone || 'America/New_York',
      maxStudents: maxStudents || 1,
      description
    });

    await schedule.save();

    await schedule.populate('teacher', 'firstName lastName subjects');

    res.status(201).json({
      message: 'Schedule created successfully',
      schedule
    });
  } catch (error) {
    console.error('Create schedule error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/schedules/:id
// @desc    Get schedule by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id)
      .populate('teacher', 'firstName lastName subjects');

    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    // Check access permissions
    if (req.user.role === 'teacher' && schedule.teacher._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ schedule });
  } catch (error) {
    console.error('Get schedule error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/schedules/:id
// @desc    Update schedule
// @access  Private
router.put('/:id', auth, [
  body('dayOfWeek').optional().isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  body('startTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('endTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('subject').optional().trim().notEmpty(),
  body('isRecurring').optional().isBoolean(),
  body('isActive').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    // Check permissions
    if (req.user.role === 'teacher' && schedule.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check for time conflicts if time is being changed
    if (req.body.startTime || req.body.endTime || req.body.dayOfWeek) {
      const startTime = req.body.startTime || schedule.startTime;
      const endTime = req.body.endTime || schedule.endTime;
      const dayOfWeek = req.body.dayOfWeek || schedule.dayOfWeek;

      const conflict = await Schedule.findOne({
        _id: { $ne: schedule._id },
        teacher: schedule.teacher,
        dayOfWeek,
        isActive: true,
        $or: [
          {
            startTime: { $lt: endTime },
            endTime: { $gt: startTime }
          }
        ]
      });

      if (conflict) {
        return res.status(400).json({ message: 'Time slot conflicts with existing schedule' });
      }
    }

    const updatedSchedule = await Schedule.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('teacher', 'firstName lastName subjects');

    res.json({
      message: 'Schedule updated successfully',
      schedule: updatedSchedule
    });
  } catch (error) {
    console.error('Update schedule error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/schedules/:id
// @desc    Delete schedule
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    // Check permissions
    if (req.user.role === 'teacher' && schedule.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if there are any upcoming appointments for this schedule
    const upcomingAppointments = await Appointment.find({
      teacher: schedule.teacher,
      scheduledDate: { $gte: new Date() },
      status: 'scheduled'
    });

    if (upcomingAppointments.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete schedule with upcoming appointments. Deactivate instead.' 
      });
    }

    await Schedule.findByIdAndDelete(req.params.id);

    res.json({ message: 'Schedule deleted successfully' });
  } catch (error) {
    console.error('Delete schedule error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/schedules/available
// @desc    Get available time slots
// @access  Private
router.get('/available', auth, async (req, res) => {
  try {
    const { teacher, date, subject } = req.query;
    
    if (!teacher || !date) {
      return res.status(400).json({ message: 'Teacher and date are required' });
    }

    const queryDate = new Date(date);
    const dayOfWeek = queryDate.toLocaleDateString('en-US', { weekday: 'long' });

    // Get teacher's schedules for this day
    const schedules = await Schedule.find({
      teacher,
      dayOfWeek,
      isActive: true,
      ...(subject && { subject })
    }).populate('teacher', 'firstName lastName subjects');

    if (schedules.length === 0) {
      return res.json({ availableSlots: [] });
    }

    // Get existing appointments for this date
    const appointments = await Appointment.find({
      teacher,
      scheduledDate: {
        $gte: new Date(queryDate.setHours(0, 0, 0, 0)),
        $lt: new Date(queryDate.setHours(23, 59, 59, 999))
      },
      status: { $in: ['scheduled', 'completed'] }
    });

    // Generate available time slots
    const availableSlots = [];
    
    for (const schedule of schedules) {
      const startTime = new Date(`2000-01-01T${schedule.startTime}:00`);
      const endTime = new Date(`2000-01-01T${schedule.endTime}:00`);
      const duration = 60; // 1 hour slots
      
      let currentTime = new Date(startTime);
      
      while (currentTime < endTime) {
        const slotStart = currentTime.toTimeString().slice(0, 5);
        const slotEnd = new Date(currentTime.getTime() + duration * 60000).toTimeString().slice(0, 5);
        
        // Check if this slot is available
        const isBooked = appointments.some(apt => 
          apt.startTime <= slotStart && apt.endTime > slotStart
        );
        
        if (!isBooked && slotEnd <= schedule.endTime) {
          availableSlots.push({
            startTime: slotStart,
            endTime: slotEnd,
            subject: schedule.subject,
            teacher: schedule.teacher,
            maxStudents: schedule.maxStudents
          });
        }
        
        currentTime = new Date(currentTime.getTime() + duration * 60000);
      }
    }

    res.json({ availableSlots });
  } catch (error) {
    console.error('Get available slots error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
