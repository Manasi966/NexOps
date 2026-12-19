const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Consistent success envelope: { success, message?, data, meta? } */
const sendSuccess = (res, data, { status = 200, message, meta } = {}) =>
  res.status(status).json({ success: true, ...(message && { message }), data, ...(meta && { meta }) });

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Accept only non-empty strings (blocks object payloads like ?status[$ne]=x). */
const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

const pick = (obj, keys) =>
  keys.reduce((acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc), {});

/** Build a Mongo filter from whitelisted exact-match keys + a case-insensitive search over fields. */
const buildFilter = (query, exactKeys, searchFields) => {
  const filter = {};
  exactKeys.forEach((k) => {
    const v = str(query[k]);
    if (v) filter[k] = v;
  });
  const search = str(query.search);
  if (search) {
    filter.$or = searchFields.map((f) => ({ [f]: { $regex: escapeRegex(search), $options: 'i' } }));
  }
  return filter;
};

const paginate = async (Model, filter, query, { populate = [], sort = '-createdAt' } = {}) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  let cursor = Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit);
  populate.forEach((p) => { cursor = cursor.populate(p); });
  const [items, total] = await Promise.all([cursor, Model.countDocuments(filter)]);
  return { items, meta: { page, limit, total, pages: Math.ceil(total / limit) || 1 } };
};

module.exports = { asyncHandler, sendSuccess, escapeRegex, str, pick, buildFilter, paginate };
