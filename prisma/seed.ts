import { PrismaClient, Role, Priority, Status } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Seed Settings
  const thresholdSetting = await prisma.setting.upsert({
    where: { key: 'overdue_threshold_days' },
    update: {},
    create: {
      key: 'overdue_threshold_days',
      value: '7',
      description: 'Threshold in days after which an unresolved complaint is marked overdue',
    },
  });
  console.log('Seeded setting:', thresholdSetting.key);

  // 2. Seed Categories
  const categories = [
    'Electrical',
    'Plumbing',
    'Water Supply',
    'Security',
    'Cleaning',
    'Lift',
    'Parking',
    'Noise',
    'Garden',
    'Others',
  ];

  const seededCategories = [];
  for (const catName of categories) {
    const cat = await prisma.category.upsert({
      where: { name: catName },
      update: {},
      create: { name: catName },
    });
    seededCategories.push(cat);
  }
  console.log(`Seeded ${seededCategories.length} categories.`);

  // 3. Seed Users
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@society.com' },
    update: {},
    create: {
      email: 'admin@society.com',
      password: adminPasswordHash,
      name: 'Super Admin',
      role: Role.ADMIN,
    },
  });
  console.log('Seeded Admin user:', adminUser.email);

  const residentPasswordHash = await bcrypt.hash('resident123', 10);
  const residentUser = await prisma.user.upsert({
    where: { email: 'resident@society.com' },
    update: {},
    create: {
      email: 'resident@society.com',
      password: residentPasswordHash,
      name: 'John Doe (Flat 402)',
      role: Role.RESIDENT,
    },
  });
  console.log('Seeded Resident user:', residentUser.email);

  const residentUser2 = await prisma.user.upsert({
    where: { email: 'resident2@society.com' },
    update: {},
    create: {
      email: 'resident2@society.com',
      password: residentPasswordHash,
      name: 'Sarah Smith (Flat 104)',
      role: Role.RESIDENT,
    },
  });
  console.log('Seeded Resident user 2:', residentUser2.email);

  // 4. Seed Notices
  await prisma.notice.deleteMany(); // Clear notices to prevent duplicates
  const notice1 = await prisma.notice.create({
    data: {
      title: 'Scheduled Water Outage',
      content: 'Please note there will be a scheduled water supply maintenance shutdown on Sunday, July 5th, from 10:00 AM to 2:00 PM. Kindly store water accordingly.',
      pinned: true,
      important: true,
      adminId: adminUser.id,
    },
  });
  const notice2 = await prisma.notice.create({
    data: {
      title: 'New Parking Guidelines',
      content: 'Residents are requested to park only in their designated spots. Guest parking is available in Block C common parking slots.',
      pinned: false,
      important: false,
      adminId: adminUser.id,
    },
  });
  console.log('Seeded 2 notices.');

  // 5. Seed Complaints
  await prisma.complaint.deleteMany(); // Clear complaints to prevent duplicates
  
  // Electrical complaint (Open)
  const electricalCategory = seededCategories.find((c) => c.name === 'Electrical')!;
  const c1 = await prisma.complaint.create({
    data: {
      description: 'Corridor lights on the 4th floor are flickering and two bulbs are completely fused.',
      priority: Priority.MEDIUM,
      status: Status.OPEN,
      residentId: residentUser.id,
      categoryId: electricalCategory.id,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    },
  });

  // Plumbing complaint (In Progress)
  const plumbingCategory = seededCategories.find((c) => c.name === 'Plumbing')!;
  const c2 = await prisma.complaint.create({
    data: {
      description: 'Water leak detected in the pipeline under the kitchen sink. Dripping continuously.',
      priority: Priority.HIGH,
      status: Status.IN_PROGRESS,
      residentId: residentUser.id,
      categoryId: plumbingCategory.id,
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
    },
  });

  // Water Supply complaint (Overdue: older than 7 days, Open)
  const waterCategory = seededCategories.find((c) => c.name === 'Water Supply')!;
  const c3 = await prisma.complaint.create({
    data: {
      description: 'Water pressure in the master bathroom is extremely low since last week.',
      priority: Priority.HIGH,
      status: Status.OPEN,
      residentId: residentUser2.id,
      categoryId: waterCategory.id,
      createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000), // 9 days ago (Overdue)
      overdue: true,
    },
  });

  // Security complaint (Resolved)
  const securityCategory = seededCategories.find((c) => c.name === 'Security')!;
  const c4 = await prisma.complaint.create({
    data: {
      description: 'Main gate intercom is not working. Delivery personnel cannot reach.',
      priority: Priority.HIGH,
      status: Status.RESOLVED,
      residentId: residentUser.id,
      categoryId: securityCategory.id,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // resolved 3 days ago
    },
  });

  // Create histories
  await prisma.complaintHistory.createMany({
    data: [
      {
        complaintId: c2.id,
        oldStatus: Status.OPEN,
        newStatus: Status.IN_PROGRESS,
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        changedById: adminUser.id,
        note: 'Plumber has been assigned. They will visit today evening.',
      },
      {
        complaintId: c4.id,
        oldStatus: Status.OPEN,
        newStatus: Status.IN_PROGRESS,
        timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        changedById: adminUser.id,
        note: 'Security team checking intercom system wiring.',
      },
      {
        complaintId: c4.id,
        oldStatus: Status.IN_PROGRESS,
        newStatus: Status.RESOLVED,
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        changedById: adminUser.id,
        note: 'Intercom wire replaced. Verified working with flat intercom test.',
      },
    ],
  });

  console.log('Seeded sample complaints and histories.');
  console.log('Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
