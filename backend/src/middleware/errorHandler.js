const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  // Set default status code
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  if (err.statusCode) {
    statusCode = err.statusCode;
  }

  const isProduction = process.env.NODE_ENV === 'production';

  // Log error
  logger.error(`${err.message} - Route: ${req.originalUrl} - Method: ${req.method}`, err);

  // Return standard JSON response
  res.status(statusCode).json({
    success: false,
    message: isProduction && statusCode === 500 ? 'Internal Server Error' : err.message,
    stack: isProduction ? undefined : err.stack
  });
};

module.exports = errorHandler;
