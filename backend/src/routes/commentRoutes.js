const express = require('express');
const router = express.Router();
const {
  getLessonComments,
  getCommentReplies,
  createComment,
  updateComment,
  deleteComment,
  toggleLike,
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createCommentValidator } = require('../validators/lessonValidator');

// Get comments for a lesson (public)
router.get('/lesson/:lessonId', getLessonComments);

// Get replies for a comment (public)
router.get('/:commentId/replies', getCommentReplies);

// Protected routes
router.use(protect);
router.post('/lesson/:lessonId', createCommentValidator, validate, createComment);
router.put('/:id', updateComment);
router.delete('/:id', deleteComment);
router.post('/:id/like', toggleLike);

module.exports = router;
