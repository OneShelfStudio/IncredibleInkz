import { STUDIO_INFO, TattooBooking } from '@/data/studioData';
import { buildGoogleCalendarUrl } from './calendarSync';

export interface EmailConfig {
  ownerEmail: string;
  googleScriptWebhookUrl: string;
  googleScriptSecret: string;
  privateStudioPinNote: string;
}

export interface EmailResult {
  delivered: boolean;
  provider: string;
  error?: string;
}

export async function sendTransactionalEmail(
  opts: {
    to: string;
    subject: string;
    html: string;
    replyTo?: string;
  },
  cfg: EmailConfig
): Promise<EmailResult> {
  const to = (opts.to || '').trim();
  if (!to || !to.includes('@')) {
    return { delivered: false, provider: 'none', error: 'No valid recipient email.' };
  }

  const relayUrl = (
    process.env.GOOGLE_SCRIPT_EMAIL_WEBHOOK_URL ||
    cfg.googleScriptWebhookUrl ||
    ''
  ).trim();
  const relaySecret = (
    process.env.GOOGLE_SCRIPT_EMAIL_SECRET ||
    cfg.googleScriptSecret ||
    'incredibleinkz_mail_2026'
  ).trim();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();

  // 1. Primary: Google Apps Script Gmail Relay
  if (relayUrl) {
    try {
      const resp = await fetch(relayUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        redirect: 'follow',
        body: JSON.stringify({
          secret: relaySecret,
          to,
          subject: opts.subject,
          html: opts.html,
          senderName: `${STUDIO_INFO.name} Barbados`,
          replyTo: opts.replyTo || cfg.ownerEmail,
        }),
      });
      if (resp.ok) {
        return { delivered: true, provider: 'google_apps_script' };
      }
    } catch (err) {
      console.warn('Google Script relay error:', err);
    }
  }

  // 2. Fallback: Resend API
  if (resendKey) {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || `${STUDIO_INFO.name} <onboarding@resend.dev>`,
          to: [to],
          subject: opts.subject,
          html: opts.html,
          reply_to: opts.replyTo || cfg.ownerEmail,
        }),
      });
      if (resp.ok) {
        return { delivered: true, provider: 'resend' };
      }
      const text = await resp.text();
      return { delivered: false, provider: 'resend', error: text };
    } catch (err) {
      return {
        delivered: false,
        provider: 'resend',
        error: err instanceof Error ? err.message : 'Resend request failed',
      };
    }
  }

  return {
    delivered: false,
    provider: 'unconfigured',
    error: 'Configure Google Apps Script Webhook URL or RESEND_API_KEY in Studio Settings.',
  };
}

