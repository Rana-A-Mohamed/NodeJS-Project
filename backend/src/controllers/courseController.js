const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const APIFeatures = require('../utils/apiFeatures');

// ─── Get All Courses (public, with filtering/search/pagination) ───────────
exports.getAllCourses = async (req, res, next) => {
  try {
    const totalQuery = new APIFeatures(Course.find({ isPublished: true }), req.query)
      .filter()
      .search(['title', 'description', 'tags']);
    const total = await Course.countDocuments(totalQuery.query.getFilter());

    const features = new APIFeatures(Course.find({ isPublished: true }), req.query)
      .filter()
      .search(['title', 'description', 'tags'])
      .sort()
      .limitFields()
      .paginate();

    const courses = await features.query.populate('instructor', 'name avatar');

    res.status(200).json({
      success: true,
      total,
      page: features.page,
      limit: features.limit,
      totalPages: Math.ceil(total / features.limit),
      count: courses.length,
      courses,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Instructor's Own Courses ─────────────────────────────────────────
exports.getMyCourses = async (req, res, next) => {
  try {
    const features = new APIFeatures(
      Course.find({ instructor: req.user._id }),
      req.query
    ).filter().sort().paginate();

    const courses = await features.query;
    const total = await Course.countDocuments({ instructor: req.user._id });

    res.status(200).json({
      success: true,
      total,
      page: features.page,
      limit: features.limit,
      totalPages: Math.ceil(total / features.limit),
      count: courses.length,
      courses,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Single Course ────────────────────────────────────────────────────
exports.getCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name avatar bio')
      .populate({
        path: 'lessons',
        select: 'title order duration isFree',
        options: { sort: { order: 1 } },
      });

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    // Check enrollment if authenticated
    let isEnrolled = false;
    if (req.user) {
      const enrollment = await Enrollment.findOne({ student: req.user._id, course: course._id });
      isEnrolled = !!enrollment;
    }

    res.status(200).json({ success: true, course, isEnrolled });
  } catch (error) {
    next(error);
  }
};

// ─── Create Course (Instructor only) ──────────────────────────────────────
exports.createCourse = async (req, res, next) => {
  try {
    const courseData = { ...req.body, instructor: req.user._id };
    const course = await Course.create(courseData);
    res.status(201).json({ success: true, message: 'Course created successfully.', course });
  } catch (error) {
    next(error);
  }
};

// ─── Update Course (Instructor who owns it) ───────────────────────────────
exports.updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only update your own courses.' });
    }

    const updated = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, message: 'Course updated successfully.', course: updated });
  } catch (error) {
    next(error);
  }
};

// ─── Delete Course (Instructor who owns it) ───────────────────────────────
exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only delete your own courses.' });
    }

    // Cascade delete lessons and enrollments
    await Lesson.deleteMany({ course: course._id });
    await Enrollment.deleteMany({ course: course._id });
    await course.deleteOne();

    res.status(200).json({ success: true, message: 'Course and related data deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// ─── Publish / Unpublish Course ───────────────────────────────────────────
exports.togglePublish = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    course.isPublished = !course.isPublished;
    await course.save();

    res.status(200).json({
      success: true,
      message: `Course ${course.isPublished ? 'published' : 'unpublished'} successfully.`,
      isPublished: course.isPublished,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Course Categories ────────────────────────────────────────────────
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Course.distinct('category', { isPublished: true });
    res.status(200).json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};
// ─── Get Instructor Stats ──────────────────────────────────────────────────
exports.getInstructorStats = async (req, res, next) => {
  try {
    const stats = await Course.aggregate([
      { $match: { instructor: req.user._id } },
      {
        $group: {
          _id: '$instructor',
          totalCourses: { $sum: 1 },
          totalStudents: { $sum: '$enrollmentCount' },
          avgRating: { $avg: '$ratingsAverage' },
          publishedCourses: { $sum: { $cond: ['$isPublished', 1, 0] } },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      stats: stats[0] || {
        totalCourses: 0,
        totalStudents: 0,
        avgRating: 0,
        publishedCourses: 0,
      },
    });
  } catch (error) {
    next(error);
  }
};
