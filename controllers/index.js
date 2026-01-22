/**
 * Controllers Index
 * Exports all controllers from a single entry point
 */

const authController = require('./authController');
const productController = require('./productController');
const orderController = require('./orderController');
const adminController = require('./adminController');

module.exports = {
  authController,
  productController,
  orderController,
  adminController,
};
