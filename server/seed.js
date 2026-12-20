// Creates a demo user + sample sessions so you can log in and take screenshots.
// Run:  npm run seed      (never run this against data you care about)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/User');
const StudySession = require('./models/StudySession');

const TEST_EMAIL = 'test@example.com';
const TEST_PASSWORD = 'Test@123';

const pad = (n) => String(n).padStart(2, '0');
const todayString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const timeOffset = (minutes) => {
  const d = new Date(Date.now() + minutes * 60 * 1000);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

(async () => {
  try {
    await connectDB();

    await User.deleteOne({ email: TEST_EMAIL });
    const user = await User.create({
      name: 'Test Student',
      email: TEST_EMAIL,
      password: await bcrypt.hash(TEST_PASSWORD, 10),
    });
    await StudySession.deleteMany({ user: user._id });

    const date = todayString();
    await StudySession.insertMany([
      { subject: 'Mathematics', topic: 'Integration basics', studyDate: date, duration: 45, reminderTime: timeOffset(-5), status: 'Pending', user: user._id },
      { subject: 'Physics', topic: "Newton's laws", studyDate: date, duration: 30, reminderTime: timeOffset(-120), status: 'Pending', user: user._id },
      { subject: 'Computer Science', topic: 'React hooks', studyDate: date, duration: 60, reminderTime: timeOffset(-180), status: 'Completed', user: user._id },
      { subject: 'English', topic: 'Essay writing', studyDate: date, duration: 25, reminderTime: timeOffset(180), status: 'Pending', user: user._id },
    ]);

    console.log('Seed done.');
    console.log(`Test login -> email: ${TEST_EMAIL}  password: ${TEST_PASSWORD}`);
  } catch (err) {
    console.error(err.message);
  } finally {
    await mongoose.disconnect();
  }
})();