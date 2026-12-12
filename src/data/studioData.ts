export type BookingStatus =
  | 'pending'
  | 'consult_scheduled'
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export interface TattooBooking {
  _id?: string;
  bookingRef: string;
  clientName: string;
  phone: string;
  email?: string;
  style: string;
  placement: string;
  size: string;
  tattooIdea: string;
  preferredDate: string;
  preferredTime: string;
  estimatedPriceBbd: number;
  depositBbd: number;
  consentSigned: boolean;
  consentName?: string;
  consentSignatureDataUrl?: string;
  status: BookingStatus;
  platformFeeBbd: number;
  feeBillable: boolean;
  artistNotes?: string;
  createdAt: string;
}

export interface GalleryPost {
  id: string;
  title: string;
  style: string;
  placement: string;
  caption: string;
  postedAt: string;
  imageUrl: string;
  instagramUrl?: string;
  featured?: boolean;
}

export interface FlashDrop {
  id: string;
  title: string;
  style: string;
  size: string;
  priceBbd: number;
  spotsTotal: number;
  spotsClaimed: number;
  imageUrl: string;
  active: boolean;
  expiresAt: string;
}

export const STUDIO_INFO = {
  name: 'IncredibleInkz',
  artist: 'Kyle Hackett',
  whatsappDisplay: '+1 (246) 830-1830',
  whatsappDigits: '12468301830',
  instagramHandle: 'incredibleinkz',
  instagramUrl: 'https://www.instagram.com/incredibleinkz/?hl=en',
  location: 'Vauxhall, Christ Church, Barbados',
  hours: 'Mon - Sat: 10:00 AM - 6:00 PM',
  perApptFeeBbd: 2,
  usdPerBbd: 0.5,
};

export const TATTOO_STYLES = [
  'Black & Grey',
  'Realism',
  'Fine Line',
  'Color',
  'Lettering',
  'Cover-Up',
  'Tribal',
] as const;

export const BODY_PLACEMENTS = [
  'Forearm',
  'Upper Arm / Bicep',
  'Full Sleeve',
  'Chest',
  'Back / Shoulder',
  'Ribs / Torso',
  'Thigh / Leg',
  'Neck / Behind Ear',
  'Hand / Wrist',
] as const;

export const SIZE_TIERS = [
  { label: 'Tiny / Micro (Under 2 in)', minBbd: 120, maxBbd: 180, depositBbd: 50, duration: '45 mins' },
  { label: 'Small (2 to 4 in)', minBbd: 180, maxBbd: 300, depositBbd: 80, duration: '1 to 1.5 hrs' },
  { label: 'Medium (Palm to 6 in)', minBbd: 320, maxBbd: 550, depositBbd: 100, duration: '2 to 3.5 hrs' },
  { label: 'Large (Half Sleeve / Calf)', minBbd: 600, maxBbd: 1100, depositBbd: 150, duration: '4 to 6 hrs' },
  { label: 'Full Day / Back or Sleeve', minBbd: 1200, maxBbd: 2200, depositBbd: 250, duration: 'Full Day' },
] as const;

export const TIME_SLOTS = [
  '10:00 AM',
  '11:30 AM',
  '1:00 PM',
  '2:30 PM',
  '4:00 PM',
  '5:30 PM',
] as const;

export const AFTERCARE_TIMELINE = [
  {
    phase: 'Day 1 (First 24 Hours)',
    title: 'Keep It Covered & Clean',
    steps: [
      'Leave the medical-grade second skin wrap on for 24 hours unless fluid pools excessively.',
      'Wash hands thoroughly with antibacterial soap before touching the wrap.',
      'After removing the wrap under lukewarm water, gently wash with fragrance-free soap and pat dry with a clean paper towel.',
    ],
  },
  {
    phase: 'Days 2 to 5',
    title: 'Light Moisture & Breathability',
    steps: [
      'Apply a thin layer of unscented healing balm or plain lotion 2 to 3 times daily.',
      'Avoid thick petroleum jelly that traps heat and blocks airflow.',
      'Wear loose, clean cotton clothing over fresh ink to prevent rubbing.',
    ],
  },
  {
    phase: 'Days 6 to 14',
    title: 'Peeling & Itch Control',
    steps: [
      'Light flaking and peeling are normal. Never pick, scratch, or peel loose skin.',
      'Keep out of ocean water, swimming pools, saunas, and direct Barbados sun.',
      'Tap lightly over itchy areas instead of scratching.',
    ],
  },
  {
    phase: 'Week 3 & Beyond',
    title: 'UV Protection for Life',
    steps: [
      'Once skin is smooth and matte, apply SPF 50+ sunscreen whenever outdoors.',
      'Book a free 30-day check-in if any line needs a minor touch-up.',
    ],
  },
];

