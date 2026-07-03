import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { z } from 'zod';

const noteSchema = z.object({
  note: z.string().min(2, 'Comment must be at least 2 characters long'),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const result = noteSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { note } = result.data;

    // Fetch complaint
    const complaint = await prisma.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
    }

    // Role boundary: Resident can only comment on their own complaint
    if (user.role === 'RESIDENT' && complaint.residentId !== user.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Closed lock: Resolved complaints are closed, no editing / comment adding
    if (complaint.status === 'RESOLVED') {
      return NextResponse.json(
        { error: 'Resolved complaints are locked and cannot be commented on' },
        { status: 400 }
      );
    }

    const history = await prisma.complaintHistory.create({
      data: {
        complaintId: id,
        oldStatus: complaint.status,
        newStatus: complaint.status,
        changedById: user.userId,
        note: note,
      },
      include: {
        changedBy: {
          select: { name: true, role: true },
        },
      },
    });

    return NextResponse.json({ history }, { status: 201 });
  } catch (error) {
    console.error('Add note error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
