/**
 * Product Routes
 * Handles product CRUD and nearby search endpoints
 */

const express = require('express');
const router = express.Router();
const { productController } = require('../controllers');
const { protect, authorize, validateBody, validateQuery, validateObjectId, parseFormData } = require('../middleware');
const { createProductSchema, updateProductSchema, nearbyQuerySchema } = require('../utils/validation');
const { upload } = require('../config/cloudinary');

// Public routes
router.get('/nearby', validateQuery(nearbyQuerySchema), productController.getNearbyProducts);
router.get('/', productController.getAllProducts);
router.get('/:id', validateObjectId('id'), productController.getProduct);

// Protected routes - Farmer only
router.post(
  '/',
  protect,
  authorize('farmer'),
  upload.single('image'),
  parseFormData,
  validateBody(createProductSchema),
  productController.createProduct
);

router.get(
  '/farmer/my-products',
  protect,
  authorize('farmer'),
  productController.getFarmerProducts
);

router.put(
  '/:id',
  protect,
  authorize('farmer'),
  validateObjectId('id'),
  upload.single('image'),
  parseFormData,
  validateBody(updateProductSchema),
  productController.updateProduct
);

router.delete(
  '/:id',
  protect,
  authorize('farmer'),
  validateObjectId('id'),
  productController.deleteProduct
);

module.exports = router;