export const STUDIO_FAQS = [
  {
    q: 'How do deposits work?',
    a: 'A deposit locks your appointment date and covers custom drawing prep. It comes directly off the final price of your tattoo.',
  },
  {
    q: 'Can I book a same-week consultation?',
    a: 'Yes. Submit your idea and preferred day in the booking form, or message Kyle directly on WhatsApp at +1 (246) 830-1830.',
  },
  {
    q: 'What should I bring to my session?',
    a: 'Bring a valid photo ID (18+ required), eat a full meal beforehand, stay hydrated, and wear clothing that gives easy access to the placement area.',
  },
  {
    q: 'Do you do cover-ups and scar work?',
    a: 'Yes. Upload or send a clear photo of the existing tattoo in natural lighting during booking so Kyle can plan saturation and flow.',
  },
];

export const SEED_FLASH_DROPS: FlashDrop[] = [
  {
    id: 'flash-1',
    title: 'Bajan Trident & Wave Micro Piece',
    style: 'Fine Line',
    size: '2.5 in',
    priceBbd: 160,
    spotsTotal: 4,
    spotsClaimed: 2,
    imageUrl: 'https://images.unsplash.com/photo-1611501275019-9b5cda994e8d?auto=format&fit=crop&w=800&q=80',
    active: true,
    expiresAt: '2026-12-31',
  },
  {
    id: 'flash-2',
    title: 'Black & Grey Rose Dagger',
    style: 'Black & Grey',
    size: '4.5 in',
    priceBbd: 260,
    spotsTotal: 2,
    spotsClaimed: 1,
    imageUrl: 'https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?auto=format&fit=crop&w=800&q=80',
    active: true,
    expiresAt: '2026-12-31',
  },
  {
    id: 'flash-3',
    title: 'Chicano Script Custom Word',
    style: 'Lettering',
    size: 'Up to 5 in',
    priceBbd: 200,
    spotsTotal: 5,
    spotsClaimed: 2,
    imageUrl: 'https://images.unsplash.com/photo-1568515045052-f9a854d70bfd?auto=format&fit=crop&w=800&q=80',
    active: true,
    expiresAt: '2026-12-31',
  },
];

export const SEED_BOOKINGS: TattooBooking[] = [
  {
    bookingRef: 'INC-2041',
    clientName: 'Marcus Hall',
    phone: '+1 (246) 555-0142',
    email: 'marcus.h@example.com',
    style: 'Realism',
    placement: 'Forearm',
    size: 'Medium (Palm to 6 in)',
    tattooIdea: 'Black and grey lion portrait with compass and Roman numerals below.',
    preferredDate: '2026-12-16',
    preferredTime: '1:00 PM',
    estimatedPriceBbd: 480,
    depositBbd: 100,
    consentSigned: true,
    consentName: 'Marcus Hall',
    status: 'confirmed',
    platformFeeBbd: 2,
    feeBillable: true,
    artistNotes: 'Deposit confirmed. Reference approved.',
    createdAt: '2026-12-10T14:20:00.000Z',
  },
  {
    bookingRef: 'INC-2042',
    clientName: 'Tasha Springer',
    phone: '+1 (246) 555-0198',
    email: 'tasha.s@example.com',
    style: 'Fine Line',
    placement: 'Ribs / Torso',
    size: 'Small (2 to 4 in)',
    tattooIdea: 'Delicate hibiscus branch with coordinates in fine line.',
    preferredDate: '2026-12-18',
    preferredTime: '11:30 AM',
    estimatedPriceBbd: 240,
    depositBbd: 80,
    consentSigned: true,
    consentName: 'Tasha Springer',
    status: 'completed',
    platformFeeBbd: 2,
    feeBillable: true,
    artistNotes: 'Session completed cleanly. Aftercare pack provided.',
    createdAt: '2026-12-08T10:15:00.000Z',
  },
  {
    bookingRef: 'INC-2043',
    clientName: 'Devon Alleyne',
    phone: '+1 (246) 555-0177',
    email: 'devon.a@example.com',
    style: 'Cover-Up',
    placement: 'Upper Arm / Bicep',
    size: 'Large (Half Sleeve / Calf)',
    tattooIdea: 'Cover old faded lettering on bicep with dark samurai mask and smoke.',
    preferredDate: '2026-12-20',
    preferredTime: '2:30 PM',
    estimatedPriceBbd: 780,
    depositBbd: 150,
    consentSigned: true,
    consentName: 'Devon Alleyne',
    status: 'pending',
    platformFeeBbd: 2,
    feeBillable: false,
    artistNotes: 'Awaiting photo of existing piece in daylight.',
    createdAt: '2026-12-11T19:05:00.000Z',
  },
];
