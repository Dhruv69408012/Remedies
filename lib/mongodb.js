import mongoose from 'mongoose';

const BASE_URI = process.env.MONGODB_BASE_URI;

if (!BASE_URI) {
  throw new Error('Please define MONGODB_BASE_URI in .env.local');
}

// Per-database connection cache
let cached = global._mongooseConnections;
if (!cached) {
  cached = global._mongooseConnections = {};
}

/**
 * Returns a cached mongoose Connection for the given database name.
 * Supports: 'papaweb', 'products', 'papa-web2'
 */
export async function connectToDatabase(dbName) {
  if (!dbName) throw new Error('connectToDatabase requires a dbName');

  if (cached[dbName] && cached[dbName].readyState === 1) {
    return cached[dbName];
  }

  const uri = `${BASE_URI}/${dbName}?retryWrites=true&w=majority`;

  const conn = await mongoose.createConnection(uri, {
    bufferCommands: false,
  }).asPromise();

  cached[dbName] = conn;
  return conn;
}