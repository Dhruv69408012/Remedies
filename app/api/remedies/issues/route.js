import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getRemedyModel } from '@/lib/models/Remedy';

// GET /api/remedies/issues?lang=te
// DB: papaweb  |  Collection: remedies-te / remedies-en / remedies-hi
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lang = searchParams.get('lang') || 'te';

    const conn = await connectToDatabase('papaweb');
    const Remedy = getRemedyModel(conn, `remedies-${lang}`);

    const issues = await Remedy.distinct('issue');

    return NextResponse.json({ issues: issues.filter(Boolean).sort() });
  } catch (err) {
    console.error('Issues API error:', err);
    return NextResponse.json({ error: 'Failed to fetch issues' }, { status: 500 });
  }
}
