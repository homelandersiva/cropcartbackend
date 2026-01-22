/**
 * Product Model
 * Handles product data for farmer products
 * Includes GeoJSON location for nearby product search
 * Supports bilingual product names (English + Tamil)
 */

const mongoose = require('mongoose');

// GeoJSON Point schema for location data
const pointSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Point'],
    default: 'Point',
  },
  coordinates: {
    type: [Number], // [longitude, latitude]
    required: true,
  },
});

const productSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Farmer ID is required'],
      index: true,
    },
    // Bilingual product name support
    name_en: {
      type: String,
      required: [true, 'Product name in English is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    name_ta: {
      type: String,
      required: [true, 'Product name in Tamil is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    // Bilingual description
    description_en: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    description_ta: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'vegetables',
        'fruits',
        'grains',
        'dairy',
        'spices',
        'pulses',
        'others',
      ],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      enum: ['kg', 'g', 'l', 'ml', 'piece', 'dozen', 'bundle'],
      default: 'kg',
    },
    stock: {
      type: Number,
      required: [true, 'Stock is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    images: [{
      type: String,
    }],
    isActive: {
      type: Boolean,
      default: true,
    },
    isOrganic: {
      type: Boolean,
      default: false,
    },
    // Location for geospatial queries (inherited from farmer's location)
    location: {
      type: pointSchema,
      required: true,
      index: '2dsphere',
    },
    // Farmer details for display (denormalized for performance)
    farmerName: {
      type: String,
    },
    farmerPhone: {
      type: String,
    },
    // Rating information
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
    // Harvest/production date
    harvestDate: {
      type: Date,
    },
    // Expiry/best before date
    expiryDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for efficient queries
// Note: farmerId standalone index defined in schema
productSchema.index({ farmerId: 1, isActive: 1 });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });

// Note: location 2dsphere index already defined in schema definition

// Virtual for getting localized name based on language
productSchema.virtual('name').get(function () {
  return {
    en: this.name_en,
    ta: this.name_ta,
  };
});

// Virtual for getting localized description
productSchema.virtual('description').get(function () {
  return {
    en: this.description_en,
    ta: this.description_ta,
  };
});

// Static method to find nearby products
productSchema.statics.findNearby = function (
  coordinates,
  maxDistance = 10000,
  filters = {}
) {
  const query = {
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coordinates, // [lng, lat]
        },
        $maxDistance: maxDistance, // in meters
      },
    },
    isActive: true,
    stock: { $gt: 0 }, // Only products in stock
  };

  // Add optional filters
  if (filters.category) {
    query.category = filters.category;
  }
  if (filters.minPrice !== undefined) {
    query.price = { ...query.price, $gte: filters.minPrice };
  }
  if (filters.maxPrice !== undefined) {
    query.price = { ...query.price, $lte: filters.maxPrice };
  }
  if (filters.isOrganic !== undefined) {
    query.isOrganic = filters.isOrganic;
  }

  return this.find(query).populate('farmerId', 'name phone farmName location');
};

// Method to atomically decrement stock (prevents overselling)
productSchema.statics.decrementStock = async function (productId, quantity) {
  const result = await this.findOneAndUpdate(
    {
      _id: productId,
      stock: { $gte: quantity }, // Only if enough stock
    },
    {
      $inc: { stock: -quantity },
    },
    {
      new: true,
    }
  );
  return result;
};

// Method to increment stock (for order cancellation)
productSchema.statics.incrementStock = async function (productId, quantity) {
  return await this.findByIdAndUpdate(
    productId,
    { $inc: { stock: quantity } },
    { new: true }
  );
};

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
