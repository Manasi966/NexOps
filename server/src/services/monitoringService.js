const { THRESHOLDS } = require('./troubleshootingService');

/** Derives a health state from stored status + usage values. */
const healthOf = (r) => {
  if (r.status === 'Stopped') return 'down';
  const peak = Math.max(r.cpuUsage || 0, r.memoryUsage || 0);
  if (r.status === 'Degraded' || peak >= THRESHOLDS.critical) return 'critical';
  if (r.status === 'Maintenance' || peak >= THRESHOLDS.warning) return 'warning';
  return 'healthy';
};

// Small deterministic PRNG so simulated charts are stable per resource.
const seedFrom = (id) => [...String(id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const mulberry32 = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));

/** SIMULATED hourly history around the stored CPU/memory values. Not real telemetry. */
const simulateHistory = (resource, points = 12) => {
  const rand = mulberry32(seedFrom(resource._id));
  const now = Date.now();
  const stopped = resource.status === 'Stopped';
  return Array.from({ length: points }, (_, i) => {
    const isLast = i === points - 1;
    return {
      time: new Date(now - (points - 1 - i) * 3600 * 1000).toISOString(),
      cpu: stopped ? 0 : isLast ? resource.cpuUsage : clamp(resource.cpuUsage + (rand() - 0.5) * 20),
      memory: stopped ? 0 : isLast ? resource.memoryUsage : clamp(resource.memoryUsage + (rand() - 0.5) * 14),
    };
  });
};

const simulateAvailability = (resource) => {
  if (resource.status === 'Stopped') return 0;
  const rand = mulberry32(seedFrom(resource._id) + 1)();
  const base = resource.status === 'Running' ? 99.5 : 97;
  return Math.round((base + rand * 0.49) * 100) / 100;
};

module.exports = { healthOf, simulateHistory, simulateAvailability };
