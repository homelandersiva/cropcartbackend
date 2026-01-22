/**
 * Order Controller
 * Handles order creation, retrieval, and status updates
 */

const { Order, Product, User } = require('../models');
const { asyncHandler } = require('../middleware');
const {
  BadRequestError,
  NotFoundError,
  ForbiddenError,
} = require('../utils/errors');
const mongoose = require('mongoose');

/**
 * @desc    Create new order
 * @route   POST /api/orders
 * @access  Private (Consumer)
 */
const createOrder = asyncHandler(async (req, res) => {
  const { items, deliveryAddress, paymentMethod, notes } = req.body;

  if (!items || items.length === 0) {
    throw new BadRequestError('Order must contain at least one item');
  }

  // Validate products and calculate totals (without transaction for development)
  const orderItems = [];
  let totalAmount = 0;
  const productsToUpdate = [];

  // First pass: validate all products
  for (const item of items) {
    const product = await Product.findById(item.productId);

    if (!product) {
      throw new BadRequestError(`Product ${item.productId} not found`);
    }

    if (!product.isActive) {
      throw new BadRequestError(`Product "${product.name_en}" is not available`);
    }

    if (product.stock < item.quantity) {
      throw new BadRequestError(
        `Insufficient stock for "${product.name_en}". Available: ${product.stock}`
      );
    }

    // Calculate item subtotal
    const subtotal = product.price * item.quantity;
    totalAmount += subtotal;

    // Store product info for later update
    productsToUpdate.push({
      productId: product._id,
      quantity: item.quantity,
    });

    // Add to order items
    orderItems.push({
      productId: product._id,
      farmerId: product.farmerId,
      name_en: product.name_en,
      name_ta: product.name_ta,
      quantity: item.quantity,
      price: product.price,
      unit: product.unit,
      imageUrl: product.imageUrl,
      subtotal,
    });
  }

  // Calculate delivery charges (can be customized based on distance)
  const deliveryCharges = 0; // Free delivery for now
  const grandTotal = totalAmount + deliveryCharges;

  // Create order
  const order = await Order.create({
    consumerId: req.user._id,
    items: orderItems,
    totalAmount,
    deliveryCharges,
    grandTotal,
    deliveryAddress,
    paymentMethod,
    notes,
    consumerName: req.user.name,
    consumerPhone: req.user.phone,
    consumerEmail: req.user.email,
  });

  // Update stock for all products
  for (const item of productsToUpdate) {
    await Product.decrementStock(item.productId, item.quantity);
  }

  res.status(201).json({
    success: true,
    message: 'Order placed successfully',
    data: { order },
  });
});

/**
 * @desc    Get orders for consumer
 * @route   GET /api/orders/consumer
 * @access  Private (Consumer)
 */
const getConsumerOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;

  const query = { consumerId: req.user._id };
  if (status) {
    query.status = status;
  }

  const orders = await Order.find(query)
    .populate('items.productId', 'name_en name_ta imageUrl')
    .sort({ createdAt: -1 })
    .skip((parseInt(page) - 1) * parseInt(limit))
    .limit(parseInt(limit));

  const total = await Order.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * @desc    Get orders for farmer (orders containing their products)
 * @route   GET /api/orders/farmer
 * @access  Private (Farmer)
 */
const getFarmerOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;

  const query = { 'items.farmerId': req.user._id };
  if (status) {
    query.status = status;
  }

  const orders = await Order.find(query)
    .populate('consumerId', 'name phone email')
    .sort({ createdAt: -1 })
    .skip((parseInt(page) - 1) * parseInt(limit))
    .limit(parseInt(limit));

  // Filter items to show only this farmer's products
  const filteredOrders = orders.map((order) => {
    const orderObj = order.toObject();
    orderObj.items = orderObj.items.filter(
      (item) => item.farmerId.toString() === req.user._id.toString()
    );
    // Recalculate total for farmer's items only
    orderObj.farmerTotal = orderObj.items.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );
    return orderObj;
  });

  const total = await Order.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      orders: filteredOrders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * @desc    Get single order by ID
 * @route   GET /api/orders/:id
 * @access  Private (Owner or Farmer)
 */
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('consumerId', 'name phone email')
    .populate('items.productId', 'name_en name_ta imageUrl');

  if (!order) {
    throw new NotFoundError('Order not found');
  }

  // Check authorization
  const isConsumer = order.consumerId._id.toString() === req.user._id.toString();
  const isFarmer = order.items.some(
    (item) => item.farmerId.toString() === req.user._id.toString()
  );
  const isAdmin = req.user.role === 'admin';

  if (!isConsumer && !isFarmer && !isAdmin) {
    throw new ForbiddenError('Not authorized to view this order');
  }

  res.status(200).json({
    success: true,
    data: { order },
  });
});

/**
 * @desc    Update order status
 * @route   PUT /api/orders/:id/status
 * @access  Private (Farmer or Admin)
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, cancellationReason } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new NotFoundError('Order not found');
  }

  // Check authorization
  const isFarmer = order.items.some(
    (item) => item.farmerId.toString() === req.user._id.toString()
  );
  const isAdmin = req.user.role === 'admin';

  if (!isFarmer && !isAdmin) {
    throw new ForbiddenError('Not authorized to update this order');
  }

  // Validate status transition
  const validTransitions = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['processing', 'cancelled'],
    processing: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: [],
    cancelled: [],
  };

  if (!validTransitions[order.status].includes(status)) {
    throw new BadRequestError(
      `Cannot change status from '${order.status}' to '${status}'`
    );
  }

  // Handle cancellation - restore stock
  if (status === 'cancelled') {
    for (const item of order.items) {
      await Product.incrementStock(item.productId, item.quantity);
    }
  }

  // Update order status
  await order.updateStatus(status, cancellationReason);

  res.status(200).json({
    success: true,
    message: `Order status updated to '${status}'`,
    data: { order },
  });
});

/**
 * @desc    Cancel order by consumer
 * @route   PUT /api/orders/:id/cancel
 * @access  Private (Consumer - owner only)
 */
const cancelOrder = asyncHandler(async (req, res) => {
  const { cancellationReason } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new NotFoundError('Order not found');
  }

  // Check ownership
  if (order.consumerId.toString() !== req.user._id.toString()) {
    throw new ForbiddenError('Not authorized to cancel this order');
  }

  // Check if order can be cancelled
  if (!['pending', 'confirmed'].includes(order.status)) {
    throw new BadRequestError('This order cannot be cancelled');
  }

  // Restore stock
  for (const item of order.items) {
    await Product.incrementStock(item.productId, item.quantity);
  }

  // Update order status
  await order.updateStatus('cancelled', cancellationReason || 'Cancelled by consumer');

  res.status(200).json({
    success: true,
    message: 'Order cancelled successfully',
    data: { order },
  });
});

module.exports = {
  createOrder,
  getConsumerOrders,
  getFarmerOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
};
