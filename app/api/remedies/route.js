import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getRemedyModel } from '@/lib/models/Remedy';

const PAGE_SIZE = 10;

// GET /api/remedies?lang=te&page=1&issue=someIssue
// DB: papaweb  |  Collection: remedies-te / remedies-en / remedies-hi
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lang = searchParams.get('lang') || 'te';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const issue = searchParams.get('issue') || '';

    const conn = await connectToDatabase('papaweb');
    const Remedy = getRemedyModel(conn, `remedies-${lang}`);

    const filter = issue ? { issue } : {};

    const [remedies, total] = await Promise.all([
      Remedy.find(filter)
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
      Remedy.countDocuments(filter),
    ]);

    return NextResponse.json({
      remedies,
      total,
      page,
      totalPages: Math.ceil(total / PAGE_SIZE),
    });
  } catch (err) {
    console.error('Remedies API error:', err);
    return NextResponse.json({ error: 'Failed to fetch remedies' }, { status: 500 });
  }
}