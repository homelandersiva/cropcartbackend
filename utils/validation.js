/**
 * Validation Schemas using Joi
 * Centralized validation for all API inputs
 */

const Joi = require('joi');

// Custom Joi extension for MongoDB ObjectId validation
const objectId = Joi.string().pattern(/^[0-9a-fA-F]{24}$/, 'valid ObjectId');

// ==================== AUTH VALIDATIONS ====================

/**
 * User registration validation
 */
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name cannot exceed 50 characters',
    'any.required': 'Name is required',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email',
    'any.required': 'Email is required',
  }),
  phone: Joi.string().pattern(/^[0-9]{10}$/).messages({
    'string.pattern.base': 'Please provide a valid 10-digit phone number',
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters',
    'any.required': 'Password is required',
  }),
  role: Joi.string().valid('farmer', 'consumer').required().messages({
    'any.only': 'Role must be either farmer or consumer',
    'any.required': 'Role is required',
  }),
  languagePreference: Joi.string().valid('en', 'ta').default('en'),
  location: Joi.object({
    type: Joi.string().valid('Point').default('Point'),
    coordinates: Joi.array().items(Joi.number()).length(2), // [lng, lat]
  }),
  address: Joi.alternatives().try(
    Joi.string().max(500), // Accept as simple string
    Joi.object({
      street: Joi.string().max(200),
      city: Joi.string().max(100),
      state: Joi.string().max(100),
      pincode: Joi.string().pattern(/^[0-9]{6}$/),
    })
  ),
  // Farmer specific fields
  farmName: Joi.when('role', {
    is: 'farmer',
    then: Joi.string().max(100),
  }),
  farmDescription: Joi.when('role', {
    is: 'farmer',
    then: Joi.string().max(500),
  }),
});

/**
 * User login validation
 */
const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email',
    'any.required': 'Email is required',
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required',
  }),
});

// ==================== PRODUCT VALIDATIONS ====================

/**
 * Create product validation
 */
const createProductSchema = Joi.object({
  name_en: Joi.string().max(100).required().messages({
    'string.max': 'Product name cannot exceed 100 characters',
    'any.required': 'Product name in English is required',
  }),
  name_ta: Joi.string().max(100).required().messages({
    'string.max': 'Product name cannot exceed 100 characters',
    'any.required': 'Product name in Tamil is required',
  }),
  description_en: Joi.string().max(500),
  description_ta: Joi.string().max(500),
  category: Joi.string()
    .valid('vegetables', 'fruits', 'grains', 'dairy', 'spices', 'pulses', 'others')
    .required()
    .messages({
      'any.only': 'Please select a valid category',
      'any.required': 'Category is required',
    }),
  price: Joi.number().min(0).required().messages({
    'number.min': 'Price cannot be negative',
    'any.required': 'Price is required',
  }),
  unit: Joi.string()
    .valid('kg', 'g', 'l', 'ml', 'piece', 'dozen', 'bundle')
    .default('kg'),
  stock: Joi.number().min(0).required().messages({
    'number.min': 'Stock cannot be negative',
    'any.required': 'Stock is required',
  }),
  isOrganic: Joi.boolean().default(false),
  harvestDate: Joi.date(),
  expiryDate: Joi.date(),
  location: Joi.object({
    type: Joi.string().valid('Point').default('Point'),
    coordinates: Joi.array().items(Joi.number()).length(2).required(),
  }),
});

/**
 * Update product validation
 */
const updateProductSchema = Joi.object({
  name_en: Joi.string().max(100),
  name_ta: Joi.string().max(100),
  description_en: Joi.string().max(500),
  description_ta: Joi.string().max(500),
  category: Joi.string()
    .valid('vegetables', 'fruits', 'grains', 'dairy', 'spices', 'pulses', 'others'),
  price: Joi.number().min(0),
  unit: Joi.string().valid('kg', 'g', 'l', 'ml', 'piece', 'dozen', 'bundle'),
  stock: Joi.number().min(0),
  isOrganic: Joi.boolean(),
  isActive: Joi.boolean(),
  harvestDate: Joi.date(),
  expiryDate: Joi.date(),
});

// ==================== ORDER VALIDATIONS ====================

/**
 * Create order validation
 */
const createOrderSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        productId: objectId.required(),
        quantity: Joi.number().min(1).required(),
      })
    )
    .min(1)
    .required()
    .messages({
      'array.min': 'At least one item is required',
      'any.required': 'Order items are required',
    }),
  deliveryAddress: Joi.object({
    name: Joi.string().required(),
    phone: Joi.string().pattern(/^[0-9]{10}$/).required(),
    street: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    pincode: Joi.string().pattern(/^[0-9]{6}$/).required(),
    location: Joi.object({
      type: Joi.string().valid('Point').default('Point'),
      coordinates: Joi.array().items(Joi.number()).length(2),
    }),
  }).required(),
  paymentMethod: Joi.string().valid('cod', 'online', 'upi').default('cod'),
  notes: Joi.string().max(500),
});

/**
 * Update order status validation
 */
const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid('confirmed', 'processing', 'shipped', 'delivered', 'cancelled')
    .required()
    .messages({
      'any.only': 'Invalid order status',
      'any.required': 'Status is required',
    }),
  cancellationReason: Joi.when('status', {
    is: 'cancelled',
    then: Joi.string().max(500),
  }),
});

// ==================== USER VALIDATIONS ====================

/**
 * Update user profile validation
 */
const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(50),
  phone: Joi.string().pattern(/^[0-9]{10}$/),
  languagePreference: Joi.string().valid('en', 'ta'),
  location: Joi.object({
    type: Joi.string().valid('Point').default('Point'),
    coordinates: Joi.array().items(Joi.number()).length(2),
  }),
  address: Joi.object({
    street: Joi.string().max(200),
    city: Joi.string().max(100),
    state: Joi.string().max(100),
    pincode: Joi.string().pattern(/^[0-9]{6}$/),
  }),
  farmName: Joi.string().max(100),
  farmDescription: Joi.string().max(500),
});

// ==================== QUERY VALIDATIONS ====================

/**
 * Nearby products query validation
 */
const nearbyQuerySchema = Joi.object({
  lat: Joi.number().min(-90).max(90).required().messages({
    'any.required': 'Latitude is required',
  }),
  lng: Joi.number().min(-180).max(180).required().messages({
    'any.required': 'Longitude is required',
  }),
  radius: Joi.number().min(100).max(100000).default(10000), // 100m to 100km
  category: Joi.string()
    .valid('vegetables', 'fruits', 'grains', 'dairy', 'spices', 'pulses', 'others'),
  minPrice: Joi.number().min(0),
  maxPrice: Joi.number().min(0),
  isOrganic: Joi.boolean(),
  page: Joi.number().min(1).default(1),
  limit: Joi.number().min(1).max(50).default(20),
});

module.exports = {
  registerSchema,
  loginSchema,
  createProductSchema,
  updateProductSchema,
  createOrderSchema,
  updateOrderStatusSchema,
  updateProfileSchema,
  nearbyQuerySchema,
  objectId,
};
