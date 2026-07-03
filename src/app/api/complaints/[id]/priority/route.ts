import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { z } from 'zod';

const prioritySchema = z.object({
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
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
    const result = prioritySchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { priority } = result.data;

    // Fetch complaint
    const complaint = await prisma.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
    }

    if (complaint.status === 'RESOLVED') {
      return NextResponse.json(
        { error: 'Resolved complaints are locked and cannot be updated' },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedComplaint = await tx.complaint.update({
        where: { id },
        data: { priority },
      });

      // Write a status history record indicating priority change
      await tx.complaintHistory.create({
        data: {
          complaintId: id,
          oldStatus: complaint.status,
          newStatus: complaint.status,
          changedById: user.userId,
          note: `Priority updated from ${complaint.priority} to ${priority}.`,
        },
      });

      return updatedComplaint;
    });

    return NextResponse.json({ complaint: updated });
  } catch (error) {
    console.error('Update priority error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
