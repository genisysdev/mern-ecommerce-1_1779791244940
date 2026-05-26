require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

const users = [
  { name: 'Admin User', email: 'admin@example.com', password: 'Admin@1234', role: 'admin' },
  { name: 'John Doe', email: 'john@example.com', password: 'User@1234', role: 'customer' },
];

const products = [
  {
    name: 'iPhone 15 Pro',
    slug: 'iphone-15-pro',
    description: 'Apple iPhone 15 Pro with A17 Pro chip, titanium design, and USB-C.',
    price: 134900,
    comparePrice: 139900,
    category: 'Electronics',
    brand: 'Apple',
    countInStock: 50,
    sku: 'APPL-IP15P-128',
    images: [{ url: '/images/iphone15pro.jpg', alt: 'iPhone 15 Pro' }],
    rating: 4.8,
    numReviews: 120,
    isFeatured: true,
  },
  {
    name: 'Samsung Galaxy S24',
    slug: 'samsung-galaxy-s24',
    description: 'Samsung Galaxy S24 with Snapdragon 8 Gen 3, 50MP camera.',
    price: 79999,
    comparePrice: 84999,
    category: 'Electronics',
    brand: 'Samsung',
    countInStock: 75,
    sku: 'SAM-GS24-256',
    images: [{ url: '/images/galaxys24.jpg', alt: 'Galaxy S24' }],
    rating: 4.5,
    numReviews: 88,
    isFeatured: true,
  },
  {
    name: 'Nike Air Max 270',
    slug: 'nike-air-max-270',
    description: 'Lifestyle shoe with the biggest Air unit yet for all-day comfort.',
    price: 12995,
    category: 'Footwear',
    brand: 'Nike',
    countInStock: 200,
    sku: 'NIKE-AM270-10',
    images: [{ url: '/images/airmax270.jpg', alt: 'Nike Air Max 270' }],
    rating: 4.3,
    numReviews: 45,
  },
  {
    name: 'Sony WH-1000XM5',
    slug: 'sony-wh-1000xm5',
    description: 'Industry-leading noise canceling wireless headphones.',
    price: 29990,
    comparePrice: 34990,
    category: 'Electronics',
    brand: 'Sony',
    countInStock: 30,
    sku: 'SONY-WH1000XM5',
    images: [{ url: '/images/sonyxm5.jpg', alt: 'Sony WH-1000XM5' }],
    rating: 4.9,
    numReviews: 210,
    isFeatured: true,
  },
  {
    name: "Levi's 501 Original Jeans",
    slug: 'levis-501-original-jeans',
    description: "The original blue jean since 1873. Straight fit, button fly.",
    price: 3999,
    category: 'Clothing',
    brand: "Levi's",
    countInStock: 150,
    sku: 'LEVIS-501-32',
    images: [{ url: '/images/levis501.jpg', alt: "Levi's 501 Jeans" }],
    rating: 4.2,
    numReviews: 67,
  },
];

const coupons = [
  {
    code: 'WELCOME10',
    type: 'percentage',
    value: 10,
    minOrderAmount: 500,
    maxDiscountAmount: 500,
    usageLimit: 1000,
    perUserLimit: 1,
    isActive: true,
    isCumulative: false,
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  },
  {
    code: 'FLAT200',
    type: 'fixed',
    value: 200,
    minOrderAmount: 1000,
    usageLimit: 500,
    perUserLimit: 1,
    isActive: true,
    isCumulative: false,
    expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
  },
];

const seedDB = async () => {
  await connectDB();

  await User.deleteMany();
  await Product.deleteMany();
  await Coupon.deleteMany();

  const createdUsers = await User.create(users);
  await Product.create(products);
  await Coupon.create(coupons);

  console.log(`✅ Seeded ${createdUsers.length} users, ${products.length} products, ${coupons.length} coupons`);
  process.exit(0);
};

seedDB().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
