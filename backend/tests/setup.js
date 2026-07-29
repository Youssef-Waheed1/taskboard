const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.test') });

const prisma = require('../src/config/prisma');

afterEach(async () => {
  // Wipe all tables between tests so each test starts from a clean slate.
  // CASCADE handles the foreign-key order for us; RESTART IDENTITY resets serial ids (n/a here, but harmless).
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "tasks", "project_members", "projects", "users" RESTART IDENTITY CASCADE;'
  );
});

afterAll(async () => {
  await prisma.$disconnect();
});
