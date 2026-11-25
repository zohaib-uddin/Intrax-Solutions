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

const API_BASE = ((import.meta as { env?: Record<string, string> }).env?.VITE_API_BASE_URL || '').replace(
  /\/+$/,
  ''
);

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchCaseStudies(): Promise<CaseStudyRecord[]> {
  const res = await fetch(apiUrl('/api/case-studies'));
  return parseJson<CaseStudyRecord[]>(res);
}

export async function fetchPortfolios(): Promise<PortfolioRecord[]> {
  const res = await fetch(apiUrl('/api/portfolios'));
  return parseJson<PortfolioRecord[]>(res);
}

export async function fetchTestimonials(): Promise<TestimonialRecord[]> {
  const res = await fetch(apiUrl('/api/testimonials'));
  return parseJson<TestimonialRecord[]>(res);
}

export async function submitContactMessage(payload: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<{ message: string; id: number; syncedToSheet: boolean }> {
  const res = await fetch(apiUrl('/api/contact'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function fetchAdminStatus(): Promise<{ needsClaim: boolean; envConfigured: boolean }> {
  const res = await fetch(apiUrl('/api/admin/status'), { credentials: 'include' });
  return parseJson(res);
}

export async function claimFirstAdmin(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string; admin: AdminUserInfo }> {
  const res = await fetch(apiUrl('/api/admin/claim'), {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function loginAdmin(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; admin: AdminUserInfo }> {
  const res = await fetch(apiUrl('/api/admin/login'), {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function fetchCurrentAdmin(): Promise<{ admin: AdminUserInfo }> {
  const res = await fetch(apiUrl('/api/admin/me'), {
    credentials: 'include',
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
  });
  return parseJson(res);
}

export async function logoutAdmin(): Promise<void> {
  const res = await fetch(apiUrl('/api/admin/logout'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
  });
  await parseJson<{ success: boolean }>(res);
}

export async function adminFetchJson<T>(
  url: string,
  token?: string | null,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(apiUrl(url), {
    ...options,
    credentials: 'include',
    headers,
  });
  return parseJson<T>(res);
}

export async function downloadMessagesExcel(token?: string | null): Promise<void> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(apiUrl('/api/admin/messages/export'), {
    credentials: 'include',
    headers,
  });
  if (!res.ok) {
    throw new Error('Failed to export messages Excel file');
  }
  const disposition = res.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename = match?.[1] || 'intrax-solutions-messages.xlsx';
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(objectUrl);
}
