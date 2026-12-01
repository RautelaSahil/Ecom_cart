import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Cart from '../models/Cart.js';
import { SEED_PRODUCTS } from './productsData.js';

export async function seedDatabase() {
  await Product.deleteMany({});
  await Cart.deleteMany({});

  const insertedProducts = await Product.insertMany(SEED_PRODUCTS);

  const demoPasswordHash = await User.hashPassword('password123');
  const adminPasswordHash = await User.hashPassword('admin1234');

  await User.deleteMany({ email: { $in: ['alex@atelier.dev', 'admin@atelier.dev'] } });
  const [demoUser, adminUser] = await User.insertMany([
    {
      name: 'Alex Rivera',
      email: 'alex@atelier.dev',
      passwordHash: demoPasswordHash,
      role: 'user',
    },
    {
      name: 'Atelier Admin',
      email: 'admin@atelier.dev',
      passwordHash: adminPasswordHash,
      role: 'admin',
    },
  ]);

  return {
    productsCount: insertedProducts.length,
    demoUserEmail: demoUser.email,
    adminUserEmail: adminUser.email,
  };
}

// Run directly via CLI
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  (async () => {
    try {
      await connectDB();
      const result = await seedDatabase();
      console.log('Seed complete:', result);
      await mongoose.disconnect();
      process.exit(0);
    } catch (err) {
      console.error('Seed failed:', err);
      process.exit(1);
    }
  })();
}
