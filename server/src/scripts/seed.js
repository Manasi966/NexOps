// Demo data for local use: `npm run seed` (add `-- --reset` to wipe collections first).
// Demo users share the password from SEED_PASSWORD. Do not use real credentials.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/user');
const Resource = require('../models/resource');
const Deployment = require('../models/deployment');
const Incident = require('../models/incident');
const ActivityLog = require('../models/activityLog');

(async () => {
  if (process.env.NODE_ENV === 'production') throw new Error('Refusing to seed in production');
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 8) throw new Error('Set SEED_PASSWORD (min 8 chars) in .env first');
  await connectDB();
  if (process.argv.includes('--reset')) await Promise.all([User, Resource, Deployment, Incident, ActivityLog].map((m) => m.deleteMany({})));

  const upsertUser = async (name, email, role) => (await User.findOne({ email })) || User.create({ name, email, password, role });
  const admin = await upsertUser('Demo Admin', 'admin@nexops.demo', 'admin');
  const eng = await upsertUser('Demo Engineer', 'engineer@nexops.demo', 'engineer');
  await upsertUser('Demo Viewer', 'viewer@nexops.demo', 'viewer');

  if (await Resource.countDocuments()) { console.log('Data already present; skipping sample records (use --reset).'); return; }

  const r = (name, type, provider, region, environment, status, cpuUsage, memoryUsage, description) => ({ name, type, provider, region, environment, status, cpuUsage, memoryUsage, description, createdBy: admin._id });
  const resources = await Resource.insertMany([
    r('web-prod-01', 'Virtual Machine', 'AWS', 'ap-south-1', 'Production', 'Running', 46, 58, 'Primary web server'),
    r('web-prod-02', 'Virtual Machine', 'AWS', 'ap-south-1', 'Production', 'Running', 93, 71, 'Secondary web server'),
    r('orders-db', 'Database', 'Azure', 'centralindia', 'Production', 'Degraded', 68, 88, 'Orders PostgreSQL'),
    r('assets-bucket', 'Storage', 'Google Cloud', 'asia-south1', 'Production', 'Running', 8, 22, 'Static assets'),
    r('k8s-staging', 'Kubernetes Cluster', 'Google Cloud', 'asia-south1', 'Staging', 'Running', 61, 64, 'Staging cluster'),
    r('batch-worker', 'Container', 'Other', 'local', 'Development', 'Stopped', 0, 0, 'Nightly batch worker'),
    r('vpc-core', 'Network', 'AWS', 'ap-south-1', 'Production', 'Running', 12, 15, 'Core VPC'),
  ]);

  const day = 86400000;
  const dep = (applicationName, environment, version, branch, status, ago) => ({ applicationName, environment, version, branch, status, deployedAt: new Date(Date.now() - ago * day), initiatedBy: eng._id, description: 'Seeded sample deployment', history: [{ status, changedBy: eng._id, note: 'Seeded' }] });
  await Deployment.insertMany([
    dep('billing-api', 'Production', 'v2.4.1', 'main', 'Successful', 0),
    dep('billing-api', 'Staging', 'v2.5.0-rc1', 'release/2.5', 'Failed', 1),
    dep('web-app', 'Production', 'v1.9.0', 'main', 'Successful', 2),
    dep('web-app', 'Production', 'v1.9.1', 'hotfix/cart', 'Rolled Back', 3),
    dep('auth-service', 'Development', 'v0.8.0', 'develop', 'Running', 0),
    dep('auth-service', 'Staging', 'v0.7.9', 'develop', 'Pending', 0),
  ]);

  const inc = (title, description, category, severity, status, resource, assignedTo, extra = {}) => ({ title, description, category, severity, status, relatedResource: resource._id, assignedTo, createdBy: admin._id, history: [{ action: 'Incident created', by: admin._id }], ...extra });
  await Incident.insertMany([
    inc('High CPU on web-prod-02', 'CPU pinned above 90% since the last release.', 'Infrastructure', 'Critical', 'Investigating', resources[1], eng._id, { priority: 'P1' }),
    inc('Orders DB slow queries', 'Latency on checkout queries.', 'Database', 'High', 'In Progress', resources[2], eng._id, { priority: 'P2' }),
    inc('Batch worker offline', 'Nightly batch container was stopped.', 'Infrastructure', 'Medium', 'Open', resources[5], undefined, { priority: 'P3' }),
    inc('Expired TLS certificate on staging', 'Renewed and verified.', 'Security', 'Low', 'Resolved', resources[4], eng._id, { priority: 'P4', resolutionNotes: 'Certificate renewed.', resolvedAt: new Date() }),
  ]);
  console.log('Seed complete. Demo logins: admin@nexops.demo / engineer@nexops.demo / viewer@nexops.demo (password = SEED_PASSWORD)');
})().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
