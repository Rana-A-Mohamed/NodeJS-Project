const { body } = require('express-validator');

exports.createLessonValidator = [
  body('title').trim().notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
  body('content').trim().notEmpty().withMessage('Content is required')
    .isLength({ min: 10 }).withMessage('Content must be at least 10 characters'),
  body('order').isInt({ min: 1 }).withMessage('Order must be a positive integer'),
  body('duration').optional().isNumeric().withMessage('Duration must be a number')
    .custom((v) => v >= 0).withMessage('Duration cannot be negative'),
  body('videoUrl').optional().isURL().withMessage('Video URL must be a valid URL'),
  body('isFree').optional().isBoolean().withMessage('isFree must be a boolean'),
];

exports.updateLessonValidator = [
  body('title').optional().trim().isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
  body('content').optional().trim().isLength({ min: 10 }).withMessage('Content must be at least 10 characters'),
  body('order').optional().isInt({ min: 1 }).withMessage('Order must be a positive integer'),
  body('duration').optional().isNumeric().withMessage('Duration must be a number')
    .custom((v) => v >= 0).withMessage('Duration cannot be negative'),
  body('videoUrl').optional().isURL().withMessage('Video URL must be a valid URL'),
  body('isFree').optional().isBoolean().withMessage('isFree must be a boolean'),
];

exports.createCommentValidator = [
  body('content').trim().notEmpty().withMessage('Comment content is required')
    .isLength({ min: 2, max: 1000 }).withMessage('Comment must be 2-1000 characters'),
  body('parentComment').optional().isMongoId().withMessage('Invalid parent comment ID'),
];
