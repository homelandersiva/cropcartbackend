/**
 * Product Controller
 * Handles CRUD operations for products and nearby search
 */

const { Product, User } = require('../models');
const { asyncHandler } = require('../middleware');
const {
  BadRequestError,
  NotFoundError,
  ForbiddenError,
} = require('../utils/errors');
const { deleteImage } = require('../config/cloudinary');

/**
 * @desc    Create new product (Farmer only)
 * @route   POST /api/products
 * @access  Private (Farmer)
 */
const createProduct = asyncHandler(async (req, res) => {
  const {
    name_en,
    name_ta,
    description_en,
    description_ta,
    category,
    price,
    unit,
    stock,
    isOrganic,
    harvestDate,
    expiryDate,
    location,
  } = req.body;

  // Get farmer's location if not provided
  let productLocation = location;
  if (!productLocation && req.user.location) {
    productLocation = req.user.location;
  }

  if (!productLocation || !productLocation.coordinates) {
    throw new BadRequestError('Product location is required');
  }

  // Get image URL if file was uploaded
  let imageUrl = '';
  if (req.file) {
    imageUrl = req.file.path;
  }

  // Create product
  const product = await Product.create({
    farmerId: req.user._id,
    name_en,
    name_ta,
    description_en,
    description_ta,
    category,
    price,
    unit,
    stock,
    isOrganic,
    harvestDate,
    expiryDate,
    location: productLocation,
    imageUrl,
    farmerName: req.user.name,
    farmerPhone: req.user.phone,
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: { product },
  });
});

/**
 * @desc    Get all products for a farmer
 * @route   GET /api/products/farmer
 * @access  Private (Farmer)
 */
const getFarmerProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, isActive } = req.query;

  const query = { farmerId: req.user._id };
  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }

  const products = await Product.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  const total = await Product.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      products,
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
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('farmerId', 'name phone farmName location profileImage isApproved isBlocked');

  if (!product) {
    throw new NotFoundError('Product not found');
  }

  // Check if farmer is approved (unless user is the farmer or admin)
  if (product.farmerId && (!product.farmerId.isApproved || product.farmerId.isBlocked)) {
    if (!req.user || (req.user._id.toString() !== product.farmerId._id.toString() && req.user.role !== 'admin')) {
      throw new NotFoundError('Product not found');
    }
  }

  res.status(200).json({
    success: true,
    data: { product },
  });
});

/**
 * @desc    Update product
 * @route   PUT /api/products/:id
 * @access  Private (Farmer - owner only)
 */
const updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    throw new NotFoundError('Product not found');
  }

  // Check ownership
  if (product.farmerId.toString() !== req.user._id.toString()) {
    throw new ForbiddenError('Not authorized to update this product');
  }

  const {
    name_en,
    name_ta,
    description_en,
    description_ta,
    category,
    price,
    unit,
    stock,
    isOrganic,
    isActive,
    harvestDate,
    expiryDate,
  } = req.body;

  // Build update object
  const updateData = {};
  if (name_en !== undefined) updateData.name_en = name_en;
  if (name_ta !== undefined) updateData.name_ta = name_ta;
  if (description_en !== undefined) updateData.description_en = description_en;
  if (description_ta !== undefined) updateData.description_ta = description_ta;
  if (category !== undefined) updateData.category = category;
  if (price !== undefined) updateData.price = price;
  if (unit !== undefined) updateData.unit = unit;
  if (stock !== undefined) updateData.stock = stock;
  if (isOrganic !== undefined) updateData.isOrganic = isOrganic;
  if (isActive !== undefined) updateData.isActive = isActive;
  if (harvestDate !== undefined) updateData.harvestDate = harvestDate;
  if (expiryDate !== undefined) updateData.expiryDate = expiryDate;

  // Handle image update
  if (req.file) {
    // Delete old image from Cloudinary
    if (product.imageUrl) {
      await deleteImage(product.imageUrl);
    }
    updateData.imageUrl = req.file.path;
  }

  product = await Product.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: { product },
  });
});

/**
 * @desc    Delete product
 * @route   DELETE /api/products/:id
 * @access  Private (Farmer - owner only)
 */
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new NotFoundError('Product not found');
  }

  // Check ownership
  if (product.farmerId.toString() !== req.user._id.toString()) {
    throw new ForbiddenError('Not authorized to delete this product');
  }

  // Delete image from Cloudinary
  if (product.imageUrl) {
    await deleteImage(product.imageUrl);
  }

  await Product.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
});

/**
 * @desc    Get nearby products sorted by distance
 * @route   GET /api/products/nearby
 * @access  Public
 */
