import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const creatorId = searchParams.get('creatorId');

    const where: any = {};
    if (status) where.status = status;
    if (creatorId) where.creatorId = creatorId;

    const deals = await prisma.deal.findMany({
      where,
      include: {
        creator: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return NextResponse.json(deals);
  } catch (error) {
    console.error('Error fetching deals:', error);
    return NextResponse.json({ error: 'Failed to fetch deals' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { brandName, dealValue, status, creatorId, notes } = body;
    
    if (!brandName || typeof dealValue !== 'number' || !creatorId) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const deal = await prisma.deal.create({
      data: {
        brandName,
        dealValue,
        status: status || 'Pending',
        notes,
        creatorId,
      },
    });
    return NextResponse.json(deal, { status: 201 });
  } catch (error) {
    console.error('Error creating deal:', error);
    return NextResponse.json({ error: 'Failed to create deal' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, status } = body;
    
    if (!id || !status) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const deal = await prisma.deal.update({
      where: { id },
      data: { status },
    });
    return NextResponse.json(deal, { status: 200 });
  } catch (error) {
    console.error('Error updating deal:', error);
    return NextResponse.json({ error: 'Failed to update deal' }, { status: 500 });
  }
}
