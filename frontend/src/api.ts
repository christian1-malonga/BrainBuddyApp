/** Tiny API client: JSON in/out, JWT access token, silent refresh on 401. */

export interface Student {
  id: number; email: string; first_name: string; last_name: string;
  student_number: string; faculty: string; year: number | null; date_joined: string;
}
export interface BusRoute {
  id: number; name: string; kind: string; color: string; map_url: string; stops: string[];
  schedule: { weekday: string[]; saturday: string[]; sunday: string[] };
}
export interface Departure { route: string; color: string; time: string }
export interface Building {
  id: number; name: string; category: string; category_label: string; description: string;
  opening_hours: string; latitude: string | null; longitude: string | null;
}
export interface Lesson { id: number; order: number; title: string; minutes: number; content: string; completed: boolean }
export interface Course {
  id: number; slug: string; title: string; category: string; level: string; summary: string;
  lesson_count: number; minutes: number; enrolled: boolean; progress: number; lessons?: Lesson[];
}

const TOKENS = 'brainbuddy.tokens';
type Tokens = { access: string; refresh: string };

export const tokens = {
  get: (): Tokens | null => JSON.parse(localStorage.getItem(TOKENS) || 'null'),
  set: (value: Tokens) => localStorage.setItem(TOKENS, JSON.stringify(value)),
  clear: () => localStorage.removeItem(TOKENS),
};

export class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;
  constructor(status: number, data: Record<string, unknown>) {
    super(ApiError.message(data));
    this.status = status;
    this.data = data;
  }
  static message(data: Record<string, unknown>): string {
    const first = Object.values(data)[0];
    if (typeof data.detail === 'string') return data.detail;
    if (Array.isArray(first)) return String(first[0]);
    return typeof first === 'string' ? first : 'Something went wrong. Please try again.';
  }
}

async function refresh(): Promise<boolean> {
  const current = tokens.get();
  if (!current) return false;
  const response = await fetch('/api/auth/refresh/', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh: current.refresh }),
  });
  if (!response.ok) { tokens.clear(); return false; }
  const data = await response.json();
  tokens.set({ access: data.access, refresh: data.refresh ?? current.refresh });
  return true;
}

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}, retry = true): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const access = tokens.get()?.access;
  if (access) headers.Authorization = `Bearer ${access}`;
  const response = await fetch(`/api${path}`, {
    method: options.method ?? 'GET', headers, body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  if (response.status === 401 && retry && access && (await refresh())) return api<T>(path, options, false);
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(response.status, data);
  return data as T;
}
