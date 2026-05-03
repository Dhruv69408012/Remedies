/**
 * Seed script — run once with: node lib/seed.js
 * Creates dummy users in the papa-web2 database.
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = join(__dirname, '..', '.env.local');
const envContent = readFileSync(envPath, 'utf-8');
envContent.split('\n').forEach((line) => {
  const [key, ...rest] = line.split('=');
  if (key && rest.length) process.env[key.trim()] = rest.join('=').trim();
});

const BASE_URI = process.env.MONGODB_BASE_URI;
const MAIN_DB = process.env.MONGODB_MAIN_DB || 'papa-web2';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: String,
});

async function seed() {
  const conn = await mongoose.createConnection(`${BASE_URI}/${MAIN_DB}?retryWrites=true&w=majority`).asPromise();
  const User = conn.model('User', userSchema, 'users');

  const users = [
    { username: 'admin', password: 'Admin@123', name: 'Admin User' },
    { username: 'dhruv', password: 'Dhruv@123', name: 'Dhruv Vayugundla' },
    { username: 'guest', password: 'Guest@123', name: 'Guest User' },
  ];

  for (const u of users) {
    const exists = await User.findOne({ username: u.username });
    if (!exists) {
      const hashed = await bcrypt.hash(u.password, 10);
      await User.create({ username: u.username, password: hashed, name: u.name });
      console.log(`✅ Created user: ${u.username}`);
    } else {
      console.log(`⏭ Skipped (exists): ${u.username}`);
    }
  }

  await conn.close();
  console.log('Done.');
}

seed().catch((err) => { console.error(err); process.exit(1); });
