const Resource = require('../models/resource');
const Deployment = require('../models/deployment');
const Incident = require('../models/incident');
const ActivityLog = require('../models/activityLog');
const { asyncHandler, sendSuccess } = require('../utils/helpers');
const { healthOf } = require('../services/monitoringService');

const OPEN_STATES = ['Open', 'Investigating', 'In Progress'];

exports.summary = asyncHandler(async (req, res) => {
  const [resources, totalDeployments, activeDeployments, failedDeployments, openIncidents, criticalIncidents, resolvedIncidents, recentIncidents, recentActivities] =
    await Promise.all([
      Resource.find().select('status cpuUsage memoryUsage'),
      Deployment.countDocuments(),
      Deployment.countDocuments({ status: { $in: ['Pending', 'Running'] } }),
      Deployment.countDocuments({ status: 'Failed' }),
      Incident.countDocuments({ status: { $in: OPEN_STATES } }),
      Incident.countDocuments({ severity: 'Critical', status: { $in: OPEN_STATES } }),
      Incident.countDocuments({ status: { $in: ['Resolved', 'Closed'] } }),
      Incident.find().sort('-createdAt').limit(5).populate('assignedTo', 'name'),
      ActivityLog.find().sort('-createdAt').limit(8).populate('user', 'name'),
    ]);

  const healthy = resources.filter((r) => healthOf(r) === 'healthy').length;
  sendSuccess(res, {
    totalResources: resources.length,
    runningResources: resources.filter((r) => r.status === 'Running').length,
    stoppedResources: resources.filter((r) => r.status === 'Stopped').length,
    totalDeployments, activeDeployments, failedDeployments,
    openIncidents, criticalIncidents, resolvedIncidents,
    // null when there are no resources, so the UI can show "N/A" instead of a misleading 100%
    infrastructureHealth: resources.length ? Math.round((healthy / resources.length) * 100) : null,
    recentIncidents, recentActivities,
  });
});

exports.analytics = asyncHandler(async (req, res) => {
  const since = new Date(); since.setHours(0, 0, 0, 0); since.setDate(since.getDate() - 6);

  const [usageByType, deploymentRaw, incidentsBySeverity, resourcesByStatus] = await Promise.all([
    Resource.aggregate([{ $group: { _id: '$type', avgCpu: { $avg: '$cpuUsage' }, avgMemory: { $avg: '$memoryUsage' }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Deployment.aggregate([
      { $match: { deployedAt: { $gte: since } } },
      { $group: { _id: { day: { $dateToString: { format: '%Y-%m-%d', date: '$deployedAt' } }, status: '$status' }, count: { $sum: 1 } } },
    ]),
    Incident.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
    Resource.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  // Always return the last 7 days, even days with zero deployments.
  const deploymentActivity = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(since); d.setDate(since.getDate() + i);
    const day = d.toISOString().slice(0, 10);
    const rows = deploymentRaw.filter((r) => r._id.day === day);
    const count = (s) => rows.filter((r) => r._id.status === s).reduce((a, r) => a + r.count, 0);
    return { date: day, successful: count('Successful'), failed: count('Failed'), other: rows.reduce((a, r) => a + r.count, 0) - count('Successful') - count('Failed') };
  });

  sendSuccess(res, {
    usageByType: usageByType.map((u) => ({ type: u._id, avgCpu: Math.round(u.avgCpu), avgMemory: Math.round(u.avgMemory), count: u.count })),
    deploymentActivity,
    incidentsBySeverity: incidentsBySeverity.map((i) => ({ severity: i._id, count: i.count })),
    resourcesByStatus: resourcesByStatus.map((s) => ({ status: s._id, count: s.count })),
  });
});
