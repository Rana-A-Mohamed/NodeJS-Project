const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Lesson title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    content: {
      type: String,
      required: [true, 'Lesson content is required'],
      minlength: [10, 'Content must be at least 10 characters'],
    },
    videoUrl: {
      type: String,
      default: null,
    },
    duration: {
      type: Number, // in minutes
      default: 0,
      min: [0, 'Duration cannot be negative'],
    },
    order: {
      type: Number,
      required: [true, 'Lesson order is required'],
      min: [1, 'Order must be at least 1'],
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    isFree: {
      type: Boolean,
      default: false,
    },
    resources: [
      {
        title: { type: String },
        url: { type: String },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
lessonSchema.index({ course: 1, order: 1 });

// After saving a lesson, update course lessonsCount and duration
lessonSchema.post('save', async function () {
  try {
    const Course = mongoose.model('Course');
    const stats = await mongoose.model('Lesson').aggregate([
      { $match: { course: this.course } },
      { $group: { _id: '$course', count: { $sum: 1 }, totalDuration: { $sum: '$duration' } } },
    ]);
    if (stats.length > 0) {
      await Course.findByIdAndUpdate(this.course, {
        lessonsCount: stats[0].count,
        duration: stats[0].totalDuration,
      });
    }
  } catch (err) {
    console.error('Error updating course stats after lesson save:', err);
  }
});

// Virtual populate comments
lessonSchema.virtual('comments', {
  ref: 'Comment',
  foreignField: 'lesson',
  localField: '_id',
});

module.exports = mongoose.model('Lesson', lessonSchema);
