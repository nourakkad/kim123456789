require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');

const CATEGORIES = [
  'Fuel Station',
  'LPG Station',
  'CNG Station',
  'LNG Station',
  'EV Charger',
  'Station Automation System',
  'Adblue'
];

const sampleProducts = [
  {
    name: 'Fuel Dispenser Pro',
    description: 'High-accuracy dispenser for petrol and diesel with advanced metering and secure payment integration.',
    price: 6500.0,
    category: 'Fuel Station',
    imageUrl: 'https://images.unsplash.com/photo-1518738091790-490f0d0c7f3e?w=900&q=80',
    stock: 10,
    featured: true,
    isActive: true
  },
  {
    name: 'Underground Storage Tank (UST) 30,000L',
    description: 'Double-wall steel tank for safe fuel storage with leak detection and anti-corrosion coating.',
    price: 12000.0,
    category: 'Fuel Station',
    imageUrl: 'https://images.unsplash.com/photo-1541976590-713941681591?w=900&q=80',
    stock: 5,
    featured: false,
    isActive: true
  },
  {
    name: 'LPG Dispenser Duo',
    description: 'Precise LPG dispenser with temperature compensation and enhanced safety features.',
    price: 7800.0,
    category: 'LPG Station',
    imageUrl: 'https://images.unsplash.com/photo-1581092123565-56b8d5d6f23b?w=900&q=80',
    stock: 8,
    featured: true,
    isActive: true
  },
  {
    name: 'CNG Compressor Pack 250kW',
    description: 'High-performance CNG compressor package for public and private refueling stations.',
    price: 45000.0,
    category: 'CNG Station',
    imageUrl: 'https://images.unsplash.com/photo-1581092332121-1b1b2d4e2c5c?w=900&q=80',
    stock: 2,
    featured: true,
    isActive: true
  },
  {
    name: 'LNG Cryogenic Pump',
    description: 'Efficient cryogenic pump for LNG refueling applications with robust safety design.',
    price: 39000.0,
    category: 'LNG Station',
    imageUrl: 'https://images.unsplash.com/photo-1580140974423-6886c0aa2a1e?w=900&q=80',
    stock: 3,
    featured: false,
    isActive: true
  },
  {
    name: 'DC Fast Charger 120kW',
    description: 'Smart EV fast charger with OCPP, RFID, dynamic load management, and dual connector support.',
    price: 32000.0,
    category: 'EV Charger',
    imageUrl: 'https://images.unsplash.com/photo-1616760719995-5903cdac0b3a?w=900&q=80',
    stock: 6,
    featured: true,
    isActive: true
  },
  {
    name: 'Station Automation Controller',
    description: 'Automation controller for forecourt devices, POS, tank gauges, and telemetry.',
    price: 9800.0,
    category: 'Station Automation System',
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=900&q=80',
    stock: 12,
    featured: false,
    isActive: true
  },
  {
    name: 'Adblue/DEF Dispenser 60 LPM',
    description: 'AdBlue dispenser with stainless steel construction and accurate metering.',
    price: 5200.0,
    category: 'Adblue',
    imageUrl: 'https://images.unsplash.com/photo-1558478551-1a378f63328e?w=900&q=80',
    stock: 9,
    featured: true,
    isActive: true
  }
];

async function run() {
  try {
    // Connect
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ MongoDB Connected');

    // Reset categories to the specified list
    console.log('🗑️  Clearing categories...');
    await Category.deleteMany({});
    console.log('➕ Seeding categories...');
    const toSlug = (s) =>
      s
        .toString()
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9 -]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
    const catDocs = await Category.insertMany(
      CATEGORIES.map((name, idx) => ({
        name,
        slug: toSlug(name),
        order: idx,
        isActive: true
      }))
    );
    console.log(`✅ Seeded ${catDocs.length} categories`);

    // Delete all products
    console.log('🗑️  Deleting all products...');
    const delRes = await Product.deleteMany({});
    console.log(`✅ Deleted ${delRes.deletedCount || 0} products`);

    // Insert new sample products
    console.log('➕ Inserting new products...');
    const inserted = await Product.insertMany(sampleProducts);
    console.log(`✅ Inserted ${inserted.length} products`);

    // Summary
    const productCount = await Product.countDocuments();
    const categoryCount = await Category.countDocuments();
    console.log('\n════════════════════════════════════════════');
    console.log('🎉 Product/category seeding completed');
    console.log('════════════════════════════════════════════');
    console.log(`Categories: ${categoryCount}`);
    console.log(`Products:   ${productCount}\n`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed products error:', err);
    process.exit(1);
  }
}

run();


