import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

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

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Sync overdue flags dynamically
    await syncOverdueComplaints();

    if (user.role === 'RESIDENT') {
      // 1. Resident statistics
      const openCount = await prisma.complaint.count({
        where: { residentId: user.userId, status: 'OPEN' },
      });
      const inProgressCount = await prisma.complaint.count({
        where: { residentId: user.userId, status: 'IN_PROGRESS' },
      });
      const resolvedCount = await prisma.complaint.count({
        where: { residentId: user.userId, status: 'RESOLVED' },
      });

      const recentComplaints = await prisma.complaint.findMany({
        where: { residentId: user.userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          category: { select: { name: true } },
        },
      });

      const recentNotices = await prisma.notice.findMany({
        orderBy: [
          { pinned: 'desc' },
          { createdAt: 'desc' },
        ],
        take: 5,
        include: {
          admin: { select: { name: true } },
        },
      });

      return NextResponse.json({
        role: 'RESIDENT',
        stats: {
          open: openCount,
          inProgress: inProgressCount,
          resolved: resolvedCount,
          total: openCount + inProgressCount + resolvedCount,
        },
        recentComplaints,
        recentNotices,
      });
    } else {
      // 2. Admin statistics
      const totalCount = await prisma.complaint.count();
      const openCount = await prisma.complaint.count({ where: { status: 'OPEN' } });
      const inProgressCount = await prisma.complaint.count({ where: { status: 'IN_PROGRESS' } });
      const resolvedCount = await prisma.complaint.count({ where: { status: 'RESOLVED' } });
      const overdueCount = await prisma.complaint.count({
        where: { overdue: true, status: { in: ['OPEN', 'IN_PROGRESS'] } },
      });

      // Complaints by Category
      const categories = await prisma.category.findMany({
        include: {
          _count: {
            select: { complaints: true },
          },
        },
      });
      const complaintsByCategory = categories.map((cat) => ({
        name: cat.name,
        value: cat._count.complaints,
      }));

      // Complaints by Priority
      const priorityLow = await prisma.complaint.count({ where: { priority: 'LOW' } });
      const priorityMedium = await prisma.complaint.count({ where: { priority: 'MEDIUM' } });
      const priorityHigh = await prisma.complaint.count({ where: { priority: 'HIGH' } });
      const complaintsByPriority = [
        { name: 'Low', value: priorityLow },
        { name: 'Medium', value: priorityMedium },
        { name: 'High', value: priorityHigh },
      ];

      // Recent Complaints
      const recentComplaints = await prisma.complaint.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          resident: { select: { name: true, email: true } },
          category: { select: { name: true } },
        },
      });

      // Recent Activities (Status history updates)
      const recentActivities = await prisma.complaintHistory.findMany({
        orderBy: { timestamp: 'desc' },
        take: 10,
        include: {
          changedBy: { select: { name: true, role: true } },
          complaint: {
            select: {
              id: true,
              resident: { select: { name: true } },
              category: { select: { name: true } },
            },
          },
        },
      });

      return NextResponse.json({
        role: 'ADMIN',
        stats: {
          total: totalCount,
          open: openCount,
          inProgress: inProgressCount,
          resolved: resolvedCount,
          overdue: overdueCount,
        },
        complaintsByCategory,
        complaintsByPriority,
        recentComplaints,
        recentActivities,
      });
    }
  } catch (error) {
    console.error('Fetch dashboard details error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
