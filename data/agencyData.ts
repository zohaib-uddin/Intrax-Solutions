import faizanCeoImg from '../src/assets/images/faizan_ali_ceo_1795276382333.jpg';
import analyticsDashboardImg from '../src/assets/images/agency_analytics_dashboard_1795276381585.jpg';
import caseStudyRevenueImg from '../src/assets/images/case_study_revenue_chart_1795276382615.jpg';
import caseStudyRoasImg from '../src/assets/images/case_study_meta_roas_1795276382268.jpg';
import brandPortfolioImg from '../src/assets/images/brand_portfolio_showcase_1795276383114.jpg';

export const AGENCY_ASSETS = {
  faizanCeo: faizanCeoImg,
  analyticsDashboard: analyticsDashboardImg,
  caseStudyRevenue: caseStudyRevenueImg,
  caseStudyRoas: caseStudyRoasImg,
  brandPortfolio: brandPortfolioImg,
};

export interface TestimonialItem {
  id: number;
  name: string;
  role: string;
  company: string;
  rating: number;
  text: string;
  profileImage?: string | null;
  avatarBg: string;
  initials: string;
  outcome?: string | null;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 1,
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
    id: 2,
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
    id: 3,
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
    id: 4,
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
    id: 5,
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
    id: 6,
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
    id: 7,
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
    id: 8,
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
    id: 9,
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
    id: 10,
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
    id: 11,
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
    id: 12,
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

export interface CaseStudyItem {
  id: string;
  storyLabel: string;
  title: string;
  badge: string;
  summary: string;
  image: string;
  storeName?: string;
  period: string;
  metrics: { label: string; value: string }[];
}

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    id: '01',
    storyLabel: 'Success Story 01',
    title: 'Case Study 01',
    badge: '$1.9M+ Total Sales',
    storeName: 'Hastamuerte',
    period: 'Jan 1 - Sep 12, 2024',
    summary:
      'Hastamuerte generated $1,928,190.59 in total revenue with 24,035 orders through strategic Facebook & Instagram Ads campaigns from Jan 1 - Sep 12, 2024, achieving a 1.39% conversion rate across 1,096,505 online sessions.',
    image: caseStudyRevenueImg,
    metrics: [
      { label: 'Total Revenue', value: '$1,928,190.59' },
      { label: 'Total Orders', value: '24,035' },
      { label: 'Online Sessions', value: '1,096,505' },
      { label: 'Avg Order Value', value: '$70.63' },
    ],
  },
  {
    id: '02',
    storyLabel: 'Success Story 02',
    title: 'Case Study 02',
    badge: 'ROAS 3.58',
    period: 'Aug 1 - 31, 2024',
    summary:
      'Generated $85,543.55 in purchase conversion value with $23,919.96 ad spend. Executed 1,159 active ads during Aug 1 - 31, 2024, driving 1,507 purchases through multi-product campaign strategy.',
    image: caseStudyRoasImg,
    metrics: [
      { label: 'Purchase Value', value: '$85,543.55' },
      { label: 'Ad Spend', value: '$23,919.96' },
      { label: 'Purchases', value: '1,507' },
      { label: 'ROAS', value: '3.58x' },
    ],
  },
  {
    id: '03',
    storyLabel: 'Success Story 03',
    title: 'Case Study 03',
    badge: 'ROAS 4.12',
    period: 'Aug 1 - 31, 2024',
    summary:
      'Generated $111,094.31 in purchase conversion value with $26,933.39 ad spend. Managed 1,431 active ads during Aug 1 - 31, 2024, delivering 1,821 purchases through an optimized multi-campaign funnel.',
    image: analyticsDashboardImg,
    metrics: [
      { label: 'Purchase Value', value: '$111,094.31' },
      { label: 'Ad Spend', value: '$26,933.39' },
      { label: 'Purchases', value: '1,821' },
      { label: 'ROAS', value: '4.12x' },
    ],
  },
  {
    id: '04',
    storyLabel: 'Success Story 04',
    title: 'Case Study 04',
    badge: '$404K+ Total Sales',
    storeName: 'Sweetapolita',
    period: 'Jan 1 - Sep 1, 2024',
    summary:
      'Sweetapolita generated $404,038.45 with 4,418 orders. Achieved a 1.98% conversion rate across 212,392 sessions during Jan 1 - Sep 1, 2024 with an average order value of $87.48.',
    image: caseStudyRevenueImg,
    metrics: [
      { label: 'Total Revenue', value: '$404,038.45' },
      { label: 'Orders', value: '4,418' },
      { label: 'Conversion Rate', value: '1.98%' },
      { label: 'Avg Order Value', value: '$87.48' },
    ],
  },
  {
    id: '05',
    storyLabel: 'Success Story 05',
    title: 'Case Study 05',
    badge: '$168K+ Total Sales',
    period: 'Oct 1 - Dec 28, 2023',
    summary:
      'Delivered $168,327.29 in total sales with 2,827 orders. Reached 164,457 sessions at a 1.23% conversion rate during Q4 2023 with scalable acquisition campaigns.',
    image: caseStudyRoasImg,
    metrics: [
      { label: 'Total Revenue', value: '$168,327.29' },
      { label: 'Orders', value: '2,827' },
      { label: 'Sessions', value: '164,457' },
      { label: 'Avg Order Value', value: '$52.41' },
    ],
  },
  {
    id: '06',
    storyLabel: 'Success Story 06',
    title: 'Case Study 06',
    badge: 'Ad Creative Strategy',
    storeName: 'Threat Llama',
    period: 'Q4 2023',
    summary:
      'Threat Llama launched multi-creative ad campaigns across Facebook & Instagram Stories during Q4 2023 for high-velocity audience engagement and brand recall.',
    image: brandPortfolioImg,
    metrics: [
      { label: 'Store', value: 'Threat Llama' },
      { label: 'Placement', value: 'FB & IG Stories' },
      { label: 'Period', value: 'Q4 2023' },
      { label: 'Focus', value: 'Creative Velocity' },
    ],
  },
  {
    id: '07',
    storyLabel: 'Success Story 07',
    title: 'Case Study 07',
    badge: 'ROAS 5.82',
    period: 'Oct 1 - Dec 31, 2023',
    summary:
      'Generated $64,506.36 with $11,078.82 ad spend. Operated 790 active ads during Q4 2023, driving 834 purchases at a 5.82 ROAS.',
    image: analyticsDashboardImg,
    metrics: [
      { label: 'Revenue', value: '$64,506.36' },
      { label: 'Ad Spend', value: '$11,078.82' },
      { label: 'Purchases', value: '834' },
      { label: 'ROAS', value: '5.82x' },
    ],
  },
  {
    id: '08',
    storyLabel: 'Success Story 08',
    title: 'Case Study 08',
    badge: 'ROAS 6.49',
    period: 'Oct 1 - Dec 31, 2023',
    summary:
      'Achieved $136,857.74 in revenue with $21,096.24 investment. Managed 71 campaigns during Q4 2023, securing 1,772 purchases at a 6.49 ROAS.',
    image: caseStudyRoasImg,
    metrics: [
      { label: 'Revenue', value: '$136,857.74' },
      { label: 'Ad Spend', value: '$21,096.24' },
      { label: 'Purchases', value: '1,772' },
      { label: 'ROAS', value: '6.49x' },
    ],
  },
  {
    id: '09',
    storyLabel: 'Success Story 09',
    title: 'Case Study 09',
    badge: 'ROAS 6.44',
    period: 'Jan 1 - Jul 31, 2023',
    summary:
      'Delivered £2,204,453.63 with £342,464.40 ad spend. Reached 47,660,522 people during Jan 1 - Jul 31, 2023, generating 43,851 purchases at 6.44 ROAS.',
    image: caseStudyRevenueImg,
    metrics: [
      { label: 'Revenue', value: '£2,204,453.63' },
      { label: 'Ad Spend', value: '£342,464.40' },
      { label: 'Purchases', value: '43,851' },
      { label: 'ROAS', value: '6.44x' },
    ],
  },
  {
    id: '10',
    storyLabel: 'Success Story 10',
    title: 'Case Study 10',
    badge: 'ROAS 7.66',
    period: 'Aug 1 - Dec 31, 2023',
    summary:
      'Generated £6,276,202.80 with £819,357.83 investment. Achieved 110,946,137 reach during Aug 1 - Dec 31, 2023, securing 122,065 purchases at 7.66 ROAS.',
    image: analyticsDashboardImg,
    metrics: [
      { label: 'Revenue', value: '£6,276,202.80' },
      { label: 'Ad Spend', value: '£819,357.83' },
      { label: 'Purchases', value: '122,065' },
      { label: 'ROAS', value: '7.66x' },
    ],
  },
  {
    id: '11',
    storyLabel: 'Success Story 11',
    title: 'Case Study 11',
    badge: 'ROAS 3.43',
    period: 'May 1 - Aug 10, 2024',
    summary:
      'Achieved £3,074,102.72 in revenue with £895,959.60 ad spend. Reached 113,137,796 users during May 1 - Aug 10, 2024, driving 71,478 purchases at 3.43 ROAS.',
    image: caseStudyRoasImg,
    metrics: [
      { label: 'Revenue', value: '£3,074,102.72' },
      { label: 'Ad Spend', value: '£895,959.60' },
      { label: 'Purchases', value: '71,478' },
      { label: 'ROAS', value: '3.43x' },
    ],
  },
  {
    id: '12',
    storyLabel: 'Success Story 12',
    title: 'Case Study 12',
    badge: '$410K+ Total Sales',
    storeName: 'Backgammon Galaxy',
    period: 'Sep 1, 2023 - Apr 30, 2024',
    summary:
      'Backgammon Galaxy generated $410,825.91 with 2,537 orders. Achieved a 1.45% conversion rate across 157,055 sessions with a $159.55 average order value.',
    image: caseStudyRevenueImg,
    metrics: [
      { label: 'Revenue', value: '$410,825.91' },
      { label: 'Orders', value: '2,537' },
      { label: 'Sessions', value: '157,055' },
      { label: 'Avg Order Value', value: '$159.55' },
    ],
  },
  {
    id: '13',
    storyLabel: 'Success Story 13',
    title: 'Case Study 13',
    badge: '$277K+ Total Sales',
    storeName: 'Backgammon Galaxy',
    period: 'Jan 1 - Aug 9, 2024',
    summary:
      'Backgammon Galaxy delivered $277,286.66 with 1,733 orders across 134,914 sessions at a 1.13% conversion rate and $158.12 average order value.',
    image: brandPortfolioImg,
    metrics: [
      { label: 'Revenue', value: '$277,286.66' },
      { label: 'Orders', value: '1,733' },
      { label: 'Sessions', value: '134,914' },
      { label: 'Avg Order Value', value: '$158.12' },
    ],
  },
  {
    id: '14',
    storyLabel: 'Success Story 14',
    title: 'Case Study 14',
    badge: 'Email Campaigns',
    storeName: 'The Moss Way',
    period: 'Jun - Jul 2024',
    summary:
      'The Moss Way executed 15+ retention email campaigns generating £15,000+ in incremental revenue during Jun - Jul 2024 with high open & click-through rates.',
    image: analyticsDashboardImg,
    metrics: [
      { label: 'Store', value: 'The Moss Way' },
      { label: 'Email Revenue', value: '£15,000+' },
      { label: 'Campaigns', value: '15+' },
      { label: 'Period', value: 'Jun - Jul 2024' },
    ],
  },
  {
    id: '15',
    storyLabel: 'Success Story 15',
    title: 'Case Study 15',
    badge: '£184K+ Total Revenue',
    storeName: 'The Moss Way',
    period: 'Feb 5 - Aug 3, 2024',
    summary:
      'The Moss Way achieved £184,647.48 total revenue with 39.38% attributed to lifecycle & email marketing (£72,717.94) from Feb 5 - Aug 3, 2024.',
    image: caseStudyRevenueImg,
    metrics: [
      { label: 'Total Revenue', value: '£184,647.48' },
      { label: 'Email Revenue', value: '£72,717.94' },
      { label: 'Attributed Share', value: '39.38%' },
      { label: 'Period', value: 'Feb - Aug 2024' },
    ],
  },
];

