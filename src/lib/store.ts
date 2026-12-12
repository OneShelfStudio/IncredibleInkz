import fs from 'fs';
import path from 'path';
import { adminClient, isSanityConfigured } from '@/sanity/lib/client';
import {
  BookingStatus,
  FlashDrop,
  GalleryPost,
  SEED_BOOKINGS,
  SEED_FLASH_DROPS,
  STUDIO_INFO,
  TattooBooking,
} from '@/data/studioData';
import { INSTAGRAM_GALLERY_SEED } from '@/data/instagramGallery';

export interface StudioSettingsConfig {
  ownerEmail: string;
  googleScriptWebhookUrl: string;
  googleScriptSecret: string;
  privateStudioPinNote: string;
  blockedDates: string[];
  blockedSlots?: Record<string, string[]>;
}

interface LocalDatabase {
  bookings: TattooBooking[];
  gallery: GalleryPost[];
  flashDrops: FlashDrop[];
  settings?: StudioSettingsConfig;
}

const DEFAULT_SETTINGS: StudioSettingsConfig = {
  ownerEmail: process.env.OWNER_NOTIFICATION_EMAIL || '',
  googleScriptWebhookUrl: process.env.GOOGLE_SCRIPT_EMAIL_WEBHOOK_URL || '',
  googleScriptSecret: process.env.GOOGLE_SCRIPT_EMAIL_SECRET || 'incredibleinkz_mail_2026',
  privateStudioPinNote:
    'Vauxhall, Christ Church (Private Home Studio). Exact Google Maps pin and gate instructions are shared via WhatsApp (+1 246 830-1830) on the morning of your confirmed session.',
  blockedDates: [],
  blockedSlots: {},
};

const DB_PATH = path.join(process.cwd(), 'data', 'incredibleinkz-db.json');

function ensureDb(): LocalDatabase {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as LocalDatabase;
      return {
        bookings: parsed.bookings ?? SEED_BOOKINGS,
        gallery: parsed.gallery ?? INSTAGRAM_GALLERY_SEED,
        flashDrops: parsed.flashDrops ?? SEED_FLASH_DROPS,
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      };
    }
  } catch (err) {
    console.warn('Could not read local DB, using seed:', err);
  }

  const initial: LocalDatabase = {
    bookings: [...SEED_BOOKINGS],
    gallery: [...INSTAGRAM_GALLERY_SEED],
    flashDrops: [...SEED_FLASH_DROPS],
    settings: { ...DEFAULT_SETTINGS },
  };
  saveDb(initial);
  return initial;
}

function saveDb(db: LocalDatabase) {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    // On read-only serverless filesystems (e.g. Vercel without Sanity), fail gracefully
    console.warn('Local DB write skipped:', err);
  }
}

