import crypto from 'node:crypto';
import { count, eq } from 'drizzle-orm';
import { db } from './index';
import { adminUsers, caseStudies, portfolios, testimonials } from './schema';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

const SEED_IMAGES = {
  analytics: '/images/agency_analytics_dashboard.jpg',
  revenue: '/images/case_study_revenue_chart.jpg',
  roas: '/images/case_study_meta_roas.jpg',
  showcase: '/images/brand_portfolio_showcase.jpg',
};

export const INITIAL_CASE_STUDIES = [
  {
    code: '01',
    storyLabel: 'Success Story 01',
    title: 'Case Study 01',
    badge: '$1.9M+ Total Sales',
    storeName: 'Hastamuerte',
    period: 'Jan 1 - Sep 12, 2024',
    summary:
      'Hastamuerte generated $1,928,190.59 in total revenue with 24,035 orders through strategic Facebook & Instagram Ads campaigns from Jan 1 - Sep 12, 2024, achieving a 1.39% conversion rate across 1,096,505 online sessions.',
    image: SEED_IMAGES.revenue,
    metrics: [
      { label: 'Total Revenue', value: '$1,928,190.59' },
      { label: 'Total Orders', value: '24,035' },
      { label: 'Online Sessions', value: '1,096,505' },
      { label: 'Avg Order Value', value: '$70.63' },
    ],
  },
  {
    code: '02',
    storyLabel: 'Success Story 02',
    title: 'Case Study 02',
    badge: 'ROAS 3.58',
    storeName: null,
    period: 'Aug 1 - 31, 2024',
    summary:
      'Generated $85,543.55 in purchase conversion value with $23,919.96 ad spend. Executed 1,159 active ads during Aug 1 - 31, 2024, driving 1,507 purchases through multi-product campaign strategy.',
    image: SEED_IMAGES.roas,
    metrics: [
      { label: 'Purchase Value', value: '$85,543.55' },
      { label: 'Ad Spend', value: '$23,919.96' },
      { label: 'Purchases', value: '1,507' },
      { label: 'ROAS', value: '3.58x' },
    ],
  },
  {
    code: '03',
    storyLabel: 'Success Story 03',
    title: 'Case Study 03',
    badge: 'ROAS 4.12',
    storeName: null,
    period: 'Aug 1 - 31, 2024',
    summary:
      'Generated $111,094.31 in purchase conversion value with $26,933.39 ad spend. Managed 1,431 active ads during Aug 1 - 31, 2024, delivering 1,821 purchases through an optimized multi-campaign funnel.',
    image: SEED_IMAGES.analytics,
    metrics: [
      { label: 'Purchase Value', value: '$111,094.31' },
      { label: 'Ad Spend', value: '$26,933.39' },
      { label: 'Purchases', value: '1,821' },
      { label: 'ROAS', value: '4.12x' },
    ],
  },
  {
    code: '04',
    storyLabel: 'Success Story 04',
    title: 'Case Study 04',
    badge: '$404K+ Total Sales',
    storeName: 'Sweetapolita',
    period: 'Jan 1 - Sep 1, 2024',
    summary:
      'Sweetapolita generated $404,038.45 with 4,418 orders. Achieved a 1.98% conversion rate across 212,392 sessions during Jan 1 - Sep 1, 2024 with an average order value of $87.48.',
    image: SEED_IMAGES.revenue,
    metrics: [
      { label: 'Total Revenue', value: '$404,038.45' },
      { label: 'Orders', value: '4,418' },
      { label: 'Conversion Rate', value: '1.98%' },
      { label: 'Avg Order Value', value: '$87.48' },
    ],
  },
  {
    code: '05',
    storyLabel: 'Success Story 05',
    title: 'Case Study 05',
    badge: '$168K+ Total Sales',
    storeName: null,
    period: 'Oct 1 - Dec 28, 2023',
    summary:
      'Delivered $168,327.29 in total sales with 2,827 orders. Reached 164,457 sessions at a 1.23% conversion rate during Q4 2023 with scalable acquisition campaigns.',
    image: SEED_IMAGES.roas,
    metrics: [
      { label: 'Total Revenue', value: '$168,327.29' },
      { label: 'Orders', value: '2,827' },
      { label: 'Sessions', value: '164,457' },
      { label: 'Avg Order Value', value: '$52.41' },
    ],
  },
  {
    code: '06',
    storyLabel: 'Success Story 06',
    title: 'Case Study 06',
    badge: 'Ad Creative Strategy',
    storeName: 'Threat Llama',
    period: 'Q4 2023',
    summary:
      'Threat Llama launched multi-creative ad campaigns across Facebook & Instagram Stories during Q4 2023 for high-velocity audience engagement and brand recall.',
    image: SEED_IMAGES.showcase,
    metrics: [
      { label: 'Store', value: 'Threat Llama' },
      { label: 'Placement', value: 'FB & IG Stories' },
      { label: 'Period', value: 'Q4 2023' },
      { label: 'Focus', value: 'Creative Velocity' },
    ],
  },
  {
    code: '07',
    storyLabel: 'Success Story 07',
    title: 'Case Study 07',
    badge: 'ROAS 5.82',
    storeName: null,
    period: 'Oct 1 - Dec 31, 2023',
    summary:
      'Generated $64,506.36 with $11,078.82 ad spend. Operated 790 active ads during Q4 2023, driving 834 purchases at a 5.82 ROAS.',
    image: SEED_IMAGES.analytics,
    metrics: [
      { label: 'Revenue', value: '$64,506.36' },
      { label: 'Ad Spend', value: '$11,078.82' },
      { label: 'Purchases', value: '834' },
      { label: 'ROAS', value: '5.82x' },
    ],
  },
  {
    code: '08',
    storyLabel: 'Success Story 08',
    title: 'Case Study 08',
    badge: 'ROAS 6.49',
    storeName: null,
    period: 'Oct 1 - Dec 31, 2023',
    summary:
      'Achieved $136,857.74 in revenue with $21,096.24 investment. Managed 71 campaigns during Q4 2023, securing 1,772 purchases at a 6.49 ROAS.',
    image: SEED_IMAGES.roas,
    metrics: [
      { label: 'Revenue', value: '$136,857.74' },
      { label: 'Ad Spend', value: '$21,096.24' },
      { label: 'Purchases', value: '1,772' },
      { label: 'ROAS', value: '6.49x' },
    ],
  },
  {
    code: '09',
    storyLabel: 'Success Story 09',
    title: 'Case Study 09',
    badge: 'ROAS 6.44',
    storeName: null,
    period: 'Jan 1 - Jul 31, 2023',
    summary:
      'Delivered £2,204,453.63 with £342,464.40 ad spend. Reached 47,660,522 people during Jan 1 - Jul 31, 2023, generating 43,851 purchases at 6.44 ROAS.',
    image: SEED_IMAGES.revenue,
    metrics: [
      { label: 'Revenue', value: '£2,204,453.63' },
      { label: 'Ad Spend', value: '£342,464.40' },
      { label: 'Purchases', value: '43,851' },
      { label: 'ROAS', value: '6.44x' },
    ],
  },
  {
    code: '10',
    storyLabel: 'Success Story 10',
    title: 'Case Study 10',
    badge: 'ROAS 7.66',
    storeName: null,
    period: 'Aug 1 - Dec 31, 2023',
    summary:
      'Generated £6,276,202.80 with £819,357.83 investment. Achieved 110,946,137 reach during Aug 1 - Dec 31, 2023, securing 122,065 purchases at 7.66 ROAS.',
    image: SEED_IMAGES.analytics,
    metrics: [
      { label: 'Revenue', value: '£6,276,202.80' },
      { label: 'Ad Spend', value: '£819,357.83' },
      { label: 'Purchases', value: '122,065' },
      { label: 'ROAS', value: '7.66x' },
    ],
  },
  {
    code: '11',
    storyLabel: 'Success Story 11',
    title: 'Case Study 11',
    badge: 'ROAS 3.43',
    storeName: null,
    period: 'May 1 - Aug 10, 2024',
    summary:
      'Achieved £3,074,102.72 in revenue with £895,959.60 ad spend. Reached 113,137,796 users during May 1 - Aug 10, 2024, driving 71,478 purchases at 3.43 ROAS.',
    image: SEED_IMAGES.roas,
    metrics: [
      { label: 'Revenue', value: '£3,074,102.72' },
      { label: 'Ad Spend', value: '£895,959.60' },
      { label: 'Purchases', value: '71,478' },
      { label: 'ROAS', value: '3.43x' },
    ],
  },
  {
    code: '12',
    storyLabel: 'Success Story 12',
    title: 'Case Study 12',
    badge: '$410K+ Total Sales',
    storeName: 'Backgammon Galaxy',
    period: 'Sep 1, 2023 - Apr 30, 2024',
    summary:
      'Backgammon Galaxy generated $410,825.91 with 2,537 orders. Achieved a 1.45% conversion rate across 157,055 sessions with a $159.55 average order value.',
    image: SEED_IMAGES.revenue,
    metrics: [
      { label: 'Revenue', value: '$410,825.91' },
      { label: 'Orders', value: '2,537' },
      { label: 'Sessions', value: '157,055' },
      { label: 'Avg Order Value', value: '$159.55' },
    ],
  },
  {
    code: '13',
    storyLabel: 'Success Story 13',
    title: 'Case Study 13',
    badge: '$277K+ Total Sales',
    storeName: 'Backgammon Galaxy',
    period: 'Jan 1 - Aug 9, 2024',
    summary:
      'Backgammon Galaxy delivered $277,286.66 with 1,733 orders across 134,914 sessions at a 1.13% conversion rate and $158.12 average order value.',
    image: SEED_IMAGES.showcase,
    metrics: [
      { label: 'Revenue', value: '$277,286.66' },
      { label: 'Orders', value: '1,733' },
      { label: 'Sessions', value: '134,914' },
      { label: 'Avg Order Value', value: '$158.12' },
    ],
  },
  {
    code: '14',
    storyLabel: 'Success Story 14',
    title: 'Case Study 14',
    badge: 'Email Campaigns',
    storeName: 'The Moss Way',
    period: 'Jun - Jul 2024',
    summary:
      'The Moss Way executed 15+ retention email campaigns generating £15,000+ in incremental revenue during Jun - Jul 2024 with high open & click-through rates.',
    image: SEED_IMAGES.analytics,
    metrics: [
      { label: 'Store', value: 'The Moss Way' },
      { label: 'Email Revenue', value: '£15,000+' },
      { label: 'Campaigns', value: '15+' },
      { label: 'Period', value: 'Jun - Jul 2024' },
    ],
  },
  {
    code: '15',
    storyLabel: 'Success Story 15',
    title: 'Case Study 15',
    badge: '£184K+ Total Revenue',
    storeName: 'The Moss Way',
    period: 'Feb 5 - Aug 3, 2024',
    summary:
      'The Moss Way achieved £184,647.48 total revenue with 39.38% attributed to lifecycle & email marketing (£72,717.94) from Feb 5 - Aug 3, 2024.',
    image: SEED_IMAGES.revenue,
    metrics: [
      { label: 'Total Revenue', value: '£184,647.48' },
      { label: 'Email Revenue', value: '£72,717.94' },
      { label: 'Attributed Share', value: '39.38%' },
      { label: 'Period', value: 'Feb - Aug 2024' },
    ],
  },
];

