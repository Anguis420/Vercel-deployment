import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, BookOpen, Search, Filter } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AvailableSchedules = () => {
  const [availableSlots, setAvailableSlots] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    teacher: '',
    date: new Date().toISOString().split('T')[0],
    subject: ''
  });

  useEffect(() => {
    fetchTeachers();
    fetchAvailableSlots();
  }, [filters]);

  const fetchTeachers = async () => {
    try {
      const response = await axios.get('/users/teachers');
      setTeachers(response.data.teachers || []);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const fetchAvailableSlots = async () => {
    if (!filters.teacher || !filters.date) return;

    try {
      setLoading(true);
      const params = new URLSearchParams({
        teacher: filters.teacher,
        date: filters.date
      });
      if (filters.subject) params.append('subject', filters.subject);

      const response = await axios.get(`/schedules/available?${params}`);
      setAvailableSlots(response.data.availableSlots || []);
    } catch (error) {
      console.error('Error fetching available slots:', error);
      toast.error('Failed to load available slots');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getUniqueSubjects = () => {
    const subjects = [...new Set(availableSlots.map(slot => slot.subject))];
    return subjects;
  };

  const getSlotsBySubject = (subject) => {
    return availableSlots.filter(slot => slot.subject === subject);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Available Schedules</h1>
        <p className="mt-1 text-sm text-gray-600">
          View and book available tutoring time slots
        </p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Teacher</label>
            <select
              value={filters.teacher}
              onChange={(e) => handleFilterChange('teacher', e.target.value)}
              className="input"
            >
              <option value="">Select a teacher</option>
              {teachers.map(teacher => (
                <option key={teacher._id} value={teacher._id}>
                  {teacher.firstName} {teacher.lastName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={filters.date}
              onChange={(e) => handleFilterChange('date', e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
            <select
              value={filters.subject}
              onChange={(e) => handleFilterChange('subject', e.target.value)}
              className="input"
            >
              <option value="">All subjects</option>
              {getUniqueSubjects().map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Available Slots */}
      <div className="card">
        {!filters.teacher || !filters.date ? (
          <div className="text-center py-12">
            <Calendar className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Select a teacher and date</h3>
            <p className="mt-1 text-sm text-gray-500">
              Choose a teacher and date to view available time slots.
            </p>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : availableSlots.length > 0 ? (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-lg font-medium text-gray-900">
                Available slots for {formatDate(filters.date)}
              </h2>
              <p className="text-sm text-gray-600">
                {availableSlots.length} time slot{availableSlots.length !== 1 ? 's' : ''} available
              </p>
            </div>

            {getUniqueSubjects().map(subject => (
              <div key={subject} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center mb-4">
                  <BookOpen className="h-5 w-5 text-primary-600 mr-2" />
                  <h3 className="text-lg font-medium text-gray-900">{subject}</h3>
                </div>
                
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {getSlotsBySubject(subject).map((slot, index) => (
                    <div
                      key={index}
                      className="bg-white border border-gray-200 rounded-lg p-4 hover:border-primary-300 hover:shadow-md transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm font-medium text-gray-900">
                            {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {slot.maxStudents} slot{slot.maxStudents !== 1 ? 's' : ''}
                        </span>
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600">
                        <User className="h-4 w-4 mr-2" />
                        <span>{slot.teacher.firstName} {slot.teacher.lastName}</span>
                      </div>
                      
                      <button className="w-full mt-3 btn btn-primary text-sm">
                        Book This Slot
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Calendar className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No available slots</h3>
            <p className="mt-1 text-sm text-gray-500">
              No time slots are available for the selected teacher and date.
            </p>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <Calendar className="h-5 w-5 text-blue-400" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              How to book a slot
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <ol className="list-decimal list-inside space-y-1">
                <li>Select a teacher and date from the filters above</li>
                <li>Choose from the available time slots</li>
                <li>Click "Book This Slot" to create an appointment</li>
                <li>You'll be redirected to the appointments page to complete the booking</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AvailableSchedules;
