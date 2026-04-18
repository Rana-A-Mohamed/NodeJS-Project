const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'cancelled'],
      default: 'active',
    },
    completedLessons: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lesson',
      },
    ],
    progressPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    rating: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
      default: null,
    },
    review: {
      type: String,
      maxlength: [500, 'Review cannot exceed 500 characters'],
      default: '',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Prevent duplicate enrollments
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ student: 1 });
enrollmentSchema.index({ course: 1 });

// Static method: calculate and update course rating after rating is saved
enrollmentSchema.statics.calcCourseRating = async function (courseId) {
  const stats = await this.aggregate([
    { $match: { course: courseId, rating: { $ne: null } } },
    {
      $group: {
        _id: '$course',
        avgRating: { $avg: '$rating' },
        ratingsCount: { $sum: 1 },
      },
    },
  ]);

  const Course = mongoose.model('Course');
  if (stats.length > 0) {
    await Course.findByIdAndUpdate(courseId, {
      ratingsAverage: stats[0].avgRating,
      ratingsCount: stats[0].ratingsCount,
    });
  } else {
    await Course.findByIdAndUpdate(courseId, {
      ratingsAverage: 0,
      ratingsCount: 0,
    });
  }
};

// Pre-save: Update progress percentage based on completed lessons
enrollmentSchema.pre('save', async function (next) {
  if (!this.isModified('completedLessons')) return next();

  try {
    const Course = mongoose.model('Course');
    const course = await Course.findById(this.course);
    if (course && course.lessonsCount > 0) {
      this.progressPercentage = Math.round((this.completedLessons.length / course.lessonsCount) * 100);
      
      // Auto-mark completed if 100%
      if (this.progressPercentage === 100) {
        this.status = 'completed';
        this.completedAt = new Date();
      }
    }
    next();
  } catch (err) {
    next(err);
  }
});

enrollmentSchema.post('save', function () {
  this.constructor.calcCourseRating(this.course);
});

module.exports = mongoose.model('Enrollment', enrollmentSchema);