export const INITIAL_PORTFOLIOS = [
  {
    name: 'Hastamuerte',
    description: 'Urban streetwear fashion store',
    stats: [
      { value: '65%', label: 'Increase In Revenue' },
      { value: '72%', label: 'Increase In Ad Revenue' },
      { value: '60%', label: 'Increase In Unit Sales' },
      { value: '57%', label: 'Increase In Orders' },
    ],
    images: [SEED_IMAGES.revenue, SEED_IMAGES.roas, SEED_IMAGES.showcase, SEED_IMAGES.analytics],
  },
  {
    name: 'Sweetapolita',
    description: 'Self Expression & Special Items',
    stats: [
      { value: '69%', label: 'Increase In Revenue' },
      { value: '69%', label: 'Increase In Ad Revenue' },
      { value: '69%', label: 'Increase In Unit Sales' },
      { value: '36%', label: 'Increase In Orders' },
    ],
    images: [SEED_IMAGES.showcase, SEED_IMAGES.revenue, SEED_IMAGES.analytics, SEED_IMAGES.roas],
  },
  {
    name: 'British Supplements',
    description: 'Premium UK manufactured health supplements',
    stats: [
      { value: '7.8M', label: 'Total Sales Generated' },
      { value: '8.5%', label: 'Return On Investment' },
      { value: '75%', label: 'Revenue Contribution' },
    ],
    images: [SEED_IMAGES.roas, SEED_IMAGES.analytics, SEED_IMAGES.revenue, SEED_IMAGES.showcase],
  },
  {
    name: 'Rippl',
    description: 'Protective motorcycle riding gear and accessories',
    stats: [
      { value: '72%', label: 'Conversion Rate' },
      { value: '47%', label: 'AOV Increase' },
      { value: '246M', label: 'Total Sales' },
      { value: '24K+', label: 'Products Sold' },
    ],
    images: [SEED_IMAGES.analytics, SEED_IMAGES.showcase, SEED_IMAGES.roas, SEED_IMAGES.revenue],
  },
  {
    name: 'Kidodido',
    description: 'Montessori wooden toys and climbing furniture',
    stats: [
      { value: '42K', label: 'Reach' },
      { value: '161K', label: 'Impressions' },
      { value: '367', label: 'Leads Generated' },
      { value: '$11.82', label: 'Cost Per Lead' },
    ],
    images: [SEED_IMAGES.showcase, SEED_IMAGES.roas, SEED_IMAGES.revenue, SEED_IMAGES.analytics],
  },
  {
    name: 'Notinregs',
    description: 'Military-themed apparel and novelty merchandise',
    stats: [
      { value: '85%', label: 'Increase In Revenue' },
      { value: '70%', label: 'Increase In Ad Revenue' },
      { value: '85%', label: 'Increase In Unit Sales' },
      { value: '80%', label: 'Increase In Orders' },
    ],
    images: [SEED_IMAGES.revenue, SEED_IMAGES.analytics, SEED_IMAGES.roas, SEED_IMAGES.showcase],
  },
  {
    name: 'American Trigger Pullers',
    description: 'Veteran-owned military apparel and gear',
    stats: [
      { value: '55%', label: 'Revenue Growth' },
      { value: '4.2x', label: 'ROAS' },
      { value: '30%', label: 'New Customer Rate' },
    ],
    images: [SEED_IMAGES.roas, SEED_IMAGES.revenue, SEED_IMAGES.showcase, SEED_IMAGES.analytics],
  },
  {
    name: 'Tango Foxtrot',
    description: 'Military-inspired apparel and patriotic merchandise',
    stats: [
      { value: '92%', label: 'Online Sales Growth' },
      { value: '6.5x', label: 'Ad Spend Return' },
      { value: '45%', label: 'Repeat Purchase' },
    ],
    images: [SEED_IMAGES.analytics, SEED_IMAGES.roas, SEED_IMAGES.showcase, SEED_IMAGES.revenue],
  },
  {
    name: 'Kona Earth Coffee',
    description: 'Premium 100% Kona coffee and Hawaiian gourmet products',
    stats: [
      { value: '120%', label: 'Traffic Increase' },
      { value: '5.8x', label: 'ROAS' },
      { value: '65%', label: 'Conversion Boost' },
    ],
    images: [SEED_IMAGES.showcase, SEED_IMAGES.analytics, SEED_IMAGES.revenue, SEED_IMAGES.roas],
  },
  {
    name: 'Griqos',
    description: 'Premium wellness and pain relief products',
    stats: [
      { value: '48%', label: 'Order Volume' },
      { value: '3.9x', label: 'ROAS' },
      { value: '25%', label: 'CPA Reduction' },
    ],
    images: [SEED_IMAGES.revenue, SEED_IMAGES.showcase, SEED_IMAGES.analytics, SEED_IMAGES.roas],
  },
  {
    name: 'Panty Promise',
    description: 'Organic cotton underwear and seamless panties',
    stats: [
      { value: '75%', label: 'Revenue Lift' },
      { value: '7.2x', label: 'ROAS' },
      { value: '50%', label: 'Brand Search' },
    ],
    images: [SEED_IMAGES.roas, SEED_IMAGES.showcase, SEED_IMAGES.revenue, SEED_IMAGES.analytics],
  },
  {
    name: 'The Moss Way',
    description: 'Organic Irish Sea Moss and natural wellness products',
    stats: [
      { value: '62%', label: 'Sales Increase' },
      { value: '5.5x', label: 'ROAS' },
      { value: '40%', label: 'Engagement Rate' },
    ],
    images: [SEED_IMAGES.analytics, SEED_IMAGES.revenue, SEED_IMAGES.showcase, SEED_IMAGES.roas],
  },
  {
    name: 'Nurse Yard',
    description: 'Compression socks for nurses and healthcare workers',
    stats: [
      { value: '88%', label: 'Digital Growth' },
      { value: '6.1x', label: 'ROAS' },
      { value: '35%', label: 'Customer LTV' },
    ],
    images: [SEED_IMAGES.showcase, SEED_IMAGES.roas, SEED_IMAGES.analytics, SEED_IMAGES.revenue],
  },
  {
    name: 'Lash by Maya',
    description: 'Natural lash and brow growth serums',
    stats: [
      { value: '52%', label: 'Revenue Boost' },
      { value: '4.5x', label: 'ROAS' },
      { value: '28%', label: 'AOV Growth' },
    ],
    images: [SEED_IMAGES.revenue, SEED_IMAGES.roas, SEED_IMAGES.analytics, SEED_IMAGES.showcase],
  },
  {
    name: 'One Tap Wireless',
    description: '3-in-1 wireless charging stations for Apple and Samsung devices',
    stats: [
      { value: '70%', label: 'Online Expansion' },
      { value: '5.2x', label: 'ROAS' },
      { value: '42%', label: 'Social Traffic' },
    ],
    images: [SEED_IMAGES.showcase, SEED_IMAGES.analytics, SEED_IMAGES.roas, SEED_IMAGES.revenue],
  },
];

