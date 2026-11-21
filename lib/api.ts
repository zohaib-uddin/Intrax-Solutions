export interface MetricPair {
  label: string;
  value: string;
}

export interface CaseStudyRecord {
  id: number | string;
  code: string;
  storyLabel: string;
  title: string;
  badge: string;
  storeName?: string | null;
  period: string;
  summary: string;
  image: string;
  metrics: MetricPair[];
}

export interface PortfolioRecord {
  id: number | string;
  name: string;
  slug: string;
  description: string;
  stats: MetricPair[];
  images: string[];
}

export interface TestimonialRecord {
  id: number;
  name: string;
  role: string;
  company: string;
  rating: number;
  text: string;
  profileImage?: string | null;
  outcome?: string | null;
  avatarBg: string;
  initials: string;
}

export interface ContactMessageRecord {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  syncedToSheet: boolean;
  createdAt: string;
}

export interface AdminUserInfo {
  id: number;
  name: string;
  email: string;
}

export interface AdminDashboardStats {
  totalCaseStudies: number;
  totalPortfolios: number;
  totalReviews: number;
  totalMessages: number;
  recentMessages: ContactMessageRecord[];
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchCaseStudies(): Promise<CaseStudyRecord[]> {
  const res = await fetch('/api/case-studies');
  return parseJson<CaseStudyRecord[]>(res);
}

export async function fetchPortfolios(): Promise<PortfolioRecord[]> {
  const res = await fetch('/api/portfolios');
  return parseJson<PortfolioRecord[]>(res);
}

export async function fetchTestimonials(): Promise<TestimonialRecord[]> {
  const res = await fetch('/api/testimonials');
  return parseJson<TestimonialRecord[]>(res);
}

export async function submitContactMessage(payload: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<{ message: string; id: number; syncedToSheet: boolean }> {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function fetchAdminStatus(): Promise<{ needsClaim: boolean; envConfigured: boolean }> {
  const res = await fetch('/api/admin/status');
  return parseJson(res);
}

export async function claimFirstAdmin(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string; admin: AdminUserInfo }> {
  const res = await fetch('/api/admin/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function loginAdmin(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; admin: AdminUserInfo }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function adminFetchJson<T>(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(url, { ...options, headers });
  return parseJson<T>(res);
}

export async function downloadMessagesExcel(token: string): Promise<void> {
  const res = await fetch('/api/admin/messages/export', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error('Failed to export messages Excel file');
  }
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = 'intrax-solutions-messages.xlsx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(objectUrl);
}
