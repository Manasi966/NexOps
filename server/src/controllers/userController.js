const User = require('../models/user');
const Incident = require('../models/incident');
const Resource = require('../models/resource');
const Deployment = require('../models/deployment');
const ApiError = require('../utils/ApiError');
const { asyncHandler, sendSuccess, buildFilter, paginate, pick } = require('../utils/helpers');
const { logActivity } = require('../services/activityService');

const isSelf = (req) => String(req.user._id) === req.params.id;

exports.list = asyncHandler(async (req, res) => {
  const filter = buildFilter(req.query, ['role'], ['name', 'email']);
  const { items, meta } = await paginate(User, filter, req.query);
  sendSuccess(res, items, { meta });
});

// Active admins/engineers that incidents can be assigned to.
exports.assignable = asyncHandler(async (req, res) => {
  const users = await User.find({ role: { $in: ['admin', 'engineer'] }, isActive: true }).select('name email role').sort('name');
  sendSuccess(res, users);
});

exports.getOne = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin' && !isSelf(req)) throw new ApiError(403, 'You can only view your own profile');
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  sendSuccess(res, user);
});

exports.update = asyncHandler(async (req, res) => {
  const admin = req.user.role === 'admin';
  if (!admin && !isSelf(req)) throw new ApiError(403, 'You can only update your own profile');

  // Non-admins may only change name/password. Role and active-state are admin-only.
  const allowed = admin ? ['name', 'password', 'role', 'isActive'] : ['name', 'password'];
  const updates = pick(req.body, allowed);
  if (!Object.keys(updates).length) throw new ApiError(400, 'No permitted fields to update');
  if (admin && isSelf(req) && (updates.role || updates.isActive === false)) {
    throw new ApiError(400, 'Admins cannot change their own role or deactivate themselves');
  }

  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  Object.assign(user, updates);
  await user.save(); // save() so the password pre-save hook hashes new passwords

  await logActivity({ type: 'USER_UPDATED', description: `${req.user.name} updated user ${user.name}${updates.role ? ` (role: ${updates.role})` : ''}`, user: req.user._id, entityType: 'User', entityId: user._id });
  sendSuccess(res, user, { message: 'User updated' });
});

exports.remove = asyncHandler(async (req, res) => {
  if (isSelf(req)) throw new ApiError(400, 'You cannot delete your own account');
  const [incidentReference, resourceReference, deploymentReference] = await Promise.all([
    Incident.exists({ $or: [{ assignedTo: req.params.id }, { createdBy: req.params.id }] }),
    Resource.exists({ createdBy: req.params.id }),
    Deployment.exists({ initiatedBy: req.params.id }),
  ]);
  if (incidentReference || resourceReference || deploymentReference) {
    throw new ApiError(409, 'User is referenced by operational records and cannot be deleted');
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  await logActivity({ type: 'USER_DELETED', description: `${req.user.name} deleted user ${user.name}`, user: req.user._id, entityType: 'User', entityId: user._id });
  sendSuccess(res, null, { message: 'User deleted' });
});
