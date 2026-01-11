require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Customer = require('../models/Customer');
const Settings = require('../models/Settings');
const Product = require('../models/Product');
const Gallery = require('../models/Gallery');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => {
  console.error('❌ MongoDB Connection Error:', err);
  process.exit(1);
});

// Default admin user data
const defaultAdmin = {
  username: process.env.ADMIN_USER || 'admin',
  email: process.env.ADMIN_EMAIL || 'admin@example.com',
  password: process.env.ADMIN_PASS || 'admin123',
  role: 'admin',
  isActive: true
};

// Default Admin Pro user data
const defaultAdminPro = {
  username: process.env.ADMINPRO_USER || 'adminpro',
  email: process.env.ADMINPRO_EMAIL || 'adminpro@example.com',
  password: process.env.ADMINPRO_PASS || 'adminpro123',
  role: 'adminPro',
  isActive: true
};

// Sample product data (Energy & Fueling solutions)
const sampleProducts = [
  {
    name: 'Fuel Dispenser Pro',
    description: 'High-accuracy dispenser for petrol and diesel with advanced metering and secure payment integration.',
    price: 6500.00,
    category: 'Fuel Station Equipment',
    imageUrl: 'https://images.unsplash.com/photo-1518738091790-490f0d0c7f3e?w=900&q=80',
    stock: 10,
    featured: true,
    isActive: true
  },
  {
    name: 'Underground Storage Tank (UST) 30,000L',
    description: 'Double-wall steel tank for safe fuel storage with leak detection and anti-corrosion coating.',
    price: 12000.00,
    category: 'Fuel Station Equipment',
    imageUrl: 'https://images.unsplash.com/photo-1541976590-713941681591?w=900&q=80',
    stock: 5,
    featured: true,
    isActive: true
  },
  {
    name: 'LPG Dispenser Duo',
    description: 'Precise LPG dispenser with temperature compensation and enhanced safety features.',
    price: 7800.00,
    category: 'LPG Station',
    imageUrl: 'https://images.unsplash.com/photo-1581092123565-56b8d5d6f23b?w=900&q=80',
    stock: 8,
    featured: false,
    isActive: true
  },
  {
    name: 'CNG Compressor Pack 250kW',
    description: 'High-performance CNG compressor package for public and private refueling stations.',
    price: 45000.00,
    category: 'CNG Station',
    imageUrl: 'https://images.unsplash.com/photo-1581092332121-1b1b2d4e2c5c?w=900&q=80',
    stock: 2,
    featured: true,
    isActive: true
  },
  {
    name: 'DC Fast Charger 120kW',
    description: 'Smart EV fast charger with OCPP, RFID, dynamic load management, and dual connector support.',
    price: 32000.00,
    category: 'EV Chargers',
    imageUrl: 'https://images.unsplash.com/photo-1616760719995-5903cdac0b3a?w=900&q=80',
    stock: 6,
    featured: true,
    isActive: true
  },
  {
    name: 'Station Automation Controller',
    description: 'All-in-one automation controller for forecourt devices, POS, tank gauges, and telemetry.',
    price: 9800.00,
    category: 'Station Automation',
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=900&q=80',
    stock: 12,
    featured: false,
    isActive: true
  },
  {
    name: 'LNG Cryogenic Pump',
    description: 'Efficient cryogenic pump for LNG refueling applications with robust safety design.',
    price: 39000.00,
    category: 'LNG Station',
    imageUrl: 'https://images.unsplash.com/photo-1580140974423-6886c0aa2a1e?w=900&q=80',
    stock: 3,
    featured: false,
    isActive: true
  },
  {
    name: 'AdBlue/DEF Dispenser 60 LPM',
    description: 'AdBlue dispenser with stainless steel construction, accurate metering and ISO-compliant materials.',
    price: 5200.00,
    category: 'AdBlue Solutions',
    imageUrl: 'https://images.unsplash.com/photo-1558478551-1a378f63328e?w=900&q=80',
    stock: 9,
    featured: true,
    isActive: true
  }
];

