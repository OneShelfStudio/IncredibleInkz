import { NextResponse } from 'next/server';
import { getBookedSlotsForDate, getStudioSettings } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || '';
    const settings = await getStudioSettings();

    if (!date) {
      return NextResponse.json({
        success: true,
        blockedDates: settings.blockedDates,
      });
    }

    const { isBlockedDay, bookedTimes } = await getBookedSlotsForDate(date);
    return NextResponse.json({
      success: true,
      date,
      isBlockedDay,
      bookedTimes,
      blockedDates: settings.blockedDates,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to check availability';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
