const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const routes = require('./routes');
const sanitize = require('./middleware/sanitize');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(','), credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(sanitize);

// General rate limit (disabled in tests so suites are not throttled)
if (process.env.NODE_ENV !== 'test') {
  app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 500, standardHeaders: true, legacyHeaders: false }));
}

app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'NexOps API is running', timestamp: new Date().toISOString() })
);
app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
