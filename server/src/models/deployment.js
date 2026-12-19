const mongoose = require('mongoose');

const DEPLOYMENT_STATUSES = ['Pending', 'Running', 'Successful', 'Failed', 'Rolled Back'];

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: DEPLOYMENT_STATUSES, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changedAt: { type: Date, default: Date.now },
    note: { type: String, maxlength: 300 },
  },
  { _id: false }
);

const deploymentSchema = new mongoose.Schema(
  {
    applicationName: { type: String, required: [true, 'Application name is required'], trim: true, maxlength: 100 },
    environment: { type: String, enum: ['Development', 'Staging', 'Production'], required: true },
    version: { type: String, required: true, trim: true, maxlength: 40 },
    branch: { type: String, required: true, trim: true, maxlength: 80 },
    status: { type: String, enum: DEPLOYMENT_STATUSES, default: 'Pending' },
    deployedAt: { type: Date, default: Date.now },
    initiatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    description: { type: String, trim: true, maxlength: 500 },
    history: [historySchema],
  },
  { timestamps: true }
);

deploymentSchema.index({ applicationName: 1, environment: 1, deployedAt: -1 });
deploymentSchema.index({ status: 1 });

const Deployment = mongoose.models.Deployment || mongoose.model('Deployment', deploymentSchema);
module.exports = Deployment;
module.exports.DEPLOYMENT_STATUSES = DEPLOYMENT_STATUSES;
