/**
 * Routes Index
 * Exports all route modules from a single entry point
 */

const authRoutes = require('./authRoutes');
const productRoutes = require('./productRoutes');
const orderRoutes = require('./orderRoutes');
const adminRoutes = require('./adminRoutes');

module.exports = {
  authRoutes,
  productRoutes,
  orderRoutes,
  adminRoutes,
};
