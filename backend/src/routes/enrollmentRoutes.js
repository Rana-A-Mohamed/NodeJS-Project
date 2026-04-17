const express = require('express');
const router = express.Router();
const { getMyEnrollments } = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/auth');

// Student: get all my enrollments
router.get('/my', protect, authorize('student'), getMyEnrollments);

module.exports = router;
