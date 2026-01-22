/**
 * Models Index
 * Exports all Mongoose models from a single entry point
 */

const User = require('./User');
const Product = require('./Product');
const Order = require('./Order');

module.exports = {
  User,
  Product,
  Order,
};
