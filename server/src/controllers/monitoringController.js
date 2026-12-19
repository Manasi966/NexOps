const Resource = require('../models/resource');
const { asyncHandler, sendSuccess } = require('../utils/helpers');
const { healthOf, simulateHistory, simulateAvailability } = require('../services/monitoringService');
const { forResource } = require('../services/troubleshootingService');

exports.overview = asyncHandler(async (req, res) => {
  const resources = await Resource.find().sort('name').limit(100);
  const items = resources.map((r) => ({
    _id: r._id, name: r.name, type: r.type, provider: r.provider, environment: r.environment, status: r.status,
    cpuUsage: r.cpuUsage, memoryUsage: r.memoryUsage,
    health: healthOf(r),
    availability: simulateAvailability(r), // simulated
    history: simulateHistory(r),           // simulated
    recommendations: forResource(r),
  }));
  const count = (h) => items.filter((i) => i.health === h).length;
  const avg = (key) => (items.length ? Math.round(items.reduce((a, i) => a + i[key], 0) / items.length) : 0);

  sendSuccess(res, {
    simulated: true,
    notice: 'Historical series and availability are SIMULATED for demonstration. Current CPU/memory are the values stored for each resource. No live cloud telemetry is connected.',
    summary: { total: items.length, healthy: count('healthy'), warning: count('warning'), critical: count('critical'), down: count('down'), avgCpu: avg('cpuUsage'), avgMemory: avg('memoryUsage') },
    resources: items,
  });
});
