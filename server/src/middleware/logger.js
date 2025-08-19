// Logging middleware to track API requests
const logger = (req, res, next) => {
  // Skip logging for health checks to avoid noise
  if (req.path === '/health') {
    return next();
  }

  const start = Date.now();

  // Log when the request completes
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${
        res.statusCode
      } ${duration}ms - ${req.ip}`,
    );
  });

  next();
};

module.exports = logger;
