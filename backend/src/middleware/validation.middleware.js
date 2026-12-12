import { body, param, query, validationResult } from 'express-validator';

const issueFields = new Set([
  'title',
  'description',
  'category',
  'priority',
  'status',
  'reporter',
  'assignee',
]);
const queryFields = new Set([
  'q',
  'category',
  'status',
  'priority',
  'sortBy',
  'order',
  'page',
  'limit',
]);
const categories = ['bug', 'security', 'infrastructure', 'performance'];
const priorities = ['low', 'medium', 'high', 'critical'];
const statuses = ['open', 'in_progress', 'resolved'];
const sortFields = ['createdAt', 'updatedAt', 'title', 'priority', 'status'];

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasBodyField(req, field) {
  return isPlainObject(req.body) && Object.hasOwn(req.body, field);
}

function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Invalid request');
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

function validateIssueBody({ partial }) {
  const rules = [
    body().custom((value, { req }) => {
      if (!isPlainObject(value)) {
        return false;
      }

      const keys = Object.keys(value);
      if (keys.some((key) => !issueFields.has(key))) {
        return false;
      }

      if (partial && keys.length === 0) {
        return false;
      }

      return true;
    }),
  ];

  rules.push(
    body('title', 'Invalid title')
      .if((_value, { req }) => !partial || hasBodyField(req, 'title'))
      .isString()
      .bail()
      .trim()
      .isLength({ min: 3, max: 120 }),
    body('description', 'Invalid description')
      .if((_value, { req }) => !partial || hasBodyField(req, 'description'))
      .isString()
      .bail()
      .trim()
      .isLength({ min: 10, max: 2000 }),
    body('category', 'Invalid category')
      .if((_value, { req }) => hasBodyField(req, 'category'))
      .isString()
      .bail()
      .isIn(categories),
    body('priority', 'Invalid priority')
      .if((_value, { req }) => hasBodyField(req, 'priority'))
      .isString()
      .bail()
      .isIn(priorities),
    body('status', 'Invalid status')
      .if((_value, { req }) => hasBodyField(req, 'status'))
      .isString()
      .bail()
      .isIn(statuses),
    body('reporter')
      .if((_value, { req }) => hasBodyField(req, 'reporter'))
      .isString()
      .bail()
      .trim()
      .isLength({ max: 100 }),
    body('assignee')
      .if((_value, { req }) => hasBodyField(req, 'assignee'))
      .isString()
      .bail()
      .trim()
      .isLength({ max: 100 }),
  );

  return [...rules, validateRequest];
}

export const validateCreateIssue = validateIssueBody({ partial: false });
export const validateUpdateIssue = validateIssueBody({ partial: true });

export const validateIssueId = [
  param('id').isMongoId(),
  validateRequest,
];

export const validateIssueList = [
  query().custom((value) => {
    if (!isPlainObject(value)) {
      return false;
    }

    return (
      Object.keys(value).every((key) => queryFields.has(key)) &&
      Object.values(value).every((item) => typeof item === 'string')
    );
  }),
  query('q').optional().isLength({ max: 100 }),
  query('category').optional().isIn(categories),
  query('status').optional().isIn(statuses),
  query('priority').optional().isIn(priorities),
  query('sortBy').optional().isIn(sortFields),
  query('order').optional().isIn(['asc', 'desc']),
  query('page').optional().isInt({ min: 1, max: 2147483647 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  validateRequest,
];
