/**
 * Admin Routes
 * Handles admin-specific endpoints
 */

const express = require('express');
const router = express.Router();
const { adminController } = require('../controllers');
const { protect, authorize, validateObjectId } = require('../middleware');

// All routes require admin authentication
router.use(protect);
router.use(authorize('admin'));

// Dashboard
router.get('/dashboard', adminController.getDashboardStats);

// Pending approvals - must come before '/users/:id' route
router.get('/users/pending-approvals', adminController.getPendingApprovals);

// User management
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', validateObjectId('id'), adminController.getUser);
router.put('/users/:id/block', validateObjectId('id'), adminController.toggleBlockUser);
router.put('/users/:id/approve', validateObjectId('id'), adminController.approveFarmer);
router.put('/users/:id/reject', validateObjectId('id'), adminController.rejectFarmer);

// Product management
router.get('/products', adminController.getAllProducts);

// Order management
router.get('/orders', adminController.getAllOrders);

module.exports = router;
