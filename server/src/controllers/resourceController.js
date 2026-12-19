const Resource = require('../models/resource');
const Incident = require('../models/incident');
const ApiError = require('../utils/ApiError');
const { asyncHandler, sendSuccess, buildFilter, paginate, pick } = require('../utils/helpers');
const { logActivity } = require('../services/activityService');
const { forResource } = require('../services/troubleshootingService');

const FIELDS = ['name', 'type', 'provider', 'region', 'environment', 'status', 'cpuUsage', 'memoryUsage', 'description'];
const CREATOR = { path: 'createdBy', select: 'name email' };

exports.list = asyncHandler(async (req, res) => {
  const filter = buildFilter(req.query, ['provider', 'type', 'status', 'environment'], ['name', 'description', 'region']);
  const { items, meta } = await paginate(Resource, filter, req.query, { populate: [CREATOR] });
  sendSuccess(res, items, { meta });
});

exports.create = asyncHandler(async (req, res) => {
  const resource = await Resource.create({ ...pick(req.body, FIELDS), createdBy: req.user._id });
  await logActivity({ type: 'RESOURCE_CREATED', description: `${req.user.name} created resource "${resource.name}"`, user: req.user._id, entityType: 'Resource', entityId: resource._id });
  sendSuccess(res, resource, { status: 201, message: 'Resource created' });
});

exports.getOne = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id).populate(CREATOR);
  if (!resource) throw new ApiError(404, 'Resource not found');
  sendSuccess(res, { resource, recommendations: forResource(resource) });
});

exports.update = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) throw new ApiError(404, 'Resource not found');
  Object.assign(resource, pick(req.body, FIELDS));
  await resource.save();
  await logActivity({ type: 'RESOURCE_UPDATED', description: `${req.user.name} updated resource "${resource.name}"`, user: req.user._id, entityType: 'Resource', entityId: resource._id });
  sendSuccess(res, resource, { message: 'Resource updated' });
});

exports.remove = asyncHandler(async (req, res) => {
  if (await Incident.exists({ relatedResource: req.params.id })) {
    throw new ApiError(409, 'Resource is linked to one or more incidents and cannot be deleted');
  }
  const resource = await Resource.findByIdAndDelete(req.params.id);
  if (!resource) throw new ApiError(404, 'Resource not found');
  await logActivity({ type: 'RESOURCE_DELETED', description: `${req.user.name} deleted resource "${resource.name}"`, user: req.user._id, entityType: 'Resource', entityId: resource._id });
  sendSuccess(res, null, { message: 'Resource deleted' });
});
