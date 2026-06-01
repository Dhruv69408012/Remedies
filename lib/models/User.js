import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // bcrypt hashed
  name: String,
  email: { type: String, lowercase: true, trim: true },
});

/**
 * Returns a User model bound to a given mongoose Connection.
 * DB: papa-web2  |  Collection: users
 */
export function getUserModel(conn) {
  if (conn.models['User']) return conn.models['User'];
  return conn.model('User', userSchema, 'users');
}
