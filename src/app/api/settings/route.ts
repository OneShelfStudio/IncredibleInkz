import { NextResponse } from 'next/server';
import { getStudioSettings, saveStudioSettings } from '@/lib/store';
import { sendTransactionalEmail } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await getStudioSettings();
    return NextResponse.json({ success: true, settings });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load settings';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.action === 'test_email') {
      const settings = await getStudioSettings();
      const target = String(body.to || settings.ownerEmail || '').trim();
      const result = await sendTransactionalEmail(
        {
          to: target,
          subject: 'IncredibleInkz Email Automation Test',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #0a0a0a; color: #fafafa; padding: 24px; border-radius: 6px;">
              <p style="color: #fbbf24; font-size: 12px; font-weight: bold; text-transform: uppercase; margin: 0 0 8px 0;">IncredibleInkz Barbados</p>
              <h2 style="margin: 0 0 12px 0; color: #ffffff;">Email Automation Connected</h2>
              <p style="font-size: 14px; color: #d4d4d4; line-height: 1.6;">
                New tattoo requests, client receipts, and confirmed private studio pin emails are now active.
              </p>
            </div>
          `,
        },
        settings
      );

      return NextResponse.json({
        success: result.delivered,
        provider: result.provider,
        error: result.error,
      });
    }

    const updated = await saveStudioSettings({
      ownerEmail: body.ownerEmail,
      googleScriptWebhookUrl: body.googleScriptWebhookUrl,
      googleScriptSecret: body.googleScriptSecret,
      privateStudioPinNote: body.privateStudioPinNote,
      blockedDates: Array.isArray(body.blockedDates) ? body.blockedDates : undefined,
      blockedSlots: body.blockedSlots && typeof body.blockedSlots === 'object' ? body.blockedSlots : undefined,
    });

    return NextResponse.json({ success: true, settings: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save settings';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
