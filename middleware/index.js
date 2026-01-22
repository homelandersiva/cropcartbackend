/**
 * Middleware Index
 * Exports all middleware from a single entry point
 */

const { protect, authorize, optionalAuth } = require('./auth');
const { validateBody, validateQuery, validateParams, validateObjectId, parseFormData } = require('./validate');
const { errorHandler, notFound, asyncHandler } = require('./errorHandler');

module.exports = {
  // Auth middleware
  protect,
  authorize,
  optionalAuth,
  
  // Validation middleware
  validateBody,
  validateQuery,
  validateParams,
  validateObjectId,
  parseFormData,
  
  // Error handling middleware
  errorHandler,
  notFound,
  asyncHandler,
};
