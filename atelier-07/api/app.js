const express = require('express');
const morgan = require('morgan');
const client = require('prom-client');
const { MongoClient } = require('mongodb');
const logger = require('./logger');

function createApp({ log = logger, database = null } = {}) {
  const app = express();
  app.disable('x-powered-by');
  const registry = new client.Registry();
  client.collectDefaultMetrics({ register: registry });
  const requests = new client.Counter({ name: 'http_requests_total', help: 'Completed HTTP requests', labelNames: ['method', 'route', 'status'], registers: [registry] });
  const errors = new client.Counter({ name: 'http_errors_total', help: 'HTTP 5xx responses', registers: [registry] });
  const latency = new client.Histogram({ name: 'http_request_duration_seconds', help: 'HTTP request duration', labelNames: ['route'], registers: [registry] });
  errors.inc(0);
  app.use(morgan('combined', { skip: req => req.path === '/metrics', stream: { write: line => log.info(line.trim()) } }));
  app.use((req, res, next) => {
    const start = process.hrtime.bigint();
    res.on('finish', () => {
      if (req.path === '/metrics') return;
      const route = req.route ? (Array.isArray(req.route.path) ? req.route.path[0] : req.route.path) : 'other';
      requests.inc({ method: req.method, route, status: String(res.statusCode) });
      if (res.statusCode >= 500) errors.inc();
      latency.observe({ route }, Number(process.hrtime.bigint() - start) / 1e9);
    });
    next();
  });
  app.get(['/health', '/api/health'], (_req, res) => res.json({ status: 'ok', service: 'devops-api' }));
  app.get(['/error', '/api/error'], (_req, res) => {
    log.error('Simulated error');
    res.status(500).send('Simulated error');
  });
  app.get('/api/db', async (_req, res) => {
    if (!database) return res.status(503).json({ status: 'not configured' });
    try {
      await database.db(process.env.MONGO_DATABASE || 'angular_db').command({ ping: 1 });
      return res.json({ status: 'ok', database: 'MongoDB' });
    } catch {
      log.error('MongoDB ping failed');
      return res.status(503).json({ status: 'unavailable' });
    }
  });
  app.get('/metrics', async (_req, res) => {
    res.set('Content-Type', registry.contentType);
    res.end(await registry.metrics());
  });
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
  app.use((err, _req, res, _next) => {
    log.error('Unhandled application error', { message: err.message });
    res.status(500).json({ error: 'Internal server error' });
  });
  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  let database = null;
  if (process.env.MONGO_HOST) {
    const user = encodeURIComponent(process.env.MONGO_USER || '');
    const password = encodeURIComponent(process.env.MONGO_PASSWORD || '');
    const credentials = user && password ? `${user}:${password}@` : '';
    database = new MongoClient(`mongodb://${credentials}${process.env.MONGO_HOST}:27017/?authSource=admin`, { serverSelectionTimeoutMS: 3000 });
  }
  const server = createApp({ database }).listen(port, '0.0.0.0', () => logger.info(`API listening on port ${port}`));
  const shutdown = () => {
    server.close(async () => { if (database) await database.close(); process.exit(0); });
    setTimeout(() => process.exit(1), 8000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
module.exports = { createApp };
