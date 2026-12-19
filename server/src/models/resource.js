const mongoose = require('mongoose');

const RESOURCE_TYPES = ['Virtual Machine', 'Database', 'Storage', 'Kubernetes Cluster', 'Network', 'Container'];
const PROVIDERS = ['AWS', 'Azure', 'Google Cloud', 'Other'];
const ENVIRONMENTS = ['Development', 'Staging', 'Production'];
const STATUSES = ['Running', 'Stopped', 'Degraded', 'Maintenance'];

const resourceSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Resource name is required'], trim: true, minlength: 2, maxlength: 100 },
    type: { type: String, enum: RESOURCE_TYPES, required: true },
    provider: { type: String, enum: PROVIDERS, required: true },
    region: { type: String, required: true, trim: true, maxlength: 50 },
    environment: { type: String, enum: ENVIRONMENTS, required: true },
    status: { type: String, enum: STATUSES, default: 'Running' },
    cpuUsage: { type: Number, min: 0, max: 100, default: 0 },
    memoryUsage: { type: Number, min: 0, max: 100, default: 0 },
    description: { type: String, trim: true, maxlength: 500 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

resourceSchema.index({ name: 1, environment: 1 }, { unique: true });
resourceSchema.index({ provider: 1, type: 1, status: 1 });

const Resource = mongoose.models.Resource || mongoose.model('Resource', resourceSchema);
module.exports = Resource;
module.exports.RESOURCE_TYPES = RESOURCE_TYPES;
module.exports.PROVIDERS = PROVIDERS;
module.exports.ENVIRONMENTS = ENVIRONMENTS;
module.exports.STATUSES = STATUSES;
