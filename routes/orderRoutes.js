/**
 * Order Routes
 * Handles order creation and management endpoints
 */

const express = require('express');
const router = express.Router();
const { orderController } = require('../controllers');
const { protect, authorize, validateBody, validateObjectId } = require('../middleware');
const { createOrderSchema, updateOrderStatusSchema } = require('../utils/validation');

// Protected routes - Consumer
router.post(
  '/',
  protect,
  authorize('consumer'),
  validateBody(createOrderSchema),
  orderController.createOrder
);

router.get(
  '/consumer',
  protect,
  authorize('consumer'),
  orderController.getConsumerOrders
);

router.put(
  '/:id/cancel',
  protect,
  authorize('consumer'),
  validateObjectId('id'),
  orderController.cancelOrder
);

// Protected routes - Farmer
router.get(
  '/farmer',
  protect,
  authorize('farmer'),
  orderController.getFarmerOrders
);

router.put(
  '/:id/status',
  protect,
  authorize('farmer', 'admin'),
  validateObjectId('id'),
  validateBody(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

// Protected routes - All authenticated users
router.get(
  '/:id',
  protect,
  validateObjectId('id'),
  orderController.getOrder
);

module.exports = router;
