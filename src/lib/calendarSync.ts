import { TattooBooking } from '@/data/studioData';

function toIcalDate(dateStr: string, timeStr: string, addMinutes = 0): string {
  // Parse YYYY-MM-DD and e.g. "1:00 PM" in Barbados AST (UTC-4)
  const baseDate = dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? dateStr
    : new Date().toISOString().slice(0, 10);

  let hours = 10;
  let minutes = 0;
  const match = (timeStr || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (match) {
    hours = parseInt(match[1], 10);
    minutes = parseInt(match[2], 10);
    const ampm = match[3].toUpperCase();
    if (ampm === 'PM' && hours !== 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;
  }

  // Barbados is UTC-4 year-round
  const [y, m, d] = baseDate.split('-').map(Number);
  const utcMs = Date.UTC(y, m - 1, d, hours + 4, minutes + addMinutes, 0);
  const dt = new Date(utcMs);
  return dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function buildGoogleCalendarUrl(
  booking: TattooBooking,
  studioLocation = 'Vauxhall, Christ Church, Barbados (Private Studio)'
): string {
  const start = toIcalDate(booking.preferredDate, booking.preferredTime, 0);
  const end = toIcalDate(booking.preferredDate, booking.preferredTime, 90);
  const title = `IncredibleInkz: ${booking.clientName} (${booking.style})`;

  const details = [
    `Ref: ${booking.bookingRef}`,
    `Client: ${booking.clientName}`,
    `Phone: ${booking.phone}`,
    booking.email ? `Email: ${booking.email}` : null,
    `Style: ${booking.style} | Placement: ${booking.placement}`,
    `Size: ${booking.size}`,
    `Quote: $${booking.estimatedPriceBbd} BBD (Deposit: $${booking.depositBbd} BBD)`,
    `Idea: ${booking.tattooIdea}`,
  ]
    .filter(Boolean)
    .join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${end}`,
    details,
    location: studioLocation,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function generateIcalFeed(
  bookings: TattooBooking[],
  studioLocation = 'Vauxhall, Christ Church, Barbados'
): string {
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const events = bookings
    .filter((b) => b.status !== 'cancelled' && b.status !== 'no_show')
    .map((b) => {
      const start = toIcalDate(b.preferredDate, b.preferredTime, 0);
      const end = toIcalDate(b.preferredDate, b.preferredTime, 90);
      const summary = `${b.bookingRef}: ${b.clientName} (${b.style})`;
      const description = [
        `Status: ${b.status.toUpperCase()}`,
        `Phone: ${b.phone}`,
        `Placement: ${b.placement}`,
        `Size: ${b.size}`,
        `Quote: $${b.estimatedPriceBbd} BBD`,
        `Idea: ${b.tattooIdea}`,
      ]
        .join('\\n')
        .replace(/,/g, '\\,');

      return [
        'BEGIN:VEVENT',
        `UID:${b.bookingRef}@incredibleinkz.bb`,
        `DTSTAMP:${now}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
        `SUMMARY:${summary}`,
        `LOCATION:${studioLocation.replace(/,/g, '\\,')}`,
        `DESCRIPTION:${description}`,
        'END:VEVENT',
      ].join('\r\n');
    });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//IncredibleInkz//Studio Calendar//EN',
    'X-WR-CALNAME:IncredibleInkz Appointments',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}
