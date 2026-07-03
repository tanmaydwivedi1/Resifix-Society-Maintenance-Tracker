import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { sendEmail } from '@/lib/email';
import { z } from 'zod';

const noticeSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long'),
  content: z.string().min(5, 'Content must be at least 5 characters long'),
  pinned: z.boolean().optional().default(false),
  important: z.boolean().optional().default(false),
});

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const notices = await prisma.notice.findMany({
      orderBy: [
        { pinned: 'desc' },
        { createdAt: 'desc' },
      ],
      include: {
        admin: {
          select: { name: true, email: true },
        },
      },
    });

    return NextResponse.json({ notices });
  } catch (error) {
    console.error('Fetch notices error:', error);
    return NextResponse.json({ error: 'Failed to fetch notices' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const result = noticeSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { title, content, pinned, important } = result.data;

    const notice = await prisma.notice.create({
      data: {
        title,
        content,
        pinned,
        important,
        adminId: user.userId,
      },
    });

    // If important, notify all residents via email
    if (important) {
      // Run email sending asynchronously so we don't block the request
      (async () => {
        try {
          const residents = await prisma.user.findMany({
            where: { role: 'RESIDENT' },
            select: { email: true, name: true },
          });

          for (const resident of residents) {
            const emailHtml = `
              <div style="font-family: sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
                <div style="background-color: #ef4444; color: white; padding: 15px; border-top-left-radius: 8px; border-top-right-radius: 8px; font-weight: bold; font-size: 18px;">
                  ⚠️ IMPORTANT NOTICE BOARD ANNOUNCEMENT
                </div>
                <div style="padding: 20px;">
                  <p>Hello <strong>${resident.name}</strong>,</p>
                  <p>A high-importance announcement was just posted to the Notice Board:</p>
                  <div style="background-color: #f8fafc; border-left: 4px solid #ef4444; padding: 15px; margin: 15px 0; border-radius: 4px;">
                    <h3 style="margin-top: 0; color: #1e293b;">${title}</h3>
                    <p style="white-space: pre-wrap; color: #475569; font-size: 14px; line-height: 1.6;">${content}</p>
                  </div>
                  <p>Please log in to your dashboard to review this and other community updates.</p>
                </div>
                <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
                <p style="font-size: 11px; color: #94a3b8; text-align: center;">This is an automated notification from your Apartment Society Maintenance Tracker. Please do not reply.</p>
              </div>
            `;
            await sendEmail({
              to: resident.email,
              subject: `Important Notice: ${title}`,
              html: emailHtml,
            });
          }
        } catch (emailErr) {
          console.error('Failed to dispatch notifications for important notice:', emailErr);
        }
      })();
    }

    return NextResponse.json({ notice }, { status: 201 });
  } catch (error) {
    console.error('Create notice error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
