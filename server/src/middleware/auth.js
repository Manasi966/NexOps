const jwt = require('jsonwebtoken');
const User = require('../models/user');
const ApiError = require('../utils/ApiError');
const { asyncHandler } = require('../utils/helpers');

/** Verifies the Bearer token and attaches the current user to req.user. */
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new ApiError(401, 'Not authenticated. Please log in.');

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, 'User no longer exists');
  if (user.isActive === false) throw new ApiError(403, 'This account has been deactivated');
  req.user = user;
  next();
});

/** Role-based access control: authorize('admin', 'engineer') */
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, `Role "${req.user.role}" is not permitted to perform this action`));
  }
  next();
};

module.exports = { protect, authorize };
