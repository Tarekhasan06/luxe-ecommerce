import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';

import { initializeHabijabiCatalog } from './habijabiCatalog.js';

const run = async () => {
  await connectDB();

  const destroy = process.argv.includes('--destroy');

  if (destroy) {
    await Promise.all([
      User.deleteMany({ role: 'customer' }),
      Category.deleteMany(),
      Product.deleteMany(),
      Coupon.deleteMany(),
      mongoose.connection.collection('store_migrations').deleteOne({ _id: 'habijabi-catalog-v1' }),
    ]);
    console.log('Destroyed sample data. (Admin user preserved — remove manually if needed.)');
    process.exit(0);
  }

  // Admin user
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@luxe.com').toLowerCase();
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: process.env.ADMIN_NAME || 'Admin User',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'Admin@12345',
      role: 'admin',
    });
    console.log(`Admin created: ${adminEmail} / ${process.env.ADMIN_PASSWORD || 'Admin@12345'}`);
  } else {
    console.log('Admin already exists, skipping creation.');
  }

  await initializeHabijabiCatalog();
  console.log('Habijabi catalog ready.');
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
