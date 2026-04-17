const { body } = require('express-validator');

const CATEGORIES = [
  'Web Development', 'Mobile Development', 'Data Science', 'Machine Learning',
  'DevOps', 'Cybersecurity', 'Database', 'Cloud Computing',
  'UI/UX Design', 'Programming Fundamentals', 'Other',
];

exports.createCourseValidator = [
  body('title').trim().notEmpty().withMessage('Title is required')
    .isLength({ min: 5, max: 100 }).withMessage('Title must be 5-100 characters'),
  body('description').trim().notEmpty().withMessage('Description is required')
    .isLength({ min: 20, max: 2000 }).withMessage('Description must be 20-2000 characters'),
  body('category').isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('level').optional().isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid level'),
  body('price').isNumeric().withMessage('Price must be a number')
    .custom((v) => v >= 0).withMessage('Price cannot be negative'),
  body('language').optional().trim().notEmpty().withMessage('Language cannot be empty'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
];

exports.updateCourseValidator = [
  body('title').optional().trim().isLength({ min: 5, max: 100 }).withMessage('Title must be 5-100 characters'),
  body('description').optional().trim().isLength({ min: 20, max: 2000 }).withMessage('Description must be 20-2000 characters'),
  body('category').optional().isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('level').optional().isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid level'),
  body('price').optional().isNumeric().withMessage('Price must be a number')
    .custom((v) => v >= 0).withMessage('Price cannot be negative'),
];

exports.ratingValidator = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('review').optional().isLength({ max: 500 }).withMessage('Review cannot exceed 500 characters'),
];
