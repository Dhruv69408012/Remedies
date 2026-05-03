import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: String,
    cost: Number,       // ← schema uses 'cost', not 'price'
    image: String,
    ingredientKey: String,
  },
  { strict: false }
);

/**
 * Returns a Product model bound to a given connection and collection.
 * DB:         products
 * Collection: products-te | products-en | products-hi
 */
export function getProductModel(conn, collectionName) {
  const modelKey = `Product_${collectionName}`;
  if (conn.models[modelKey]) return conn.models[modelKey];
  return conn.model(modelKey, productSchema, collectionName);
}
