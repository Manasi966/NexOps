/** Strips keys beginning with "$" or containing "." to prevent NoSQL operator injection. */
const clean = (obj) => {
  if (!obj || typeof obj !== 'object') return;
  Object.keys(obj).forEach((key) => {
    if (key.startsWith('$') || key.includes('.')) delete obj[key];
    else clean(obj[key]);
  });
};

module.exports = (req, res, next) => {
  clean(req.body);
  clean(req.query);
  clean(req.params);
  next();
};
