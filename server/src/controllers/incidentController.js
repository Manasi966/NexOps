const mongoose = require('mongoose');
const Incident = require('../models/incident');
const Resource = require('../models/resource');
const User = require('../models/user');
const ApiError = require('../utils/ApiError');
const { asyncHandler, sendSuccess, buildFilter, paginate, pick, str, escapeRegex } = require('../utils/helpers');
const { logActivity } = require('../services/activityService');
const { forIncident } = require('../services/troubleshootingService');

const FIELDS = ['title', 'description', 'category', 'severity', 'priority', 'status', 'assignedTo', 'relatedResource', 'resolutionNotes'];
const POPULATE = [
  { path: 'assignedTo', select: 'name email role' },
  { path: 'createdBy', select: 'name email' },
  { path: 'relatedResource', select: 'name type status cpuUsage memoryUsage' },
];
const CLOSED = ['Resolved', 'Closed'];

// Verify referenced documents exist (and that assignee is an engineer/admin).
const checkReferences = async ({ assignedTo, relatedResource }) => {
  if (assignedTo) {
    const user = await User.findById(assignedTo);
    if (!user || !['admin', 'engineer'].includes(user.role)) throw new ApiError(400, 'Assignee must be an existing engineer or admin');
  }
  if (relatedResource && !(await Resource.exists({ _id: relatedResource }))) throw new ApiError(400, 'Related resource does not exist');
};

exports.list = asyncHandler(async (req, res) => {
  const filter = buildFilter(req.query, ['severity', 'status', 'category', 'priority'], ['title', 'description']);
  const assigneeId = str(req.query.assignedTo);
  if (assigneeId && mongoose.isValidObjectId(assigneeId)) filter.assignedTo = assigneeId;
  const assigneeName = str(req.query.assignee);
  if (assigneeName) {
    const users = await User.find({ name: { $regex: escapeRegex(assigneeName), $options: 'i' } }).select('_id').lean();
    const matchingIds = users.map((user) => user._id);
    if (filter.assignedTo) {
      filter.$and = [{ assignedTo: filter.assignedTo }, { assignedTo: { $in: matchingIds } }];
      delete filter.assignedTo;
    } else {
      filter.assignedTo = { $in: matchingIds };
    }
  }
  const { items, meta } = await paginate(Incident, filter, req.query, { populate: POPULATE });
  sendSuccess(res, items, { meta });
});

exports.create = asyncHandler(async (req, res) => {
  const data = pick(req.body, FIELDS);
  await checkReferences(data);
  if (CLOSED.includes(data.status) && !data.resolutionNotes) throw new ApiError(400, 'Resolution notes are required to resolve or close an incident');

  const incident = await Incident.create({
    ...data, createdBy: req.user._id,
    ...(CLOSED.includes(data.status) && { resolvedAt: new Date() }),
    history: [{ action: 'Incident created', by: req.user._id }],
  });
  await logActivity({ type: 'INCIDENT_CREATED', description: `${req.user.name} created ${incident.severity} incident "${incident.title}"`, user: req.user._id, entityType: 'Incident', entityId: incident._id });
  sendSuccess(res, incident, { status: 201, message: 'Incident created' });
});

exports.getOne = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id).populate(POPULATE).populate({ path: 'history.by', select: 'name' });
  if (!incident) throw new ApiError(404, 'Incident not found');
  sendSuccess(res, { incident, recommendations: forIncident(incident, incident.relatedResource) });
});

exports.update = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new ApiError(404, 'Incident not found');

  const updates = pick(req.body, FIELDS);
  await checkReferences(updates);
  const before = incident.toObject();
  const entries = []; // history lines describing what changed

  if (updates.status && updates.status !== before.status) entries.push(`Status changed from ${before.status} to ${updates.status}`);
  if (updates.severity && updates.severity !== before.severity) entries.push(`Severity changed from ${before.severity} to ${updates.severity}`);
  if (updates.priority && updates.priority !== before.priority) entries.push(`Priority changed from ${before.priority} to ${updates.priority}`);
  if (updates.assignedTo !== undefined && String(updates.assignedTo || '') !== String(before.assignedTo || '')) {
    const assignee = updates.assignedTo ? await User.findById(updates.assignedTo).select('name') : null;
    entries.push(assignee ? `Assigned to ${assignee.name}` : 'Unassigned');
  }

  const nextStatus = updates.status || before.status;
  const reopening = CLOSED.includes(before.status) && !CLOSED.includes(nextStatus);
  const nextNotes = updates.resolutionNotes ?? (reopening ? undefined : before.resolutionNotes);
  if (CLOSED.includes(nextStatus) && !nextNotes) throw new ApiError(400, 'Resolution notes are required to resolve or close an incident');

  Object.assign(incident, updates);
  if (CLOSED.includes(nextStatus) && !CLOSED.includes(before.status)) incident.resolvedAt = new Date();
  if (!CLOSED.includes(nextStatus)) incident.resolvedAt = undefined;
  if (reopening && updates.resolutionNotes === undefined) {
    incident.resolutionNotes = undefined;
    entries.push('Resolution notes cleared after reopening');
  }
  if (updates.resolutionNotes && updates.resolutionNotes !== before.resolutionNotes) entries.push('Resolution notes updated');
  entries.forEach((action) => incident.history.push({ action, by: req.user._id }));
  await incident.save();

  const resolvedNow = CLOSED.includes(nextStatus) && !CLOSED.includes(before.status);
  await logActivity({
    type: resolvedNow ? 'INCIDENT_RESOLVED' : 'INCIDENT_UPDATED',
    description: resolvedNow ? `${req.user.name} resolved incident "${incident.title}"` : `${req.user.name} updated incident "${incident.title}"`,
    user: req.user._id, entityType: 'Incident', entityId: incident._id,
  });
  sendSuccess(res, incident, { message: 'Incident updated' });
});

exports.remove = asyncHandler(async (req, res) => {
  const incident = await Incident.findByIdAndDelete(req.params.id);
  if (!incident) throw new ApiError(404, 'Incident not found');
  await logActivity({ type: 'INCIDENT_DELETED', description: `${req.user.name} deleted incident "${incident.title}"`, user: req.user._id, entityType: 'Incident', entityId: incident._id });
  sendSuccess(res, null, { message: 'Incident deleted' });
});
