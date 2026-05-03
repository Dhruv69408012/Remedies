import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const BASE_URI = 'mongodb+srv://dhruvvayugundla:DDD123ddd@cluster1.j4w98fr.mongodb.net';
const MAIN_DB = 'papa-web2';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: String,
});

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
    console.log('✅ Created:', u.username);
  } else {
    console.log('⏭  Already exists:', u.username);
  }
}

await conn.close();
console.log('✅ Database seeded successfully.');
