const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');

// @desc  Health check — validates live DB connection state
// @route GET /api/health
const healthCheck = asyncHandler(async (req, res) => {
  const dbState = mongoose.connection.readyState;
  // 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
  const dbStatus = dbState === 1 ? 'connected' : 'disconnected';

  const status = dbState === 1 ? 'ok' : 'degraded';
  const httpStatus = dbState === 1 ? 200 : 503;

  res.status(httpStatus).json({
    status,
    timestamp: new Date().toISOString(),
    services: {
      database: { status: dbStatus, readyState: dbState },
    },
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
  });
});

module.exports = { healthCheck };
