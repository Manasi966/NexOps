const ActivityLog = require('../models/activityLog');
const { asyncHandler, sendSuccess, buildFilter, paginate } = require('../utils/helpers');

exports.list = asyncHandler(async (req, res) => {
  const filter = buildFilter(req.query, ['entityType', 'type'], ['description']);
  const { items, meta } = await paginate(ActivityLog, filter, req.query, { populate: [{ path: 'user', select: 'name email role' }] });
  sendSuccess(res, items, { meta });
});
