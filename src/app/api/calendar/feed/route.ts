import { NextResponse } from 'next/server';
import { getAllBookings, getStudioSettings } from '@/lib/store';
import { generateIcalFeed } from '@/lib/calendarSync';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    if (key && key !== '1830') {
      return new NextResponse('Unauthorized calendar feed', { status: 401 });
    }

    const [bookings, settings] = await Promise.all([
      getAllBookings(),
      getStudioSettings(),
    ]);

    const ics = generateIcalFeed(bookings, settings.privateStudioPinNote);
    return new NextResponse(ics, {
      status: 200,
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': 'attachment; filename="incredibleinkz-schedule.ics"',
        'Cache-Control': 'no-cache, no-store, max-age=0, must-revalidate',
      },
    });
  } catch {
    return new NextResponse('Calendar feed error', { status: 500 });
  }
}
