const { body, param } = require('express-validator');
const { RESOURCE_TYPES, PROVIDERS, ENVIRONMENTS, STATUSES } = require('../models/resource');
const { DEPLOYMENT_STATUSES } = require('../models/deployment');
const { CATEGORIES, SEVERITIES, PRIORITIES, INCIDENT_STATUSES } = require('../models/incident');

// Required on create, optional on update.
const field = (chain, required) => (required ? chain : chain.optional());

const idParam = [param('id').isMongoId().withMessage('Invalid ID format')];

const register = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
  body('email').trim().isEmail().withMessage('A valid email is required').toLowerCase(),
  body('password').isString().isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
];

const login = [
  body('email').trim().isEmail().withMessage('A valid email is required').toLowerCase(),
  body('password').isString().notEmpty().withMessage('Password is required'),
];

const userUpdate = [
  body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
  body('password').optional().isString().isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').optional().isIn(['admin', 'engineer', 'viewer']).withMessage('Invalid role'),
  body('isActive').optional().isBoolean().withMessage('isActive must be true or false'),
];

const resource = (create) => [
  field(body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'), create),
  field(body('type').isIn(RESOURCE_TYPES).withMessage(`Type must be one of: ${RESOURCE_TYPES.join(', ')}`), create),
  field(body('provider').isIn(PROVIDERS).withMessage(`Provider must be one of: ${PROVIDERS.join(', ')}`), create),
  field(body('region').trim().notEmpty().withMessage('Region is required'), create),
  field(body('environment').isIn(ENVIRONMENTS).withMessage(`Environment must be one of: ${ENVIRONMENTS.join(', ')}`), create),
  body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('cpuUsage').optional().isFloat({ min: 0, max: 100 }).withMessage('CPU usage must be 0-100'),
  body('memoryUsage').optional().isFloat({ min: 0, max: 100 }).withMessage('Memory usage must be 0-100'),
  body('description').optional().isString().isLength({ max: 500 }).withMessage('Description max 500 characters'),
];

const deployment = (create) => [
  field(body('applicationName').trim().notEmpty().withMessage('Application name is required'), create),
  field(body('environment').isIn(ENVIRONMENTS).withMessage(`Environment must be one of: ${ENVIRONMENTS.join(', ')}`), create),
  field(body('version').trim().notEmpty().withMessage('Version is required'), create),
  field(body('branch').trim().notEmpty().withMessage('Branch is required'), create),
  body('status').optional().isIn(DEPLOYMENT_STATUSES).withMessage(`Status must be one of: ${DEPLOYMENT_STATUSES.join(', ')}`),
  body('deployedAt').optional().isISO8601().withMessage('deployedAt must be a valid date'),
  body('description').optional().isString().isLength({ max: 500 }).withMessage('Description max 500 characters'),
  body('note').optional().isString().isLength({ max: 300 }).withMessage('Note max 300 characters'),
];

const incident = (create) => [
  field(body('title').trim().isLength({ min: 3, max: 150 }).withMessage('Title must be 3-150 characters'), create),
  field(body('description').trim().notEmpty().withMessage('Description is required'), create),
  field(body('severity').isIn(SEVERITIES).withMessage(`Severity must be one of: ${SEVERITIES.join(', ')}`), create),
  body('category').optional().isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('priority').optional().isIn(PRIORITIES).withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('status').optional().isIn(INCIDENT_STATUSES).withMessage(`Status must be one of: ${INCIDENT_STATUSES.join(', ')}`),
  body('assignedTo').optional({ nullable: true }).isMongoId().withMessage('assignedTo must be a valid user ID'),
  body('relatedResource').optional({ nullable: true }).isMongoId().withMessage('relatedResource must be a valid resource ID'),
  body('resolutionNotes').optional().isString().isLength({ max: 2000 }).withMessage('Resolution notes max 2000 characters'),
];

module.exports = { idParam, register, login, userUpdate, resource, deployment, incident };
