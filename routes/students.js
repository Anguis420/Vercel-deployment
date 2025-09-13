const express = require('express');
const { body, validationResult } = require('express-validator');
const Student = require('../models/Student');
const User = require('../models/User');
const { auth, checkResourceOwnership } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/students
// @desc    Get students
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const query = { isActive: true };

    // Parents can only see their own students
    if (req.user.role === 'parent') {
      query.parent = req.user._id;
    }

    // Search functionality
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { grade: { $regex: search, $options: 'i' } }
      ];
    }

    const students = await Student.find(query)
      .populate('parent', 'firstName lastName email phone')
      .sort({ firstName: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Student.countDocuments(query);

    res.json({
      students,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/students
// @desc    Create new student
// @access  Private
router.post('/', auth, [
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty(),
  body('dateOfBirth').isISO8601(),
  body('grade').trim().notEmpty(),
  body('parent').isMongoId(),
  body('emergencyContact.name').trim().notEmpty(),
  body('emergencyContact.phone').isMobilePhone(),
  body('emergencyContact.relationship').trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Parents can only create students for themselves
    if (req.user.role === 'parent' && req.body.parent !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Verify parent exists
    const parent = await User.findById(req.body.parent);
    if (!parent) {
      return res.status(400).json({ message: 'Parent not found' });
    }

    const student = new Student(req.body);
    await student.save();

    await student.populate('parent', 'firstName lastName email phone');

    res.status(201).json({
      message: 'Student created successfully',
      student
    });
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/students/:id
// @desc    Get student by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('parent', 'firstName lastName email phone');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check access permissions
    if (req.user.role === 'parent' && student.parent._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ student });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/students/:id
// @desc    Update student
// @access  Private
router.put('/:id', auth, checkResourceOwnership('parent'), [
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
  body('dateOfBirth').optional().isISO8601(),
  body('grade').optional().trim().notEmpty(),
  body('subjects').optional().isArray(),
  body('notes').optional().trim(),
  body('emergencyContact.name').optional().trim().notEmpty(),
  body('emergencyContact.phone').optional().isMobilePhone(),
  body('emergencyContact.relationship').optional().trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('parent', 'firstName lastName email phone');

    res.json({
      message: 'Student updated successfully',
      student: updatedStudent
    });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/students/:id
// @desc    Delete student
// @access  Private
router.delete('/:id', auth, checkResourceOwnership('parent'), async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Soft delete by setting isActive to false
    await Student.findByIdAndUpdate(req.params.id, { isActive: false });

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/students/:id/appointments
// @desc    Get student's appointments
// @access  Private
router.get('/:id/appointments', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check access permissions
    if (req.user.role === 'parent' && student.parent.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const appointments = await require('../models/Appointment').find({ student: req.params.id })
      .populate('teacher', 'firstName lastName')
      .populate('student', 'firstName lastName')
      .sort({ scheduledDate: -1 });

    res.json({ appointments });
  } catch (error) {
    console.error('Get student appointments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
