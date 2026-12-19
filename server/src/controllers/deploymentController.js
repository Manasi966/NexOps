const Deployment = require('../models/deployment');
const ApiError = require('../utils/ApiError');
const { asyncHandler, sendSuccess, buildFilter, paginate, pick } = require('../utils/helpers');
const { logActivity } = require('../services/activityService');
const { forDeployment } = require('../services/troubleshootingService');

const FIELDS = ['applicationName', 'environment', 'version', 'branch', 'deployedAt', 'description'];
const USER = { path: 'initiatedBy', select: 'name email' };

exports.list = asyncHandler(async (req, res) => {
  const filter = buildFilter(req.query, ['status', 'environment'], ['applicationName', 'version', 'branch']);
  const { items, meta } = await paginate(Deployment, filter, req.query, { populate: [USER], sort: '-deployedAt' });
  sendSuccess(res, items, { meta });
});

exports.create = asyncHandler(async (req, res) => {
  const status = req.body.status || 'Pending';
  const deployment = await Deployment.create({
    ...pick(req.body, FIELDS),
    status,
    initiatedBy: req.user._id,
    history: [{ status, changedBy: req.user._id, note: 'Deployment created' }],
  });
  await logActivity({ type: 'DEPLOYMENT_CREATED', description: `${req.user.name} created deployment ${deployment.applicationName} ${deployment.version} (${deployment.environment})`, user: req.user._id, entityType: 'Deployment', entityId: deployment._id });
  sendSuccess(res, deployment, { status: 201, message: 'Deployment created' });
});

exports.getOne = asyncHandler(async (req, res) => {
  const deployment = await Deployment.findById(req.params.id).populate(USER).populate({ path: 'history.changedBy', select: 'name' });
  if (!deployment) throw new ApiError(404, 'Deployment not found');
  sendSuccess(res, { deployment, recommendations: forDeployment(deployment) });
});

exports.update = asyncHandler(async (req, res) => {
  const deployment = await Deployment.findById(req.params.id);
  if (!deployment) throw new ApiError(404, 'Deployment not found');

  const previous = deployment.status;
  Object.assign(deployment, pick(req.body, FIELDS));
  if (req.body.status && req.body.status !== previous) {
    deployment.status = req.body.status;
    deployment.history.push({ status: req.body.status, changedBy: req.user._id, note: req.body.note || `Status changed from ${previous}` });
  }
  await deployment.save();

  const statusChanged = deployment.status !== previous;
  await logActivity({
    type: statusChanged ? 'DEPLOYMENT_STATUS_CHANGED' : 'DEPLOYMENT_UPDATED',
    description: statusChanged
      ? `${req.user.name} changed ${deployment.applicationName} ${deployment.version} from ${previous} to ${deployment.status}`
      : `${req.user.name} updated deployment ${deployment.applicationName} ${deployment.version}`,
    user: req.user._id, entityType: 'Deployment', entityId: deployment._id,
  });
  sendSuccess(res, deployment, { message: 'Deployment updated' });
});

exports.remove = asyncHandler(async (req, res) => {
  const deployment = await Deployment.findByIdAndDelete(req.params.id);
  if (!deployment) throw new ApiError(404, 'Deployment not found');
  await logActivity({ type: 'DEPLOYMENT_DELETED', description: `${req.user.name} deleted deployment ${deployment.applicationName} ${deployment.version}`, user: req.user._id, entityType: 'Deployment', entityId: deployment._id });
  sendSuccess(res, null, { message: 'Deployment deleted' });
});
