/**
 * Auth Routes
 * Handles authentication endpoints
 */

const express = require('express');
const router = express.Router();
const { authController } = require('../controllers');
const { protect, validateBody } = require('../middleware');
const { registerSchema, loginSchema, updateProfileSchema } = require('../utils/validation');

// Public routes
router.post('/register', validateBody(registerSchema), authController.register);
router.post('/login', validateBody(loginSchema), authController.login);

// Protected routes
router.get('/profile', protect, authController.getProfile);
router.put('/profile', protect, validateBody(updateProfileSchema), authController.updateProfile);
router.put('/location', protect, authController.updateLocation);

module.exports = router;
