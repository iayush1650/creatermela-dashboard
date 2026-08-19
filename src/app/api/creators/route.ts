import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const creators = await prisma.creator.findMany({
      include: {
        deals: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return NextResponse.json(creators);
  } catch (error: any) {
    console.error('Error fetching creators:', error);
    return NextResponse.json({ error: 'Failed to fetch creators', details: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, niche, followerCount } = body;
    
    if (!name || !niche || typeof followerCount !== 'number') {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const creator = await prisma.creator.create({
      data: {
        name,
        niche,
        followerCount,
      },
    });
    return NextResponse.json(creator, { status: 201 });
  } catch (error) {
    console.error('Error creating creator:', error);
    return NextResponse.json({ error: 'Failed to create creator' }, { status: 500 });
  }
}
