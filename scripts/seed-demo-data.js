const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Student = require('../models/Student');
const Appointment = require('../models/Appointment');
const Schedule = require('../models/Schedule');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tutoring-scheduler', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedData = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Student.deleteMany({});
    await Appointment.deleteMany({});
    await Schedule.deleteMany({});

    console.log('🗑️  Cleared existing data');

    // Create users
    const users = await User.create([
      {
        email: 'admin@tutoring.com',
        password: 'admin123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
        phone: '+1-555-0100',
        isActive: true
      },
      {
        email: 'john.teacher@tutoring.com',
        password: 'teacher123',
        firstName: 'John',
        lastName: 'Smith',
        role: 'teacher',
        phone: '+1-555-0101',
        subjects: ['Mathematics', 'Physics', 'Calculus'],
        qualifications: 'Master\'s in Mathematics, 5 years teaching experience',
        experience: 5,
        hourlyRate: 50,
        availability: [
          { day: 'Monday', startTime: '09:00', endTime: '17:00' },
          { day: 'Tuesday', startTime: '09:00', endTime: '17:00' },
          { day: 'Wednesday', startTime: '09:00', endTime: '17:00' },
          { day: 'Thursday', startTime: '09:00', endTime: '17:00' },
          { day: 'Friday', startTime: '09:00', endTime: '15:00' }
        ],
        isActive: true
      },
      {
        email: 'sarah.teacher@tutoring.com',
        password: 'teacher123',
        firstName: 'Sarah',
        lastName: 'Johnson',
        role: 'teacher',
        phone: '+1-555-0102',
        subjects: ['English', 'Literature', 'Writing'],
        qualifications: 'PhD in English Literature, 8 years teaching experience',
        experience: 8,
        hourlyRate: 45,
        availability: [
          { day: 'Monday', startTime: '10:00', endTime: '18:00' },
          { day: 'Tuesday', startTime: '10:00', endTime: '18:00' },
          { day: 'Wednesday', startTime: '10:00', endTime: '18:00' },
          { day: 'Thursday', startTime: '10:00', endTime: '18:00' },
          { day: 'Saturday', startTime: '09:00', endTime: '15:00' }
        ],
        isActive: true
      },
      {
        email: 'mike.teacher@tutoring.com',
        password: 'teacher123',
        firstName: 'Mike',
        lastName: 'Davis',
        role: 'teacher',
        phone: '+1-555-0103',
        subjects: ['Chemistry', 'Biology', 'Science'],
        qualifications: 'Master\'s in Chemistry, 6 years teaching experience',
        experience: 6,
        hourlyRate: 55,
        availability: [
          { day: 'Monday', startTime: '08:00', endTime: '16:00' },
          { day: 'Tuesday', startTime: '08:00', endTime: '16:00' },
          { day: 'Wednesday', startTime: '08:00', endTime: '16:00' },
          { day: 'Thursday', startTime: '08:00', endTime: '16:00' },
          { day: 'Friday', startTime: '08:00', endTime: '16:00' }
        ],
        isActive: true
      },
      {
        email: 'parent1@email.com',
        password: 'parent123',
        firstName: 'Alice',
        lastName: 'Wilson',
        role: 'parent',
        phone: '+1-555-0200',
        isActive: true
      },
      {
        email: 'parent2@email.com',
        password: 'parent123',
        firstName: 'Bob',
        lastName: 'Brown',
        role: 'parent',
        phone: '+1-555-0201',
        isActive: true
      },
      {
        email: 'parent3@email.com',
        password: 'parent123',
        firstName: 'Carol',
        lastName: 'Miller',
        role: 'parent',
        phone: '+1-555-0202',
        isActive: true
      }
    ]);

    console.log('👥 Created users');

    // Create students
    const students = await Student.create([
      {
        firstName: 'Emma',
        lastName: 'Wilson',
        dateOfBirth: new Date('2010-05-15'),
        grade: '9th Grade',
        subjects: ['Mathematics', 'Physics'],
        notes: 'Excellent student, needs help with calculus',
        parent: users.find(u => u.email === 'parent1@email.com')._id,
        emergencyContact: {
          name: 'Alice Wilson',
          phone: '+1-555-0200',
          relationship: 'Mother'
        },
        preferences: {
          learningStyle: 'Visual',
          preferredTimes: [
            { day: 'Monday', startTime: '15:00', endTime: '17:00' },
            { day: 'Wednesday', startTime: '15:00', endTime: '17:00' }
          ]
        },
        isActive: true
      },
      {
        firstName: 'James',
        lastName: 'Wilson',
        dateOfBirth: new Date('2012-08-22'),
        grade: '7th Grade',
        subjects: ['English', 'Literature'],
        notes: 'Struggles with reading comprehension',
        parent: users.find(u => u.email === 'parent1@email.com')._id,
        emergencyContact: {
          name: 'Alice Wilson',
          phone: '+1-555-0200',
          relationship: 'Mother'
        },
        preferences: {
          learningStyle: 'Auditory',
          preferredTimes: [
            { day: 'Tuesday', startTime: '16:00', endTime: '18:00' },
            { day: 'Thursday', startTime: '16:00', endTime: '18:00' }
          ]
        },
        isActive: true
      },
      {
        firstName: 'Sophia',
        lastName: 'Brown',
        dateOfBirth: new Date('2009-12-03'),
        grade: '10th Grade',
        subjects: ['Chemistry', 'Biology'],
        notes: 'Very interested in science, wants to pursue medicine',
        parent: users.find(u => u.email === 'parent2@email.com')._id,
        emergencyContact: {
          name: 'Bob Brown',
          phone: '+1-555-0201',
          relationship: 'Father'
        },
        preferences: {
          learningStyle: 'Kinesthetic',
          preferredTimes: [
            { day: 'Monday', startTime: '14:00', endTime: '16:00' },
            { day: 'Friday', startTime: '14:00', endTime: '16:00' }
          ]
        },
        isActive: true
      },
      {
        firstName: 'Liam',
        lastName: 'Miller',
        dateOfBirth: new Date('2011-03-18'),
        grade: '8th Grade',
        subjects: ['Mathematics', 'English'],
        notes: 'Needs help with algebra and essay writing',
        parent: users.find(u => u.email === 'parent3@email.com')._id,
        emergencyContact: {
          name: 'Carol Miller',
          phone: '+1-555-0202',
          relationship: 'Mother'
        },
        preferences: {
          learningStyle: 'Mixed',
          preferredTimes: [
            { day: 'Tuesday', startTime: '15:00', endTime: '17:00' },
            { day: 'Thursday', startTime: '15:00', endTime: '17:00' }
          ]
        },
        isActive: true
      }
    ]);

    console.log('🎓 Created students');

    // Create schedules
    const schedules = await Schedule.create([
      {
        teacher: users.find(u => u.email === 'john.teacher@tutoring.com')._id,
        dayOfWeek: 'Monday',
        startTime: '09:00',
        endTime: '17:00',
        subject: 'Mathematics',
        isRecurring: true,
        timezone: 'America/New_York',
        maxStudents: 1,
        description: 'One-on-one math tutoring sessions',
        isActive: true
      },
      {
        teacher: users.find(u => u.email === 'john.teacher@tutoring.com')._id,
        dayOfWeek: 'Tuesday',
        startTime: '09:00',
        endTime: '17:00',
        subject: 'Physics',
        isRecurring: true,
        timezone: 'America/New_York',
        maxStudents: 1,
        description: 'Physics tutoring sessions',
        isActive: true
      },
      {
        teacher: users.find(u => u.email === 'sarah.teacher@tutoring.com')._id,
        dayOfWeek: 'Monday',
        startTime: '10:00',
        endTime: '18:00',
        subject: 'English',
        isRecurring: true,
        timezone: 'America/New_York',
        maxStudents: 1,
        description: 'English literature and writing tutoring',
        isActive: true
      },
      {
        teacher: users.find(u => u.email === 'sarah.teacher@tutoring.com')._id,
        dayOfWeek: 'Wednesday',
        startTime: '10:00',
        endTime: '18:00',
        subject: 'Literature',
        isRecurring: true,
        timezone: 'America/New_York',
        maxStudents: 1,
        description: 'Literature analysis and discussion',
        isActive: true
      },
      {
        teacher: users.find(u => u.email === 'mike.teacher@tutoring.com')._id,
        dayOfWeek: 'Monday',
        startTime: '08:00',
        endTime: '16:00',
        subject: 'Chemistry',
        isRecurring: true,
        timezone: 'America/New_York',
        maxStudents: 1,
        description: 'Chemistry tutoring and lab work',
        isActive: true
      },
      {
        teacher: users.find(u => u.email === 'mike.teacher@tutoring.com')._id,
        dayOfWeek: 'Wednesday',
        startTime: '08:00',
        endTime: '16:00',
        subject: 'Biology',
        isRecurring: true,
        timezone: 'America/New_York',
        maxStudents: 1,
        description: 'Biology concepts and exam preparation',
        isActive: true
      }
    ]);

    console.log('📅 Created schedules');

    // Create appointments
    const appointments = await Appointment.create([
      {
        student: students[0]._id, // Emma Wilson
        teacher: users.find(u => u.email === 'john.teacher@tutoring.com')._id,
        scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        startTime: '15:00',
        endTime: '16:00',
        subject: 'Mathematics',
        status: 'scheduled',
        notes: 'Calculus review session',
        createdBy: users.find(u => u.email === 'parent1@email.com')._id
      },
      {
        student: students[1]._id, // James Wilson
        teacher: users.find(u => u.email === 'sarah.teacher@tutoring.com')._id,
        scheduledDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        startTime: '16:00',
        endTime: '17:00',
        subject: 'English',
        status: 'scheduled',
        notes: 'Reading comprehension practice',
        createdBy: users.find(u => u.email === 'parent1@email.com')._id
      },
      {
        student: students[2]._id, // Sophia Brown
        teacher: users.find(u => u.email === 'mike.teacher@tutoring.com')._id,
        scheduledDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
        startTime: '14:00',
        endTime: '15:00',
        subject: 'Chemistry',
        status: 'scheduled',
        notes: 'Organic chemistry concepts',
        createdBy: users.find(u => u.email === 'parent2@email.com')._id
      },
      {
        student: students[3]._id, // Liam Miller
        teacher: users.find(u => u.email === 'john.teacher@tutoring.com')._id,
        scheduledDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        startTime: '15:00',
        endTime: '16:00',
        subject: 'Mathematics',
        status: 'completed',
        notes: 'Algebra fundamentals - completed successfully',
        createdBy: users.find(u => u.email === 'parent3@email.com')._id
      },
      {
        student: students[0]._id, // Emma Wilson
        teacher: users.find(u => u.email === 'john.teacher@tutoring.com')._id,
        scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
        startTime: '15:00',
        endTime: '16:00',
        subject: 'Physics',
        status: 'scheduled',
        notes: 'Mechanics and motion',
        createdBy: users.find(u => u.email === 'parent1@email.com')._id
      }
    ]);

    console.log('📝 Created appointments');

    console.log('✅ Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`👥 Users: ${users.length}`);
    console.log(`🎓 Students: ${students.length}`);
    console.log(`📅 Schedules: ${schedules.length}`);
    console.log(`📝 Appointments: ${appointments.length}`);
    
    console.log('\n🔑 Demo Login Credentials:');
    console.log('Admin: admin@tutoring.com / admin123');
    console.log('Teacher: john.teacher@tutoring.com / teacher123');
    console.log('Parent: parent1@email.com / parent123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    mongoose.connection.close();
  }
};

seedData();
