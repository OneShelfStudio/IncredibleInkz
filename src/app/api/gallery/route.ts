import { NextResponse } from 'next/server';
import { addGalleryPost, getAllGalleryPosts } from '@/lib/store';

export async function GET() {
  try {
    const posts = await getAllGalleryPosts();
    return NextResponse.json({ success: true, posts });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load gallery';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.title || !body.imageUrl) {
      return NextResponse.json(
        { error: 'Title and imageUrl are required.' },
        { status: 400 }
      );
    }

    const post = await addGalleryPost({
      title: body.title,
      style: body.style || 'Black & Grey',
      placement: body.placement || 'Custom',
      caption: body.caption || '',
      postedAt: body.postedAt || new Date().toISOString().slice(0, 10),
      imageUrl: body.imageUrl,
      instagramUrl: body.instagramUrl || 'https://www.instagram.com/incredibleinkz/',
      featured: Boolean(body.featured),
    });

    return NextResponse.json({ success: true, post });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to add gallery post';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
