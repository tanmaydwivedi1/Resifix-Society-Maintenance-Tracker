import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { z } from 'zod';

const complaintSchema = z.object({
  description: z.string().min(10, 'Description must be at least 10 characters long'),
  categoryId: z.string().uuid('Invalid category ID'),
  image: z.string().optional().nullable(),
});

// Helper function to sync overdue status
async function syncOverdueComplaints() {
  try {
    const setting = await prisma.setting.findUnique({
      where: { key: 'overdue_threshold_days' },
    });
    const thresholdDays = parseInt(setting?.value || '7', 10);
    const cutoffDate = new Date(Date.now() - thresholdDays * 24 * 60 * 60 * 1000);

    // 1. Mark unresolved complaints created before cutoff as overdue = true
    await prisma.complaint.updateMany({
      where: {
        status: { in: ['OPEN', 'IN_PROGRESS'] },
        createdAt: { lt: cutoffDate },
        overdue: false,
      },
      data: { overdue: true },
    });

    // 2. Clear overdue = true for resolved complaints or newly created complaints
    await prisma.complaint.updateMany({
      where: {
        OR: [
          { status: 'RESOLVED' },
          { createdAt: { gte: cutoffDate } },
        ],
        overdue: true,
      },
      data: { overdue: false },
    });
  } catch (error) {
    console.error('Error syncing overdue status:', error);
  }
}

export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Sync overdue flags dynamically
    await syncOverdueComplaints();

    const { searchParams } = new URL(request.url);

    // Parse filters
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const categoryId = searchParams.get('categoryId');
    const residentId = searchParams.get('residentId');
    const overdue = searchParams.get('overdue');
    const search = searchParams.get('search');
    const startDateStr = searchParams.get('startDate');
    const endDateStr = searchParams.get('endDate');

    // Build Prisma query filters
    const where: any = {};

    // Role boundary: Resident can only see their own complaints
    if (user.role === 'RESIDENT') {
      where.residentId = user.userId;
    } else {
      // Admin can filter by residentId
      if (residentId) {
        where.residentId = residentId;
      }
    }

    if (status) {
      where.status = status;
    }
    if (priority) {
      where.priority = priority;
    }
    if (categoryId) {
      where.categoryId = categoryId;
    }
    if (overdue === 'true') {
      where.overdue = true;
    } else if (overdue === 'false') {
      where.overdue = false;
    }

    // Search query: description, resident name/email
    if (search) {
      where.OR = [
        { description: { contains: search, mode: 'insensitive' } },
        {
          resident: {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    // Date range filter
    if (startDateStr || endDateStr) {
      where.createdAt = {};
      if (startDateStr) {
        where.createdAt.gte = new Date(startDateStr);
      }
      if (endDateStr) {
        where.createdAt.lte = new Date(endDateStr);
      }
    }

    // Order by: overdue first (if Admin), then latest
    const orderBy: any[] = [];
    if (user.role === 'ADMIN') {
      orderBy.push({ overdue: 'desc' });
    }
    orderBy.push({ createdAt: 'desc' });

    const complaints = await prisma.complaint.findMany({
      where,
      orderBy,
      include: {
        resident: {
          select: { id: true, name: true, email: true },
        },
        category: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json({ complaints });
  } catch (error) {
    console.error('Fetch complaints error:', error);
    return NextResponse.json({ error: 'Failed to fetch complaints' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const result = complaintSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { description, categoryId, image } = result.data;

    const complaint = await prisma.complaint.create({
      data: {
        description,
        categoryId,
        image,
        residentId: user.userId,
        priority: 'LOW',
        status: 'OPEN',
      },
      include: {
        category: { select: { name: true } },
      },
    });

    // Create initial timeline record
    await prisma.complaintHistory.create({
      data: {
        complaintId: complaint.id,
        oldStatus: 'OPEN',
        newStatus: 'OPEN',
        changedById: user.userId,
        note: 'Complaint registered successfully.',
      },
    });

    return NextResponse.json({ complaint }, { status: 201 });
  } catch (error) {
    console.error('Create complaint error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
