/**
 * Database Seeder
 * Creates comprehensive sample data for development and testing
 * Includes: Admin, Multiple Farmers, Multiple Consumers, Products, and Orders
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Product, Order } = require('./models');
const connectDB = require('./config/db');

// ============================================
// SAMPLE FARMERS DATA
// ============================================
const sampleFarmers = [
  {
    name: 'முருகன் (Murugan)',
    email: 'farmer1@cropcart.com',
    phone: '9876543210',
    password: 'Farmer@123',
    role: 'farmer',
    languagePreference: 'ta',
    farmName: 'முருகன் பண்ணை (Murugan Farm)',
    farmDescription: 'இயற்கை காய்கறிகள் மற்றும் பழங்கள் (Organic vegetables and fruits)',
    location: { type: 'Point', coordinates: [78.0665, 9.8753] }, // Madurai area
    address: { street: '123 Farm Road', city: 'Madurai', state: 'Tamil Nadu', pincode: '625001' },
  },
  {
    name: 'Lakshmi Devi',
    email: 'farmer2@cropcart.com',
    phone: '9876543211',
    password: 'Farmer@123',
    role: 'farmer',
    languagePreference: 'en',
    farmName: 'Green Valley Farm',
    farmDescription: 'Fresh dairy products and organic grains',
    location: { type: 'Point', coordinates: [78.0850, 9.8950] }, // Madurai North
    address: { street: '456 Village Road', city: 'Madurai', state: 'Tamil Nadu', pincode: '625002' },
  },
  {
    name: 'செல்வம் (Selvam)',
    email: 'farmer3@cropcart.com',
    phone: '9876543212',
    password: 'Farmer@123',
    role: 'farmer',
    languagePreference: 'ta',
    farmName: 'செல்வம் இயற்கை பண்ணை',
    farmDescription: 'Specializing in traditional rice varieties and pulses',
    location: { type: 'Point', coordinates: [78.0550, 9.8650] }, // Madurai South
    address: { street: '78 Paddy Lane', city: 'Madurai', state: 'Tamil Nadu', pincode: '625003' },
  },
  {
    name: 'Anitha Krishnan',
    email: 'farmer4@cropcart.com',
    phone: '9876543213',
    password: 'Farmer@123',
    role: 'farmer',
    languagePreference: 'en',
    farmName: 'Spice Garden Farm',
    farmDescription: 'Premium quality spices grown in the hills',
    location: { type: 'Point', coordinates: [78.0450, 9.8550] }, // Madurai area
    address: { street: '90 Spice Road', city: 'Madurai', state: 'Tamil Nadu', pincode: '625004' },
  },
];

// ============================================
// SAMPLE CONSUMERS DATA
// ============================================
const sampleConsumers = [
  {
    name: 'Priya Sharma',
    email: 'consumer1@cropcart.com',
    phone: '9988776655',
    password: 'Consumer@123',
    role: 'consumer',
    languagePreference: 'en',
    location: { type: 'Point', coordinates: [78.0661, 9.8753] }, // Madurai (near your actual location)
    address: { street: '456 Main Street', city: 'Madurai', state: 'Tamil Nadu', pincode: '625001' },
  },
  {
    name: 'ராஜேஷ் (Rajesh)',
    email: 'consumer2@cropcart.com',
    phone: '9988776656',
    password: 'Consumer@123',
    role: 'consumer',
    languagePreference: 'ta',
    location: { type: 'Point', coordinates: [78.0700, 9.8800] },
    address: { street: '789 Anna Nagar', city: 'Madurai', state: 'Tamil Nadu', pincode: '625002' },
  },
  {
    name: 'Meena Kumar',
    email: 'consumer3@cropcart.com',
    phone: '9988776657',
    password: 'Consumer@123',
    role: 'consumer',
    languagePreference: 'en',
    location: { type: 'Point', coordinates: [78.0600, 9.8700] },
    address: { street: '234 T Nagar', city: 'Madurai', state: 'Tamil Nadu', pincode: '625003' },
  },
  {
    name: 'Karthik Rajan',
    email: 'consumer4@cropcart.com',
    phone: '9988776658',
    password: 'Consumer@123',
    role: 'consumer',
    languagePreference: 'en',
    location: { type: 'Point', coordinates: [78.0750, 9.8850] },
    address: { street: '567 Perambur', city: 'Madurai', state: 'Tamil Nadu', pincode: '625004' },
  },
  {
    name: 'சுமதி (Sumathi)',
    email: 'consumer5@cropcart.com',
    phone: '9988776659',
    password: 'Consumer@123',
    role: 'consumer',
    languagePreference: 'ta',
    location: { type: 'Point', coordinates: [78.0500, 9.8600] },
    address: { street: '12 Chromepet', city: 'Madurai', state: 'Tamil Nadu', pincode: '625005' },
  },
];

// ============================================
// SAMPLE PRODUCTS DATA (organized by farmer)
// ============================================
const sampleProducts = {
  // Products for Farmer 1 (Murugan) - Vegetables & Fruits
  farmer1: [
    {
      name_en: 'Fresh Tomatoes',
      name_ta: 'புதிய தக்காளி',
      description_en: 'Farm fresh organic tomatoes, handpicked daily from our fields',
      description_ta: 'பண்ணையில் விளைந்த இயற்கை தக்காளி, தினமும் கையால் பறிக்கப்பட்டது',
      category: 'vegetables',
      price: 40,
      unit: 'kg',
      stock: 100,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1546470427-227c7369e37a?w=400',
    },
    {
      name_en: 'Green Spinach',
      name_ta: 'பசலை கீரை',
      description_en: 'Fresh and nutritious spinach leaves, rich in iron and vitamins',
      description_ta: 'புதிய மற்றும் சத்தான பசலை கீரை, இரும்புச்சத்து நிறைந்தது',
      category: 'vegetables',
      price: 30,
      unit: 'bundle',
      stock: 50,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400',
    },
    {
      name_en: 'Fresh Mangoes',
      name_ta: 'புதிய மாம்பழங்கள்',
      description_en: 'Sweet and juicy Alphonso mangoes from our orchard',
      description_ta: 'எங்கள் தோட்டத்திலிருந்து இனிப்பான மற்றும் சாறு நிறைந்த அல்போன்சோ மாம்பழங்கள்',
      category: 'fruits',
      price: 120,
      unit: 'kg',
      stock: 80,
      isOrganic: false,
      imageUrl: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400',
    },
    {
      name_en: 'Fresh Carrots',
      name_ta: 'புதிய கேரட்',
      description_en: 'Crunchy and sweet orange carrots, freshly harvested',
      description_ta: 'மொறுமொறுப்பான மற்றும் இனிப்பான ஆரஞ்சு கேரட்',
      category: 'vegetables',
      price: 50,
      unit: 'kg',
      stock: 60,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400',
    },
    {
      name_en: 'Green Bananas',
      name_ta: 'பச்சை வாழைப்பழம்',
      description_en: 'Fresh green bananas perfect for cooking',
      description_ta: 'சமையலுக்கு ஏற்ற புதிய பச்சை வாழைப்பழம்',
      category: 'fruits',
      price: 45,
      unit: 'dozen',
      stock: 40,
      isOrganic: false,
      imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400',
    },
  ],
  // Products for Farmer 2 (Lakshmi) - Dairy & Grains
  farmer2: [
    {
      name_en: 'Fresh Milk',
      name_ta: 'புதிய பால்',
      description_en: 'Farm fresh cow milk, delivered daily from our healthy cows',
      description_ta: 'பண்ணையில் கறந்த மாட்டுப் பால், தினமும் டெலிவரி',
      category: 'dairy',
      price: 60,
      unit: 'l',
      stock: 100,
      isOrganic: false,
      imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400',
    },
    {
      name_en: 'Fresh Curd',
      name_ta: 'புதிய தயிர்',
      description_en: 'Thick and creamy homemade curd, made fresh daily',
      description_ta: 'கெட்டியான மற்றும் கிரீமியான வீட்டு தயிர்',
      category: 'dairy',
      price: 50,
      unit: 'kg',
      stock: 50,
      isOrganic: false,
      imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400',
    },
    {
      name_en: 'Organic Rice',
      name_ta: 'இயற்கை அரிசி',
      description_en: 'Premium quality organic sona masoori rice',
      description_ta: 'உயர்தர இயற்கை சோனா மசூரி அரிசி',
      category: 'grains',
      price: 80,
      unit: 'kg',
      stock: 200,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400',
    },
    {
      name_en: 'Fresh Butter',
      name_ta: 'புதிய வெண்ணெய்',
      description_en: 'Pure homemade white butter, churned fresh',
      description_ta: 'தூய வீட்டில் செய்த வெள்ளை வெண்ணெய்',
      category: 'dairy',
      price: 450,
      unit: 'kg',
      stock: 20,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400',
    },
    {
      name_en: 'Wheat Flour',
      name_ta: 'கோதுமை மாவு',
      description_en: 'Stone-ground whole wheat flour, perfect for rotis',
      description_ta: 'கல்லில் அரைத்த முழு கோதுமை மாவு',
      category: 'grains',
      price: 55,
      unit: 'kg',
      stock: 150,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400',
    },
  ],
  // Products for Farmer 3 (Selvam) - Rice & Pulses
  farmer3: [
    {
      name_en: 'Ponni Rice',
      name_ta: 'பொன்னி அரிசி',
      description_en: 'Traditional Ponni rice with excellent aroma and taste',
      description_ta: 'சிறந்த நறுமணத்துடன் பாரம்பரிய பொன்னி அரிசி',
      category: 'grains',
      price: 70,
      unit: 'kg',
      stock: 300,
      isOrganic: false,
      imageUrl: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=400',
    },
    {
      name_en: 'Red Rice',
      name_ta: 'சிவப்பு அரிசி',
      description_en: 'Nutritious traditional red rice, rich in fiber',
      description_ta: 'சத்தான பாரம்பரிய சிவப்பு அரிசி',
      category: 'grains',
      price: 90,
      unit: 'kg',
      stock: 100,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1596560548464-f010549b84d7?w=400',
    },
    {
      name_en: 'Toor Dal',
      name_ta: 'துவரம் பருப்பு',
      description_en: 'Premium quality toor dal for sambar and dal',
      description_ta: 'சாம்பாருக்கு உயர்தர துவரம் பருப்பு',
      category: 'pulses',
      price: 140,
      unit: 'kg',
      stock: 80,
      isOrganic: false,
      imageUrl: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400',
    },
    {
      name_en: 'Urad Dal',
      name_ta: 'உளுந்து',
      description_en: 'White urad dal perfect for idli and dosa batter',
      description_ta: 'இட்லி மற்றும் தோசைக்கு வெள்ளை உளுந்து',
      category: 'pulses',
      price: 130,
      unit: 'kg',
      stock: 70,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1612257416648-ee7a6c533b4f?w=400',
    },
    {
      name_en: 'Moong Dal',
      name_ta: 'பாசிப்பருப்பு',
      description_en: 'Yellow moong dal, easy to digest and healthy',
      description_ta: 'மஞ்சள் பாசிப்பருப்பு, எளிதில் செரிமானம்',
      category: 'pulses',
      price: 150,
      unit: 'kg',
      stock: 60,
      isOrganic: false,
      imageUrl: 'https://images.unsplash.com/photo-1596560548464-f010549b84d7?w=400',
    },
  ],
  // Products for Farmer 4 (Anitha) - Spices
  farmer4: [
    {
      name_en: 'Turmeric Powder',
      name_ta: 'மஞ்சள் தூள்',
      description_en: 'Pure organic turmeric powder from Erode, bright yellow',
      description_ta: 'ஈரோட்டிலிருந்து தூய இயற்கை மஞ்சள் தூள்',
      category: 'spices',
      price: 200,
      unit: 'kg',
      stock: 50,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=400',
    },
    {
      name_en: 'Red Chilli Powder',
      name_ta: 'சிவப்பு மிளகாய் தூள்',
      description_en: 'Hot and flavorful red chilli powder, vibrant color',
      description_ta: 'காரமான மற்றும் சுவையான சிவப்பு மிளகாய் தூள்',
      category: 'spices',
      price: 180,
      unit: 'kg',
      stock: 40,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400',
    },
    {
      name_en: 'Coriander Powder',
      name_ta: 'கொத்தமல்லி தூள்',
      description_en: 'Freshly ground coriander powder, aromatic and fresh',
      description_ta: 'புதிதாக அரைத்த கொத்தமல்லி தூள்',
      category: 'spices',
      price: 160,
      unit: 'kg',
      stock: 45,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1599909533681-74084d41376e?w=400',
    },
    {
      name_en: 'Black Pepper',
      name_ta: 'கருப்பு மிளகு',
      description_en: 'Premium whole black pepper from the Western Ghats',
      description_ta: 'மலையிலிருந்து உயர்தர முழு கருப்பு மிளகு',
      category: 'spices',
      price: 600,
      unit: 'kg',
      stock: 25,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1599909533457-05e5f699d529?w=400',
    },
    {
      name_en: 'Cumin Seeds',
      name_ta: 'சீரகம்',
      description_en: 'Aromatic cumin seeds for tempering, premium quality',
      description_ta: 'தாளிக்க நறுமணமான சீரகம்',
      category: 'spices',
      price: 280,
      unit: 'kg',
      stock: 35,
      isOrganic: false,
      imageUrl: 'https://images.unsplash.com/photo-1586963245613-03c29cfe8fd9?w=400',
    },
    {
      name_en: 'Cardamom',
      name_ta: 'ஏலக்காய்',
      description_en: 'Green cardamom pods for sweet and savory dishes',
      description_ta: 'இனிப்பு மற்றும் காரமான உணவுகளுக்கு பச்சை ஏலக்காய்',
      category: 'spices',
      price: 2500,
      unit: 'kg',
      stock: 10,
      isOrganic: true,
      imageUrl: 'https://images.unsplash.com/photo-1596547609652-9cf5d8c76921?w=400',
    },
  ],
};

// ============================================
// SEED FUNCTION
// ============================================
const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('\n🌱 Starting comprehensive database seeding...\n');

    // Option to clear existing data
    const clearData = process.argv.includes('--clear');
    if (clearData) {
      console.log('🗑️  Clearing existing data...');
      await User.deleteMany({});
      await Product.deleteMany({});
      await Order.deleteMany({});
      console.log('✅ Existing data cleared\n');
    }

    // ============================================
    // CREATE ADMIN
    // ============================================
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@cropcart.com';
    let admin = await User.findOne({ email: adminEmail });

    if (!admin) {
      admin = await User.create({
        name: 'Admin',
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD || 'Admin@123',
        role: 'admin',
        languagePreference: 'en',
        isActive: true,
        isApproved: true,
      });
      console.log(`✅ Admin created: ${admin.email}`);
    } else {
      console.log(`ℹ️  Admin exists: ${adminEmail}`);
    }

    // ============================================
    // CREATE FARMERS
    // ============================================
    console.log('\n📦 Creating farmers...');
    const createdFarmers = [];

    for (const farmerData of sampleFarmers) {
      let farmer = await User.findOne({ email: farmerData.email });
      if (!farmer) {
        farmer = await User.create({
          ...farmerData,
          isActive: true,
          isApproved: true,
        });
        console.log(`  ✅ Farmer created: ${farmer.name} (${farmer.email})`);
      } else {
        console.log(`  ℹ️  Farmer exists: ${farmerData.email}`);
      }
      createdFarmers.push(farmer);
    }

    // ============================================
    // CREATE CONSUMERS
    // ============================================
    console.log('\n👥 Creating consumers...');
    const createdConsumers = [];

    for (const consumerData of sampleConsumers) {
      let consumer = await User.findOne({ email: consumerData.email });
      if (!consumer) {
        consumer = await User.create({
          ...consumerData,
          isActive: true,
        });
        console.log(`  ✅ Consumer created: ${consumer.name} (${consumer.email})`);
      } else {
        console.log(`  ℹ️  Consumer exists: ${consumerData.email}`);
      }
      createdConsumers.push(consumer);
    }

    // ============================================
    // CREATE PRODUCTS
    // ============================================
    console.log('\n🌾 Creating products...');
    const createdProducts = [];
    const productsByFarmer = [
      { farmer: createdFarmers[0], products: sampleProducts.farmer1 },
      { farmer: createdFarmers[1], products: sampleProducts.farmer2 },
      { farmer: createdFarmers[2], products: sampleProducts.farmer3 },
      { farmer: createdFarmers[3], products: sampleProducts.farmer4 },
    ];

    for (const { farmer, products } of productsByFarmer) {
      const existingCount = await Product.countDocuments({ farmerId: farmer._id });
      if (existingCount === 0) {
        const farmerProducts = await Product.insertMany(
          products.map((product) => ({
            ...product,
            farmerId: farmer._id,
            farmerName: farmer.name,
            farmerPhone: farmer.phone,
            location: farmer.location,
            isActive: true,
          }))
        );
        createdProducts.push(...farmerProducts);
        console.log(`  ✅ ${farmerProducts.length} products created for ${farmer.name}`);
      } else {
        console.log(`  ℹ️  ${existingCount} products exist for ${farmer.name}`);
        const existing = await Product.find({ farmerId: farmer._id });
        createdProducts.push(...existing);
      }
    }

    // ============================================
    // CREATE SAMPLE ORDERS
    // ============================================
    console.log('\n📋 Creating sample orders...');

    const existingOrders = await Order.countDocuments({});
    if (existingOrders === 0 && createdProducts.length > 0) {
      const sampleOrders = [
        // Order 1: Consumer 1 orders from Farmer 1 - Delivered
        {
          consumerId: createdConsumers[0]._id,
          items: [
            {
              productId: createdProducts[0]._id,
              farmerId: createdFarmers[0]._id,
              name_en: createdProducts[0].name_en,
              name_ta: createdProducts[0].name_ta,
              quantity: 2,
              price: createdProducts[0].price,
              unit: createdProducts[0].unit,
              imageUrl: createdProducts[0].imageUrl,
              subtotal: createdProducts[0].price * 2,
            },
            {
              productId: createdProducts[1]._id,
              farmerId: createdFarmers[0]._id,
              name_en: createdProducts[1].name_en,
              name_ta: createdProducts[1].name_ta,
              quantity: 3,
              price: createdProducts[1].price,
              unit: createdProducts[1].unit,
              imageUrl: createdProducts[1].imageUrl,
              subtotal: createdProducts[1].price * 3,
            },
          ],
          totalAmount: createdProducts[0].price * 2 + createdProducts[1].price * 3,
          deliveryCharges: 30,
          grandTotal: createdProducts[0].price * 2 + createdProducts[1].price * 3 + 30,
          status: 'delivered',
          paymentStatus: 'paid',
          paymentMethod: 'cod',
          deliveryAddress: {
            name: createdConsumers[0].name,
            phone: createdConsumers[0].phone,
            street: createdConsumers[0].address.street,
            city: createdConsumers[0].address.city,
            state: createdConsumers[0].address.state,
            pincode: createdConsumers[0].address.pincode,
          },
          consumerName: createdConsumers[0].name,
          consumerPhone: createdConsumers[0].phone,
          consumerEmail: createdConsumers[0].email,
          deliveredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        },
        // Order 2: Consumer 2 orders from Farmer 2 - Pending
        {
          consumerId: createdConsumers[1]._id,
          items: [
            {
              productId: createdProducts[5]._id, // Milk
              farmerId: createdFarmers[1]._id,
              name_en: createdProducts[5].name_en,
              name_ta: createdProducts[5].name_ta,
              quantity: 2,
              price: createdProducts[5].price,
              unit: createdProducts[5].unit,
              imageUrl: createdProducts[5].imageUrl,
              subtotal: createdProducts[5].price * 2,
            },
          ],
          totalAmount: createdProducts[5].price * 2,
          deliveryCharges: 0,
          grandTotal: createdProducts[5].price * 2,
          status: 'pending',
          paymentStatus: 'pending',
          paymentMethod: 'upi',
          deliveryAddress: {
            name: createdConsumers[1].name,
            phone: createdConsumers[1].phone,
            street: createdConsumers[1].address.street,
            city: createdConsumers[1].address.city,
            state: createdConsumers[1].address.state,
            pincode: createdConsumers[1].address.pincode,
          },
          consumerName: createdConsumers[1].name,
          consumerPhone: createdConsumers[1].phone,
          consumerEmail: createdConsumers[1].email,
        },
        // Order 3: Consumer 3 orders from Farmer 3 - Processing
        {
          consumerId: createdConsumers[2]._id,
          items: [
            {
              productId: createdProducts[10]._id, // Ponni Rice
              farmerId: createdFarmers[2]._id,
              name_en: createdProducts[10].name_en,
              name_ta: createdProducts[10].name_ta,
              quantity: 5,
              price: createdProducts[10].price,
              unit: createdProducts[10].unit,
              imageUrl: createdProducts[10].imageUrl,
              subtotal: createdProducts[10].price * 5,
            },
            {
              productId: createdProducts[12]._id, // Toor Dal
              farmerId: createdFarmers[2]._id,
              name_en: createdProducts[12].name_en,
              name_ta: createdProducts[12].name_ta,
              quantity: 2,
              price: createdProducts[12].price,
              unit: createdProducts[12].unit,
              imageUrl: createdProducts[12].imageUrl,
              subtotal: createdProducts[12].price * 2,
            },
          ],
          totalAmount: createdProducts[10].price * 5 + createdProducts[12].price * 2,
          deliveryCharges: 50,
          grandTotal: createdProducts[10].price * 5 + createdProducts[12].price * 2 + 50,
          status: 'processing',
          paymentStatus: 'paid',
          paymentMethod: 'online',
          deliveryAddress: {
            name: createdConsumers[2].name,
            phone: createdConsumers[2].phone,
            street: createdConsumers[2].address.street,
            city: createdConsumers[2].address.city,
            state: createdConsumers[2].address.state,
            pincode: createdConsumers[2].address.pincode,
          },
          consumerName: createdConsumers[2].name,
          consumerPhone: createdConsumers[2].phone,
          consumerEmail: createdConsumers[2].email,
          confirmedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          processedAt: new Date(),
        },
        // Order 4: Consumer 4 orders spices - Shipped
        {
          consumerId: createdConsumers[3]._id,
          items: [
            {
              productId: createdProducts[15]._id, // Turmeric
              farmerId: createdFarmers[3]._id,
              name_en: createdProducts[15].name_en,
              name_ta: createdProducts[15].name_ta,
              quantity: 1,
              price: createdProducts[15].price,
              unit: createdProducts[15].unit,
              imageUrl: createdProducts[15].imageUrl,
              subtotal: createdProducts[15].price * 1,
            },
            {
              productId: createdProducts[16]._id, // Chilli Powder
              farmerId: createdFarmers[3]._id,
              name_en: createdProducts[16].name_en,
              name_ta: createdProducts[16].name_ta,
              quantity: 1,
              price: createdProducts[16].price,
              unit: createdProducts[16].unit,
              imageUrl: createdProducts[16].imageUrl,
              subtotal: createdProducts[16].price * 1,
            },
            {
              productId: createdProducts[17]._id, // Coriander Powder
              farmerId: createdFarmers[3]._id,
              name_en: createdProducts[17].name_en,
              name_ta: createdProducts[17].name_ta,
              quantity: 1,
              price: createdProducts[17].price,
              unit: createdProducts[17].unit,
              imageUrl: createdProducts[17].imageUrl,
              subtotal: createdProducts[17].price * 1,
            },
          ],
          totalAmount: createdProducts[15].price + createdProducts[16].price + createdProducts[17].price,
          deliveryCharges: 40,
          grandTotal: createdProducts[15].price + createdProducts[16].price + createdProducts[17].price + 40,
          status: 'shipped',
          paymentStatus: 'paid',
          paymentMethod: 'cod',
          deliveryAddress: {
            name: createdConsumers[3].name,
            phone: createdConsumers[3].phone,
            street: createdConsumers[3].address.street,
            city: createdConsumers[3].address.city,
            state: createdConsumers[3].address.state,
            pincode: createdConsumers[3].address.pincode,
          },
          consumerName: createdConsumers[3].name,
          consumerPhone: createdConsumers[3].phone,
          consumerEmail: createdConsumers[3].email,
          confirmedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          processedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          shippedAt: new Date(),
        },
        // Order 5: Consumer 5 orders fruits - Confirmed
        {
          consumerId: createdConsumers[4]._id,
          items: [
            {
              productId: createdProducts[2]._id, // Mangoes
              farmerId: createdFarmers[0]._id,
              name_en: createdProducts[2].name_en,
              name_ta: createdProducts[2].name_ta,
              quantity: 3,
              price: createdProducts[2].price,
              unit: createdProducts[2].unit,
              imageUrl: createdProducts[2].imageUrl,
              subtotal: createdProducts[2].price * 3,
            },
            {
              productId: createdProducts[4]._id, // Bananas
              farmerId: createdFarmers[0]._id,
              name_en: createdProducts[4].name_en,
              name_ta: createdProducts[4].name_ta,
              quantity: 2,
              price: createdProducts[4].price,
              unit: createdProducts[4].unit,
              imageUrl: createdProducts[4].imageUrl,
              subtotal: createdProducts[4].price * 2,
            },
          ],
          totalAmount: createdProducts[2].price * 3 + createdProducts[4].price * 2,
          deliveryCharges: 25,
          grandTotal: createdProducts[2].price * 3 + createdProducts[4].price * 2 + 25,
          status: 'confirmed',
          paymentStatus: 'paid',
          paymentMethod: 'upi',
          deliveryAddress: {
            name: createdConsumers[4].name,
            phone: createdConsumers[4].phone,
            street: createdConsumers[4].address.street,
            city: createdConsumers[4].address.city,
            state: createdConsumers[4].address.state,
            pincode: createdConsumers[4].address.pincode,
          },
          consumerName: createdConsumers[4].name,
          consumerPhone: createdConsumers[4].phone,
          consumerEmail: createdConsumers[4].email,
          confirmedAt: new Date(),
        },
        // Order 6: Consumer 1 orders dairy - Another delivered order (for history)
        {
          consumerId: createdConsumers[0]._id,
          items: [
            {
              productId: createdProducts[5]._id, // Milk
              farmerId: createdFarmers[1]._id,
              name_en: createdProducts[5].name_en,
              name_ta: createdProducts[5].name_ta,
              quantity: 3,
              price: createdProducts[5].price,
              unit: createdProducts[5].unit,
              imageUrl: createdProducts[5].imageUrl,
              subtotal: createdProducts[5].price * 3,
            },
            {
              productId: createdProducts[6]._id, // Curd
              farmerId: createdFarmers[1]._id,
              name_en: createdProducts[6].name_en,
              name_ta: createdProducts[6].name_ta,
              quantity: 2,
              price: createdProducts[6].price,
              unit: createdProducts[6].unit,
              imageUrl: createdProducts[6].imageUrl,
              subtotal: createdProducts[6].price * 2,
            },
          ],
          totalAmount: createdProducts[5].price * 3 + createdProducts[6].price * 2,
          deliveryCharges: 20,
          grandTotal: createdProducts[5].price * 3 + createdProducts[6].price * 2 + 20,
          status: 'delivered',
          paymentStatus: 'paid',
          paymentMethod: 'online',
          deliveryAddress: {
            name: createdConsumers[0].name,
            phone: createdConsumers[0].phone,
            street: createdConsumers[0].address.street,
            city: createdConsumers[0].address.city,
            state: createdConsumers[0].address.state,
            pincode: createdConsumers[0].address.pincode,
          },
          consumerName: createdConsumers[0].name,
          consumerPhone: createdConsumers[0].phone,
          consumerEmail: createdConsumers[0].email,
          deliveredAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        },
        // Order 7: Cancelled order
        {
          consumerId: createdConsumers[2]._id,
          items: [
            {
              productId: createdProducts[18]._id, // Black Pepper
              farmerId: createdFarmers[3]._id,
              name_en: createdProducts[18].name_en,
              name_ta: createdProducts[18].name_ta,
              quantity: 1,
              price: createdProducts[18].price,
              unit: createdProducts[18].unit,
              imageUrl: createdProducts[18].imageUrl,
              subtotal: createdProducts[18].price * 1,
            },
          ],
          totalAmount: createdProducts[18].price,
          deliveryCharges: 30,
          grandTotal: createdProducts[18].price + 30,
          status: 'cancelled',
          paymentStatus: 'refunded',
          paymentMethod: 'online',
          deliveryAddress: {
            name: createdConsumers[2].name,
            phone: createdConsumers[2].phone,
            street: createdConsumers[2].address.street,
            city: createdConsumers[2].address.city,
            state: createdConsumers[2].address.state,
            pincode: createdConsumers[2].address.pincode,
          },
          consumerName: createdConsumers[2].name,
          consumerPhone: createdConsumers[2].phone,
          consumerEmail: createdConsumers[2].email,
          cancelledAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          cancellationReason: 'Customer requested cancellation - wrong address',
        },
      ];

      for (const orderData of sampleOrders) {
        const order = await Order.create(orderData);
        console.log(`  ✅ Order created: ${order.orderNumber} (${order.status})`);
      }
    } else {
      console.log(`  ℹ️  ${existingOrders} orders already exist`);
    }

    // ============================================
    // PRINT SUMMARY
    // ============================================
    console.log('\n' + '='.repeat(60));
    console.log('🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log('\n📊 Summary:');
    console.log(`   • Farmers: ${await User.countDocuments({ role: 'farmer' })}`);
    console.log(`   • Consumers: ${await User.countDocuments({ role: 'consumer' })}`);
    console.log(`   • Products: ${await Product.countDocuments({})}`);
    console.log(`   • Orders: ${await Order.countDocuments({})}`);

    console.log('\n🔐 Test Credentials:');
    console.log('   ┌──────────────────────────────────────────────────────────┐');
    console.log('   │ Role       │ Email                    │ Password         │');
    console.log('   ├──────────────────────────────────────────────────────────┤');
    console.log('   │ Admin      │ admin@cropcart.com       │ Admin@123        │');
    console.log('   │ Farmer 1   │ farmer1@cropcart.com     │ Farmer@123       │');
    console.log('   │ Farmer 2   │ farmer2@cropcart.com     │ Farmer@123       │');
    console.log('   │ Farmer 3   │ farmer3@cropcart.com     │ Farmer@123       │');
    console.log('   │ Farmer 4   │ farmer4@cropcart.com     │ Farmer@123       │');
    console.log('   │ Consumer 1 │ consumer1@cropcart.com   │ Consumer@123     │');
    console.log('   │ Consumer 2 │ consumer2@cropcart.com   │ Consumer@123     │');
    console.log('   │ Consumer 3 │ consumer3@cropcart.com   │ Consumer@123     │');
    console.log('   │ Consumer 4 │ consumer4@cropcart.com   │ Consumer@123     │');
    console.log('   │ Consumer 5 │ consumer5@cropcart.com   │ Consumer@123     │');
    console.log('   └──────────────────────────────────────────────────────────┘');
    console.log('\n💡 Tip: Run with --clear flag to reset all data: npm run seed -- --clear\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();