export async function getAllBookings(): Promise<TattooBooking[]> {
  if (isSanityConfigured && process.env.SANITY_API_TOKEN) {
    try {
      const docs = await adminClient.fetch<TattooBooking[]>(
        `*[_type == "booking"] | order(createdAt desc)`
      );
      if (docs && docs.length > 0) return docs;
    } catch (err) {
      console.warn('Sanity getAllBookings fallback:', err);
    }
  }
  return ensureDb().bookings.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function findBooking(query: string): Promise<TattooBooking | null> {
  const cleanRef = query.trim().toUpperCase();
  const cleanPhone = query.replace(/\D/g, '');
  const bookings = await getAllBookings();

  return (
    bookings.find(
      (b) =>
        b.bookingRef.toUpperCase() === cleanRef ||
        (cleanPhone.length >= 4 && b.phone.replace(/\D/g, '').includes(cleanPhone))
    ) ?? null
  );
}

export async function createBooking(
  input: Omit<TattooBooking, 'bookingRef' | 'status' | 'platformFeeBbd' | 'feeBillable' | 'createdAt'> & {
    status?: BookingStatus;
  }
): Promise<TattooBooking> {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const initialStatus: BookingStatus = input.status || 'pending';
  const feeBillable = initialStatus === 'confirmed' || initialStatus === 'completed';
  const booking: TattooBooking = {
    ...input,
    bookingRef: `INC-${randomNum}`,
    status: initialStatus,
    platformFeeBbd: STUDIO_INFO.perApptFeeBbd,
    feeBillable,
    createdAt: new Date().toISOString(),
  };

  if (isSanityConfigured && process.env.SANITY_API_TOKEN) {
    try {
      await adminClient.create({
        _type: 'booking',
        ...booking,
      });
    } catch (err) {
      console.warn('Sanity createBooking fallback:', err);
    }
  }

  const db = ensureDb();
  db.bookings.unshift(booking);
  saveDb(db);
  return booking;
}

export async function updateBookingStatus(
  bookingRef: string,
  updates: { status?: BookingStatus; artistNotes?: string; estimatedPriceBbd?: number }
): Promise<TattooBooking | null> {
  const db = ensureDb();
  const idx = db.bookings.findIndex(
    (b) => b.bookingRef.toUpperCase() === bookingRef.toUpperCase()
  );

  let updated: TattooBooking | null = null;
  if (idx !== -1) {
    const nextStatus = updates.status ?? db.bookings[idx].status;
    const feeBillable = nextStatus === 'confirmed' || nextStatus === 'completed';
    updated = {
      ...db.bookings[idx],
      ...updates,
      status: nextStatus,
      feeBillable,
    };
    db.bookings[idx] = updated;
    saveDb(db);
  }

  if (isSanityConfigured && process.env.SANITY_API_TOKEN) {
    try {
      const existing = await adminClient.fetch<{ _id: string; status: BookingStatus } | null>(
        `*[_type == "booking" && bookingRef == $ref][0]{_id, status}`,
        { ref: bookingRef.toUpperCase() }
      );
      if (existing?._id) {
        const nextStatus = updates.status ?? existing.status;
        const feeBillable = nextStatus === 'confirmed' || nextStatus === 'completed';
        const patched = await adminClient
          .patch(existing._id)
          .set({
            ...updates,
            status: nextStatus,
            feeBillable,
          })
          .commit();
        return patched as unknown as TattooBooking;
      }
    } catch (err) {
      console.warn('Sanity updateBookingStatus warning:', err);
    }
  }

  return updated;
}

export async function getAllGalleryPosts(): Promise<GalleryPost[]> {
  if (isSanityConfigured && process.env.SANITY_API_TOKEN) {
    try {
      const docs = await adminClient.fetch<GalleryPost[]>(
        `*[_type == "galleryPost"] | order(postedAt desc){
          "id": _id,
          title,
          style,
          placement,
          caption,
          postedAt,
          "imageUrl": coalesce(imageUrl, image.asset->url),
          instagramUrl,
          featured
        }`
      );
      if (docs && docs.length > 0) return docs;
    } catch (err) {
      console.warn('Sanity getAllGalleryPosts fallback:', err);
    }
  }
  return ensureDb().gallery.sort(
    (a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime()
  );
}

export async function addGalleryPost(post: Omit<GalleryPost, 'id'>): Promise<GalleryPost> {
  const newPost: GalleryPost = {
    ...post,
    id: `gal-${Date.now()}`,
  };

  if (isSanityConfigured && process.env.SANITY_API_TOKEN) {
    try {
      await adminClient.create({
        _type: 'galleryPost',
        ...post,
      });
    } catch (err) {
      console.warn('Sanity addGalleryPost warning:', err);
    }
  }

  const db = ensureDb();
  db.gallery.unshift(newPost);
  saveDb(db);
  return newPost;
}

export async function getAllFlashDrops(): Promise<FlashDrop[]> {
  if (isSanityConfigured && process.env.SANITY_API_TOKEN) {
    try {
      const docs = await adminClient.fetch<FlashDrop[]>(
        `*[_type == "flashDrop"] | order(_createdAt desc){
          "id": _id,
          title,
          style,
          size,
          priceBbd,
          spotsTotal,
          spotsClaimed,
          "imageUrl": coalesce(imageUrl, image.asset->url),
          active,
          expiresAt
        }`
      );
      if (docs && docs.length > 0) return docs;
    } catch (err) {
      console.warn('Sanity getAllFlashDrops fallback:', err);
    }
  }
  return ensureDb().flashDrops;
}

export async function toggleFlashDrop(id: string, active: boolean): Promise<FlashDrop | null> {
  const db = ensureDb();
  const idx = db.flashDrops.findIndex((f) => f.id === id);
  if (idx !== -1) {
    db.flashDrops[idx] = { ...db.flashDrops[idx], active };
    saveDb(db);
    return db.flashDrops[idx];
  }
  return null;
}

export async function createFlashDrop(drop: Omit<FlashDrop, 'id'>): Promise<FlashDrop> {
  const newDrop: FlashDrop = { ...drop, id: `flash-${Date.now()}` };
  if (isSanityConfigured && process.env.SANITY_API_TOKEN) {
    try {
      await adminClient.create({ _type: 'flashDrop', ...drop });
    } catch (err) {
      console.warn('Sanity createFlashDrop warning:', err);
    }
  }
  const db = ensureDb();
  db.flashDrops.unshift(newDrop);
  saveDb(db);
  return newDrop;
}

export async function getStudioSettings(): Promise<StudioSettingsConfig> {
  if (isSanityConfigured && process.env.SANITY_API_TOKEN) {
    try {
      const doc = await adminClient.fetch<Partial<StudioSettingsConfig> | null>(
        `*[_type == "studioSettings" && _id == "studio-settings-main"][0]`
      );
      if (doc) {
        return {
          ownerEmail: doc.ownerEmail ?? DEFAULT_SETTINGS.ownerEmail,
          googleScriptWebhookUrl:
            doc.googleScriptWebhookUrl ?? DEFAULT_SETTINGS.googleScriptWebhookUrl,
          googleScriptSecret:
            doc.googleScriptSecret ?? DEFAULT_SETTINGS.googleScriptSecret,
          privateStudioPinNote:
            doc.privateStudioPinNote ?? DEFAULT_SETTINGS.privateStudioPinNote,
          blockedDates: Array.isArray(doc.blockedDates)
            ? doc.blockedDates
            : DEFAULT_SETTINGS.blockedDates,
          blockedSlots: doc.blockedSlots ?? DEFAULT_SETTINGS.blockedSlots,
        };
      }
    } catch (err) {
      console.warn('Sanity getStudioSettings fallback:', err);
    }
  }
  return ensureDb().settings ?? DEFAULT_SETTINGS;
}

export async function saveStudioSettings(
  updates: Partial<StudioSettingsConfig>
): Promise<StudioSettingsConfig> {
  const current = await getStudioSettings();
  const next: StudioSettingsConfig = { ...current, ...updates };

  if (isSanityConfigured && process.env.SANITY_API_TOKEN) {
    try {
      await adminClient
        .patch('studio-settings-main')
        .set(next)
        .commit();
    } catch (err) {
      console.warn('Sanity saveStudioSettings warning:', err);
    }
  }

  const db = ensureDb();
  db.settings = next;
  saveDb(db);
  return next;
}

export async function getBookedSlotsForDate(dateStr: string): Promise<{
  isBlockedDay: boolean;
  bookedTimes: string[];
}> {
  const [bookings, settings] = await Promise.all([
    getAllBookings(),
    getStudioSettings(),
  ]);

  const isBlockedDay = settings.blockedDates.includes(dateStr);
  const manuallyBlockedSlots = settings.blockedSlots?.[dateStr] || [];
  const activeStatuses = new Set(['pending', 'consult_scheduled', 'confirmed']);
  const bookedTimes = bookings
    .filter((b) => b.preferredDate === dateStr && activeStatuses.has(b.status))
    .map((b) => b.preferredTime);

  const unavailableTimes = Array.from(new Set([...bookedTimes, ...manuallyBlockedSlots]));

  return { isBlockedDay, bookedTimes: unavailableTimes };
}
