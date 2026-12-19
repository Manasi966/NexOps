const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const v = require('../validators');
const auth = require('../controllers/authController');
const users = require('../controllers/userController');
const resources = require('../controllers/resourceController');
const deployments = require('../controllers/deploymentController');
const incidents = require('../controllers/incidentController');
const dashboard = require('../controllers/dashboardController');
const activities = require('../controllers/activityController');
const monitoring = require('../controllers/monitoringController');

const WRITE = ['admin', 'engineer'];

// Strict limiter on credential endpoints (brute-force protection)
const authLimiter = process.env.NODE_ENV === 'test'
  ? (req, res, next) => next()
  : rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { success: false, message: 'Too many attempts. Try again later.' } });

// Auth
router.post('/auth/register', authLimiter, v.register, validate, auth.register);
router.post('/auth/login', authLimiter, v.login, validate, auth.login);
router.get('/auth/me', protect, auth.me);

// Everything below requires a valid token
router.use(protect);

// Users
router.get('/users', authorize('admin'), users.list);
router.get('/users/assignable', authorize(...WRITE), users.assignable);
router.get('/users/:id', v.idParam, validate, users.getOne);
router.patch('/users/:id', v.idParam, v.userUpdate, validate, users.update);
router.delete('/users/:id', authorize('admin'), v.idParam, validate, users.remove);

// Resources (viewers read-only, engineers create/update, admins delete)
router.get('/resources', resources.list);
router.post('/resources', authorize(...WRITE), v.resource(true), validate, resources.create);
router.get('/resources/:id', v.idParam, validate, resources.getOne);
router.patch('/resources/:id', authorize(...WRITE), v.idParam, v.resource(false), validate, resources.update);
router.delete('/resources/:id', authorize('admin'), v.idParam, validate, resources.remove);

// Deployments
router.get('/deployments', deployments.list);
router.post('/deployments', authorize(...WRITE), v.deployment(true), validate, deployments.create);
router.get('/deployments/:id', v.idParam, validate, deployments.getOne);
router.patch('/deployments/:id', authorize(...WRITE), v.idParam, v.deployment(false), validate, deployments.update);
router.delete('/deployments/:id', authorize('admin'), v.idParam, validate, deployments.remove);

// Incidents
router.get('/incidents', incidents.list);
router.post('/incidents', authorize(...WRITE), v.incident(true), validate, incidents.create);
router.get('/incidents/:id', v.idParam, validate, incidents.getOne);
router.patch('/incidents/:id', authorize(...WRITE), v.idParam, v.incident(false), validate, incidents.update);
router.delete('/incidents/:id', authorize('admin'), v.idParam, validate, incidents.remove);

// Dashboard, monitoring, activity
router.get('/dashboard/summary', dashboard.summary);
router.get('/dashboard/analytics', dashboard.analytics);
router.get('/monitoring', monitoring.overview);
router.get('/activities', authorize('admin'), activities.list);

module.exports = router;
