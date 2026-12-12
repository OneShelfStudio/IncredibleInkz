import { createClient } from '@sanity/client';
import fs from 'fs';
import path from 'path';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
const token = process.env.SANITY_API_TOKEN;

if (!projectId || !token) {
  console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_TOKEN');
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
});

async function main() {
  const dbPath = path.join(process.cwd(), 'data', 'incredibleinkz-db.json');
  const igPath = path.join(process.cwd(), 'src', 'data', 'instagramGallery.ts');

  // Parse gallery array from instagramGallery.ts
  const rawTs = fs.readFileSync(igPath, 'utf-8');
  const match = rawTs.match(/=\s*(\[[\s\S]*\]);/);
  const gallery = match ? JSON.parse(match[1]) : [];

  console.log(`Seeding ${gallery.length} gallery posts to Sanity (${projectId}/${dataset})...`);

  const tx = client.transaction();

  tx.createOrReplace({
    _id: 'studio-settings-main',
    _type: 'studioSettings',
    studioName: 'IncredibleInkz',
    artistName: 'Kyle Hackett',
    whatsapp: '+1 (246) 830-1830',
    instagram: 'incredibleinkz',
    location: 'Vauxhall, Christ Church, Barbados',
    hours: 'Mon - Sat: 10:00 AM - 6:00 PM',
    perApptFeeBbd: 2,
  });

  for (const post of gallery) {
    tx.createOrReplace({
      _id: post.id,
      _type: 'galleryPost',
      title: post.title,
      style: post.style,
      placement: post.placement,
      caption: post.caption,
      postedAt: post.postedAt,
      imageUrl: post.imageUrl,
      instagramUrl: post.instagramUrl,
      featured: Boolean(post.featured),
    });
  }

  await tx.commit();
  console.log('Sanity seed complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
