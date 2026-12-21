const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [80, 'Subject is too long'],
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      trim: true,
      maxlength: [120, 'Topic is too long'],
    },
    studyDate: {
      type: Date,
      required: [true, 'Study date is required'],
    },
    duration: {
      type: Number,
      required: [true, 'Duration (minutes) is required'],
      min: [1, 'Duration must be greater than 0'],
      max: [1440, 'Duration cannot be more than 1440 minutes'],
    },
    // stored as "HH:MM" (24-hour)
    reminderTime: {
      type: String,
      required: [true, 'Reminder time is required'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Reminder time must be in HH:MM format'],
    },
     status: {
      type: String,
      enum: {
        values: ['Pending', 'Completed'],
        message: 'Status must be Pending or Completed',
      },
      default: 'Pending',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StudySession', studySessionSchema);
