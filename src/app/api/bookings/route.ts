import { NextResponse } from 'next/server';
import {
  createBooking,
  findBooking,
  getAllBookings,
  updateBookingStatus,
} from '@/lib/store';
import { STUDIO_INFO } from '@/data/studioData';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ref = searchParams.get('ref') || searchParams.get('phone');

    if (ref) {
      const booking = await findBooking(ref);
      if (!booking) {
        return NextResponse.json(
          { error: 'No booking found for that reference code or phone number.' },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, booking });
    }

    const bookings = await getAllBookings();
    const billableCount = bookings.filter((b) => b.feeBillable).length;
    const totalFeeDueBbd = billableCount * STUDIO_INFO.perApptFeeBbd;

    return NextResponse.json({
      success: true,
      bookings,
      ledger: {
        perApptFeeBbd: STUDIO_INFO.perApptFeeBbd,
        billableCount,
        totalFeeDueBbd,
        totalBookings: bookings.length,
        confirmedCount: bookings.filter((b) => b.status === 'confirmed').length,
        completedCount: bookings.filter((b) => b.status === 'completed').length,
        pendingCount: bookings.filter((b) => b.status === 'pending').length,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch bookings';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      clientName,
      phone,
      email,
      style,
      placement,
      size,
      tattooIdea,
      preferredDate,
      preferredTime,
      estimatedPriceBbd,
      depositBbd,
      consentSigned,
      consentName,
      consentSignatureDataUrl,
    } = body;

    if (!clientName || !phone) {
      return NextResponse.json(
        { error: 'Full name and WhatsApp/phone number are required.' },
        { status: 400 }
      );
    }

    const booking = await createBooking({
      clientName,
      phone,
      email: email || '',
      style: style || 'Black & Grey',
      placement: placement || 'Forearm',
      size: size || 'Medium (Palm to 6 in)',
      tattooIdea: tattooIdea || 'Custom piece consultation',
      preferredDate: preferredDate || 'Flexible',
      preferredTime: preferredTime || '1:00 PM',
      estimatedPriceBbd: Number(estimatedPriceBbd) || 320,
      depositBbd: Number(depositBbd) || 100,
      consentSigned: Boolean(consentSigned),
      consentName: consentName || clientName,
      consentSignatureDataUrl: consentSignatureDataUrl || '',
      artistNotes: 'Submitted via IncredibleInkz booking portal.',
    });

    return NextResponse.json({
      success: true,
      booking,
      bookingRef: booking.bookingRef,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create booking';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { bookingRef, status, artistNotes, estimatedPriceBbd } = body;

    if (!bookingRef) {
      return NextResponse.json({ error: 'bookingRef is required.' }, { status: 400 });
    }

    const updated = await updateBookingStatus(bookingRef, {
      status,
      artistNotes,
      estimatedPriceBbd,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Booking not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, booking: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update booking';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
