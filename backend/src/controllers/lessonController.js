const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// ─── Get Lessons for a Course ──────────────────────────────────────────────
exports.getCourseLessons = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    // Check if user is enrolled (or is instructor)
    let isEnrolled = false;
    if (req.user) {
      if (
        req.user.role === 'instructor' &&
        course.instructor.toString() === req.user._id.toString()
      ) {
        isEnrolled = true;
      } else {
        const enrollment = await Enrollment.findOne({ student: req.user._id, course: course._id });
        isEnrolled = !!enrollment;
      }
    }

    let lessons;
    if (isEnrolled) {
      // Full access
      lessons = await Lesson.find({ course: req.params.courseId }).sort('order');
    } else {
      // Only free lessons for non-enrolled users
      lessons = await Lesson.find({ course: req.params.courseId, isFree: true }).sort('order');
    }

    res.status(200).json({ success: true, count: lessons.length, isEnrolled, lessons });
  } catch (error) {
    next(error);
  }
};

// ─── Get Single Lesson ─────────────────────────────────────────────────────
exports.getLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate('course', 'title instructor isPublished');
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found.' });
    }

    // Access control: must be enrolled student or course instructor
    if (!lesson.isFree) {
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Please log in to access this lesson.' });
      }
      const isInstructor =
        req.user.role === 'instructor' &&
        lesson.course.instructor.toString() === req.user._id.toString();

      if (!isInstructor) {
        const enrollment = await Enrollment.findOne({ student: req.user._id, course: lesson.course._id });
        if (!enrollment) {
          return res.status(403).json({ success: false, message: 'Please enroll in this course to access this lesson.' });
        }
      }
    }

    res.status(200).json({ success: true, lesson });
  } catch (error) {
    next(error);
  }
};

// ─── Create Lesson (Instructor) ────────────────────────────────────────────
exports.createLesson = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only add lessons to your own courses.' });
    }

    const lesson = await Lesson.create({ ...req.body, course: course._id });
    res.status(201).json({ success: true, message: 'Lesson created successfully.', lesson });
  } catch (error) {
    next(error);
  }
};

// ─── Update Lesson (Instructor) ────────────────────────────────────────────
exports.updateLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate('course', 'instructor');
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found.' });
    }
    if (lesson.course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only update lessons of your own courses.' });
    }

    const updated = await Lesson.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, message: 'Lesson updated successfully.', lesson: updated });
  } catch (error) {
    next(error);
  }
};

// ─── Delete Lesson (Instructor) ────────────────────────────────────────────
exports.deleteLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate('course', 'instructor');
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found.' });
    }
    if (lesson.course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only delete lessons of your own courses.' });
    }

    await lesson.deleteOne();
    res.status(200).json({ success: true, message: 'Lesson deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// ─── Mark Lesson as Complete (Student) ────────────────────────────────────
exports.markComplete = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found.' });
    }

    const enrollment = await Enrollment.findOne({ student: req.user._id, course: lesson.course });
    if (!enrollment) {
      return res.status(403).json({ success: false, message: 'You are not enrolled in this course.' });
    }

    const alreadyCompleted = enrollment.completedLessons.includes(lesson._id);
    if (!alreadyCompleted) {
      enrollment.completedLessons.push(lesson._id);
    }

    // Update progress percentage
    const totalLessons = await Lesson.countDocuments({ course: lesson.course });
    enrollment.progressPercentage = Math.round((enrollment.completedLessons.length / totalLessons) * 100);

    if (enrollment.progressPercentage === 100) {
      enrollment.status = 'completed';
      enrollment.completedAt = new Date();
    }

    await enrollment.save();

    res.status(200).json({
      success: true,
      message: alreadyCompleted ? 'Lesson already marked as complete.' : 'Lesson marked as complete.',
      progressPercentage: enrollment.progressPercentage,
      completedLessons: enrollment.completedLessons.length,
      totalLessons,
    });
  } catch (error) {
    next(error);
  }
};
