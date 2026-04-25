/**
 * AML-Guard AI — Centralized API Service
 * All backend calls go through here. Token is injected automatically.
 */

const BASE_URL = "http://localhost:8000";

function getToken(): string | null {
  return localStorage.getItem("token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface Rule {
  id: number;
  rule_id: string;
  description: string;
  source: string;
  category: string;
}

export interface LoginLog {
  id: number;
  user_id?: number;
  user_name?: string;
  email: string;
  ip_address: string;
  user_agent: string;
  timestamp: string;
  status: 'SUCCESS' | 'FAILED';
}

export interface FeedbackStats {
  total_feedback: number;
  true_positives: number;
  false_positives: number;
  accuracy: number;
}

export interface NewsItem {
  id: number;
  title: string;
  source: string;
  date: string;
  summary: string;
  url: string;
}

export interface Alert {
  id: number;
  severity: 'high' | 'medium' | 'low';
  type: string;
  message: string;
  timestamp: string;
}

export interface AwarenessItem {
  id: number;
  title: string;
  source: string;
  description: string;
  tags: string;
  date: string;
}

export interface UPITransaction {
  transaction_id: string;
  amount: number;
  status: string;
  risk_score: number;
  sender_upi: string;
  receiver_upi: string;
  timestamp: string | null;
}

export interface UPISearchResult {
  upi_id: string;
  risk_score: number;
  risk_level: 'HIGH' | 'MEDIUM' | 'LOW';
  risk_flags: string[];
  summary: {
    total_sent: number;
    total_received: number;
    transaction_count: number;
  };
  recent_transactions: UPITransaction[];
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ access_token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string) =>
    request<{ access_token: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  me: () => request<User>("/api/auth/me"),

  // Dashboard
  dashboardStats: () => request<Record<string, number>>("/api/dashboard/stats"),

  // Analysis
  analyzeTransaction: (data: {
    sender_upi: string;
    receiver_upi: string;
    amount: number;
    timestamp?: string;
  }) =>
    request<UPISearchResult>("/api/analyze/", { method: "POST", body: JSON.stringify(data) }),

  // UPI Search
  searchUPI: (upiId: string) =>
    request<UPISearchResult>(`/api/search/upi/${encodeURIComponent(upiId)}`),

  // Admin
  listRules: () => request<{ rules: Rule[] }>("/api/admin/rules"),
  addRule: (data: { description: string; source: string; category: string }) =>
    request<Rule>("/api/admin/rules", { method: "POST", body: JSON.stringify(data) }),
  deleteRule: (ruleId: string) =>
    request<{ message: string }>(`/api/admin/rules/${ruleId}`, { method: "DELETE" }),
  listLogins: () => request<{ logins: LoginLog[] }>("/api/admin/logins"),

  // Feedback
  submitFeedback: (data: {
    transaction_id: string;
    is_true_positive: boolean;
    comments?: string;
  }) =>
    request<unknown>("/api/feedback/", { method: "POST", body: JSON.stringify(data) }),
  feedbackStats: () => request<FeedbackStats>("/api/feedback/stats"),

  // Feeds
  news: () => request<{ news: NewsItem[] }>("/api/feeds/news"),
  alerts: () => request<{ alerts: Alert[] }>("/api/feeds/alerts"),
  addAlert: (data: { severity: string; type: string; message: string }) =>
    request<Alert>("/api/feeds/alerts", { method: "POST", body: JSON.stringify(data) }),
  addNews: (data: { title: string; source: string; summary: string; url?: string }) =>
    request<NewsItem>("/api/feeds/news", { method: "POST", body: JSON.stringify(data) }),
  getAwareness: () => request<{ awareness: AwarenessItem[] }>("/api/feeds/awareness"),
  addAwareness: (data: { title: string; source: string; description: string; tags: string }) =>
    request<AwarenessItem>("/api/feeds/awareness", { method: "POST", body: JSON.stringify(data) }),

  // Data upload
  uploadTransactions: (file: File) => {
    const token = getToken();
    const form = new FormData();
    form.append("file", file);
    return fetch(`${BASE_URL}/api/input/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    }).then((r) => r.json());
  },
};

