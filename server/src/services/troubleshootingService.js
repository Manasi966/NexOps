/**
 * Rule-based troubleshooting engine.
 * These are static rules, NOT an external AI integration.
 * Each finding: { severity: 'critical'|'warning'|'info', issue, recommendations: [] }
 */
const THRESHOLDS = { warning: 75, critical: 90 };

const usageFinding = (label, value) => {
  if (value >= THRESHOLDS.critical || value >= THRESHOLDS.warning) {
    const critical = value >= THRESHOLDS.critical;
    const proc = label === 'CPU' ? 'CPU-consuming' : 'memory-consuming';
    return {
      severity: critical ? 'critical' : 'warning',
      issue: `${label} usage is ${critical ? 'critically ' : ''}high (${value}%)`,
      recommendations: label === 'CPU'
        ? [`Check high ${proc} processes`, 'Review workload distribution across instances', 'Consider scaling out or increasing instance size']
        : [`Check ${proc} processes for leaks`, 'Review resource allocation and limits', 'Consider increasing memory or restarting the affected service'],
    };
  }
  return null;
};

const forResource = (resource) => {
  const findings = [];
  if (resource.status === 'Stopped') {
    findings.push({
      severity: 'critical',
      issue: 'Resource is stopped',
      recommendations: ['Check resource status and availability in the provider console', 'Verify whether the shutdown was planned', 'Restart the resource if it should be running'],
    });
  }
  if (resource.status === 'Degraded') {
    findings.push({
      severity: 'warning',
      issue: 'Resource is reporting a degraded state',
      recommendations: ['Review recent changes and deployments', 'Check provider status pages for regional issues', 'Inspect health checks and logs'],
    });
  }
  [usageFinding('CPU', resource.cpuUsage || 0), usageFinding('Memory', resource.memoryUsage || 0)]
    .filter(Boolean).forEach((f) => findings.push(f));
  return findings;
};

const forDeployment = (deployment) => {
  if (deployment.status === 'Failed') {
    return [{ severity: 'critical', issue: 'Deployment failed', recommendations: ['Check deployment logs for the failing step', 'Verify environment configuration and secrets', 'Confirm the branch builds locally and tests pass', 'Roll back to the last successful version if production is affected'] }];
  }
  if (deployment.status === 'Rolled Back') {
    return [{ severity: 'warning', issue: 'Deployment was rolled back', recommendations: ['Identify why the release was rolled back', 'Fix the root cause on the branch before redeploying'] }];
  }
  return [];
};

const CATEGORY_HINTS = {
  Database: ['Check connection pool usage and slow queries', 'Verify storage capacity and replication health'],
  Network: ['Check connectivity, DNS and firewall/security-group rules', 'Review recent network configuration changes'],
  Deployment: ['Review the latest deployment and its logs', 'Consider a rollback if the issue started after release'],
  Security: ['Rotate potentially exposed credentials', 'Review access logs for suspicious activity'],
};

const forIncident = (incident, resource) => {
  const findings = [];
  if (resource) findings.push(...forResource(resource));
  if (CATEGORY_HINTS[incident.category]) {
    findings.push({ severity: 'info', issue: `${incident.category} incident checklist`, recommendations: CATEGORY_HINTS[incident.category] });
  }
  if (incident.severity === 'Critical' && !incident.assignedTo && !['Resolved', 'Closed'].includes(incident.status)) {
    findings.push({ severity: 'critical', issue: 'Critical incident has no assignee', recommendations: ['Assign an engineer immediately'] });
  }
  return findings;
};

module.exports = { forResource, forDeployment, forIncident, THRESHOLDS };
