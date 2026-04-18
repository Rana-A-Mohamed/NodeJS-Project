const express = require('express');
const router = express.Router();
const {
  getAllCourses,
  getMyCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  togglePublish,
  getCategories,
  getInstructorStats,
} = require('../controllers/courseController');
const {
  enrollCourse,
  unenrollCourse,
  checkEnrollment,
  rateCourse,
  getCourseEnrollments,
  toggleLessonComplete,
} = require('../controllers/enrollmentController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createCourseValidator,
  updateCourseValidator,
  ratingValidator,
} = require('../validators/courseValidator');

// Public routes
router.get('/', getAllCourses);
router.get('/categories', getCategories);
router.get('/:id', optionalAuth, getCourse);

// Instructor-only
router.use(protect);
router.get('/instructor/my-courses', authorize('instructor'), getMyCourses);
router.get('/instructor/stats', authorize('instructor'), getInstructorStats);
router.post('/', authorize('instructor'), createCourseValidator, validate, createCourse);
router.put('/:id', authorize('instructor'), updateCourseValidator, validate, updateCourse);
router.delete('/:id', authorize('instructor'), deleteCourse);
router.patch('/:id/publish', authorize('instructor'), togglePublish);

// Enrollment sub-routes
router.post('/:courseId/enroll', authorize('student'), enrollCourse);
router.delete('/:courseId/unenroll', authorize('student'), unenrollCourse);
router.get('/:courseId/enrollment', checkEnrollment);
router.post('/:courseId/rate', authorize('student'), ratingValidator, validate, rateCourse);
router.post('/:courseId/lessons/:lessonId/toggle-complete', authorize('student'), toggleLessonComplete);
router.get('/:courseId/enrollments', authorize('instructor'), getCourseEnrollments);

module.exports = router;
