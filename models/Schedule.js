const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  dayOfWeek: {
    type: String,
    required: true,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  },
  startTime: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  },
  endTime: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  },
  subject: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  isRecurring: {
    type: Boolean,
    default: true
  },
  timezone: {
    type: String,
    default: 'America/New_York',
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  maxStudents: {
    type: Number,
    default: 1,
    min: 1,
    max: 10
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  }
}, {
  timestamps: true
});

// Indexes for better query performance
scheduleSchema.index({ teacher: 1, dayOfWeek: 1 });
scheduleSchema.index({ isActive: 1 });
scheduleSchema.index({ dayOfWeek: 1, startTime: 1 });

// Virtual for schedule duration in minutes
scheduleSchema.virtual('duration').get(function() {
  const start = new Date(`2000-01-01T${this.startTime}:00`);
  const end = new Date(`2000-01-01T${this.endTime}:00`);
  return (end - start) / (1000 * 60); // Convert to minutes
});

// Pre-save validation to ensure end time is after start time
scheduleSchema.pre('save', function(next) {
  const start = new Date(`2000-01-01T${this.startTime}:00`);
  const end = new Date(`2000-01-01T${this.endTime}:00`);
  
  if (end <= start) {
    return next(new Error('End time must be after start time'));
  }
  
  next();
});

// Transform output
scheduleSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Schedule', scheduleSchema);
