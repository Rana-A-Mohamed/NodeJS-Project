const Comment = require('../models/Comment');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');

// ─── Get Comments for a Lesson ────────────────────────────────────────────
exports.getLessonComments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    // Only top-level comments (no parent)
    const total = await Comment.countDocuments({ lesson: req.params.lessonId, parentComment: null });
    const comments = await Comment.find({ lesson: req.params.lessonId, parentComment: null })
      .populate('author', 'name avatar role')
      .populate({
        path: 'replies',
        count: true,
      })
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      count: comments.length,
      comments,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Replies to a Comment ─────────────────────────────────────────────
exports.getCommentReplies = async (req, res, next) => {
  try {
    const replies = await Comment.find({ parentComment: req.params.commentId })
      .populate('author', 'name avatar role')
      .sort('createdAt');

    res.status(200).json({ success: true, count: replies.length, replies });
  } catch (error) {
    next(error);
  }
};

// ─── Create Comment / Reply ────────────────────────────────────────────────
exports.createComment = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId).populate('course', '_id instructor');
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found.' });
    }

    // Must be enrolled or be the course instructor
    const isInstructor =
      req.user.role === 'instructor' &&
      lesson.course.instructor.toString() === req.user._id.toString();

    if (!isInstructor) {
      const enrollment = await Enrollment.findOne({ student: req.user._id, course: lesson.course._id });
      if (!enrollment) {
        return res.status(403).json({ success: false, message: 'You must be enrolled to comment.' });
      }
    }

    const { content, parentComment } = req.body;

    // Validate parent comment exists in the same lesson
    if (parentComment) {
      const parent = await Comment.findById(parentComment);
      if (!parent || parent.lesson.toString() !== lesson._id.toString()) {
        return res.status(400).json({ success: false, message: 'Invalid parent comment.' });
      }
    }

    const comment = await Comment.create({
      content,
      author: req.user._id,
      lesson: lesson._id,
      course: lesson.course._id,
      parentComment: parentComment || null,
    });

    await comment.populate('author', 'name avatar role');

    res.status(201).json({ success: true, message: 'Comment added.', comment });
  } catch (error) {
    next(error);
  }
};

// ─── Update Comment (author only) ─────────────────────────────────────────
exports.updateComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found.' });
    }
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only edit your own comments.' });
    }

    comment.content = req.body.content;
    comment.isEdited = true;
    await comment.save();

    res.status(200).json({ success: true, message: 'Comment updated.', comment });
  } catch (error) {
    next(error);
  }
};

// ─── Delete Comment (author or instructor) ────────────────────────────────
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id).populate({
      path: 'lesson',
      populate: { path: 'course', select: 'instructor' },
    });
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found.' });
    }

    const isAuthor = comment.author.toString() === req.user._id.toString();
    const isInstructor =
      req.user.role === 'instructor' &&
      comment.lesson.course.instructor.toString() === req.user._id.toString();

    if (!isAuthor && !isInstructor) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment.' });
    }

    // Also delete all replies
    await Comment.deleteMany({ parentComment: comment._id });
    await comment.deleteOne();

    res.status(200).json({ success: true, message: 'Comment deleted.' });
  } catch (error) {
    next(error);
  }
};

// ─── Toggle Like on Comment ────────────────────────────────────────────────
exports.toggleLike = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found.' });
    }

    const liked = comment.likes.includes(req.user._id);
    if (liked) {
      comment.likes.pull(req.user._id);
    } else {
      comment.likes.push(req.user._id);
    }
    await comment.save();

    res.status(200).json({
      success: true,
      message: liked ? 'Like removed.' : 'Comment liked.',
      likesCount: comment.likes.length,
    });
  } catch (error) {
    next(error);
  }
};
