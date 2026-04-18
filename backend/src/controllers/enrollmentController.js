const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

// ─── Enroll in a Course ────────────────────────────────────────────────────
exports.enrollCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }
    if (!course.isPublished) {
      return res.status(400).json({ success: false, message: 'Course is not available for enrollment.' });
    }
    if (course.instructor.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Instructors cannot enroll in their own courses.' });
    }

    const existing = await Enrollment.findOne({ student: req.user._id, course: course._id });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Already enrolled in this course.' });
    }

    const enrollment = await Enrollment.create({ student: req.user._id, course: course._id });

    // Increment enrollment count
    await Course.findByIdAndUpdate(course._id, { $inc: { enrollmentCount: 1 } });

    res.status(201).json({ success: true, message: 'Enrolled successfully.', enrollment });
  } catch (error) {
    next(error);
  }
};

// ─── Unenroll from a Course ────────────────────────────────────────────────
exports.unenrollCourse = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: req.params.courseId,
    });
    if (!enrollment) {
      return res.status(404).json({ success: false, message: 'Enrollment not found.' });
    }

    await enrollment.deleteOne();
    await Course.findByIdAndUpdate(req.params.courseId, { $inc: { enrollmentCount: -1 } });

    res.status(200).json({ success: true, message: 'Unenrolled successfully.' });
  } catch (error) {
    next(error);
  }
};

// ─── Get My Enrollments ────────────────────────────────────────────────────
exports.getMyEnrollments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const total = await Enrollment.countDocuments({ student: req.user._id });
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate('course', 'title thumbnail instructor category level ratingsAverage lessonsCount duration')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      count: enrollments.length,
      enrollments,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Check Enrollment Status ───────────────────────────────────────────────
exports.checkEnrollment = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: req.params.courseId,
    });
    res.status(200).json({
      success: true,
      isEnrolled: !!enrollment,
      enrollment: enrollment || null,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Rate a Course (must be enrolled) ────────────────────────────────────
exports.rateCourse = async (req, res, next) => {
  try {
    const { rating, review } = req.body;
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: req.params.courseId,
    });
    if (!enrollment) {
      return res.status(403).json({ success: false, message: 'You must be enrolled to rate this course.' });
    }

    enrollment.rating = rating;
    enrollment.review = review || '';
    await enrollment.save();

    res.status(200).json({ success: true, message: 'Rating submitted successfully.', enrollment });
  } catch (error) {
    next(error);
  }
};

// ─── Get Course Enrollments (Instructor) ──────────────────────────────────
exports.getCourseEnrollments = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const enrollments = await Enrollment.find({ course: course._id })
      .populate('student', 'name email avatar')
      .sort('-createdAt');

    res.status(200).json({ success: true, count: enrollments.length, enrollments });
  } catch (error) {
    next(error);
  }
};
// ─── Toggle Lesson Completion ──────────────────────────────────────────────
exports.toggleLessonComplete = async (req, res, next) => {
  try {
    const { lessonId } = req.params;
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: req.params.courseId,
    });

    if (!enrollment) {
      return res.status(403).json({ success: false, message: 'Not enrolled in this course.' });
    }

    const isCompleted = enrollment.completedLessons.some(
      (id) => id.toString() === lessonId.toString()
    );
    if (isCompleted) {
      enrollment.completedLessons = enrollment.completedLessons.filter(
        (id) => id.toString() !== lessonId.toString()
      );
    } else {
      enrollment.completedLessons.push(lessonId);
    }

    await enrollment.save();

    res.status(200).json({
      success: true,
      message: isCompleted ? 'Lesson marked incomplete.' : 'Lesson marked complete.',
      progressPercentage: enrollment.progressPercentage,
      isCompleted: !isCompleted,
    });
  } catch (error) {
    next(error);
  }
};
