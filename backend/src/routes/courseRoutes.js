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
} = require('../controllers/courseController');
const {
  enrollCourse,
  unenrollCourse,
  checkEnrollment,
  rateCourse,
  getCourseEnrollments,
} = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createCourseValidator,
  updateCourseValidator,
  ratingValidator,
} = require('../validators/courseValidator');

// Public routes
router.get('/', getAllCourses);
router.get('/categories', getCategories);
router.get('/:id', protect, getCourse);  // protect optional (for isEnrolled check)

// Instructor-only
router.use(protect);
router.get('/instructor/my-courses', authorize('instructor'), getMyCourses);
router.post('/', authorize('instructor'), createCourseValidator, validate, createCourse);
router.put('/:id', authorize('instructor'), updateCourseValidator, validate, updateCourse);
router.delete('/:id', authorize('instructor'), deleteCourse);
router.patch('/:id/publish', authorize('instructor'), togglePublish);

// Enrollment sub-routes
router.post('/:courseId/enroll', authorize('student'), enrollCourse);
router.delete('/:courseId/unenroll', authorize('student'), unenrollCourse);
router.get('/:courseId/enrollment', checkEnrollment);
router.post('/:courseId/rate', authorize('student'), ratingValidator, validate, rateCourse);
router.get('/:courseId/enrollments', authorize('instructor'), getCourseEnrollments);

module.exports = router;
