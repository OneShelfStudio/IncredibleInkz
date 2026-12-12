import { NextResponse } from 'next/server';
import { createFlashDrop, getAllFlashDrops, toggleFlashDrop } from '@/lib/store';

export async function GET() {
  try {
    const flashDrops = await getAllFlashDrops();
    return NextResponse.json({ success: true, flashDrops });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load flash drops';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.title || !body.priceBbd) {
      return NextResponse.json(
        { error: 'Title and priceBbd are required.' },
        { status: 400 }
      );
    }

    const drop = await createFlashDrop({
      title: body.title,
      style: body.style || 'Fine Line',
      size: body.size || '3 in',
      priceBbd: Number(body.priceBbd),
      spotsTotal: Number(body.spotsTotal) || 3,
      spotsClaimed: 0,
      imageUrl:
        body.imageUrl ||
        'https://images.unsplash.com/photo-1611501275019-9b5cda994e8d?auto=format&fit=crop&w=800&q=80',
      active: true,
      expiresAt: body.expiresAt || '2026-12-31',
    });

    return NextResponse.json({ success: true, drop });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create flash drop';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const updated = await toggleFlashDrop(body.id, Boolean(body.active));
    if (!updated) {
      return NextResponse.json({ error: 'Flash drop not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, drop: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update flash drop';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