// Sample gallery data
const sampleGallery = [
  {
    title: 'Modern Architecture',
    description: 'Beautiful modern building design with clean lines',
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=500',
    category: 'Architecture',
    featured: true,
    order: 1,
    isActive: true
  },
  {
    title: 'Nature Landscape',
    description: 'Stunning natural landscape photography',
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500',
    category: 'Nature',
    featured: true,
    order: 2,
    isActive: true
  },
  {
    title: 'Abstract Art',
    description: 'Colorful abstract artwork',
    imageUrl: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=500',
    category: 'Art',
    featured: false,
    order: 3,
    isActive: true
  },
  {
    title: 'City Skyline',
    description: 'Urban cityscape at night',
    imageUrl: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=500',
    category: 'Urban',
    featured: true,
    order: 4,
    isActive: true
  }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Customer.deleteMany({});
    await Settings.deleteMany({});
    await Product.deleteMany({});
    await Gallery.deleteMany({});
    console.log('✅ Existing data cleared\n');

    // Create admin user
    console.log('👤 Creating admin user...');
    const admin = await User.create(defaultAdmin);
    console.log(`✅ Admin user created: ${admin.username} (${admin.email})`);
    console.log(`   Password: ${defaultAdmin.password}\n`);

    // Create Admin Pro user
    console.log('🛡️  Creating Admin Pro user...');
    const adminPro = await User.create(defaultAdminPro);
    console.log(`✅ Admin Pro user created: ${adminPro.username} (${adminPro.email})`);
    console.log(`   Password: ${defaultAdminPro.password}\n`);

    // Create sample customer
    console.log('👥 Creating sample customer...');
    const customer = await Customer.create({
      firstName: 'John',
      lastName: 'Doe',
      email: 'customer@example.com',
      password: 'customer123',
      phone: '+1234567890',
      isActive: true
    });
    console.log(`✅ Sample customer created: ${customer.email}`);
    console.log(`   Password: customer123\n`);

    // Create settings
    console.log('⚙️  Creating site settings...');
    const settings = await Settings.create({
      siteName: 'Ecotec Petroleum',
      siteDescription: 'Complete solutions for fuel stations, LPG/CNG/LNG, EV charging and station automation.',
      siteKeywords: 'fuel station equipment, LPG, CNG, LNG, EV chargers, station automation, AdBlue',
      email: 'contact@ecotecpetroleum.com',
      phone: '+1 (555) 010-2025',
      address: 'Industrial Zone, Business Park, City, Country',
      businessHours: 'Sun-Thu: 9:00 AM - 6:00 PM',
      heroImageUrl: 'https://images.unsplash.com/photo-1581091215367-59ab6dcef1b2?w=1600&q=80',
      heroHeading: 'Integrated Fueling & Energy Station Solutions',
      heroSubheading: 'Fuel, LPG, CNG, LNG, EV charging and automation systems, delivered end-to-end.',
      facebook: 'https://facebook.com',
      twitter: 'https://twitter.com',
      instagram: 'https://instagram.com',
      linkedin: 'https://linkedin.com',
      enableProducts: true,
      enableGallery: true,
      enableContact: true,
      maintenanceMode: false
    });
    console.log('✅ Site settings created\n');

    // Create sample products
    console.log('📦 Creating sample products...');
    const products = await Product.insertMany(sampleProducts);
    console.log(`✅ Created ${products.length} sample products\n`);

    // Create sample gallery items
    console.log('🖼️  Creating sample gallery items...');
    const gallery = await Gallery.insertMany(sampleGallery);
    console.log(`✅ Created ${gallery.length} sample gallery items\n`);

    // Summary
    console.log('═══════════════════════════════════════════════════');
    console.log('🎉 Database seeding completed successfully!');
    console.log('═══════════════════════════════════════════════════');
    console.log('\n📋 Summary:');
    console.log(`   ✓ Admin Users: ${await User.countDocuments()}`);
    console.log(`   ✓ Customers: ${await Customer.countDocuments()}`);
    console.log(`   ✓ Products: ${await Product.countDocuments()}`);
    console.log(`   ✓ Gallery Items: ${await Gallery.countDocuments()}`);
    console.log(`   ✓ Settings: Configured`);
    console.log('\n🔐 Admin Login Credentials:');
    console.log(`   URL: http://localhost:3000/admin`);
    console.log(`   Admin Username: ${admin.username}`);
    console.log(`   Admin Email: ${admin.email}`);
    console.log(`   Admin Password: ${defaultAdmin.password}`);
    console.log('   ---');
    console.log(`   Admin Pro Username: ${adminPro.username}`);
    console.log(`   Admin Pro Email: ${adminPro.email}`);
    console.log(`   Admin Pro Password: ${defaultAdminPro.password}`);
    console.log('\n👤 Customer Login Credentials:');
    console.log(`   URL: http://localhost:3000/login`);
    console.log(`   Email: ${customer.email}`);
    console.log(`   Password: customer123`);
    console.log('\n🚀 Start the server:');
    console.log('   npm start (production)');
    console.log('   npm run dev (development)');
    console.log('\n🌐 URLs:');
    console.log('   Public Site: http://localhost:3000');
    console.log('   Admin Dashboard: http://localhost:3000/admin');
    console.log('   Customer Login: http://localhost:3000/login');
    console.log('═══════════════════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run seed function
seedDatabase();

