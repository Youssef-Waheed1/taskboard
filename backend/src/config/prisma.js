const { PrismaClient } = require('@prisma/client');

// A single shared Prisma client instance for the whole app.
// Creating multiple instances (e.g. one per request) exhausts DB connections.
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

module.exports = prisma;
