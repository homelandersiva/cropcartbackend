/**
 * Debug script to check product locations in database
 */

require('dotenv').config();
const connectDB = require('./config/db');
const { Product, User } = require('./models');

const debugLocations = async () => {
  try {
    await connectDB();
    console.log('✅ Connected to database\n');

    // Check farmers
    console.log('===== FARMERS =====');
    const farmers = await User.find({ role: 'farmer' }).select('name location');
    farmers.forEach((farmer) => {
      console.log(`${farmer.name}:`);
      console.log(`  Location: ${JSON.stringify(farmer.location)}\n`);
    });

    // Check products
    console.log('\n===== PRODUCTS =====');
    const products = await Product.find().select('name_en farmerId location').populate('farmerId', 'name');
    console.log(`Total products: ${products.length}\n`);
    
    let withLocation = 0;
    let withoutLocation = 0;
    
    products.forEach((product) => {
      if (product.location && product.location.coordinates) {
        withLocation++;
        console.log(`✅ ${product.name_en}`);
        console.log(`   Farmer: ${product.farmerId?.name || 'Unknown'}`);
        console.log(`   Location: ${JSON.stringify(product.location.coordinates)}`);
      } else {
        withoutLocation++;
        console.log(`❌ ${product.name_en} - NO LOCATION!`);
      }
    });

    console.log(`\n📊 Summary:`);
    console.log(`   Products with location: ${withLocation}`);
    console.log(`   Products without location: ${withoutLocation}`);

    // Check indexes
    console.log('\n===== INDEXES =====');
    const indexes = await Product.collection.getIndexes();
    console.log('Product collection indexes:');
    Object.keys(indexes).forEach((indexName) => {
      console.log(`  - ${indexName}: ${JSON.stringify(indexes[indexName])}`);
    });

    // Test geospatial query
    console.log('\n===== TEST GEOSPATIAL QUERY =====');
    const testLat = 13.0827;
    const testLng = 80.2707;
    console.log(`Searching near Chennai (${testLat}, ${testLng}) within 10km...`);
    
    const nearbyProducts = await Product.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [testLng, testLat],
          },
          $maxDistance: 10000,
        },
      },
      isActive: true,
    }).limit(5);

    console.log(`Found ${nearbyProducts.length} products:`);
    nearbyProducts.forEach((p) => {
      console.log(`  - ${p.name_en}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Debug failed:', error);
    process.exit(1);
  }
};

debugLocations();
