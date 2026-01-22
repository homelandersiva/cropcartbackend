/**
 * Admin Controller
 * Handles admin-specific operations
 */

const { User, Product, Order } = require('../models');
const { asyncHandler } = require('../middleware');
const { NotFoundError, BadRequestError } = require('../utils/errors');

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, isBlocked, isApproved, search } = req.query;

  const query = {};
  
  if (role) {
    query.role = role;
  }
  if (isBlocked !== undefined) {
    query.isBlocked = isBlocked === 'true';
  }
  if (isApproved !== undefined) {
    query.isApproved = isApproved === 'true';
  }
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip((parseInt(page) - 1) * parseInt(limit))
    .limit(parseInt(limit));

  const total = await User.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      users,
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
 * @desc    Get user by ID
 * @route   GET /api/admin/users/:id
 * @access  Private (Admin)
 */
const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Get additional stats for the user
  let stats = {};
  
  if (user.role === 'farmer') {
    const productCount = await Product.countDocuments({ farmerId: user._id });
    const orderCount = await Order.countDocuments({ 'items.farmerId': user._id });
    stats = { productCount, orderCount };
  } else if (user.role === 'consumer') {
    const orderCount = await Order.countDocuments({ consumerId: user._id });
    const totalSpent = await Order.aggregate([
      { $match: { consumerId: user._id, status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$grandTotal' } } },
    ]);
    stats = { 
      orderCount, 
      totalSpent: totalSpent.length > 0 ? totalSpent[0].total : 0,
    };
  }

  res.status(200).json({
    success: true,
    data: { user, stats },
  });
});

/**
 * @desc    Block/Unblock user
 * @route   PUT /api/admin/users/:id/block
 * @access  Private (Admin)
 */
const toggleBlockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Prevent blocking admin users
  if (user.role === 'admin') {
    throw new BadRequestError('Cannot block admin users');
  }

  // Toggle block status
  user.isBlocked = !user.isBlocked;
  await user.save();

  // If blocking a farmer, deactivate their products
  if (user.isBlocked && user.role === 'farmer') {
    await Product.updateMany(
      { farmerId: user._id },
      { isActive: false }
    );
  }

  res.status(200).json({
    success: true,
    message: user.isBlocked ? 'User blocked successfully' : 'User unblocked successfully',
    data: { user },
  });
});

/**
 * @desc    Get pending farmer approvals
 * @route   GET /api/admin/users/pending-approvals
 * @access  Private (Admin)
 */
const getPendingApprovals = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;

  const query = {
    role: 'farmer',
    isApproved: false,
    isBlocked: false,
  };
  
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip((parseInt(page) - 1) * parseInt(limit))
    .limit(parseInt(limit));

  const total = await User.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      users,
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
 * @desc    Approve farmer
 * @route   PUT /api/admin/users/:id/approve
 * @access  Private (Admin)
 */
const approveFarmer = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  if (user.role !== 'farmer') {
    throw new BadRequestError('Only farmers can be approved');
  }

  user.isApproved = true;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Farmer approved successfully',
    data: { user },
  });
});

/**
 * @desc    Reject farmer (block account)
 * @route   PUT /api/admin/users/:id/reject
 * @access  Private (Admin)
 */
const rejectFarmer = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  if (user.role !== 'farmer') {
    throw new BadRequestError('Only farmers can be rejected');
  }

  // Block the user account
  user.isBlocked = true;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Farmer request rejected and account blocked',
    data: { user },
  });
});

/**
 * @desc    Get all products (Admin view)
 * @route   GET /api/admin/products
 * @access  Private (Admin)
 */
const getAllProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, category, isActive, search } = req.query;

  const query = {};
  
  if (category) {
    query.category = category;
  }
  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }
  if (search) {
    query.$or = [
      { name_en: { $regex: search, $options: 'i' } },
      { name_ta: { $regex: search, $options: 'i' } },
    ];
  }

  const products = await Product.find(query)
    .populate('farmerId', 'name email phone')
    .sort({ createdAt: -1 })
    .skip((parseInt(page) - 1) * parseInt(limit))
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
 * @desc    Get all orders (Admin view)
 * @route   GET /api/admin/orders
 * @access  Private (Admin)
 */
const getAllOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, search } = req.query;

  const query = {};
  
  if (status) {
    query.status = status;
  }
  if (search) {
    query.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
      { consumerName: { $regex: search, $options: 'i' } },
    ];
  }

  const orders = await Order.find(query)
    .populate('consumerId', 'name email phone')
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
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/dashboard
 * @access  Private (Admin)
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  // Get user counts
  const totalUsers = await User.countDocuments();
  const totalFarmers = await User.countDocuments({ role: 'farmer' });
  const totalConsumers = await User.countDocuments({ role: 'consumer' });
  const blockedUsers = await User.countDocuments({ isBlocked: true });

  // Get product counts
  const totalProducts = await Product.countDocuments();
  const activeProducts = await Product.countDocuments({ isActive: true });

  // Get order stats
  const totalOrders = await Order.countDocuments();
  const pendingOrders = await Order.countDocuments({ status: 'pending' });
  const completedOrders = await Order.countDocuments({ status: 'delivered' });

  // Calculate total revenue
  const revenueResult = await Order.aggregate([
    { $match: { status: 'delivered' } },
    { $group: { _id: null, total: { $sum: '$grandTotal' } } },
  ]);
  const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

  // Get recent orders
  const recentOrders = await Order.find()
    .populate('consumerId', 'name')
    .sort({ createdAt: -1 })
    .limit(5);

  // Get recent users
  const recentUsers = await User.find()
    .select('name email role createdAt')
    .sort({ createdAt: -1 })
    .limit(5);

  res.status(200).json({
    success: true,
    data: {
      stats: {
        users: {
          total: totalUsers,
          farmers: totalFarmers,
          consumers: totalConsumers,
          blocked: blockedUsers,
        },
        products: {
          total: totalProducts,
          active: activeProducts,
        },
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          completed: completedOrders,
        },
        revenue: totalRevenue,
      },
      recentOrders,
      recentUsers,
    },
  });
});

module.exports = {
  getAllUsers,
  getUser,
  toggleBlockUser,
  getPendingApprovals,
  approveFarmer,
  rejectFarmer,
  getAllProducts,
  getAllOrders,
  getDashboardStats,
};
