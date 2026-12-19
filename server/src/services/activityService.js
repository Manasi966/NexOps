const ActivityLog = require('../models/activityLog');

/** Records an activity. Never throws: logging must not break the main request. */
const logActivity = async ({ type, description, user, entityType, entityId }) => {
  try {
    await ActivityLog.create({ type, description, user, entityType, entityId });
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') console.error('Activity log failed:', err.message);
  }
};

module.exports = { logActivity };
