const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const client = require('prom-client');
require('dotenv').config();

const { pool, testConnection } = require('./config/db');
const { requestLogger, logger } = require('./middleware/logger');
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// PROMETHEUS METRICS SETUP
// ============================================

// Create a Registry to register metrics
const register = new client.Registry();

// Enable default metrics (GC, memory usage, etc.)
client.collectDefaultMetrics({ register });

// Custom metrics
const httpRequestCounter = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'path', 'status'],
  registers: [register]
});

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'path', 'status'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
  registers: [register]
});

const activeRequests = new client.Gauge({
  name: 'active_requests',
  help: 'Number of active requests',
  registers: [register]
});

// ============================================
// MIDDLEWARE
// ============================================

// CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://frontend:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Morgan HTTP logging
app.use(morgan('combined'));

// Custom Winston logger middleware
app.use(requestLogger);

// Metrics middleware
app.use((req, res, next) => {
  const start = Date.now();
  activeRequests.inc();

  // Track response
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const path = req.route ? req.route.path : req.path;

    httpRequestCounter.inc({
      method: req.method,
      path: path,
      status: res.statusCode
    });

    httpRequestDuration.observe({
      method: req.method,
      path: path,
      status: res.statusCode
    }, duration);

    activeRequests.dec();
  });

  next();
});

// ============================================
// ROUTES
// ============================================

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Check database connection
    await pool.execute('SELECT 1');
    const dbStatus = 'Connected';

    const healthData = {
      status: 'UP',
      timestamp: new Date().toISOString(),
      database: dbStatus,
      server: 'Running',
      uptime: process.uptime(),
      memory: {
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        unit: 'MB'
      }
    };

    logger.info('Health check performed');
    res.status(200).json(healthData);
  } catch (error) {
    logger.error(`Health check failed: ${error.message}`);
    res.status(503).json({
      status: 'DOWN',
      timestamp: new Date().toISOString(),
      database: 'Disconnected',
      server: 'Running',
      error: error.message
    });
  }
});

// Metrics endpoint (Prometheus format)
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    logger.error(`Metrics error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Error generating metrics',
      error: error.message
    });
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Book Management System API',
    version: '1.0.0',
    endpoints: {
      auth: {
        login: 'POST /api/auth/login',
        register: 'POST /api/auth/register',
        profile: 'GET /api/auth/profile (requires auth)'
      },
      books: {
        getAll: 'GET /api/books (requires auth)',
        getById: 'GET /api/books/:id (requires auth)',
        add: 'POST /api/books (requires auth)',
        update: 'PUT /api/books/:id (requires auth)',
        delete: 'DELETE /api/books/:id (requires auth)',
        stats: 'GET /api/books/stats (requires auth)'
      },
      health: 'GET /health',
      metrics: 'GET /metrics'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  logger.error(`Server error: ${err.message}`);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: err.message
  });
});

// ============================================
// SERVER START
// ============================================

const startServer = async () => {
  // Wait for database connection
  await testConnection();

  app.listen(PORT, '0.0.0.0', () => {
    logger.info(`Server running on port ${PORT}`);
    logger.info(`Environment: ${process.env.NODE_ENV}`);
    logger.info(`Health check: http://localhost:${PORT}/health`);
    logger.info(`Metrics: http://localhost:${PORT}/metrics`);
  });
};

startServer();

module.exports = app;
