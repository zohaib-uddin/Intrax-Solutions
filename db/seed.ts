import crypto from 'node:crypto';
import { count, eq } from 'drizzle-orm';
import { db } from './index';
import { adminUsers, caseStudies, portfolios, testimonials } from './schema';
import {
  INITIAL_CASE_STUDIES,
  INITIAL_PORTFOLIOS,
  INITIAL_TESTIMONIALS,
} from './seedData';

export { INITIAL_CASE_STUDIES, INITIAL_PORTFOLIOS, INITIAL_TESTIMONIALS };

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export async function seedDatabaseIfEmpty(): Promise<void> {
  if (!db) return;

  const [{ value: csCount }] = await db.select({ value: count() }).from(caseStudies);
  if (csCount === 0) {
    await db.insert(caseStudies).values(INITIAL_CASE_STUDIES);
    console.log(`[Neon Seed] Seeded ${INITIAL_CASE_STUDIES.length} case studies.`);
  }

  const [{ value: pfCount }] = await db.select({ value: count() }).from(portfolios);
  if (pfCount === 0) {
    await db.insert(portfolios).values(
      INITIAL_PORTFOLIOS.map((item) => ({
        ...item,
        slug: item.name.toLowerCase().replace(/\s+/g, '-'),
      }))
    );
    console.log(`[Neon Seed] Seeded ${INITIAL_PORTFOLIOS.length} portfolios.`);
  }

  const [{ value: tCount }] = await db.select({ value: count() }).from(testimonials);
  if (tCount === 0) {
    await db.insert(testimonials).values(INITIAL_TESTIMONIALS);
    console.log(`[Neon Seed] Seeded ${INITIAL_TESTIMONIALS.length} testimonials.`);
  }

  const defaultAdminEmail = 'admin@intrexsolutions.com';
  const defaultAdminPassword = (process.env.SEED_ADMIN_PASSWORD || 'IntraxAdmin@2026').trim();
  const existingAdmin = await db
    .select({ id: adminUsers.id })
    .from(adminUsers)
    .where(eq(adminUsers.email, defaultAdminEmail))
    .limit(1);

  if (existingAdmin.length === 0) {
    await db
      .insert(adminUsers)
      .values({
        name: 'Faizan Ali',
        email: defaultAdminEmail,
        passwordHash: hashPassword(defaultAdminPassword),
      })
      .onConflictDoNothing();
    console.log(`[Neon Seed] Seeded admin account (${defaultAdminEmail}).`);
  }
}
