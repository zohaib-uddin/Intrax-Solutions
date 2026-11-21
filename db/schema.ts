import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from 'drizzle-orm/pg-core';

export interface CaseStudyMetric {
  label: string;
  value: string;
}

export interface PortfolioStat {
  label: string;
  value: string;
}

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const caseStudies = pgTable('case_studies', {
  id: serial('id').primaryKey(),
  code: text('code').notNull(),
  storyLabel: text('story_label').notNull(),
  title: text('title').notNull(),
  badge: text('badge').notNull(),
  storeName: text('store_name'),
  period: text('period').notNull().default(''),
  summary: text('summary').notNull(),
  image: text('image').notNull(),
  metrics: jsonb('metrics').$type<CaseStudyMetric[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const portfolios = pgTable('portfolios', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  description: text('description').notNull().default(''),
  stats: jsonb('stats').$type<PortfolioStat[]>().notNull().default([]),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  company: text('company').notNull().default(''),
  rating: integer('rating').notNull().default(5),
  text: text('text').notNull(),
  profileImage: text('profile_image'),
  outcome: text('outcome'),
  avatarBg: text('avatar_bg').notNull().default('from-[#102B58] to-[#086CE8]'),
  initials: text('initials').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  syncedToSheet: boolean('synced_to_sheet').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
