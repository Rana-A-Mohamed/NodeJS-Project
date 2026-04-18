require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');

const connectDB = async () => {
  await mongoose.connect('mongodb://localhost:27017/online-course-platform');
  const Course = require('./src/models/Course');
  const Lesson = require('./src/models/Lesson');

  const courses = await Course.find();
  for (const course of courses) {
    const stats = await Lesson.aggregate([
      { $match: { course: course._id } },
      { $group: { _id: '$course', count: { $sum: 1 }, totalDuration: { $sum: '$duration' } } },
    ]);
    
    if (stats.length > 0) {
      course.lessonsCount = stats[0].count;
      course.duration = stats[0].totalDuration;
    } else {
      course.lessonsCount = 0;
      course.duration = 0;
    }
    await course.save();
  }
  console.log('Fixed lesson counts!');
  process.exit(0);
};

connectDB();
