/**
 * Order Model
 * Handles order data for consumer purchases
 * Tracks order status and payment information
 */

const mongoose = require('mongoose');

// Order item schema (products in the order)
const orderItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name_en: String,
  name_ta: String,
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative'],
  },
  unit: String,
  imageUrl: String,
  // Item subtotal
  subtotal: {
    type: Number,
    required: true,
  },
});

const orderSchema = new mongoose.Schema(
  {
    // Order number for display (auto-generated)
    orderNumber: {
      type: String,
      unique: true,
    },
    consumerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Consumer ID is required'],
      index: true,
    },
    items: [orderItemSchema],
    // Total amount for the order
    totalAmount: {
      type: Number,
      required: true,
      min: [0, 'Total amount cannot be negative'],
    },
    // Delivery charges
    deliveryCharges: {
      type: Number,
      default: 0,
    },
    // Grand total (totalAmount + deliveryCharges)
    grandTotal: {
      type: Number,
      required: true,
    },
    // Order status
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    // Payment status
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    // Payment method
    paymentMethod: {
      type: String,
      enum: ['cod', 'online', 'upi'],
      default: 'cod',
    },
    // Delivery address
    deliveryAddress: {
      name: String,
      phone: String,
      street: String,
      city: String,
      state: String,
      pincode: String,
      location: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point',
        },
        coordinates: [Number],
      },
    },
    // Consumer details (denormalized)
    consumerName: String,
    consumerPhone: String,
    consumerEmail: String,
    // Special instructions
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    // Timestamps for status changes
    confirmedAt: Date,
    processedAt: Date,
    shippedAt: Date,
    deliveredAt: Date,
    cancelledAt: Date,
    // Cancellation reason
    cancellationReason: String,
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
orderSchema.index({ consumerId: 1, createdAt: -1 });
orderSchema.index({ 'items.farmerId': 1, createdAt: -1 });
orderSchema.index({ status: 1 });
// Note: orderNumber index not needed here - already unique in schema definition

// Pre-save middleware to generate order number
orderSchema.pre('save', async function () {
  if (this.isNew && !this.orderNumber) {
    // Generate order number: CC + timestamp + random
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.orderNumber = `CC${timestamp}${random}`;
  }
});

// Static method to get orders for a farmer
orderSchema.statics.findByFarmer = function (farmerId, status) {
  const query = {
    'items.farmerId': farmerId,
  };
  if (status) {
    query.status = status;
  }
  return this.find(query)
    .populate('consumerId', 'name phone email')
    .sort({ createdAt: -1 });
};

// Static method to get orders for a consumer
orderSchema.statics.findByConsumer = function (consumerId, status) {
  const query = {
    consumerId: consumerId,
  };
  if (status) {
    query.status = status;
  }
  return this.find(query)
    .populate('items.productId', 'name_en name_ta imageUrl')
    .sort({ createdAt: -1 });
};

// Method to update order status with timestamp
orderSchema.methods.updateStatus = function (newStatus, reason = '') {
  const now = new Date();
  this.status = newStatus;

  switch (newStatus) {
    case 'confirmed':
      this.confirmedAt = now;
      break;
    case 'processing':
      this.processedAt = now;
      break;
    case 'shipped':
      this.shippedAt = now;
      break;
    case 'delivered':
      this.deliveredAt = now;
      break;
    case 'cancelled':
      this.cancelledAt = now;
      this.cancellationReason = reason;
      break;
  }

  return this.save();
};

// Virtual to check if order can be cancelled
orderSchema.virtual('canBeCancelled').get(function () {
  return ['pending', 'confirmed'].includes(this.status);
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
