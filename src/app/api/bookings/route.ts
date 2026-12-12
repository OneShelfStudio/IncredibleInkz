import { NextResponse } from 'next/server';
import {
  createBooking,
  findBooking,
  getAllBookings,
  getBookedSlotsForDate,
  getStudioSettings,
  updateBookingStatus,
} from '@/lib/store';
import { STUDIO_INFO } from '@/data/studioData';
import {
  sendBookingConfirmedEmail,
  sendNewBookingNotifications,
} from '@/lib/notifications';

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
    const origin = new URL(request.url).origin;
    const {
      clientName,
      phone,
      email,
      artist,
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
      status,
      artistNotes,
    } = body;

    if (!clientName || !phone) {
      return NextResponse.json(
        { error: 'Full name and WhatsApp/phone number are required.' },
        { status: 400 }
      );
    }

    // Conflict check if a specific date & time was chosen
    if (preferredDate && preferredDate !== 'Flexible' && preferredTime) {
      const { isBlockedDay, bookedTimes } = await getBookedSlotsForDate(preferredDate);
      if (isBlockedDay) {
        return NextResponse.json(
          { error: 'That date is marked unavailable by the studio. Please select another day.' },
          { status: 409 }
        );
      }
      if (bookedTimes.includes(preferredTime)) {
        return NextResponse.json(
          { error: `The ${preferredTime} slot on ${preferredDate} is already reserved. Please pick another time.` },
          { status: 409 }
        );
      }
    }

    const booking = await createBooking({
      clientName,
      phone,
      email: email || '',
      artist: artist || 'Any Available Artist',
      style: style || 'Black & Grey',
      placement: placement || 'Forearm',
      size: size || 'Medium (Palm to 6 in)',
      tattooIdea: tattooIdea || 'Custom piece consultation',
      preferredDate: preferredDate || 'Flexible',
      preferredTime: preferredTime || '1:00 PM',
      estimatedPriceBbd: Number(estimatedPriceBbd) || 0,
      depositBbd: Number(depositBbd) || 0,
      consentSigned: Boolean(consentSigned),
      consentName: consentName || clientName,
      consentSignatureDataUrl: consentSignatureDataUrl || '',
      status: status || 'pending',
      artistNotes: artistNotes || 'Submitted via IncredibleInkz booking portal.',
    });

    // Fire email notifications (non-blocking if unconfigured)
    const settings = await getStudioSettings();
    const emailResults = await sendNewBookingNotifications(booking, settings, origin);

    return NextResponse.json({
      success: true,
      booking,
      bookingRef: booking.bookingRef,
      emailResults,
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

    let confirmedEmailSent = false;
    if (status === 'confirmed') {
      const settings = await getStudioSettings();
      const res = await sendBookingConfirmedEmail(updated, settings);
      confirmedEmailSent = res.delivered;
    }

    return NextResponse.json({ success: true, booking: updated, confirmedEmailSent });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update booking';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