export const VISIONARY_DATA = {
  name: 'Faizan Ali',
  role: 'Founder & CEO',
  company: 'Intrax Solutions',
  image: faizanCeoImg,
  whatsappUrl:
    "https://wa.me/923126109121?text=Hello%20Faizan%20%26%20Intrax%20Solutions%2C%20I'd%20like%20to%20discuss%20scaling%20my%20brand.",
  shortBio:
    'Faizan Ali, Founder & CEO of Intrax Solutions, brings a relentless focus on measurable performance, digital engineering, and predictable scalability. Managing multi-million dollar ad spends across Meta, TikTok, and Google, he transforms ambitious e-commerce and B2B brands into category leaders.',
  fullBio:
    'Since establishing Intrax Solutions in 2022, Faizan Ali has architected full-funnel acquisition ecosystems, conversion-engineered Shopify & WordPress platforms, and data-backed creative testing frameworks for brands across the US, UK, UAE, and Europe. His analytical discipline bridges technical web architecture with high-leverage paid media buying—ensuring every dollar invested produces transparent, compounding returns.',
  highlights: [
    { label: 'Ad Spend Managed', value: '$10M+' },
    { label: 'Client Revenue Generated', value: '$45M+' },
    { label: 'Peak Campaign ROAS', value: '7.66x' },
    { label: 'Global Brands Scaled', value: '50+' },
  ],
  whatHeHasDone: [
    {
      title: 'Full-Funnel Paid Acquisition Architecture',
      detail:
        'Built multi-tier Meta, TikTok, and Google Ads frameworks managing up to 1,400+ active ad creatives monthly with strict CPA guardrails and algorithmic bid scaling.',
    },
    {
      title: 'High-Converting Shopify & WordPress Ecosystems',
      detail:
        'Directed conversion rate optimization (CRO) and custom storefront engineering delivering up to 70% faster load times and 30% higher checkout conversion rates.',
    },
    {
      title: 'Multi-Market Brand Expansion',
      detail:
        'Scaled D2C and B2B brands across the United States, United Kingdom, Canada, Australia, and GCC markets using localized creative messaging and retention flows.',
    },
    {
      title: 'Lifecycle Retention & Attribution Systems',
      detail:
        'Engineered server-side tracking, post-iOS privacy resilience, and segmented email retention architectures driving up to 39.38% of total store revenue.',
    },
  ],
  brandsWorkedWith: [
    { name: 'Hastamuerte', sector: 'Streetwear Fashion', result: '$1.92M+ Revenue · 24,035 Orders' },
    { name: 'British Supplements', sector: 'UK Health & Wellness', result: '£11.5M+ Combined Sales · Up to 7.66 ROAS' },
    { name: 'Sweetapolita', sector: 'Specialty D2C Bakery', result: '$404K+ Sales · 1.98% Conv. Rate' },
    { name: 'Backgammon Galaxy', sector: 'Luxury Tabletop & Gaming', result: '$688K+ Multi-Phase Revenue' },
    { name: 'Rippl', sector: 'Motorcycle Protective Gear', result: '47% AOV Lift · 24K+ Units Sold' },
    { name: 'The Moss Way', sector: 'Organic Wellness', result: '£184K+ Revenue · 39.38% Email Share' },
    { name: 'Nurse Yard', sector: 'Healthcare Apparel', result: '6.1x ROAS · 88% Digital Growth' },
    { name: 'Kona Earth Coffee', sector: 'Gourmet Food & Beverage', result: '5.8x ROAS · +120% Traffic' },
  ],
  inputVsOutput: [
    {
      category: 'Media Buying & Creative Testing',
      input: 'Structured ABO/CBO testing matrix, 1,100–1,430 active ad variations, hook-rate & thumbstop diagnostics.',
      output: 'Consistent 3.58x to 7.66x ROAS across high-spend accounts while lowering cost per acquisition by 25–35%.',
    },
    {
      category: 'Storefront Speed & CRO Engineering',
      input: 'Full UX audit, mobile-first checkout restructuring, asset compression, and high-intent landing page builds.',
      output: '70% faster page loads, 30%+ lift in conversion rate, and multi-million dollar revenue volume on Shopify.',
    },
    {
      category: 'Retention & Lifecycle Automation',
      input: 'Segmented Klaviyo flows, 15+ targeted campaign sprints, behavioral win-back triggers, and VIP loyalty tiers.',
      output: 'Up to 39.38% of total store revenue attributed to email retention with significantly higher Customer LTV.',
    },
  ],
  expectations: [
    'Complete data transparency with real-time reporting on spend, CAC, MER, and net profitability.',
    'Zero fluffy retainers or generic templates—every roadmap is custom-engineered around your unit economics.',
    'Rapid creative iteration cycles and continuous CRO improvements backed by empirical user behavior.',
    'Direct strategic oversight from leadership committed to treating your brand growth as our benchmark.',
  ],
};
