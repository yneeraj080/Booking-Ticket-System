/**
 * Seeds the development database with an admin, a demo user and sample events.
 * Safe to run repeatedly: existing users and event codes are left untouched.
 *
 *   npm run db:seed --workspace backend
 */
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const DAY_MS = 24 * 60 * 60 * 1000;

/** A date `days` from now at the given local hour, so events look realistic. */
function daysFromNow(days, hour = 19) {
  const date = new Date(Date.now() + days * DAY_MS);
  date.setHours(hour, 0, 0, 0);
  return date;
}

const sampleEvents = [
  {
    code: 'ROCK-NIGHT',
    name: 'Indie Rock Night',
    venue: 'Blue Frog, Mumbai',
    category: 'concert',
    description: 'Three of the city’s loudest indie bands on one stage.',
    startsAt: daysFromNow(4, 20),
    ticketPrice: 799,
    seatsAvailable: 120,
  },
  {
    code: 'REACT-SUMMIT',
    name: 'React Summit India',
    venue: 'NESCO Centre, Mumbai',
    category: 'conference',
    description: 'A full day of talks on React, performance and design systems.',
    startsAt: daysFromNow(12, 9),
    ticketPrice: 2499,
    seatsAvailable: 300,
  },
  {
    code: 'T20-FINAL',
    name: 'City T20 League Final',
    venue: 'Wankhede Stadium, Mumbai',
    category: 'sports',
    description: 'The two best teams of the season fight for the trophy.',
    startsAt: daysFromNow(20, 18),
    ticketPrice: 1500,
    seatsAvailable: 5,
  },
  {
    code: 'HAMLET-PRITHVI',
    name: 'Hamlet',
    venue: 'Prithvi Theatre, Juhu',
    category: 'theatre',
    description: 'A modern staging of Shakespeare’s tragedy.',
    startsAt: daysFromNow(9, 19),
    ticketPrice: 650,
    seatsAvailable: 0,
  },
  {
    code: 'STANDUP-FRI',
    name: 'Friday Stand-up Special',
    venue: 'The Habitat, Khar',
    category: 'comedy',
    description: 'Five comics, one mic, no filter.',
    startsAt: daysFromNow(2, 21),
    ticketPrice: 499,
    seatsAvailable: 80,
  },
  {
    code: 'SUNBURN-LITE',
    name: 'Sunset Electronic Festival',
    venue: 'Vagator Beach, Goa',
    category: 'festival',
    description: 'Two stages of electronic music as the sun goes down.',
    startsAt: daysFromNow(35, 16),
    ticketPrice: 3200,
    seatsAvailable: 1000,
  },
];

async function upsertUser({ name, email, password, role }) {
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: { name, email, role, passwordHash: await bcrypt.hash(password, 10) },
  });
}

async function main() {
  const admin = await upsertUser({
    name: process.env.ADMIN_NAME || 'Admin',
    email: (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'Admin@12345',
    role: 'ADMIN',
  });
  const demo = await upsertUser({
    name: 'Demo User',
    email: 'user@example.com',
    password: 'User@12345',
    role: 'USER',
  });

  for (const event of sampleEvents) {
    await prisma.event.upsert({ where: { code: event.code }, update: {}, create: event });
  }

  console.log(`Seeded admin ${admin.email}, demo user ${demo.email} and ${sampleEvents.length} events.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
