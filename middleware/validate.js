/**
 * Validation Middleware
 * Uses Joi schemas to validate request data
 */

const { ValidationError } = require('../utils/errors');

/**
 * Middleware to parse JSON stringified fields from FormData
 * FormData can't send objects directly, so they're stringified
 */
const parseFormData = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    Object.keys(req.body).forEach((key) => {
      const value = req.body[key];
      // Try to parse JSON strings back to objects
      if (typeof value === 'string' && (value.startsWith('{') || value.startsWith('['))) {
        try {
          req.body[key] = JSON.parse(value);
        } catch (e) {
          // If parsing fails, keep the original string
        }
      }
    });
  }
  next();
};

/**
 * Validate request body against a Joi schema
 * @param {Object} schema - Joi validation schema
 */
const validateBody = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // Return all errors
      stripUnknown: true, // Remove unknown fields
    });

    if (error) {
      const errorMessage = error.details
        .map((detail) => detail.message)
        .join(', ');
      return next(new ValidationError(errorMessage));
    }

    // Replace body with validated and sanitized value
    req.body = value;
    next();
  };
};

/**
 * Validate request query parameters against a Joi schema
 * @param {Object} schema - Joi validation schema
 */
const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessage = error.details
        .map((detail) => detail.message)
        .join(', ');
      return next(new ValidationError(errorMessage));
    }

    // Store validated query in req.validatedQuery (req.query is read-only in newer Node)
    req.validatedQuery = value;
    next();
  };
};

/**
 * Validate request params against a Joi schema
 * @param {Object} schema - Joi validation schema
 */
const validateParams = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.params, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessage = error.details
        .map((detail) => detail.message)
        .join(', ');
      return next(new ValidationError(errorMessage));
    }

    // Store validated params in req.validatedParams (req.params can be read-only)
    req.validatedParams = value;
    next();
  };
};

/**
 * Validate MongoDB ObjectId in params
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
      return next(new ValidationError(`Invalid ${paramName} format`));
    }
    next();
  };
};

module.exports = {
  validateBody,
  validateQuery,
  validateParams,
  validateObjectId,
  parseFormData,
};
