import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getProductModel } from '@/lib/models/Product';

// GET /api/products?lang=te&ingredients[]=X&ingredients[]=Y
// DB: products  |  Collection: products-te / products-en / products-hi
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lang = searchParams.get('lang') || 'te';
    const ingredients = searchParams.getAll('ingredients');

    const conn = await connectToDatabase('produccts');
    const Product = getProductModel(conn, `products-${lang}`);

    let filter = {};
    if (ingredients && ingredients.length > 0) {
      filter = {
        $or: [
          { name: { $in: ingredients } },
          { ingredientKey: { $in: ingredients } },
        ],
      };
    }

    const products = await Product.find(filter).lean();

    return NextResponse.json({ products });
  } catch (err) {
    console.error('Products API error:', err);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}