export async function sendNewBookingNotifications(
  booking: TattooBooking,
  cfg: EmailConfig,
  siteOrigin: string
) {
  const gcalUrl = buildGoogleCalendarUrl(booking);
  const trackUrl = `${siteOrigin}/#booking`;

  const results = {
    owner: { delivered: false, provider: 'none' } as EmailResult,
    client: { delivered: false, provider: 'none' } as EmailResult,
  };

  if (cfg.ownerEmail && cfg.ownerEmail.includes('@')) {
    results.owner = await sendTransactionalEmail(
      {
        to: cfg.ownerEmail,
        subject: `New Tattoo Request ${booking.bookingRef}: ${booking.clientName} (${booking.preferredDate})`,
        replyTo: booking.email || undefined,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #fafafa; padding: 24px; border-radius: 6px; border: 1px solid #262626;">
            <p style="color: #fbbf24; font-size: 12px; font-weight: bold; text-transform: uppercase; margin: 0 0 8px 0;">New IncredibleInkz Booking</p>
            <h2 style="margin: 0 0 16px 0; color: #ffffff;">${booking.bookingRef} - ${booking.clientName}</h2>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px; color: #d4d4d4;">
              <tr><td style="padding: 6px 0; color: #a3a3a3;">Phone / WhatsApp:</td><td style="padding: 6px 0;">${booking.phone}</td></tr>
              <tr><td style="padding: 6px 0; color: #a3a3a3;">Requested Slot:</td><td style="padding: 6px 0;">${booking.preferredDate} at ${booking.preferredTime}</td></tr>
              <tr><td style="padding: 6px 0; color: #a3a3a3;">Style & Placement:</td><td style="padding: 6px 0;">${booking.style} / ${booking.placement}</td></tr>
              <tr><td style="padding: 6px 0; color: #a3a3a3;">Size Tier:</td><td style="padding: 6px 0;">${booking.size}</td></tr>
              <tr><td style="padding: 6px 0; color: #a3a3a3;">Estimated Quote:</td><td style="padding: 6px 0;">$${booking.estimatedPriceBbd} BBD (Deposit: $${booking.depositBbd} BBD)</td></tr>
            </table>
            <p style="margin: 16px 0; padding: 12px; background: #171717; border-left: 3px solid #fbbf24; font-size: 14px;">${booking.tattooIdea}</p>
            <div style="margin-top: 20px;">
              <a href="${siteOrigin}/admin" style="display: inline-block; background: #fbbf24; color: #0a0a0a; padding: 10px 18px; font-weight: bold; text-decoration: none; border-radius: 4px; font-size: 13px; margin-right: 10px;">Open Admin Console</a>
              <a href="${gcalUrl}" style="display: inline-block; background: #262626; color: #ffffff; padding: 10px 18px; font-weight: bold; text-decoration: none; border-radius: 4px; font-size: 13px;">Add to Google Calendar</a>
            </div>
          </div>
        `,
      },
      cfg
    );
  }

  if (booking.email && booking.email.includes('@')) {
    results.client = await sendTransactionalEmail(
      {
        to: booking.email,
        subject: `IncredibleInkz Request Received (${booking.bookingRef})`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #fafafa; padding: 24px; border-radius: 6px; border: 1px solid #262626;">
            <p style="color: #fbbf24; font-size: 12px; font-weight: bold; text-transform: uppercase; margin: 0 0 8px 0;">IncredibleInkz Barbados</p>
            <h2 style="margin: 0 0 12px 0; color: #ffffff;">We received your request, ${booking.clientName}</h2>
            <p style="font-size: 14px; color: #d4d4d4; line-height: 1.6;">
              Your reference code is <strong style="color: #fbbf24;">${booking.bookingRef}</strong>. Our studio team will review your idea and follow up to confirm your consultation and $${booking.depositBbd} BBD deposit.
            </p>
            <p style="font-size: 13px; color: #a3a3a3; line-height: 1.6;">
              Requested Slot: ${booking.preferredDate} at ${booking.preferredTime}<br/>
              Private Studio Policy: Appointments only, 18+ photo ID required, no extra guests allowed. Exact studio directions are sent once your deposit is confirmed.
            </p>
            <div style="margin-top: 20px;">
              <a href="${trackUrl}" style="display: inline-block; background: #fbbf24; color: #0a0a0a; padding: 10px 18px; font-weight: bold; text-decoration: none; border-radius: 4px; font-size: 13px;">Track Booking Status</a>
            </div>
          </div>
        `,
      },
      cfg
    );
  }

  return results;
}

export async function sendBookingConfirmedEmail(
  booking: TattooBooking,
  cfg: EmailConfig
) {
  if (!booking.email || !booking.email.includes('@')) {
    return { delivered: false, provider: 'none', error: 'Client has no email on file.' };
  }

  const gcalUrl = buildGoogleCalendarUrl(booking, cfg.privateStudioPinNote);

  return sendTransactionalEmail(
    {
      to: booking.email,
      subject: `Confirmed: Your IncredibleInkz Appointment (${booking.bookingRef})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #fafafa; padding: 24px; border-radius: 6px; border: 1px solid #262626;">
          <p style="color: #34d399; font-size: 12px; font-weight: bold; text-transform: uppercase; margin: 0 0 8px 0;">Appointment Confirmed</p>
          <h2 style="margin: 0 0 12px 0; color: #ffffff;">See you on ${booking.preferredDate} at ${booking.preferredTime}</h2>
          <p style="font-size: 14px; color: #d4d4d4; line-height: 1.6;">
            Reference: <strong style="color: #fbbf24;">${booking.bookingRef}</strong><br/>
            Piece: ${booking.style} (${booking.placement})<br/>
            Estimated Quote: $${booking.estimatedPriceBbd} BBD
          </p>
          <div style="margin: 16px 0; padding: 14px; background: #171717; border-left: 3px solid #34d399;">
            <div style="font-size: 12px; text-transform: uppercase; color: #34d399; font-weight: bold; margin-bottom: 4px;">Private Studio Location &amp; Arrival</div>
            <div style="font-size: 14px; color: #ffffff;">${cfg.privateStudioPinNote}</div>
            <div style="font-size: 12px; color: #a3a3a3; margin-top: 8px;">Reminders: Bring valid 18+ photo ID, eat beforehand, and arrive alone (no extra guests).</div>
          </div>
          <div style="margin-top: 20px;">
            <a href="${gcalUrl}" style="display: inline-block; background: #fbbf24; color: #0a0a0a; padding: 10px 18px; font-weight: bold; text-decoration: none; border-radius: 4px; font-size: 13px;">Add to Google Calendar</a>
          </div>
        </div>
      `,
    },
    cfg
  );
}
