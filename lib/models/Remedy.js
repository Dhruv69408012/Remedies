import mongoose from 'mongoose';

const remedySchema = new mongoose.Schema(
  {
    name: String,
    'name-en': String,
    'name-hi': String,
    procedure: String,
    ingredients: [String],
    issue: String,
    precautions: String,
  },
  { strict: false }
);

/**
 * Returns a Remedy model bound to a given connection and collection.
 * DB:         papaweb
 * Collection: remedies-te | remedies-en | remedies-hi
 *
 * We key the cached model by collection name to avoid conflicts.
 */
export function getRemedyModel(conn, collectionName) {
  const modelKey = `Remedy_${collectionName}`;
  if (conn.models[modelKey]) return conn.models[modelKey];
  return conn.model(modelKey, remedySchema, collectionName);
}