const getNearbyProducts = asyncHandler(async (req, res) => {
  const {
    lat,
    lng,
    radius = 10000,
    category,
    minPrice,
    maxPrice,
    isOrganic,
    page = 1,
    limit = 20,
    search,
  } = req.query;

  // Validate coordinates
  if (!lat || !lng) {
    throw new BadRequestError('Latitude and longitude are required');
  }

  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);
  
  // Validate coordinate values
  if (isNaN(latitude) || isNaN(longitude)) {
    throw new BadRequestError('Invalid latitude or longitude values');
  }
  if (longitude < -180 || longitude > 180 || latitude < -90 || latitude > 90) {
    throw new BadRequestError('Coordinates out of valid range');
  }

  // MongoDB expects [longitude, latitude] order
  const coordinates = [longitude, latitude];
  const maxDistance = parseInt(radius);

  console.log(`Searching for products near [${longitude}, ${latitude}] within ${maxDistance}m`);

  // Build match query
  const matchQuery = {
    isActive: true,
    stock: { $gt: 0 },
  };

  if (category) {
    matchQuery.category = category;
  }
  if (minPrice !== undefined) {
    matchQuery.price = { ...matchQuery.price, $gte: parseFloat(minPrice) };
  }
  if (maxPrice !== undefined) {
    matchQuery.price = { ...matchQuery.price, $lte: parseFloat(maxPrice) };
  }
  if (isOrganic !== undefined) {
    matchQuery.isOrganic = isOrganic === 'true';
  }
  if (search) {
    matchQuery.$or = [
      { name_en: { $regex: search, $options: 'i' } },
      { name_ta: { $regex: search, $options: 'i' } },
    ];
  }

  // Use aggregation with geoNear to get distance
  const products = await Product.aggregate([
    {
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: coordinates,
        },
        distanceField: 'distance',
        maxDistance: maxDistance,
        spherical: true,
        query: matchQuery,
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: 'farmerId',
        foreignField: '_id',
        as: 'farmer',
      },
    },
    {
      $unwind: {
        path: '$farmer',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $match: {
        'farmer.isApproved': true,
        'farmer.isBlocked': false,
      },
    },
    {
      $project: {
        name_en: 1,
        name_ta: 1,
        description_en: 1,
        description_ta: 1,
        category: 1,
        price: 1,
        unit: 1,
        stock: 1,
        imageUrl: 1,
        isOrganic: 1,
        location: 1,
        distance: 1,
        averageRating: 1,
        totalRatings: 1,
        createdAt: 1,
        farmer: {
          _id: '$farmer._id',
          name: '$farmer.name',
          phone: '$farmer.phone',
          farmName: '$farmer.farmName',
        },
      },
    },
    { $skip: (parseInt(page) - 1) * parseInt(limit) },
    { $limit: parseInt(limit) },
  ]);

  // Get total count for pagination
  const totalResult = await Product.aggregate([
    {
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: coordinates,
        },
        distanceField: 'distance',
        maxDistance: maxDistance,
        spherical: true,
        query: matchQuery,
      },
    },
    { $count: 'total' },
  ]);

  const total = totalResult.length > 0 ? totalResult[0].total : 0;

  console.log(`Found ${total} products within ${maxDistance}m of [${longitude}, ${latitude}]`);

  res.status(200).json({
    success: true,
    data: {
      products,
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
 * @desc    Get all products (with filters)
 * @route   GET /api/products
 * @access  Public
 */
const getAllProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, category, isOrganic, search } = req.query;

  const query = { isActive: true, stock: { $gt: 0 } };

  if (category) {
    query.category = category;
  }
  if (isOrganic !== undefined) {
    query.isOrganic = isOrganic === 'true';
  }
  if (search) {
    query.$or = [
      { name_en: { $regex: search, $options: 'i' } },
      { name_ta: { $regex: search, $options: 'i' } },
    ];
  }

  const products = await Product.find(query)
    .populate({
      path: 'farmerId',
      select: 'name phone farmName location isApproved isBlocked',
      match: { isApproved: true, isBlocked: false },
    })
    .sort({ createdAt: -1 })
    .skip((parseInt(page) - 1) * parseInt(limit))
    .limit(parseInt(limit));

  // Filter out products with null farmerId (unapproved/blocked farmers)
  const filteredProducts = products.filter(product => product.farmerId !== null);

  const total = await Product.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      products: filteredProducts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredProducts.length,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

module.exports = {
  createProduct,
  getFarmerProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  getNearbyProducts,
  getAllProducts,
};
