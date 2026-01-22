/**
 * Auth Controller
 * Handles user registration, login, and profile
 */

const { User, Product } = require('../models');
const { generateToken } = require('../utils/jwt');
const { asyncHandler } = require('../middleware');
const {
  BadRequestError,
  UnauthorizedError,
  ConflictError,
} = require('../utils/errors');

/**
 * @desc    Register new user (Farmer or Consumer)
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const { 
    name, 
    email, 
    phone, 
    password, 
    role, 
    languagePreference,
    location,
    address,
    farmName,
    farmDescription,
  } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ConflictError('User with this email already exists');
  }

  // Prevent registration as admin through API
  if (role === 'admin') {
    throw new BadRequestError('Cannot register as admin');
  }

  // Create user object
  const userData = {
    name,
    email,
    phone,
    password,
    role,
    languagePreference: languagePreference || (role === 'farmer' ? 'ta' : 'en'),
    location,
    address,
  };

  // Add farmer-specific fields
  if (role === 'farmer') {
    userData.farmName = farmName;
    userData.farmDescription = farmDescription;
  }

  // Create user
  const user = await User.create(userData);

  // Generate JWT token
  const token = generateToken({ id: user._id, role: user.role });

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        languagePreference: user.languagePreference,
      },
      token,
    },
  });
});

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user by email and include password for comparison
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Check if user is blocked
  if (user.isBlocked) {
    throw new UnauthorizedError('Your account has been blocked. Contact support.');
  }

  // Check if user is active
  if (!user.isActive) {
    throw new UnauthorizedError('Your account is inactive.');
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Generate JWT token
  const token = generateToken({ id: user._id, role: user.role });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        languagePreference: user.languagePreference,
        location: user.location,
        address: user.address,
        farmName: user.farmName,
        farmDescription: user.farmDescription,
        profileImage: user.profileImage,
      },
      token,
    },
  });
});

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/profile
 * @access  Private
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        languagePreference: user.languagePreference,
        location: user.location,
        address: user.address,
        farmName: user.farmName,
        farmDescription: user.farmDescription,
        profileImage: user.profileImage,
        isApproved: user.isApproved,
        createdAt: user.createdAt,
      },
    },
  });
});

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const {
    name,
    phone,
    languagePreference,
    location,
    address,
    farmName,
    farmDescription,
  } = req.body;

  // Build update object
  const updateData = {};
  if (name) updateData.name = name;
  if (phone) updateData.phone = phone;
  if (languagePreference) updateData.languagePreference = languagePreference;
  if (location) updateData.location = location;
  if (address) updateData.address = address;
  if (farmName) updateData.farmName = farmName;
  if (farmDescription) updateData.farmDescription = farmDescription;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    updateData,
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  });
});

/**
 * @desc    Update user location
 * @route   PUT /api/auth/location
 * @access  Private
 */
const updateLocation = asyncHandler(async (req, res) => {
  const { coordinates } = req.body; // [longitude, latitude]

  if (!coordinates || coordinates.length !== 2) {
    throw new BadRequestError('Valid coordinates are required');
  }

  // Validate coordinate values
  const [lng, lat] = coordinates;
  if (typeof lng !== 'number' || typeof lat !== 'number') {
    throw new BadRequestError('Coordinates must be numbers');
  }
  if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
    throw new BadRequestError('Invalid coordinate values');
  }

  const newLocation = {
    type: 'Point',
    coordinates: coordinates,
  };

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { location: newLocation },
    { new: true }
  );

  // If user is a farmer, update all their product locations too
  // This ensures products can be found by nearby consumers
  if (user.role === 'farmer') {
    await Product.updateMany(
      { farmerId: req.user._id },
      { location: newLocation }
    );
    console.log(`Updated location for farmer ${user.name} and their products`);
  }

  res.status(200).json({
    success: true,
    message: 'Location updated successfully',
    data: { location: user.location },
  });
});

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  updateLocation,
};
