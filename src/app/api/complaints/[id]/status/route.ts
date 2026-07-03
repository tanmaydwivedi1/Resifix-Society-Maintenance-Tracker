import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { sendEmail } from '@/lib/email';
import { z } from 'zod';

const statusSchema = z.object({
  status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED']),
  note: z.string().optional().nullable(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const result = statusSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { status: newStatus, note } = result.data;

    // Fetch complaint
    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        resident: { select: { name: true, email: true } },
      },
    });

    if (!complaint) {
      return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
    }

    // Closed check: If complaint is already resolved, don't allow further edits
    if (complaint.status === 'RESOLVED') {
      return NextResponse.json(
        { error: 'Resolved complaints are locked and cannot be updated' },
        { status: 400 }
      );
    }

    const oldStatus = complaint.status;
    const resolvedAt = newStatus === 'RESOLVED' ? new Date() : null;

    // Update complaint and add history record in a transaction
    const updatedComplaint = await prisma.$transaction(async (tx) => {
      const updated = await tx.complaint.update({
        where: { id },
        data: {
          status: newStatus,
          resolvedAt,
          overdue: newStatus === 'RESOLVED' ? false : complaint.overdue, // clear overdue flag if resolved
        },
      });

      await tx.complaintHistory.create({
        data: {
          complaintId: id,
          oldStatus,
          newStatus,
          changedById: user.userId,
          note: note || `Status updated from ${oldStatus} to ${newStatus}.`,
        },
      });

      return updated;
    });

    // Send email to resident asynchronously
    (async () => {
      try {
        const emailHtml = `
          <div style="font-family: sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <div style="background-color: #3b82f6; color: white; padding: 15px; border-top-left-radius: 8px; border-top-right-radius: 8px; font-weight: bold; font-size: 18px;">
              🔔 Complaint Status Update
            </div>
            <div style="padding: 20px;">
              <p>Hello <strong>${complaint.resident.name}</strong>,</p>
              <p>The status of your maintenance complaint has been updated by the administration:</p>
              <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
                <tr>
                  <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; width: 130px; background-color: #f8fafc;">Complaint ID:</td>
                  <td style="padding: 10px; border: 1px solid #e2e8f0; font-family: monospace; font-size: 13px;">${id}</td>
                </tr>
                <tr>
                  <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background-color: #f8fafc;">Previous Status:</td>
                  <td style="padding: 10px; border: 1px solid #e2e8f0;"><span style="color: #64748b; font-weight: bold; font-size: 13px;">${oldStatus}</span></td>
                </tr>
                <tr>
                  <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background-color: #f8fafc;">New Status:</td>
                  <td style="padding: 10px; border: 1px solid #e2e8f0;">
                    <span style="color: ${newStatus === 'RESOLVED' ? '#16a34a' : '#ea580c'}; font-weight: bold; font-size: 13px;">${newStatus}</span>
                  </td>
                </tr>
                ${note ? `
                <tr>
                  <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background-color: #f8fafc;">Admin Comments:</td>
                  <td style="padding: 10px; border: 1px solid #e2e8f0; font-style: italic; color: #475569; font-size: 13px;">"${note}"</td>
                </tr>
                ` : ''}
              </table>
              <p>You can check full activities and historical timeline of your complaint inside your Resident Dashboard.</p>
            </div>
            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="font-size: 11px; color: #94a3b8; text-align: center;">This is an automated notification from your Apartment Society Maintenance Tracker. Please do not reply.</p>
          </div>
        `;

        await sendEmail({
          to: complaint.resident.email,
          subject: `Complaint #${id.substring(0, 8)} Status Updated: ${newStatus}`,
          html: emailHtml,
        });
      } catch (err) {
        console.error('Failed to send status update email:', err);
      }
    })();

    return NextResponse.json({ complaint: updatedComplaint });
  } catch (error) {
    console.error('Update status error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
