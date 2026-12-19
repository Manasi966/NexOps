const jwt = require('jsonwebtoken');
const User = require('../models/user');
const ApiError = require('../utils/ApiError');
const { asyncHandler, sendSuccess } = require('../utils/helpers');
const { logActivity } = require('../services/activityService');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// Public registration may only create engineer or viewer accounts, never admin.
const SELF_REGISTER_ROLES = ['engineer', 'viewer'];

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (await User.findOne({ email })) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ name, email, password, role: SELF_REGISTER_ROLES.includes(role) ? role : 'viewer' });
  await logActivity({ type: 'USER_REGISTERED', description: `${user.name} registered as ${user.role}`, user: user._id, entityType: 'User', entityId: user._id });
  sendSuccess(res, { token: signToken(user._id), user }, { status: 201, message: 'Registration successful' });
});

exports.login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) throw new ApiError(401, 'Invalid email or password');
  if (user.isActive === false) throw new ApiError(403, 'This account has been deactivated');

  await logActivity({ type: 'USER_LOGIN', description: `${user.name} logged in`, user: user._id, entityType: 'User', entityId: user._id });
  sendSuccess(res, { token: signToken(user._id), user }, { message: 'Login successful' });
});

exports.me = asyncHandler(async (req, res) => sendSuccess(res, { user: req.user }));
