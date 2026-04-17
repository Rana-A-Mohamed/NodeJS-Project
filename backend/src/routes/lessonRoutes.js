const express = require('express');
const router = express.Router();
const {
  getCourseLessons,
  getLesson,
  createLesson,
  updateLesson,
  deleteLesson,
  markComplete,
} = require('../controllers/lessonController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createLessonValidator,
  updateLessonValidator,
} = require('../validators/lessonValidator');

// Get lessons for a course (public access shows only free lessons)
router.get('/course/:courseId', protect, getCourseLessons);

// Get single lesson (access-controlled)
router.get('/:id', protect, getLesson);

// Instructor routes
router.post('/course/:courseId', protect, authorize('instructor'), createLessonValidator, validate, createLesson);
router.put('/:id', protect, authorize('instructor'), updateLessonValidator, validate, updateLesson);
router.delete('/:id', protect, authorize('instructor'), deleteLesson);

// Student: mark lesson complete
router.post('/:id/complete', protect, authorize('student'), markComplete);

module.exports = router;
