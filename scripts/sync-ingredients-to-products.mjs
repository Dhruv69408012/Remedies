/**
 * Sync remedy ingredients → products (te and hi).
 * Run: node scripts/sync-ingredients-to-products.mjs
 * Or one language: node scripts/sync-ingredients-to-products.mjs te
 * Requires MONGODB_BASE_URI in .env.local
 */
import mongoose from 'mongoose';
import { readFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = join(__dirname, '..', '.env.local');

if (existsSync(envPath)) {
  readFileSync(envPath, 'utf-8').split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eq = trimmed.indexOf('=');
    if (eq === -1) return;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (key && process.env[key] === undefined) process.env[key] = val;
  });
}

const BASE_URI = process.env.MONGODB_BASE_URI;
if (!BASE_URI) {
  console.error('Set MONGODB_BASE_URI in .env.local');
  process.exit(1);
}

const LANGS = process.argv[2] ? [process.argv[2]] : ['te', 'hi'];

const remedySchema = new mongoose.Schema({ ingredients: [String] }, { strict: false });
const productSchema = new mongoose.Schema({ name: String, cost: Number }, { strict: false });

async function syncLang(remediesConn, productsConn, lang) {
  const Remedy = remediesConn.model(`Remedy_${lang}`, remedySchema, `remedies-${lang}`);
  const Product = productsConn.model(`Product_${lang}`, productSchema, `products-${lang}`);

  const remedies = await Remedy.find({}).lean();
  const existing = await Product.find({}).lean();
  const existingNames = new Set(existing.map((p) => (p.name || '').trim().toLowerCase()));

  let created = 0;
  let skipped = 0;

  console.log(`\n--- ${lang}: ${remedies.length} remedies, ${existing.length} existing products ---`);

  for (const remedy of remedies) {
    for (const raw of remedy.ingredients || []) {
      const name = (raw || '').trim();
      if (!name) continue;

      const key = name.toLowerCase();
      if (existingNames.has(key)) {
        skipped++;
        continue;
      }

      await Product.create({ name, cost: 10 });
      existingNames.add(key);
      created++;
      console.log(`  Created: ${name}`);
    }
  }

  console.log(`  ${lang} done. Created: ${created}, Skipped: ${skipped}`);
}

async function main() {
  const remediesConn = await mongoose
    .createConnection(`${BASE_URI}/papaweb?retryWrites=true&w=majority`)
    .asPromise();
  const productsConn = await mongoose
    .createConnection(`${BASE_URI}/produccts?retryWrites=true&w=majority`)
    .asPromise();

  for (const lang of LANGS) {
    await syncLang(remediesConn, productsConn, lang);
  }

  await remediesConn.close();
  await productsConn.close();
  console.log('\nAll done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
