require('dotenv').config();
const bcrypt = require('bcryptjs');
const prisma = require('../src/config/prisma');

async function hash(password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

async function seed() {
  console.log('Clearing existing data...');
  // Order matters: children before parents (or rely on cascade — cascade handles it,
  // but being explicit keeps this script correct even if cascade rules change later).
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  console.log('Creating users...');
  const admin = await prisma.user.create({
    data: {
      name: 'Alice Admin',
      email: 'admin@example.com',
      password: await hash('Password123!'),
      role: 'admin',
    },
  });

  const member = await prisma.user.create({
    data: {
      name: 'Bob Member',
      email: 'member@example.com',
      password: await hash('Password123!'),
      role: 'member',
    },
  });

  console.log('Creating sample project...');
  const project = await prisma.project.create({
    data: {
      name: 'Website Revamp',
      description: 'Redesign the marketing website',
      ownerId: admin.id,
      members: {
        create: [{ userId: admin.id }, { userId: member.id }],
      },
    },
  });

  console.log('Creating sample tasks...');
  await prisma.task.createMany({
    data: [
      {
        projectId: project.id,
        title: 'Set up project repository',
        description: 'Initialize repo, CI, and base folder structure',
        status: 'Done',
        priority: 'High',
        creatorId: admin.id,
        assigneeId: admin.id,
      },
      {
        projectId: project.id,
        title: 'Design homepage mockup',
        description: 'Create Figma mockup for the new homepage',
        status: 'In Progress',
        priority: 'Medium',
        creatorId: admin.id,
        assigneeId: member.id,
      },
      {
        projectId: project.id,
        title: 'Write API documentation',
        description: 'Document all REST endpoints with examples',
        status: 'To Do',
        priority: 'Low',
        creatorId: member.id,
        assigneeId: null,
      },
    ],
  });

  console.log('\nSeed complete!');
  console.log('Admin login:  admin@example.com / Password123!');
  console.log('Member login: member@example.com / Password123!');
}

seed()
  .catch((err) => {
    console.error('Seeding failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
