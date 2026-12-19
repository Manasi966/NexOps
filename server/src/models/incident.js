const mongoose = require('mongoose');

const CATEGORIES = ['Infrastructure', 'Application', 'Network', 'Security', 'Database', 'Deployment', 'Other'];
const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];
const PRIORITIES = ['P1', 'P2', 'P3', 'P4'];
const INCIDENT_STATUSES = ['Open', 'Investigating', 'In Progress', 'Resolved', 'Closed'];

const historySchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, minlength: 3, maxlength: 150 },
    description: { type: String, required: [true, 'Description is required'], trim: true, maxlength: 2000 },
    category: { type: String, enum: CATEGORIES, default: 'Other' },
    severity: { type: String, enum: SEVERITIES, required: true },
    priority: { type: String, enum: PRIORITIES },
    status: { type: String, enum: INCIDENT_STATUSES, default: 'Open' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    relatedResource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resolutionNotes: { type: String, trim: true, maxlength: 2000 },
    resolvedAt: Date,
    history: [historySchema],
  },
  { timestamps: true }
);

// Default priority is derived from severity when not given explicitly.
const SEVERITY_TO_PRIORITY = { Critical: 'P1', High: 'P2', Medium: 'P3', Low: 'P4' };
incidentSchema.pre('validate', function setPriority(next) {
  if (this.severity && (!this.priority || (this.isModified('severity') && !this.isModified('priority')))) {
    this.priority = SEVERITY_TO_PRIORITY[this.severity];
  }
  next();
});

incidentSchema.index({ status: 1, severity: 1 });
incidentSchema.index({ assignedTo: 1 });

const Incident = mongoose.models.Incident || mongoose.model('Incident', incidentSchema);
module.exports = Incident;
Object.assign(module.exports, { CATEGORIES, SEVERITIES, PRIORITIES, INCIDENT_STATUSES });
