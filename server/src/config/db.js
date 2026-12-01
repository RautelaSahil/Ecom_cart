import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export async function connectDB(uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecom_cart') {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  return (await mongoose.connect(uri)).connection;
}
