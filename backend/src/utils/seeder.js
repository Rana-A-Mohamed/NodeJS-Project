require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');

const User = require('../models/User');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const Comment = require('../models/Comment');

const seedData = async () => {
  await connectDB();
  console.log('🌱 Seeding database...');

  // Clear all
  await Comment.deleteMany();
  await Enrollment.deleteMany();
  await Lesson.deleteMany();
  await Course.deleteMany();
  await User.deleteMany();
  console.log('🗑️  Cleared all collections');

  // Create users
  const instructor1 = await User.create({
    name: 'Ahmed Hassan',
    email: 'ahmed@instructor.com',
    password: 'password123',
    role: 'instructor',
    bio: 'Full-Stack developer with 10 years of experience in MEAN/MERN stack.',
  });

  const instructor2 = await User.create({
    name: 'Sara Ali',
    email: 'sara@instructor.com',
    password: 'password123',
    role: 'instructor',
    bio: 'Data scientist and ML engineer specializing in Python and TensorFlow.',
  });

  const student1 = await User.create({
    name: 'Mohamed Khalid',
    email: 'mohamed@student.com',
    password: 'password123',
    role: 'student',
  });

  const student2 = await User.create({
    name: 'Nour Sami',
    email: 'nour@student.com',
    password: 'password123',
    role: 'student',
  });

  console.log('👥 Users created');

  // Create courses
  const course1 = await Course.create({
    title: 'Complete Node.js & Express Backend Development',
    description:
      'Master backend development with Node.js and Express. Learn REST APIs, MongoDB, authentication, and deployment. Build real-world projects from scratch.',
    instructor: instructor1._id,
    category: 'Web Development',
    level: 'intermediate',
    price: 49.99,
    isPublished: true,
    tags: ['nodejs', 'express', 'mongodb', 'backend', 'api'],
    language: 'English',
  });

  const course2 = await Course.create({
    title: 'Angular & TypeScript: Complete Guide',
    description:
      'Learn Angular from beginner to expert. Covers components, services, routing, RxJS, NgRx state management, and testing Angular applications.',
    instructor: instructor1._id,
    category: 'Web Development',
    level: 'intermediate',
    price: 39.99,
    isPublished: true,
    tags: ['angular', 'typescript', 'frontend', 'rxjs'],
    language: 'English',
  });

  const course3 = await Course.create({
    title: 'Machine Learning with Python: From Zero to Hero',
    description:
      'Comprehensive machine learning course covering supervised and unsupervised learning, neural networks, and practical projects with scikit-learn and TensorFlow.',
    instructor: instructor2._id,
    category: 'Machine Learning',
    level: 'advanced',
    price: 59.99,
    isPublished: true,
    tags: ['python', 'machine-learning', 'tensorflow', 'scikit-learn'],
    language: 'English',
  });

  console.log('📚 Courses created');

  // Create lessons for course1
  const lessons1 = await Lesson.insertMany([
    { title: 'Introduction to Node.js', content: 'What is Node.js? Understanding the event loop, asynchronous programming, and why Node.js is great for APIs.', order: 1, duration: 30, course: course1._id, isFree: true },
    { title: 'Setting Up Your Development Environment', content: 'Install Node.js, npm, VS Code, and essential extensions. Configure your first Node.js project.', order: 2, duration: 20, course: course1._id, isFree: true },
    { title: 'Building Your First Express Server', content: 'Create an Express application, define routes, handle requests and responses, and use middleware.', order: 3, duration: 45, course: course1._id, isFree: false },
    { title: 'MongoDB & Mongoose Fundamentals', content: 'Connect to MongoDB, design schemas, perform CRUD operations with Mongoose.', order: 4, duration: 60, course: course1._id, isFree: false },
    { title: 'JWT Authentication', content: 'Implement secure authentication using JSON Web Tokens. Register, login, and protect routes.', order: 5, duration: 50, course: course1._id, isFree: false },
    { title: 'REST API Best Practices', content: 'Versioning, error handling, pagination, filtering, and rate limiting for production APIs.', order: 6, duration: 40, course: course1._id, isFree: false },
  ]);

  // Create lessons for course2
  const lessons2 = await Lesson.insertMany([
    { title: 'Angular Architecture Overview', content: 'Understanding Angular modules, components, services, and the Angular CLI.', order: 1, duration: 25, course: course2._id, isFree: true },
    { title: 'Components & Templates', content: 'Create components, use data binding, directives, and Angular template syntax.', order: 2, duration: 55, course: course2._id, isFree: false },
    { title: 'Services & Dependency Injection', content: 'Create reusable services, use Angular DI system, and make HTTP requests with HttpClient.', order: 3, duration: 45, course: course2._id, isFree: false },
    { title: 'Routing & Navigation', content: 'Configure Angular Router, use route guards, lazy loading, and dynamic routes.', order: 4, duration: 50, course: course2._id, isFree: false },
  ]);

  // Create lessons for course3
  const lessons3 = await Lesson.insertMany([
    { title: 'Python for Data Science Crash Course', content: 'NumPy, Pandas, Matplotlib basics for data manipulation and visualization.', order: 1, duration: 60, course: course3._id, isFree: true },
    { title: 'Supervised Learning Algorithms', content: 'Linear regression, logistic regression, decision trees, and random forests with scikit-learn.', order: 2, duration: 90, course: course3._id, isFree: false },
    { title: 'Neural Networks with TensorFlow', content: 'Build and train deep neural networks using TensorFlow and Keras.', order: 3, duration: 120, course: course3._id, isFree: false },
  ]);

  console.log('📖 Lessons created');

  // Enroll students
  const enrollment1 = await Enrollment.create({ student: student1._id, course: course1._id });
  const enrollment2 = await Enrollment.create({ student: student1._id, course: course2._id });
  const enrollment3 = await Enrollment.create({ student: student2._id, course: course1._id });
  const enrollment4 = await Enrollment.create({ student: student2._id, course: course3._id });

  // Mark some lessons complete
  enrollment1.completedLessons = [lessons1[0]._id, lessons1[1]._id, lessons1[2]._id];
  enrollment1.progressPercentage = Math.round((3 / lessons1.length) * 100);
  enrollment1.rating = 5;
  enrollment1.review = 'Excellent course! Very practical and well-structured.';
  await enrollment1.save();

  enrollment3.completedLessons = [lessons1[0]._id];
  enrollment3.progressPercentage = Math.round((1 / lessons1.length) * 100);
  await enrollment3.save();

  // Update enrollment counts
  await Course.findByIdAndUpdate(course1._id, { enrollmentCount: 2 });
  await Course.findByIdAndUpdate(course2._id, { enrollmentCount: 1 });
  await Course.findByIdAndUpdate(course3._id, { enrollmentCount: 1 });

  console.log('🎓 Enrollments created');

  // Create comments
  const comment1 = await Comment.create({
    content: 'Great explanation of the event loop! This really cleared things up for me.',
    author: student1._id,
    lesson: lessons1[0]._id,
    course: course1._id,
  });

  const comment2 = await Comment.create({
    content: 'I am having trouble with the async/await syntax. Can you share an example?',
    author: student2._id,
    lesson: lessons1[0]._id,
    course: course1._id,
  });

  // Instructor reply
  await Comment.create({
    content: 'Of course! async/await is just syntactic sugar over Promises. async function fetchData() { const data = await fetch(url); return data.json(); }',
    author: instructor1._id,
    lesson: lessons1[0]._id,
    course: course1._id,
    parentComment: comment2._id,
  });

  console.log('💬 Comments created');

  // Fix counts & ratings manually for all courses
  console.log('🔄 Updating course statistics...');
  const allCourses = await Course.find();
  for (const c of allCourses) {
    // Lessons stats
    const lessonStats = await Lesson.aggregate([
      { $match: { course: c._id } },
      { $group: { _id: '$course', count: { $sum: 1 }, totalDuration: { $sum: '$duration' } } },
    ]);
    if (lessonStats.length > 0) {
      await Course.findByIdAndUpdate(c._id, {
        lessonsCount: lessonStats[0].count,
        duration: lessonStats[0].totalDuration,
      });
    }

    // Enrollment ratings
    await Enrollment.calcCourseRating(c._id);
  }

  console.log('\n✅ Seeding complete!\n');
  console.log('📧 Test Accounts:');
  console.log('   Instructor: ahmed@instructor.com / password123');
  console.log('   Instructor: sara@instructor.com / password123');
  console.log('   Student:    mohamed@student.com / password123');
  console.log('   Student:    nour@student.com / password123');

  process.exit(0);
};

seedData().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