export const INITIAL_TESTIMONIALS = [
  {
    name: 'Ali Raza',
    role: 'Founder',
    company: 'Lahore E-Commerce Group',
    rating: 5,
    text: 'Intrax Solutions has completely transformed our Shopify store performance. From precise targeting to creative ad campaigns, every step is backed by data. Our revenue has consistently grown month-over-month thanks to their strategic guidance.',
    avatarBg: 'from-[#102B58] to-[#086CE8]',
    initials: 'AR',
    outcome: '+185% MoM Revenue Growth',
  },
  {
    name: 'Jeff Smith',
    role: 'CEO',
    company: 'Apex Apparel NY',
    rating: 5,
    text: 'Working with Intrax Solutions was a turning point for our brand. They did not just manage campaigns—they understood our audience and fine-tuned every channel for maximum ROI. The results speak for themselves.',
    avatarBg: 'from-[#086CE8] to-[#0B8FF3]',
    initials: 'JS',
    outcome: '4.4x Blended ROAS',
  },
  {
    name: 'Sara Khan',
    role: 'Marketing Head',
    company: 'Karachi Retail Co.',
    rating: 5,
    text: 'Their approach combines analytics, creativity, and execution seamlessly. The Intrax Solutions team dives deep into our business needs, providing solutions that are practical yet innovative. We saw significant improvement in both traffic and conversions.',
    avatarBg: 'from-[#102B58] to-[#0B8FF3]',
    initials: 'SK',
    outcome: '+62% Conversion Lift',
  },
  {
    name: 'Emma Johnson',
    role: 'Director',
    company: 'London Wellness Labs',
    rating: 5,
    text: 'From the first consultation, we knew Intrax Solutions was different. Their meticulous planning and hands-on management of our campaigns have consistently exceeded expectations. The ROI on our ad spend has never been higher.',
    avatarBg: 'from-[#0D1524] to-[#086CE8]',
    initials: 'EJ',
    outcome: '5.8x Paid Social Return',
  },
  {
    name: 'Michael Brown',
    role: 'CMO',
    company: 'West Coast Gear',
    rating: 5,
    text: 'Intrax Solutions expertise in paid and organic growth strategies has been remarkable. They continuously optimize campaigns, adapt to market changes, and deliver measurable results that fuel our business expansion.',
    avatarBg: 'from-[#102B58] to-[#086CE8]',
    initials: 'MB',
    outcome: '$420K+ Quarterly Scale',
  },
  {
    name: 'Olivia Davis',
    role: 'CEO',
    company: 'Manchester Skincare',
    rating: 5,
    text: 'Working with Intrax Solutions has been a strategic advantage. Their team integrates perfectly with ours, understands our brand voice, and executes campaigns that generate real impact on revenue and customer engagement.',
    avatarBg: 'from-[#086CE8] to-[#0B8FF3]',
    initials: 'OD',
    outcome: '+94% Repeat Orders',
  },
  {
    name: 'Talha Khan',
    role: 'CEO',
    company: 'Khaas Lifestyle',
    rating: 5,
    text: 'One of the best agencies that actually knows how to launch and scale an e-commerce business. Overall a complete engineering and marketing team to handle all your operational hassles.',
    avatarBg: 'from-[#102B58] to-[#0B8FF3]',
    initials: 'TK',
    outcome: '3.9x Scale Efficiency',
  },
  {
    name: 'Ahmed Mansoor',
    role: 'Marketing Manager',
    company: 'Nordic Home Goods',
    rating: 5,
    text: 'Demonstrated exceptional expertise, delivering a sleek, lightning-fast website and acquisition funnel that exceeded our conversion expectations from week one.',
    avatarBg: 'from-[#0D1524] to-[#086CE8]',
    initials: 'AM',
    outcome: '70% Faster Load Speed',
  },
  {
    name: 'Jamal Nasim',
    role: 'Business Owner',
    company: 'Nasim Ventures',
    rating: 5,
    text: 'Collaborating with Intrax Solutions for paid social and brand positioning transformed our inbound pipeline. Transparent reporting, sharp creative direction, and dependable execution.',
    avatarBg: 'from-[#102B58] to-[#086CE8]',
    initials: 'JN',
    outcome: '2.7x Qualified Leads',
  },
  {
    name: 'Ayaz Wali',
    role: 'Entrepreneur',
    company: 'Wali Commerce',
    rating: 5,
    text: 'A professional team with deep domain knowledge and hands-on performance experience. Intrax Solutions comes highly recommended for any brand serious about profitable scaling.',
    avatarBg: 'from-[#086CE8] to-[#0B8FF3]',
    initials: 'AW',
    outcome: '+140% Store Traffic',
  },
  {
    name: 'Daniel Brooks',
    role: 'Store Owner',
    company: 'Brooks Supply Co.',
    rating: 5,
    text: 'Intrax Solutions delivers on high-ticket growth commitments. Their structured media buying and rigorous A/B testing consistently keep our customer acquisition cost below target.',
    avatarBg: 'from-[#102B58] to-[#0B8FF3]',
    initials: 'DB',
    outcome: '-28% Acquisition Cost',
  },
  {
    name: 'Muhammad Saqlain',
    role: 'Founder',
    company: 'Saqlain D2C',
    rating: 5,
    text: 'From the first month, communication was rapid and strategy was crystal clear. Performance has been exceptional across both Meta and Google acquisition channels.',
    avatarBg: 'from-[#0D1524] to-[#086CE8]',
    initials: 'MS',
    outcome: '+210% Ad Revenue',
  },
];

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
