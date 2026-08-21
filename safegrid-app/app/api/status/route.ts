import { NextResponse } from 'next/server';
import { getCampusStatus } from '../../../lib/modules/status';

export async function GET() {
  try {
    const status = await getCampusStatus();
    return NextResponse.json(status, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=30, stale-while-revalidate=60',
      },
    });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch status' }, { status: 500 });
  }
}
